'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import DestinationCover from '../../components/DestinationCover';
import LoadingIndicator from '../../components/LoadingIndicator';

const RED='#b02a20',ORANGE='#f27c22',TEAL='#087f82';
const LINE_COLORS={Transavia:'#12984b',Ryanair:RED,easyJet:ORANGE,Eurowings:'#673AB7',Volotea:'#15935B',Vueling:'#E5B721','Wizz Air':'#D21C86',Pegasus:'#F6B51C',AJet:'#2373BE'};
const fitsMonth=(r,month)=>Boolean(r[4]&&r[5]&&r[4]<=month+'-31'&&r[5]>=month+'-01');
const formatDate=date=>{if(!date)return '';const [year,mon,day]=date.split('-');return day+'.'+mon+'.'+year};
const WEEKDAYS=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const AIRLINES={Pegasus:{url:'https://www.flypgs.com/en/route-map',status:'active'},AJet:{url:'https://ajet.com/en/flights',status:'active'},'Wizz Air':{url:'https://wizzair.com/',status:'active'},Ryanair:{url:'https://www.ryanair.com/gb/en/flights',status:'active'},easyJet:{url:'https://www.easyjet.com/en/routemap',status:'active'},Transavia:{url:'https://www.transavia.com/destinations/en-nl',status:'active'},Vueling:{url:'https://www.vueling.com/en/deals-destination-map',status:'active'},Volotea:{url:'https://www.volotea.com/en/destinations/',status:'active'},Eurowings:{url:'https://www.eurowings.com/de/entdecken/reiseziele/flugplan.html',status:'active'}};
const monthOptions=()=>{const d=new Date();return Array.from({length:12},(_,i)=>{const a=new Date(d.getFullYear(),d.getMonth()+i,1);return {value:a.getFullYear()+'-'+String(a.getMonth()+1).padStart(2,'0'),label:a.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}})};
const verifiedDaysKey=(r,month)=>r[0]+'-'+r[1]+'-'+month;
const COUNTRY_NAMES={DE:'Deutschland',AT:'Österreich',CH:'Schweiz',BE:'Belgien',LU:'Luxemburg',NL:'Niederlande'};
const priority=['DE','NL','BE','LU','AT','CH'];
const intlNames=typeof Intl!=='undefined'&&Intl.DisplayNames?new Intl.DisplayNames(['de'],{type:'region'}):null;
const countryName=code=>{if(!code)return 'Land nicht angegeben';try{return COUNTRY_NAMES[code]||intlNames?.of(code)||code}catch{return code}};
const airlineSource=Object.fromEntries(Object.entries(AIRLINES).map(([key,v])=>[key,v.url]));
const targetMatches=(code,selection,data)=>selection.startsWith('country:')?data.airports[code]?.[3]===selection.slice(8):code===selection;
function NetworkMap({data,selected,mode,airline,country,query,season,weekday,month,windowFilter,scheduleCache,scheduleReady,onSelect}){
 const el=useRef(null),mapRef=useRef(null),lines=useRef([]),markers=useRef([]),pick=useRef(onSelect);
 const [ready,setReady]=useState(false);
 const destinationCodes=useMemo(()=>data?[...new Set(data.routes.map(r=>r[1]))].sort():[],[data]);
 pick.current=onSelect;
 useEffect(()=>{
  if(!data?.routes?.length)return;
  let cancelled=false,interval=null;
  const init=()=>{
   if(cancelled||mapRef.current||!el.current||!window.L)return;
   const L=window.L;
   const map=L.map(el.current,{scrollWheelZoom:false,preferCanvas:true,zoomControl:true}).setView([46.5,9],4);
   mapRef.current=map;
   L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:12,attribution:'© OpenStreetMap-Mitwirkende'}).addTo(map);
   const renderer=L.canvas();
   for(let i=0;i<data.routes.length;i++){
    const r=data.routes[i],a=data.airports[r[0]],b=data.airports[r[1]];
    if(!a||!b)continue;
    const line=L.polyline([[a[0],a[1]],[b[0],b[1]]],{renderer,color:'#b9b9b9',opacity:.12,weight:1.3,interactive:false}).addTo(map);
    lines.current.push({r,line});
   }
   // Abflughäfen sind bewusst schwarze Quadrate, Ziele türkisfarbene Kreise.
   // Jeder Flughafen kann beide Rollen haben. Die aktive Ansicht steuert, welcher Markertyp klickbar ist.
   const mk=(code,kind)=>{
    const a=data.airports[code];if(!a)return;
    const marker=L.marker([a[0],a[1]],{
     icon:L.divIcon({className:kind==='origin'?'ghf-origin-icon':'ghf-dest-icon',html:'<span></span>',iconSize:[18,18],iconAnchor:[9,9]}),
     keyboard:true,
     zIndexOffset:kind==='origin'?200:50
    }).addTo(map);
    marker.bindTooltip((kind==='origin'?'Abflug: ':'Ziel: ')+a[2]+' ('+code+')');
    marker.on('click',()=>pick.current(code,kind));
    markers.current.push({code,kind,marker});
   };
   data.origins.forEach(code=>mk(code,'origin'));
   destinationCodes.forEach(code=>mk(code,'destination'));
   map.fitBounds([[29,-18],[57,38]],{padding:[15,15]});
   setReady(true);setTimeout(()=>{if(!cancelled)map.invalidateSize()},200);
  };
  if(!document.querySelector('link[data-tandem-leaflet]')){
   const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';css.dataset.tandemLeaflet='1';document.head.appendChild(css);
  }
  let script=document.querySelector('script[data-tandem-leaflet]');
  if(!script){
   script=document.createElement('script');script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
   script.dataset.tandemLeaflet='1';document.body.appendChild(script);
  }
  script.addEventListener('load',init);
  if(window.L)init();
  interval=setInterval(()=>{if(window.L){clearInterval(interval);init()}},250);
  return ()=>{cancelled=true;clearInterval(interval);script?.removeEventListener('load',init);mapRef.current?.remove();mapRef.current=null;lines.current=[];markers.current=[];setReady(false)};
 },[data,destinationCodes]);
 useEffect(()=>{
  if(!ready)return;
  const q=query.trim().toLocaleLowerCase('de');
  for(const {r,line} of lines.current){
   const otherCode=mode==='outbound'?r[1]:r[0],other=data.airports[otherCode];
   const dayMatch=weekday==='ALL'||(scheduleReady&&r[2]==='Ryanair'&&Array.isArray(scheduleCache[verifiedDaysKey(r,month)])&&scheduleCache[verifiedDaysKey(r,month)].includes(Number(weekday)));
   const highlighted=(mode==='outbound'?r[0]===selected:targetMatches(r[1],selected,data))&&
    (airline==='ALL'||r[2]===airline)&&
    (country==='ALL'||other?.[3]===country)&&
    (season==='ALL'||r[3]===1)&&(windowFilter==='ALL'||fitsMonth(r,month))&&dayMatch&&
    (!q||otherCode.toLowerCase().includes(q)||other?.[2].toLocaleLowerCase('de').includes(q));
   line.setStyle({color:highlighted?(LINE_COLORS[r[2]]||ORANGE):'#b8b8b8',weight:highlighted?3.5:1.2,opacity:highlighted?.94:.08});
   if(highlighted)line.bringToFront();
  }
  for(const {code,kind,marker} of markers.current){
   const activeKind=mode==='outbound'?'origin':'destination';
   marker.setOpacity(kind===activeKind?1:.24);
   marker.setZIndexOffset(kind===activeKind?500:0);
   const node=marker.getElement();
   if(node){
    node.classList.toggle('ghf-marker-selected',kind===activeKind&&(mode==='inbound'?targetMatches(code,selected,data):code===selected));
    node.classList.toggle('ghf-marker-passive',kind!==activeKind);
    node.style.pointerEvents=kind===activeKind?'auto':'none';
   }
  }
 },[ready,data,selected,mode,airline,country,query,season,weekday,month,windowFilter,scheduleCache,scheduleReady]);
 return <div ref={el} className="ghf-map" aria-label="Interaktive Landkarte: schwarze Quadrate für Abflughäfen, türkise Kreise für Ziele. Je nach Suchrichtung sind Flughäfen anklickbar." role="region"/>;
}
export default function FlugfinderClient({network,background}){
 const data=network?.routes?.length?network:null;
 const origins=data?.origins||[];
 const [mode,setMode]=useState('outbound');
 const [selectedOrigin,setSelectedOrigin]=useState('NUE');
 const [selectedTarget,setSelectedTarget]=useState('MAN');
 const [airline,setAirline]=useState('ALL'),[country,setCountry]=useState('ALL'),[query,setQuery]=useState('');
 const [season,setSeason]=useState('ALL');
 const [windowFilter,setWindowFilter]=useState('ALL');
 const [weekday,setWeekday]=useState('ALL');
 const [month,setMonth]=useState(()=>monthOptions()[0].value);
 const [scheduleCache,setScheduleCache]=useState({});
 const [scheduleStatus,setScheduleStatus]=useState('idle');
 const months=useMemo(monthOptions,[]);
 const routeCount=useMemo(()=>{
  const counts={};
  if(data)for(const r of data.routes)counts[r[0]]=(counts[r[0]]||0)+1;
  return counts;
 },[data]);
 const destinationCodes=useMemo(()=>data?[...new Set(data.routes.map(r=>r[1]))].filter(c=>data.airports[c]).sort((a,b)=>data.airports[a][2].localeCompare(data.airports[b][2],'de')):[],[data]);
 const destinationCount=useMemo(()=>{
  const counts={};
  if(data)for(const r of data.routes)counts[r[1]]=(counts[r[1]]||0)+1;
  return counts;
 },[data]);
 const origin=origins.includes(selectedOrigin)?selectedOrigin:origins[0]||'';
 const target=destinationCodes.includes(selectedTarget)||(selectedTarget.startsWith('country:')&&destinationCodes.some(code=>targetMatches(code,selectedTarget,data)))?selectedTarget:destinationCodes[0]||'';
 const selected=mode==='outbound'?origin:target;
 const selectedLabel=selected.startsWith('country:')?countryName(selected.slice(8)):data?.airports[selected]?.[2];
 const swapMode=next=>{setMode(next);setCountry('ALL');setQuery('')};
 const handleMapPick=(code,kind)=>{
  if(mode==='outbound'&&kind==='origin')setSelectedOrigin(code);
  if(mode==='inbound'&&kind==='destination')setSelectedTarget(code);
 };
 const baseVisible=useMemo(()=>{
  if(!data)return[];
  const q=query.trim().toLocaleLowerCase('de');
  const otherIndex=mode==='outbound'?1:0;
  return data.routes.filter(r=>(mode==='outbound'?r[0]===origin:targetMatches(r[1],target,data))&&
   (airline==='ALL'||r[2]===airline)&&
   (country==='ALL'||data.airports[r[otherIndex]]?.[3]===country)&&
   (season==='ALL'||r[3]===1)&&
   (windowFilter==='ALL'||fitsMonth(r,month))&&
   (!q||r[otherIndex].toLowerCase().includes(q)||data.airports[r[otherIndex]]?.[2].toLocaleLowerCase('de').includes(q)))
   .sort((a,b)=>(data.airports[a[otherIndex]]?.[2]||a[otherIndex]).localeCompare(data.airports[b[otherIndex]]?.[2]||b[otherIndex],'de'));
 },[data,mode,origin,target,airline,country,query,season,windowFilter,month]);
 useEffect(()=>{
  if(weekday==='ALL'){setScheduleStatus('idle');return;}
  let cancelled=false;
  const ry=baseVisible.filter(r=>r[2]==='Ryanair');
  const missing=ry.filter(r=>!(verifiedDaysKey(r,month) in scheduleCache));
  if(!missing.length){setScheduleStatus('ready');return;}
  setScheduleStatus('loading');
  (async()=>{
   const fetched={};
   let cursor=0;
   async function worker(){
    while(cursor<missing.length&&!cancelled){
     const r=missing[cursor++],key=verifiedDaysKey(r,month);
     try{
      const response=await fetch('/api/flugfinder/ryanair-timetable?from='+r[0]+'&to='+r[1]+'&month='+month);
      if(!response.ok)throw Error('Timetable HTTP '+response.status);
      const schedule=await response.json();
      fetched[key]=Array.isArray(schedule.days)?[...new Set(schedule.days.map(d=>d.weekday).filter(d=>Number.isInteger(d)&&d>=0&&d<=6))]:null;
     }catch{fetched[key]=null}
    }
   }
   await Promise.all(Array.from({length:Math.min(6,missing.length)},()=>worker()));
   if(!cancelled){setScheduleCache(old=>({...old,...fetched}));setScheduleStatus('ready');}
  })();
  return()=>{cancelled=true};
 // Cache is intentionally omitted: adding results during this request must not restart it.
 },[weekday,month,baseVisible]);
 const scheduleReady=weekday==='ALL'||scheduleStatus==='ready';
 const visible=useMemo(()=>{
  if(weekday==='ALL'||!scheduleReady)return baseVisible;
  return baseVisible.filter(r=>r[2]==='Ryanair'&&Array.isArray(scheduleCache[verifiedDaysKey(r,month)])&&scheduleCache[verifiedDaysKey(r,month)].includes(Number(weekday)));
 },[baseVisible,weekday,month,scheduleCache,scheduleReady]);
 const unknownDays=weekday==='ALL'?0:baseVisible.filter(r=>r[2]!=='Ryanair'||(scheduleReady&&scheduleCache[verifiedDaysKey(r,month)]===null)).length;
 const countries=useMemo(()=>data?[...new Set(data.routes.map(r=>data.airports[r[mode==='outbound'?1:0]]?.[3]).filter(Boolean))].sort((a,b)=>countryName(a).localeCompare(countryName(b),'de')):[],[data,mode]);
 const groups=useMemo(()=>priority.map(code=>({code,list:origins.filter(i=>data?.airports[i]?.[3]===code)})),[data,origins]);
 const targetGroups=useMemo(()=>{
  if(!data)return[];
  const cs=[...new Set(destinationCodes.map(code=>data.airports[code][3]))].sort((a,b)=>countryName(a).localeCompare(countryName(b),'de'));
  return cs.map(code=>({code,list:destinationCodes.filter(i=>data.airports[i][3]===code)}));
 },[data,destinationCodes]);
 const date=data?.generatedAt?new Date(data.generatedAt).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
 return <><Header/><main className="ghf">
  <DestinationCover variant="flight" background={background} eyebrow="TANDEMHOPPER / GROUNDHOPPING-TOOL" title="FLUGFINDER" accent="FÜR HOPPER." description="Welche Direktflüge gibt es ab deinem Flughafen? Oder finde heraus, von wo du dein Reiseziel erreichst. Billigflugstrecken ab Deutschland, Österreich, der Schweiz und Benelux." target="flug-suche" action="ZUM FLUGFINDER">
    <div className="destination-cover-tags">{data?<><span>{data.routes.length.toLocaleString('de-DE')} STRECKEN</span><span>{origins.length} ABFLUGHÄFEN</span><span>STAND {date}</span></>:<span>STRECKENDATEN NICHT VERFÜGBAR</span>}</div>
    <p className="destination-cover-note">Die Daten wachsen laufend. Keine Preis- oder Buchungssuche.</p>
  </DestinationCover>
  <div id="flug-suche" className="ghf-tool-start destination-tool">
   <div className="destination-section-heading"><p className="eyebrow">DEINE NÄCHSTE TOUR</p><h2>FLÜGE FINDEN</h2><p>Abflughafen oder Ziel wählen. Die Karte und die Ergebnisse passen sich deinen Filtern an.</p></div>
  </div>
  {!data?<div className="ghf-error">Die Flugroutendaten stehen gerade nicht zur Verfügung. Bitte versuche es erneut.</div>:
  <section className="ghf-workspace ghf-wide-workspace" aria-label="Interaktiver Flugfinder">
   <div className="ghf-panel ghf-filters">
    <div className="ghf-mode-toggle" role="group" aria-label="Suchrichtung auswählen">
     <button type="button" className={mode==='outbound'?'ghf-mode-active':''} aria-pressed={mode==='outbound'} onClick={()=>swapMode('outbound')}>↗ Abflug suchen</button>
     <button type="button" className={mode==='inbound'?'ghf-mode-active':''} aria-pressed={mode==='inbound'} onClick={()=>swapMode('inbound')}>↙ Ziel suchen</button>
    </div>
<div className="ghf-filter-grid"><div className="ghf-field">    {mode==='outbound'?<>
     <label htmlFor="gh-origin">Von welchem Flughafen möchtest du starten?</label>
     <select id="gh-origin" value={origin} onChange={e=>setSelectedOrigin(e.target.value)}>
      {groups.map(g=><optgroup key={g.code} label={countryName(g.code)}>{g.list.map(code=><option key={code} value={code}>{data.airports[code][2]} ({code}) · {routeCount[code]||0}</option>)}</optgroup>)}
     </select>
    </>:<>
     <label htmlFor="gh-target">Zielland oder Flughafen</label>
     <select id="gh-target" value={target} onChange={e=>setSelectedTarget(e.target.value)}>
      {targetGroups.map(g=><optgroup key={g.code} label={countryName(g.code)}><option value={'country:'+g.code}>Ganzes Land: {countryName(g.code)}</option>{g.list.map(code=><option key={code} value={code}>{data.airports[code][2]} ({code}) · {destinationCount[code]||0}</option>)}</optgroup>)}
     </select>
     <p className="ghf-hint">Türkise Kreise auf der Karte sind Zielflughäfen. Klicke einen an, um mögliche Abflughäfen zu entdecken.</p>
    </>}
</div>
<div className="ghf-field">    <label htmlFor="gh-airline">Airline</label>
    <select id="gh-airline" value={airline} onChange={e=>setAirline(e.target.value)}>
     <option value="ALL">Alle erfassten Airlines</option>
     {Object.keys(AIRLINES).map(name=><option key={name} value={name} disabled={!data.routes.some(r=>r[2]===name)}>{name}{!data.routes.some(r=>r[2]===name)?' · Daten folgen':''}</option>)}
    </select>
    <details className="ghf-source-note"><summary>Stand der Airline-Daten</summary><p>Eurowings und Volotea stammen aus einem geprüften Partner-Teilnetz. Bei Vueling sind sechs direkte Barcelona-Strecken erfasst. Wizz Air umfasst ein wachsendes, aber unvollständiges Teilnetz. Pegasus und AJet sind mit den ersten offiziell belegten Nonstopstrecken ergänzt. Für mehrere Airlines fehlen weiterhin Flugtage und vollständige Saisonangaben. Transavia ist zunächst mit ausgewählten Direktstrecken ab Eindhoven vertreten.</p></details>
</div>
<div className="ghf-field">    <label htmlFor="gh-country">{mode==='outbound'?'Zielland':'Abflugland'}</label>
    <select id="gh-country" value={country} onChange={e=>setCountry(e.target.value)}><option value="ALL">Alle Länder</option>{countries.map(code=><option key={code} value={code}>{countryName(code)}</option>)}</select>
</div>
<div className="ghf-field">    <label htmlFor="gh-query">{mode==='outbound'?'Zielort oder Flughafen-Code':'Abflugort oder Flughafen-Code'}</label>
    <input id="gh-query" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={mode==='outbound'?'z. B. Manchester, Bari, RBA':'z. B. Düsseldorf, Berlin, EIN'}/>
</div></div><details className="ghf-advanced"><summary>REISEZEIT & WEITERE FILTER <span aria-hidden="true">+</span></summary><div className="ghf-filter-grid"><div className="ghf-field">    <label htmlFor="gh-season">Saisonstatus</label>
    <select id="gh-season" value={season} onChange={e=>setSeason(e.target.value)}>
     <option value="ALL">Alle erfassten Strecken</option>
     <option value="marked">Nur als saisonal gemeldete Strecken</option>
    </select>
    <p className="ghf-hint ghf-hint-muted">Nicht als saisonal markiert bedeutet nicht automatisch ganzjährig. Die konkreten Flugtage sind entscheidend.</p>
</div>
<div className="ghf-field">    <label htmlFor="gh-month">Reisemonat</label>
    <select id="gh-month" value={month} onChange={e=>setMonth(e.target.value)}>{months.map(m=><option value={m.value} key={m.value}>{m.label}</option>)}</select>
</div>
<div className="ghf-field">    <label htmlFor="gh-period">Quellenbestätigter Zeitraum</label>
    <select id="gh-period" value={windowFilter} onChange={e=>{setWindowFilter(e.target.value);if(e.target.value==='VERIFIED')setWeekday('ALL')}}>
     <option value="ALL">Alle Strecken (Zeitraum teilweise ungeprüft)</option>
     <option value="VERIFIED">Nur Strecken mit bestätigtem Zeitfenster im gewählten Monat</option>
    </select>
    <p className="ghf-hint ghf-hint-muted">Der strenge Monatsfilter berücksichtigt Eurowings, Volotea und Wizz-Air-Routen mit veröffentlichten Saisonzeiträumen. Alle Strecken ohne solchen Zeitraum werden dabei ausgeblendet – nicht als gestrichen bewertet. Auch ein bestätigter Monat garantiert keinen Flug am gewünschten Tag.</p>
</div>
<div className="ghf-field">    <label htmlFor="gh-weekday">Wochentag (nur mit geprüftem Flugplan)</label>
    <select id="gh-weekday" value={weekday} onChange={e=>{setWeekday(e.target.value);if(e.target.value!=='ALL')setWindowFilter('ALL')}}>
     <option value="ALL">Alle Wochentage / Flugtage nicht filtern</option>
     {WEEKDAYS.map((day,i)=><option value={String(i)} key={day}>{day}</option>)}
    </select>
    {weekday!=='ALL'&&<div className="ghf-timetable-notice" role="status">
     {scheduleStatus==='loading'?'Ryanair-Flugpläne werden für '+months.find(m=>m.value===month)?.label+' geprüft …':
      'Nur bestätigte Ryanair-Flüge am '+WEEKDAYS[Number(weekday)]+' im gewählten Monat werden angezeigt.'}
     {unknownDays>0&&scheduleReady?' '+unknownDays+' Strecken ohne überprüfbare Flugtage sind bewusst nicht in diesen Ergebnissen enthalten.':''}
     <span>easyJet und weitere Airlines erhalten erst einen Wochentagsfilter, sobald verlässliche Flugpläne verfügbar sind.</span>
    </div>}
</div></div></details></div>
   <div className="ghf-mapcol"><div className="ghf-maphead"><b>STRECKENKARTE</b><span>{scheduleReady?visible.length+" Verbindungen": "Flugtage werden geprüft …"} · Direktflüge, keine tatsächlichen Flugwege</span></div>
    <NetworkMap data={data} selected={selected} mode={mode} airline={airline} country={country} query={query} season={season} weekday={weekday} month={month} windowFilter={windowFilter} scheduleCache={scheduleCache} scheduleReady={scheduleReady} onSelect={handleMapPick}/>
    <div className="ghf-legend">
     <span><i className="ghf-legend-origin"/> Abflughafen</span><span><i className="ghf-legend-target"/> Zielflughafen</span>
     <span><i className="ghf-legend-line" style={{background:RED}}/> Ryanair</span><span><i className="ghf-legend-line" style={{background:ORANGE}}/> easyJet</span>
     <span><i className="ghf-legend-line" style={{background:LINE_COLORS.Transavia}}/> Transavia</span><span><i className="ghf-legend-line" style={{background:LINE_COLORS.Eurowings}}/> Eurowings</span>
     <span><i className="ghf-legend-line" style={{background:LINE_COLORS.Volotea}}/> Volotea</span><span><i className="ghf-legend-line" style={{background:LINE_COLORS.Vueling}}/> Vueling</span><span><i className="ghf-legend-line" style={{background:LINE_COLORS["Wizz Air"]}}/> Wizz Air</span><span><i className="ghf-legend-line" style={{background:LINE_COLORS.Pegasus}}/> Pegasus</span><span><i className="ghf-legend-line" style={{background:LINE_COLORS.AJet}}/> AJet</span>
     <small>Karte: © OpenStreetMap-Mitwirkende · Flughafenpositionen: OurAirports</small>
    </div>
   </div>
   <div className="ghf-panel ghf-results">    <div className="ghf-count"><strong>{weekday!=='ALL'&&!scheduleReady?'…':visible.length} {visible.length===1?'Verbindung':'Verbindungen'}</strong><span>{mode==='outbound'?'ab ':'nach '}{selectedLabel}</span></div>
    <div className="ghf-list">
     {weekday!=='ALL'&&!scheduleReady&&<LoadingIndicator compact label="Flugtage werden geprüft …"/>}
     {scheduleReady&&visible.map((r,i)=>{
      const otherCode=mode==='outbound'?r[1]:r[0],other=data.airports[otherCode];
      const routeEvidence=['Transavia','Vueling','Wizz Air','Pegasus','AJet'].includes(r[2])?data.additionalSources?.find(x=>x.from===r[0]&&x.to===r[1]&&x.airline===r[2]):null;
      const url=routeEvidence?.sourceUrl||(r[2]==='easyJet'?airlineSource.easyJet+'?rmo='+r[0]:(airlineSource[r[2]]||airlineSource.Ryanair));
      return <a className="ghf-card" href={url} target="_blank" rel="noopener noreferrer" key={r.join('-')+'-'+i}>
       <span className="ghf-airline" style={{color:LINE_COLORS[r[2]]||ORANGE}}>{r[2]}</span>
       <strong>{other?.[2]||otherCode} <small>{otherCode}</small>{mode==='inbound'&&target.startsWith('country:')&&<span className="ghf-route-destination"> → {data.airports[r[1]]?.[2]||r[1]} ({r[1]})</span>}</strong>
       <span className="ghf-country">{countryName(other?.[3])}{r[3]===1?' · Saisonal gemeldet':''}{weekday!=='ALL'&&r[2]==='Ryanair'?' · Flug am '+WEEKDAYS[Number(weekday)]+' im '+months.find(m=>m.value===month)?.label+' bestätigt':''}</span>
       {r[4]&&r[5]&&<span className="ghf-country">{r[2]==='Wizz Air'?'Zeitraum laut Flughafen-Flugplänen':'Quellenbestätigter Angebotszeitraum'}: {formatDate(r[4])} – {formatDate(r[5])}. Einzelne Flugtage bitte prüfen.</span>}
       {routeEvidence?.additionalSourceUrl&&<span className="ghf-country">Auch im offiziellen Sommerflugplan 2027 nachgewiesen · Quelle: Winter- und Sommerflugplan</span>}
       <em>{routeEvidence?'Quellennachweis ansehen ↗':'Strecke bei der Airline prüfen ↗'}</em>
      </a>
     })}
     {scheduleReady&&!visible.length&&<p className="ghf-empty">Für diese Auswahl und diese Filter sind im erfassten Streckennetz keine Direktverbindungen aufgeführt. Das ist keine Aussage über Verbindungen an einem konkreten Reisetag.</p>}
    </div>
   </div>
  </section>}
  <section className="ghf-footer">
   <h2>WICHTIG VOR DER BUCHUNG</h2>
   <p>Beim Wochentagsfilter prüft der Flugfinder Ryanairs veröffentlichten Monatsflugplan. Eine veröffentlichte Flugzeit ist keine Buchungs- oder Preisgarantie. Für easyJet, Eurowings, Volotea, Vueling, Wizz Air, Pegasus und AJet ist diese genaue Prüfung noch nicht verfügbar.</p>
   <p>Die Karte zeigt Strecken, die in den offiziellen Netzübersichten der Airlines geführt werden – keine live geprüften Flugtage, Preise oder freie Sitzplätze. Saisonale Verbindungen sind möglicherweise nur für Teile des Jahres buchbar. easyJet stellt in der verwendeten Streckenübersicht keine durchgehenden Saisondaten bereit; dort verzichten wir bewusst auf die Kennzeichnung „ganzjährig“.</p>
   <p>Die Hauptdaten stammen aus den Streckennetzen von <a href={airlineSource.Ryanair} target="_blank" rel="noopener noreferrer">Ryanair</a> und <a href={airlineSource.easyJet} target="_blank" rel="noopener noreferrer">easyJet</a>. Die zusätzlich erfassten Eurowings- und Volotea-Verbindungen stammen aus einer <a href="https://json.volotea.com/dist/stations/stations.json" target="_blank" rel="noopener noreferrer">öffentlich angezeigten Volotea-Partnerübersicht</a> (Stand: 09.12.2026), die Direktflüge und Angebotsfenster benennt. Insbesondere Eurowings ist nur teilweise abgedeckt. Vueling umfasst bisher sechs offiziell bestätigte Direktstrecken nach Barcelona. Wizz Air umfasst neue Verbindungen aus offiziellen Airline- und Flughafenmeldungen, darunter die Memminger <a href="https://www.memmingen-airport.com/wp-content/uploads/2026/11/Winterziele-2026_2027-1.pdf" target="_blank" rel="noopener noreferrer">Winterflugziele 2026/27</a> und den <a href="https://www.memmingen-airport.com/wp-content/uploads/2026/11/Sommerziele-2027-1.pdf" target="_blank" rel="noopener noreferrer">Sommerflugplan 2027</a> sowie den <a href="https://www.airport-nuernberg.de/de/winterflugplan-2026-27" target="_blank" rel="noopener noreferrer">Nürnberger Winterflugplan</a>. Die Wizz-Air-Gesellschaften werden gemeinsam dargestellt; beide Teilnetze sind unvollständig. Der strenge Monatsfilter berücksichtigt die datierten Wizz-Air-Saisonverbindungen; der Wochentagsfilter bleibt auf Ryanair beschränkt. Die Angaben sind weder ein vollständiger Flugplan noch eine Garantie für buchbare Sitzplätze. Flughafenkoordinaten: <a href="https://ourairports.com/data/" target="_blank" rel="noopener noreferrer">OurAirports</a>.</p>
   <h2>NOCH MEHR FÜR GROUNDHOPPER</h2><p>Als Nächstes sollen eine Umkreissuche und die Verknüpfung mit Spielterminen folgen. Bis dahin findest du weitere Reiseinformationen im <a href="/laender">Länderkompass</a> und Fußballtermine bei unseren <a href="/kalender">Spieltipps</a>.</p>
  </section>
 </main><Footer/>
 <style>{` .ghf{background:#fbfaf7;color:#191919;min-height:75vh}.ghf-hero{max-width:var(--site-page-max);padding:70px var(--site-page-gutter) 48px;margin:auto}.ghf-eyebrow{font:800 13px Inter,Arial,sans-serif;letter-spacing:.11em;color:#b02a20}.ghf-hero h1{font:900 clamp(59px,7vw,118px)/.87 'Barlow Condensed',Impact,sans-serif;margin:26px 0}.ghf-hero h1 span{color:#b02a20}.ghf-hero>p{max-width:930px;font:500 clamp(18px,2vw,24px)/1.5 Inter,Arial,sans-serif}.ghf-meta{display:flex;flex-wrap:wrap;gap:12px;align-items:center;font:500 13px Inter,Arial,sans-serif;color:#666;margin-top:30px}.ghf-meta b{color:#222}.ghf-explainer{width:calc(100% - 2 * var(--site-page-gutter));max-width:calc(var(--site-page-max) - 2 * var(--site-page-gutter));margin-inline:auto;background:#efece5;padding:20px;font:500 14px/1.6 Inter,Arial,sans-serif}.ghf-explainer b{color:#b02a20}.ghf-error{padding:80px;text-align:center}.ghf-workspace{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(335px,.85fr);max-width:var(--site-page-max);margin:auto;padding:36px var(--site-page-gutter) 65px;gap:0}.ghf-mapcol,.ghf-panel{background:white;border:1px solid #d5d5d5;min-width:0}.ghf-panel{border-left:0;padding:24px}.ghf-maphead{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:17px;font:800 13px Inter,Arial,sans-serif}.ghf-maphead span{font:500 12px Inter,Arial,sans-serif;color:#858585}.ghf-map{height:670px;background:#e6e9e9}.ghf-legend{display:flex;flex-wrap:wrap;gap:16px;padding:14px;font:700 12px Inter,Arial,sans-serif}.ghf-legend span{display:flex;gap:6px;align-items:center}.ghf-legend i{width:24px;height:3px;display:inline-block}.ghf-legend small{font:400 11px/1.5 Inter,Arial,sans-serif;color:#888}.ghf-panel h2,.ghf-footer h2{font:900 37px/1.1 'Barlow Condensed',Impact,sans-serif;margin:0 0 16px}.ghf-panel label{display:block;font:800 12px Inter,Arial,sans-serif;margin:15px 0 7px}.ghf-panel select,.ghf-panel input{padding:12px;width:100%;border:1px solid #c9c9c9;border-radius:0;background:#fff;color:#161616;font:500 14px Inter,Arial,sans-serif;min-height:45px}.ghf-count{display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:2px solid #222;margin-top:24px;padding-top:15px}.ghf-count strong{font:900 23px 'Barlow Condensed',Impact,sans-serif}.ghf-count span{font:500 12px Inter,Arial,sans-serif;color:#666}.ghf-list{overflow-y:auto;max-height:420px;scrollbar-color:#bbb transparent}.ghf-card{display:block;border-bottom:1px solid #e2e2e2;padding:15px 3px;text-decoration:none;color:inherit}.ghf-card:hover{background:#fbf6f1}.ghf-airline{font:800 11px Inter,Arial,sans-serif}.ghf-card strong{display:block;font:800 26px 'Barlow Condensed',Impact,sans-serif;margin:4px 0}.ghf-card strong small{font:600 11px Inter,Arial,sans-serif;color:#888}.ghf-country{display:block;color:#777;font:500 12px Inter,Arial,sans-serif}.ghf-card em{display:block;font:700 11px Inter,Arial,sans-serif;color:#b02a20;font-style:normal;margin-top:8px}.ghf-empty{font:400 14px/1.6 Inter,Arial,sans-serif;color:#666;padding:15px 2px}.ghf-footer{max-width:var(--site-page-max);margin:auto;padding:25px var(--site-page-gutter) 95px}.ghf-footer h2{margin-top:30px}.ghf-footer p{max-width:var(--site-reading-max);font:400 17px/1.75 Inter,Arial,sans-serif}.ghf-footer a{color:#b02a20;font-weight:700}.ghf-mode-toggle{display:grid;grid-template-columns:1fr 1fr;border:1px solid #222;margin:16px 0 22px}.ghf-mode-toggle button{border:0;background:#fff;color:#252525;font:800 13px/1.3 Inter,Arial,sans-serif;padding:15px 8px;cursor:pointer;min-height:54px}.ghf-mode-toggle button+button{border-left:1px solid #222}.ghf-mode-toggle button.ghf-mode-active{background:#202020;color:#fff}.ghf-mode-toggle button:hover:not(.ghf-mode-active){background:#f0ece8}.ghf-hint{font:500 12px/1.5 Inter,Arial,sans-serif;color:#087f82;margin:9px 0 15px}.ghf-origin-icon,.ghf-dest-icon{background:transparent!important;border:0!important}.ghf-origin-icon span{display:block;width:14px;height:14px;background:#1a1b1c;border:2px solid #fff;box-shadow:0 1px 5px #0005;border-radius:2px;margin:2px}.ghf-dest-icon span{display:block;width:14px;height:14px;border:3px solid #087f82;background:#d8f6f1;border-radius:50%;box-shadow:0 1px 5px #0004;margin:2px}.ghf-marker-selected.ghf-origin-icon span{width:20px;height:20px;background:#b02a20;border-color:#fff;margin:-1px;box-shadow:0 0 0 3px #b02a2070,0 1px 6px #0006}.ghf-marker-selected.ghf-dest-icon span{width:22px;height:22px;border-width:5px;border-color:#087f82;background:#fff;margin:-2px;box-shadow:0 0 0 4px #087f8245,0 1px 8px #0005}.ghf-legend .ghf-legend-origin{width:13px;height:13px;background:#202020;border:1px solid #fff;border-radius:2px;box-shadow:0 0 0 1px #999}.ghf-legend .ghf-legend-target{width:14px;height:14px;background:#d8f6f1;border:3px solid #087f82;border-radius:50%}.ghf-legend .ghf-legend-line{width:24px;height:3px;border:0}.ghf-legend>span{white-space:nowrap} .ghf-hint-muted{color:#767676!important}.ghf-timetable-notice{margin:15px 0;padding:13px;border-left:3px solid #087f82;background:#e8f4f1;font:600 12px/1.6 Inter,Arial,sans-serif}.ghf-timetable-notice span{display:block;color:#576b66;font-weight:400;margin-top:8px} @media(max-width:980px){.ghf-workspace{grid-template-columns:1fr}.ghf-panel{border-left:1px solid #ddd;border-top:0}.ghf-map{height:490px}}@media(max-width:600px){.ghf-hero{padding:48px var(--site-page-gutter) 30px}.ghf-hero h1{font-size:58px}.ghf-workspace{padding:18px var(--site-page-gutter) 40px}.ghf-map{height:360px}.ghf-maphead{align-items:flex-start;flex-direction:column}.ghf-panel{padding:18px}.ghf-list{max-height:450px}} `}</style></>;
}
