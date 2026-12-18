'use client';
import {useEffect,useState} from 'react';

import standings from './standings.json';
import venues from './venues.json';

const quotas={'3. Liga':4,Bayern:14,Nord:15,Nordost:14,Südwest:17,West:16};
const rad=Math.PI/180;
const zoom=6;
const tileSize=256;
function project(lat,lon){
  const world=tileSize*2**zoom;
  return [(lon+180)/360*world,(1-Math.asinh(Math.tan(lat*rad))/Math.PI)/2*world];
}
const [left,top]=project(56.5,4.6);
const [right,bottom]=project(46.5,16.6);
const tiles=[];
for(let x=Math.floor(left/tileSize);x<=Math.floor(right/tileSize);x++)for(let y=Math.floor(top/tileSize);y<=Math.floor(bottom/tileSize);y++)tiles.push([x,y]);
function distance(a,b){
  const h=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
function optimize(teams,protect){
  const weights=teams.map(a=>teams.map(b=>distance(a,b)-(a.derby.includes(b.name)||b.derby.includes(a.name)?120:0)));
  let best,score=Infinity;
  for(let angle=0;angle<12;angle++){
    const theta=angle*Math.PI/12;
    const projected=t=>t.lon*.63*Math.cos(theta)+t.lat*Math.sin(theta);
    const order=teams.map((_,i)=>i).sort((a,b)=>projected(teams[a])-projected(teams[b]));
    const groups=Array.from({length:4},(_,i)=>order.slice(i*20,i*20+20));
    const reserves=i=>groups[i].filter(j=>teams[j].reserve).length;
    const territoryPenalty=n=>5000*Math.max(0,n-2);
    const territories=()=>groups.map(g=>g.reduce((map,i)=>{const area=teams[i].oberligaArea;if(area)map.set(area,[...(map.get(area)||[]),i]);return map;},new Map()));
    const penalty=n=>protect?100000*Math.max(0,n-7):0;
    for(let pass=0;pass<150;pass++){
      let move,delta=-1e-8;
      const areas=territories();
      const spread=(area,g,k)=>{
        if(!area)return 0;
        const before=areas.filter(m=>m.has(area)).length;
        const after=before-Number(areas[g].get(area)?.length===1)+Number(!areas[k].has(area));
        return territoryPenalty(after)-territoryPenalty(before);
      };
      for(let g=0;g<4;g++)for(let k=g+1;k<4;k++){
        const rg=reserves(g),rk=reserves(k);
        for(const a of groups[g])for(const b of groups[k]){
          const change=Number(teams[b].reserve)-Number(teams[a].reserve);
          let cost=penalty(rg+change)+penalty(rk-change)-penalty(rg)-penalty(rk);
          if(teams[a].oberligaArea!==teams[b].oberligaArea)cost+=spread(teams[a].oberligaArea,g,k)+spread(teams[b].oberligaArea,k,g);
          for(const j of groups[g])if(j!==a)cost+=weights[b][j]-weights[a][j];
          for(const j of groups[k])if(j!==b)cost+=weights[a][j]-weights[b][j];
          if(cost<delta){delta=cost;move=[g,k,a,b];}
        }
      }
      if(!move)break;
      const [g,k,a,b]=move;
      groups[g][groups[g].indexOf(a)]=b;
      groups[k][groups[k].indexOf(b)]=a;
    }
    const value=groups.reduce((sum,g,i)=>sum+penalty(reserves(i))+g.reduce((s,a,j)=>s+g.slice(j+1).reduce((v,b)=>v+weights[a][b],0),0),0);
    const areas=territories();
    const total=value+[...new Set(areas.flatMap(m=>[...m.keys()]))].reduce((s,area)=>s+territoryPenalty(areas.filter(m=>m.has(area)).length),0);
    if(total<score){score=total;best=groups;}
  }
  const pending=best.map(g=>g.map(i=>teams[i]));
  const average=(g,key)=>g.reduce((s,t)=>s+t[key],0)/g.length;
  return [['Nord','lat',-1],['Süd','lat',1],['West','lon',1],['Ost','lon',-1]].map(([label,key,sign])=>{
    pending.sort((a,b)=>sign*(average(a,key)-average(b,key)));
    return {label,teams:pending.shift()};
  });
}
function read(raw){
  const rows=JSON.parse(raw);
  if(!Array.isArray(rows)||rows.length>600)throw Error('Erwartet wird eine JSON-Liste mit bis zu 600 Mannschaften.');
  const names=new Set();
  return rows.map(t=>{
    if(!t||typeof t.name!=='string'||!t.name.trim()||names.has(t.name)||!Object.hasOwn(quotas,t.area)||
      !Number.isFinite(t.lat)||!Number.isFinite(t.lon)||t.lat<47||t.lat>56||t.lon<5||t.lon>16)
      throw Error('Jede Mannschaft braucht einen eindeutigen Namen, ein gültiges Gebiet und Stadionkoordinaten.');
    names.add(t.name);
    return {...t,reserve:t.reserve===true,derby:Array.isArray(t.derby)?t.derby:[],crest:typeof t.crest==='string'&&t.crest.startsWith('https://')?t.crest:''};
  });
}
const km=n=>Math.round(n).toLocaleString('de-DE')+' km';
export default function Page(){
  const [standingLeague,setStandingLeague]=useState(standings[0].league);
  const [teams,setTeams]=useState(venues),[picked,setPicked]=useState([]),[groups,setGroups]=useState([]);
  const [protect,setProtect]=useState(true),[filter,setFilter]=useState(''),[fan,setFan]=useState(''),[swap,setSwap]=useState(''),[status,setStatus]=useState('');
  useEffect(()=>{
    try{
      const data=JSON.parse(decodeURIComponent(location.hash.slice(1)||'null'));
      if(!data)return;
      const catalog=read(JSON.stringify(data.teams));
      const ids=new Map(catalog.map(t=>[t.name,t]));
      if(!Array.isArray(data.groups)||data.groups.length!==4||data.groups.some(g=>!Array.isArray(g)||g.length!==20)||new Set(data.groups.flat()).size!==80||data.groups.flat().some(id=>!ids.has(id)))throw Error('Ungültiges Szenario.');
      setTeams(catalog);setPicked(data.groups.flat());setGroups(data.groups.map((g,i)=>({label:['Nord','Süd','West','Ost'][i],teams:g.map(id=>ids.get(id))})));
      setFan(data.fan||'');
    }catch{setStatus('Der Szenariolink ist ungültig.');}
  },[]);
  const selected=teams.filter(t=>picked.includes(t.name));
  const counts=Object.entries(quotas).map(([area,limit])=>[area,selected.filter(t=>t.area===area).length,limit]);
  const home=groups.flatMap(g=>g.teams).find(t=>t.name===fan);
  const trips=(groups.find(g=>g.teams.includes(home))?.teams||[]).filter(t=>t!==home).map(t=>[t,distance(home,t)]).sort((a,b)=>a[1]-b[1]);
  function toggle(t){
    setPicked(picked.includes(t.name)?picked.filter(n=>n!==t.name):[...picked,t.name]);setGroups([]);setSwap('');
  }
  function exchange(name){
    if(!swap){setSwap(name);return;}
    const clubs=groups.flatMap(g=>g.teams);
    setGroups(groups.map(g=>({...g,teams:g.teams.map(t=>t.name===swap?clubs.find(c=>c.name===name):t.name===name?clubs.find(c=>c.name===swap):t)})));
    setSwap('');
  }
  async function share(){
    const url=new URL(location.href);
    url.searchParams.delete('_vercel_share');
    url.hash=encodeURIComponent(JSON.stringify({teams:teams.filter(t=>picked.includes(t.name)),groups:groups.map(g=>g.teams.map(t=>t.name)),fan}));
    history.replaceState(null,'',url);
    try{await navigator.clipboard.writeText(url.href);setStatus('Szenariolink kopiert.');}
    catch{setStatus('Der Szenariolink steht in der Adresszeile.');}
  }
  return <main className="site-page-rail kompass">
    <header><p className="eyebrow">REGIONALLIGA 2028/29</p><h1>Regionalliga-Kompass</h1><p>Stell deine vier Staffeln zusammen und schau, welche Auswärtsfahrten auf deinen Verein zukämen.</p></header>
    <p><strong>Entwicklungsstand.</strong> Für {venues.length} Drittligisten sind Stadien hinterlegt. Weitere Teams mit Stadionkoordinaten kannst du als JSON ergänzen.</p>
    <details><summary>Tabellenstand · {standings.length} Mannschaften</summary><label>Liga <select value={standingLeague} onChange={e=>setStandingLeague(e.target.value)}>{[...new Set(standings.map(t=>t.league))].map(league=><option key={league}>{league}</option>)}</select></label><p>Tabellenstand laut Quelle vom {standings.find(t=>t.league===standingLeague).updated}. <a href={standings.find(t=>t.league===standingLeague).source}>Quelltabelle öffnen</a></p><ol>{standings.filter(t=>t.league===standingLeague).map(t=><li key={t.name} value={t.rank}>{t.name}</li>)}</ol><p>Die Tabellenübersicht wird separat angezeigt, solange die Stadionkoordinaten fehlen.</p></details>
    <details><summary>JSON-Format</summary><p>Eine Liste mit name, area, lat und lon pro Team. Dazu optional league, rank, oberligaArea (Oberliga-Gebiet), crest (HTTPS-URL), reserve (true für die berücksichtigten Lizenzliga-Zweitvertretungen) und derby (Liste exakter Mannschaftsnamen). Für area gelten die sechs unten aufgeführten Kategorien. Drittligisten zählen nur zu „3. Liga“, wenn sie im Szenario absteigen.</p></details>
    <label>Vereinsdatei <input type="file" accept=".json,application/json" onChange={async e=>{
      try{const file=e.target.files[0];if(!file)return;const next=read(await file.text()).map(team=>{
        const row=standings.find(entry=>entry.name===team.name&&entry.league===team.league);
        return row?{...team,rank:row.rank}:team;
      });const merged=new Map(venues.map(team=>[team.name,team]));
      next.forEach(team=>merged.set(team.name,team));
      setTeams([...merged.values()]);setPicked([]);setGroups([]);setFan('');setSwap('');setStatus(next.length+' Mannschaften geladen.');}
      catch(error){setStatus(error.message);}
    }}/></label>
    <section><h2>Mannschaften auswählen</h2><p>{selected.length} von 80</p><ul>{counts.map(([area,n,max])=><li key={area}>{area} {n}/{max}</li>)}</ul>
    <label>Mannschaft, Liga oder Gebiet suchen <input value={filter} onChange={e=>setFilter(e.target.value)}/></label>
    {!!teams.length&&<div className="choices">{teams.filter(t=>[t.name,t.league,t.area].join(' ').toLowerCase().includes(filter.toLowerCase())).map(t=><label key={t.name}><input type="checkbox" checked={picked.includes(t.name)} onChange={()=>toggle(t)}/> {t.name} · {t.league||t.area}{t.rank?' · Platz '+t.rank:''}{t.stadium?' · '+t.stadium:''}{t.coordinateSource&&<> · <a href={t.coordinateSource}>Koordinatenquelle</a></>}</label>)}</div>}
    <label><input type="checkbox" checked={protect} onChange={e=>setProtect(e.target.checked)}/> Mehr als sieben Lizenzliga-Zweitvertretungen pro Staffel möglichst vermeiden</label>
    <button disabled={counts.some(([,n,max])=>n!==max)} onClick={()=>{setGroups(optimize(selected,protect));setSwap('');}}>Staffeln berechnen</button>
    </section>
    {!!groups.length&&<section><h2>Deine vier Staffeln</h2>
      <button onClick={share}>Szenario teilen</button>
      <p>{swap?'Tauschpartner für '+swap+' auswählen.':'Zwei Mannschaften anklicken, um ihre Plätze zu tauschen.'}</p>
      <div className="groups">{groups.map(g=><article key={g.label}><h3>{g.label}</h3><p>{g.teams.filter(t=>t.reserve).length} Zweitvertretungen</p><ol>{g.teams.map(t=><li key={t.name}><button aria-pressed={swap===t.name} onClick={()=>exchange(t.name)}>{t.name}</button></li>)}</ol></article>)}</div>
      <h2>Stadien und Auswärtsfahrten</h2>
      <label>Mein Verein <select value={home?.name||''} onChange={e=>setFan(e.target.value)}><option value="">Verein auswählen</option>{groups.flatMap(g=>g.teams).map(t=><option key={t.name}>{t.name}</option>)}</select></label>
      <div className="map" aria-label="Deutschlandkarte mit Stadien" style={{aspectRatio:(right-left)/(bottom-top)}}>
        {tiles.map(([x,y])=><img key={x+':'+y} className="tile" alt="" src={'https://tile.openstreetmap.org/'+zoom+'/'+x+'/'+y+'.png'} style={{left:(x*tileSize-left)/(right-left)*100+'%',top:(y*tileSize-top)/(bottom-top)*100+'%',width:tileSize/(right-left)*100+'%',height:tileSize/(bottom-top)*100+'%'}}/>)}
        {groups.flatMap((g,i)=>g.teams.map(t=>{
          const [x,y]=project(t.lat,t.lon);
          return <button key={t.name} title={t.name} aria-label={t.name} aria-pressed={t.name===fan} onClick={()=>setFan(t.name)} style={{left:(x-left)/(right-left)*100+'%',top:(y-top)/(bottom-top)*100+'%',borderColor:['#af3028','#116d68','#295ea6','#87520e'][i]}}>{t.crest?<img src={t.crest} alt=""/>:t.name.slice(0,2)}</button>;
        }))}
        <a className="attribution" href="https://www.openstreetmap.org/copyright">© OpenStreetMap-Mitwirkende</a>
      </div>
      {!!trips.length&&<><p>{trips.length} Auswärtsspiele · {km(trips.reduce((s,[,d])=>s+2*d,0))} insgesamt für Hin- und Rückwege als Luftlinie</p><ol>{trips.map(([t,d])=><li key={t.name}>{t.name} · {km(d)} einfach</li>)}</ol></>}
    </section>}
    <p role="status">{status}</p>
    <article><h2>Was sich für Auswärtsfahrer ändert</h2><p>Der DFB-Bundestag hat das Kompassmodell am 18. Dezember 2026 beschlossen. Ab 2028/29 steigen alle vier Meister direkt auf. Für Fans entscheidet die neue Einteilung auch darüber, welche vertrauten Duelle bleiben und welche Stadien auf einmal mit auf dem Auswärtsplan stehen. Weil die Staffeln jährlich neu zugeschnitten werden können, kann sich die Antwort jedes Jahr ändern.</p><h3>Regeln und Modellannahmen</h3><p>Die Startkontingente stammen aus dem DFB-Antrag. Die bisherigen Träger sollen bis 1. Juli 2027 festlegen, wie sie ihre Plätze vergeben. Zweitvertretungen von Drittligisten der Zielspielzeit sind dem Antrag zufolge ausgeschlossen. Die Auswahl setzt voraus, dass die eingegebenen Teams sportlich qualifiziert und zugelassen wären.</p><p>Der DFB nennt als Ziel höchstens zwei Staffeln je Oberliga-Gebiet. Der Simulator bewertet jede weitere Staffel bei eingetragenem Gebiet mit einem Malus von 5.000 km. Der Simulator optimiert paarweise Stadion-Luftlinien mit mehreren Startlösungen und Tauschen. Ein als Derby eingetragenes Paar erhält im Modell einen Bonus von 120 km. Die optionale Zweitvertretungsregel bewertet jeden Platz über sieben mit einem hohen Malus. Der DFB-Antrag eröffnet hier eine Sonderregelung. Die Optimierung garantiert kein globales Minimum. Manuelle Tausche können die Fahrleistung erhöhen.</p><p><a href="https://assets.dfb.de/uploads/000/342/010/original_2026-12-04_Antragspaket_AO_DFB-Bundestag_18.12.2026.pdf#page=7">DFB-Antragspaket zum Bundestag</a> · <a href="https://www.dfb.de/news/faq-das-bedeutet-das-kompassmodell/">DFB-FAQ zum beschlossenen Modell</a></p></article>
    <style jsx>{`
      .kompass{padding-block:36px 64px;line-height:1.55}.kompass header{background:#151919;color:white;padding:clamp(20px,5vw,64px)}h1,h2,h3{font-family:var(--cond)}h1{font-size:clamp(48px,8vw,100px);line-height:.9;margin:0}h2{font-size:36px;margin-bottom:8px}section{border-block-start:1px solid var(--line);margin-top:24px;padding-top:12px}label{display:block;margin-block:8px}button,input,select{font:inherit;max-width:100%}button{cursor:pointer;padding:6px 12px;border:1px solid var(--line);background:white;color:var(--ink)}button:disabled{opacity:.5;cursor:default}button[aria-pressed=true]{background:var(--red);color:white}.groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}.groups article,.choices{background:var(--paper);padding:12px}.choices{max-height:300px;overflow:auto}.map{position:relative;max-width:620px;aspect-ratio:1/1.1;background:#e8efeb;background-image:linear-gradient(#cbd8ce 1px,transparent 1px),linear-gradient(90deg,#cbd8ce 1px,transparent 1px);background-size:10% 10%;margin-block:16px}.map{overflow:hidden}.tile{position:absolute;object-fit:fill;max-width:none}.attribution{position:absolute;right:0;bottom:0;background:white;color:#101314;font-size:11px;padding:2px 6px}.map button{position:absolute;transform:translate(-50%,-50%);width:29px;height:29px;border:2px solid;padding:2px;border-radius:50%;font-size:10px}.map button:hover,.map button:focus-visible{z-index:1}.map img{object-fit:contain}.kompass article a{text-decoration:underline}
    `}</style>
  </main>;
}
