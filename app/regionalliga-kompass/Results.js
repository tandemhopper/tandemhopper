import {useEffect,useState} from 'react'
import {colors,counts,derbyPairs,directions,distance,inspect,quotas,regions,trips} from './model.mjs'
import {clubs,grounds,leagues,europlan,tableSeason} from './field'
import {Crest,GroundSelect,ClubSelect,External,kmText,sorted} from './Common'
import LeagueMap from './LeagueMap'
import {createScenarioImage} from './share-image'

const total=rows=>rows.reduce((n,r)=>n+r.total,0)
const plan=(a,b)=>'https://www.google.com/maps/dir/?api=1&origin='+a.lat+','+a.lon+'&destination='+b.lat+','+b.lon
function FanTrips({teams,group,fan,km,road}){
  const [sort,setSort]=useState('short')
  const home=teams[fan], rows=trips(group,fan,km)
  const ordered=sort==='short'?rows:sort==='long'?rows.slice().reverse():
    rows.slice().sort((a,b)=>teams[a.id].name.localeCompare(teams[b.id].name,'de'))
  const targets=new Set(rows.map(r=>teams[r.id].path))
  targets.delete(home.path)
  const sum=total(rows)
  const before=teams.filter(t=>t.league===home.league && t.id!==fan)
  const old=before.reduce((n,t)=>n+distance(home,t),0)/before.length
  const next=rows.reduce((n,r)=>n+distance(home,teams[r.id]),0)/19
  const difference=Math.round(next)-Math.round(old)
  return <>
    <div className="kc-fan-stats">
      <div><strong>{kmText(sum)}</strong><small>Ganze Saison · hin und zurück</small></div>
      <div><strong>{kmText(sum/19)}</strong><small>Ø pro Auswärtsspiel</small></div>
      <div><strong>{targets.size}</strong><small>andere Stadien</small></div>
    </div>
    <div className="kc-extremes">
      {[rows[0],rows.at(-1)].map((t,i)=><div key={t.id}><small>{i?'Weiteste Fahrt':'Kürzeste Fahrt'}</small><b>{teams[t.id].name}</b><span>{kmText(t.total)} hin und zurück</span></div>)}
    </div>
    <p className="kc-small">Vergleich mit {leagues[home.league].name} {tableSeason} · Die einfache Luftlinie pro Fahrt {difference===0?'bleibt gerundet gleich':(difference>0?'steigt':'sinkt')+' um '+kmText(Math.abs(difference))} ({kmText(old)} auf {kmText(next)}).</p>
    <div className="kc-flex"><h3>19 Auswärtsspiele</h3>
      <select aria-label="Fahrten sortieren" value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="short">Kürzeste zuerst</option><option value="long">Weiteste zuerst</option><option value="name">Verein A–Z</option>
      </select>
    </div>
    <p className="kc-small">{road?'Auto · OSRM':'Luftlinie'} · Hinweg und Gesamtdistanz. Ab dem eigenen Stadion, auf volle Kilometer gerundet. Die Summe wird erst am Ende gerundet.</p>
    <ol className="kc-list kc-trips" key={fan+'-'+sort}>
      {ordered.map(r=>{
        const team=teams[r.id]
        return <li key={r.id}>
          <Crest id={r.id}/><span><b>{team.name}</b>
            <small><External href={europlan+team.path}>{team.stadium}</External></small>
            <small>{home.path===team.path?'Im eigenen Stadion':<External href={plan(home,team)}>Anfahrt planen ↗</External>}</small>
          </span>
          <span className="kc-miles"><b>{kmText(r.total)}</b><small>hin {kmText(r.out)}<br/>zurück {kmText(r.back)}</small></span>
        </li>
      })}
    </ol>
  </>
}

