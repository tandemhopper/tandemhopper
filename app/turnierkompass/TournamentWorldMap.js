'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {hostCode} from '../../lib/tournamentFlags.mjs'
import {dateLabel,selectEvents,yearRange} from '../../lib/tournamentModel.mjs'
import CountryFlag from './CountryFlag'

function groupHosts(events){
  const result=new Map()
  for(const event of events)for(const host of event.hosts||[]){
    const code=hostCode(host)||host.country
    if(!result.has(code))result.set(code,{host,events:[]})
    const group=result.get(code)
    if(!group.events.some(e=>e._id===event._id))group.events.push(event)
  }
  return [...result.entries()].sort(([,a],[,b])=>a.host.country.localeCompare(b.host.country,'de'))
}
export default function TournamentWorldMap({events,year,start,end,rangeValid,onCountry}){
  const [scope,setScope]=useState('year')
  const [selected,setSelected]=useState('')
  const [hovered,setHovered]=useState('')
  const [shapes,setShapes]=useState(null)
  const [failed,setFailed]=useState(false)
  const section=useRef(null)
  useEffect(()=>{
    let cancelled=false,observer
    const load=()=>{observer?.disconnect();fetch('/turnierkompass/world.json').then(r=>{if(!r.ok)throw Error('map');return r.json()}).then(data=>{if(!cancelled)setShapes(data)}).catch(()=>{if(!cancelled)setFailed(true)})}
    if('IntersectionObserver' in window&&section.current){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))load()},{rootMargin:'320px'});observer.observe(section.current)}else load()
    return()=>{cancelled=true;observer?.disconnect()}
  },[])
  const scopeEvents=useMemo(()=>{
    const dates=scope==='range'&&rangeValid?[start,end]:yearRange(year)
    const matching=selectEvents(events,...dates)
    return [...matching.dated,...matching.planned,...matching.unknown]
  },[events,year,start,end,scope,rangeValid])
  const hosts=useMemo(()=>groupHosts(scopeEvents),[scopeEvents])
  const byCode=useMemo(()=>new Map(hosts),[hosts])
  const activeCode=byCode.has(hovered)?hovered:byCode.has(selected)?selected:''
  const active=byCode.get(activeCode)
  const activeShapes=shapes?.filter(s=>byCode.has(s.code))||[]
  const mappedCount=activeShapes.length
  function select(code){setSelected(code);setHovered('')}
  function selectScope(value){setScope(value);setSelected('');setHovered('')}
  return <section ref={section} className="tc-panel tc-map-panel" aria-label="Weltkarte">
    <div className="tc-panel-title tc-map-title"><div><h2>WO WIRD GESPIELT?</h2><p>{hosts.length} {hosts.length===1?'Gastgeberland / Gebiet':'Gastgeberländer und Gebiete'} · {scope==='range'&&rangeValid?'Reisezeitraum':year}</p></div><div className="tc-view-switch" aria-label="Karten-Zeitraum"><button type="button" aria-pressed={scope==='year'} onClick={()=>selectScope('year')}>Jahr</button><button type="button" aria-pressed={scope==='range'} disabled={!rangeValid} onClick={()=>selectScope('range')}>Reisezeitraum</button></div></div>
    <div className="tc-map-layout">
      <div className="tc-map-body">
        <div className="tc-map-canvas">
          {shapes?<svg className="tc-world-svg" viewBox="0 0 1000 465" aria-label="Weltkarte mit markierten Gastgeberländern" role="group" onPointerLeave={()=>setHovered('')}>
            <g className="tc-map-land">{shapes.filter(s=>!s.code.startsWith('GB-')).map(s=><path key={s.code} d={s.path} fillRule="evenodd"/>)}</g>
            {activeShapes.map(s=>{
              const data=byCode.get(s.code)
              const isActive=activeCode===s.code
              return <g key={s.code} role="button" tabIndex={0} aria-label={data.host.country+' · '+data.events.length+(data.events.length===1?' Veranstaltung':' Veranstaltungen')} aria-pressed={isActive} className={'tc-map-country'+(isActive?' tc-map-country-active':'')} onPointerEnter={e=>{if(e.pointerType!=='touch')setHovered(s.code)}} onFocus={()=>setHovered(s.code)} onBlur={()=>setHovered('')} onClick={()=>select(s.code)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(s.code)}}}>
                <title>{data.host.country} · {data.events.length} {data.events.length===1?'Veranstaltung':'Veranstaltungen'}</title><path d={s.path} fillRule="evenodd"/>
                {s.area<650&&<><circle className="tc-map-hit" cx={s.point[0]} cy={s.point[1]} r="10"/><circle className="tc-map-marker" cx={s.point[0]} cy={s.point[1]} r={isActive?5.2:3.7}/></>}
              </g>
            })}
          </svg>:<div className="tc-map-placeholder" role="status">{failed?'Karte konnte nicht geladen werden. Die Länderauswahl funktioniert trotzdem.':'Weltkarte wird geladen …'}</div>}
        </div>
        <div className="tc-map-legend"><span><i/> Mit Veranstaltung</span><span className="tc-map-instruction">Land antippen oder mit der Maus darüberfahren.</span>{shapes&&mappedCount<hosts.length&&<span>{hosts.length-mappedCount} nur in der Länderauswahl</span>}</div>
      </div>
      <aside className="tc-map-side">
        <label className="tc-field tc-map-select"><span>Gastgeber auswählen</span><select value={activeCode} onChange={e=>select(e.target.value)}><option value="">Land wählen …</option>{hosts.map(([code,data])=><option key={code} value={code}>{data.host.country} ({data.events.length})</option>)}</select></label>
        {active?<div className="tc-map-info"><h3><CountryFlag host={active.host}/>{active.host.country}</h3><div className="tc-map-event-list">{active.events.map(event=><div key={event._id}><strong>{event.title}</strong><span>{dateLabel(event)}</span></div>)}</div><button className="tc-outline tc-map-show" type="button" onClick={()=>onCountry(active.host.country,scope)}>In der Übersicht anzeigen ↑</button></div>:<p className="tc-map-empty">{hosts.length?'Wähle ein Land aus, um die Turniere und Endspiele anzuzeigen.':'Für diese Auswahl sind keine Gastgeberländer bekannt.'}</p>}
      </aside>
    </div>
    <a className="tc-map-credit" href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Kartendaten: Natural Earth</a>
  </section>
}