function Check({result,report}){
  const {groups,flags,up}=result
  const selected=groups.flat(), n=counts(selected,clubs,leagues)
  const issues=[
    ...report.seconds.flatMap((v,k)=>v>7?[directions[k]+' mit '+v+' Zweitvertretungen']:[]),
    ...report.split.map(i=>leagues[i].name+' in mehr als zwei Staffeln'),
    ...report.apart.map(([a,b])=>clubs[a].name+' und '+clubs[b].name+' getrennt'),
    ...n.flatMap((v,k)=>quotas[k]!==v?[regions[k]+' mit '+v+' von '+quotas[k]+' Plätzen']:[])
  ]
  const assumptions=selected.filter(i=>clubs[i].parent!=null)
  return <div className="kc-check">
    <strong>{issues.length?'Hinweise zu deinem Szenario':'Vier Staffeln mit je 20 Teams'}</strong>
    <span>{report.active.length-report.apart.length} von {report.active.length} Derbys zusammen · {report.seconds.reduce((a,b)=>a+b,0)} Zweitvertretungen</span>
    {issues.length>0&&<ul>{issues.map(text=><li key={text}>{text}</li>)}</ul>}
    {flags!==7&&<p>Abgewählte Kriterien · {['Derbys','Zweitvertretungen','Oberligagebiete'].filter((_,i)=>!(flags&(1<<i))).join(', ')}</p>}
    {!!up.length&&<p>Aufstieg in die 3. Liga · {up.map(i=>clubs[i].name).join(', ')}</p>}
    {!!assumptions.length&&<p>Erste Mannschaft in Bundesliga oder 2. Liga angenommen für {assumptions.map(i=>clubs[i].name).join(', ')}</p>}
    <details><summary>Kontingente & Derbys prüfen</summary>
      <p>{n.map((v,k)=>regions[k]+' '+v+'/'+quotas[k]).join(' · ')}</p>
      {report.active.map(([a,b])=><p key={a+'-'+b}>{clubs[a].name} – {clubs[b].name} · {report.membership[a]===report.membership[b]?directions[report.membership[a]]:'getrennt'}</p>)}
    </details>
  </div>
}

export default function Results({teams,result,fanView,openTrips,openMap,select,swap,ground,busy,undo,hasUndo,recalculate,openRules}){
  const [filter,setFilter]=useState(-1), [target,setTarget]=useState(null), [exportStatus,setExportStatus]=useState(''), [exportUrl,setExportUrl]=useState('')
  useEffect(()=>()=>{if(exportUrl) URL.revokeObjectURL(exportUrl)},[exportUrl])
  useEffect(()=>{setExportUrl('');setExportStatus('')},[result])
  const {groups,km,fan,road,manual}=result
  const report=inspect(groups,teams,[...derbyPairs,...result.extra])
  const index=report.membership[fan], current=groups[index], home=teams[fan]
  const ids=groups.flat()
  const season=total(trips(current,fan,km))
  const choose=id=>{
    if(filter!==-1) setFilter(report.membership[id])
    setTarget(null)
    select(id)
  }
  return <>
    {fanView?<div className="kc-away-head">
      <button className="kc-text" onClick={openMap}>← Zurück zu den Staffeln</button>
      <span>Staffel {directions[index]} · {road?'Straßenkilometer':'Luftlinie'}</span>
    </div>:<div className="kc-divisions" aria-label="Staffelfilter">
      <button aria-pressed={filter===-1} onClick={()=>setFilter(-1)}><b>Alle</b><small>80 Teams</small></button>
      {groups.map((g,k)=><button key={k} style={{'--club':colors[k]}} aria-pressed={filter===k} onClick={()=>{
        if(filter===k) setFilter(-1)
        else {if(index!==k) choose(g[0]);setFilter(k)}
      }}><b>{directions[k]}</b><small>20 Teams · {report.seconds[k]} Zweite</small></button>)}
    </div>}
    <div className="kc-export">
      <button className="kc-secondary" disabled={busy} onClick={()=>{
        try {
          const url=createScenarioImage(teams,result)
          setExportUrl(url)
          const link=document.createElement('a')
          link.download='tandemhopper-regionalliga-kompass.png'
          link.href=url
          document.body.append(link);link.click();link.remove()
          setExportStatus('PNG erstellt.')
        }
        catch {setExportStatus('Bild konnte nicht erstellt werden. Bitte versuche es erneut.')}
      }}>Staffeln als PNG ↓</button>
      {exportStatus&&<span role="status">{exportStatus}</span>}
      {exportUrl&&<a href={exportUrl} target="_blank" rel="noopener">Bild öffnen</a>}
    </div>
    <div className={'kc-result'+(fanView?' kc-away':'')}>
      <div className="kc-map-col">
        <LeagueMap teams={teams} groups={groups} filter={fanView?index:filter} fan={fan} lines={fanView} onChoose={choose}/>
        <div className="kc-map-caption">
          <button className="kc-text" onClick={()=>document.getElementById('kc-current')?.scrollIntoView({block:'start'})}>{home.name} · Staffel {directions[index]} ↓</button>
          {fanView?<span>Die Linien verbinden die Stadien. Über „Anfahrt planen“ öffnest du die Straßenroute.</span>:
            <b>{road?'Straßenkilometer':'Luftlinie'} · {manual?'Manuell getauscht':'Berechnet'}</b>}
        </div>
      </div>
      <section id="kc-current" className="kc-panel kc-team" style={{'--club':colors[index]}}>
        <div className="kc-club-head">
          <Crest id={fan}/><div>
            <div className="kc-label">Staffel {directions[index]} · {leagues[home.league].name} · Platz {home.rank}</div>
            <ClubSelect ids={ids} label="Dein Verein" value={fan} onChange={choose}/>
          </div>
        </div>
        <div className="kc-venue">
          {grounds[fan].length>1?<GroundSelect id={fan} value={result.choices[fan]} onChange={v=>ground(fan,v)}/>:<span>{home.stadium}</span>}
          <External href={europlan+home.path}>Ground ↗</External>
        </div>
        {fanView?<FanTrips teams={teams} fan={fan} km={km} group={current} road={road}/>:<>
        <button className="kc-travel" onClick={openTrips} aria-label={'Alle Fahrten für '+home.name}>
          <span><strong>{kmText(season)}</strong><small>19 Auswärtsspiele · hin und zurück{!road&&' · Luftlinie'}</small></span>
          <b>Alle Fahrten →</b>
        </button>
        <div className="kc-actions">
          <button className="kc-primary" disabled={busy} onClick={recalculate}>Neu berechnen</button>
          <button className="kc-secondary" onClick={openRules}>Regeln ändern</button>
        </div>
        <details className="kc-swap">
            <summary>Verein in eine andere Staffel tauschen</summary>
            <p className="kc-small">Wähle einen Tauschpartner für {home.name}. Beide Staffeln behalten 20 Teams.</p>
            <select aria-label="Tauschpartner" value={target??''} onChange={e=>setTarget(e.target.value===''?null:+e.target.value)}>
              <option value="">Tauschpartner wählen</option>
              {groups.map((g,k)=>k===index?null:<optgroup key={k} label={directions[k]}>{sorted(g).map(i=><option value={i} key={i}>{directions[k]} · {teams[i].name}</option>)}</optgroup>)}
            </select>
            <div className="kc-flex"><button className="kc-secondary" disabled={busy||target===null||current.includes(target)} onClick={()=>{
              const to=report.membership[target]
              swap(fan,target);setTarget(null);if(filter!==-1)setFilter(to)
            }}>Tauschen</button>
            {hasUndo&&<button className="kc-text" onClick={()=>{undo();setTarget(null);setFilter(-1)}}>Rückgängig</button>}</div>
          </details>
          <div className="kc-flex"><h3>Staffel {directions[index]}</h3><span className="kc-small">20 Teams · {report.seconds[index]} Zweite</span></div>
          <ol className="kc-list" key={index}>{sorted(current).map(i=><li key={i}>
            <button aria-pressed={i===fan} onClick={()=>choose(i)}><Crest id={i}/><span>{teams[i].name}</span>
              <small>{leagues[teams[i].league].name.replace('Regionalliga ','RL ')} · {teams[i].rank}.</small></button>
          </li>)}</ol>
        </>}
      </section>
    </div>
    <Check result={result} report={report}/>
    <p className="kc-foot">Stadien und Wappen · <External href="https://www.europlan-online.de/">Europlan</External> &nbsp; {road&&<>Straßen · <External href="https://project-osrm.org/">OSRM</External> &nbsp;</>} Geodaten · <External href="https://www.openstreetmap.org/copyright">© OpenStreetMap-Mitwirkende (ODbL)</External></p>
  </>
}

