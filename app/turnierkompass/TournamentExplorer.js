'use client'

import {useMemo,useState} from 'react'
import Link from 'next/link'
import CountryFlag from './CountryFlag'
import TournamentWorldMap from './TournamentWorldMap'
import {
  MONTHS,REGIONS,EVENT_TYPES,COMPETITIONS,GENDERS,AGES,STATUSES,LEAGUE_STATUSES,
  labelFor,colorFor,dayIndex,shiftDate,monthRange,yearRange,validRange,overlaps,eventBounds,yearsFor,
  filterEvents,monthSummary,selectEvents,positionFor,axisTicks,shortDate,dateLabel,groupEventsByMonth
} from '../../lib/tournamentModel.mjs'

const EMPTY_FILTERS={search:'',region:'',country:'',category:''}

function SelectField({label,value,onChange,options}){
  return <label className="tc-field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}><option value="">Alle</option>{options.map(([key,title])=><option key={key} value={key}>{title}</option>)}</select></label>
}
function HostLabel({event}){
  return <span className="tc-hosts">{event.hosts?.length?event.hosts.map((host,i)=><span className="tc-host" key={host._key||host.country+'-'+i}><CountryFlag host={host}/><span>{host.country}</span></span>):<span>Gastgeber offen</span>}{event.city&&<span className="tc-host-city"> · {event.city}</span>}</span>
}
function Status({status}){
  return <span className={'tc-state tc-state-'+(status||'open')}>{labelFor(STATUSES,status,'Termin offen')}</span>
}
function ExternalLink({href,children}){
  if(typeof href!=='string'||!/^https?:\/\//i.test(href))return null
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<span aria-hidden="true"> ↗</span></a>
}
function TextBlock({title,children}){
  if(!children)return null
  return <div className="tc-detail-block"><h4>{title}</h4><p>{children}</p></div>
}
function EventDetails({event,state,onRetry}){
  if(!state||state.status==='loading')return <div className="tc-details" role="status">Details werden geladen …</div>
  if(state.status==='error')return <div className="tc-details" role="status">Details konnten nicht geladen werden. <button className="tc-text-button" type="button" onClick={onRetry}>Erneut versuchen</button></div>
  const data=state.data||{}
  const links=[['Offizielle Seite',data.officialUrl],['Spielplan',data.scheduleUrl],['Tickets',data.ticketUrl]].filter(([,url])=>typeof url==='string'&&/^https?:\/\//i.test(url))
  const guides=(data.hosts||[]).filter(host=>host.guideSlug&&/^[a-z0-9-]+$/.test(host.guideSlug))
  const sources=(data.sources||[]).filter(source=>source.url&&/^https?:\/\//i.test(source.url))
  const league=labelFor(LEAGUE_STATUSES,data.leagueStatus||'unknown','Noch nicht geprüft')
  return <div className="tc-details">
    <div className="tc-detail-meta"><span>{labelFor(COMPETITIONS,event.competition)} · {event.ageLabel||labelFor(AGES,event.ageGroup)} · {labelFor(GENDERS,event.gender)}</span>{data.lastChecked&&<span>Stand: {shortDate(data.lastChecked,true)}</span>}</div>
    <div className="tc-detail-grid">
      <TextBlock title="Darum lohnt sich die Reise">{data.description}</TextBlock>
      <TextBlock title="Stadien & Spielorte">{data.venues}</TextBlock>
      <div className="tc-detail-block"><h4>Paralleler Ligaspielbetrieb</h4><span className={'tc-league tc-league-'+(data.leagueStatus||'unknown')}>{league}</span>{data.leagueNotes&&<p>{data.leagueNotes}</p>}{data.leagueSourceUrl&&<ExternalLink href={data.leagueSourceUrl}>Quelle Ligaspielbetrieb</ExternalLink>}</div>
      <TextBlock title="Gut kombinierbar mit">{data.combinationNotes}</TextBlock>
      <TextBlock title="Tickets">{data.ticketNotes}</TextBlock>
      {guides.length>0&&<div className="tc-detail-block"><h4>Länderkompass</h4><div className="tc-detail-links">{guides.map(guide=><Link key={guide._key||guide.guideSlug} href={'/laender/'+guide.guideSlug} prefetch={false}>{guide.country} →</Link>)}</div></div>}
    </div>
    {(links.length>0||sources.length>0)&&<div className="tc-detail-links tc-detail-sources">{links.map(([label,href])=><ExternalLink href={href} key={label}>{label}</ExternalLink>)}{sources.map(source=><ExternalLink href={source.url} key={source._key||source.url}>{source.label||'Weitere Quelle'}</ExternalLink>)}</div>}
    {!data.description&&!data.venues&&!data.leagueNotes&&!data.combinationNotes&&!data.ticketNotes&&!links.length&&!sources.length&&!guides.length&&<p className="tc-detail-pending">Weitere Reiseinformationen ergänzen wir nach und nach.</p>}
  </div>
}
function logoSrc(url){
  if(typeof url!=='string'||!url.startsWith('https://cdn.sanity.io/images/'))return null
  return url.split('?')[0]+'?w=112&h=112&fit=max&auto=format'
}
function TournamentLogo({event}){
  const [failed,setFailed]=useState(false)
  const src=logoSrc(event.logoUrl)
  if(!src||failed)return null
  return <img className="tc-event-logo" src={src} width="52" height="52" alt="" loading="lazy" decoding="async" onError={()=>setFailed(true)}/>
}
function EventRow({event,start,end,open,onToggle,detail,onRetry,flexStart,flexEnd,unplaced=false,view='cards'}){
  const pos=positionFor(event,start,end)
  const bounds=eventBounds(event)
  const extra=bounds&&flexStart&&flexEnd&&!overlaps(...bounds,flexStart,flexEnd)
  return <article className={'tc-event'+(view==='cards'?' tc-event-card':'')+(open?' tc-event-open':'')} style={{'--event-color':colorFor(event.category)}}>
    <button className={'tc-event-button'+(unplaced?' tc-event-unplaced':'')} type="button" aria-expanded={open} aria-controls={'tc-detail-'+event._id} onClick={onToggle}>
      <div className="tc-event-label">
        <div className="tc-event-top"><span className="tc-event-date">{dateLabel(event)}{extra?' · flexibel':''}</span><Status status={event.dateStatus}/></div>
        <div className="tc-event-identity"><TournamentLogo event={event}/><strong>{event.title}</strong></div>
        <span className="tc-event-place"><HostLabel event={event}/></span>
        <span className="tc-event-type">{labelFor(EVENT_TYPES,event.category,'Veranstaltung')}</span>
      </div>
      {view==='timeline'&&!unplaced&&pos&&<div className="tc-track" aria-hidden="true">
        <span className="tc-track-base"/>
        {pos.point?<span className={'tc-point '+(event.dateStatus!=='confirmed'?'tc-point-open':'')} style={{left:(pos.left+pos.width/2)+'%'}}/>:<span className={'tc-bar '+(event.dateStatus!=='confirmed'?'tc-bar-open ':'')+(pos.continuesBefore?'tc-bar-before ':'')+(pos.continuesAfter?'tc-bar-after':'')} style={{left:pos.left+'%',width:pos.width+'%'}}/>}
      </div>}
      <span className="tc-more" aria-hidden="true">{open?'−':'+'}</span>
    </button>
    {open&&<div id={'tc-detail-'+event._id}><EventDetails event={event} state={detail} onRetry={onRetry}/></div>}
  </article>
}

export default function TournamentExplorer({events=[],available=true,today='2027-01-01'}){
  const currentYear=Number(today.slice(0,4))
  const currentMonth=Number(today.slice(5,7))
  const initialYear=currentMonth===12&&Number(today.slice(8,10))>=15?currentYear+1:currentYear
  const initialMonth=initialYear===currentYear?currentMonth:1
  const initial=monthRange(initialYear,initialMonth)
  const [year,setYear]=useState(initialYear)
  const [start,setStart]=useState(initial[0])
  const [end,setEnd]=useState(initial[1])
  const [flex,setFlex]=useState(false)
  const [filters,setFilters]=useState(EMPTY_FILTERS)
  const [open,setOpen]=useState({})
  const [view,setView]=useState('cards')
  const [details,setDetails]=useState({})
  const filtered=useMemo(()=>filterEvents(events,filters),[events,filters])
  const years=useMemo(()=>[...new Set([currentYear,currentYear+1,currentYear+2,...events.flatMap(yearsFor)])].filter(y=>y>=currentYear-1).sort((a,b)=>a-b),[events,currentYear])
  const displayYears=years.includes(year)?years:[...years,year].sort((a,b)=>a-b)
  const countries=useMemo(()=>[...new Set(events.flatMap(event=>(event.hosts||[]).filter(host=>!filters.region||host.region===filters.region).map(host=>host.country)))].sort((a,b)=>a.localeCompare(b,'de')).map(country=>[country,country]),[events,filters.region])
  const rangeValid=validRange(start,end)
  const actualStart=rangeValid&&flex?shiftDate(start,-7):start
  const actualEnd=rangeValid&&flex?shiftDate(end,7):end
  const matches=useMemo(()=>selectEvents(filtered,actualStart,actualEnd),[filtered,actualStart,actualEnd])
  const summaries=useMemo(()=>MONTHS.map((_,i)=>monthSummary(filtered,year,i+1)),[filtered,year])
  const fullYear=yearRange(year)
  const yearTotal=filtered.filter(event=>yearsFor(event).includes(year)).length
  const unknownYear=filtered.filter(event=>!eventBounds(event)&&!event.plannedMonth&&yearsFor(event).includes(year)).length
  const maxMonthly=Math.max(1,...summaries.map(s=>s.dated+s.open))
  const ticks=axisTicks(actualStart,actualEnd,6)
  const hasFilters=Object.values(filters).some(Boolean)
  const activeMonth=(month)=>rangeValid&&overlaps(...monthRange(year,month),start,end)
  const activeTypes=EVENT_TYPES.filter(([key])=>matches.dated.some(event=>event.category===key))
  const cardGroups=useMemo(()=>groupEventsByMonth(matches.dated,actualStart),[matches.dated,actualStart])
  function setFilter(key,value){setFilters(previous=>({...previous,[key]:value,...(key==='region'?{country:''}:{})}))}
  function chooseMonth(month,selectedYear=year){const dates=monthRange(selectedYear,month);setYear(selectedYear);setStart(dates[0]);setEnd(dates[1])}
  function chooseYear(value){const next=Number(value);chooseMonth(next===currentYear?currentMonth:1,next)}
  function showYear(){setStart(fullYear[0]);setEnd(fullYear[1])}
  function startChanged(value){setStart(value);if(dayIndex(value)!==null){setYear(Number(value.slice(0,4)));if(!end||value>end)setEnd(value)}}
  async function loadDetails(id,force=false){
    if(!force&&details[id])return
    setDetails(previous=>({...previous,[id]:{status:'loading'}}))
    try{
      const response=await fetch('/api/tournament-event?id='+encodeURIComponent(id))
      if(!response.ok)throw new Error('Detailabruf fehlgeschlagen')
      const data=await response.json()
      setDetails(previous=>({...previous,[id]:{status:'ready',data}}))
    }catch{setDetails(previous=>({...previous,[id]:{status:'error'}}))}
  }
  function toggle(event){const id=event._id;setOpen(previous=>({...previous,[id]:!previous[id]}));if(!open[id]&&!details[id])loadDetails(id)}
  function showMapCountry(country,scope){setFilter('country',country);if(scope==='year')showYear();document.getElementById('tc-results')?.scrollIntoView({behavior:'smooth',block:'start'})}
  const renderEvent=(event,unplaced=false)=><EventRow view={view} key={event._id} event={event} start={actualStart} end={actualEnd} flexStart={flex?start:null} flexEnd={flex?end:null} unplaced={unplaced} open={Boolean(open[event._id])} detail={details[event._id]} onToggle={()=>toggle(event)} onRetry={()=>loadDetails(event._id,true)}/>
  return <div className="tc-explorer">
    <section className="tc-panel tc-year-panel" aria-label="Jahresübersicht">
      <div className="tc-panel-title"><div><h2>JAHRESÜBERSICHT</h2><p>{available?yearTotal+(yearTotal===1?' Veranstaltung im Jahr ':' Veranstaltungen im Jahr ')+year:'Veranstaltungen momentan nicht verfügbar'}{unknownYear>0?' · '+unknownYear+' ohne Monat':''}</p></div><div className="tc-year-actions"><label className="tc-year-select"><span className="tc-sr">Jahr</span><select value={year} onChange={e=>chooseYear(e.target.value)}>{displayYears.map(y=><option key={y} value={y}>{y}</option>)}</select></label><button type="button" onClick={showYear} className="tc-outline">Ganzes Jahr</button></div></div>
      <div className="tc-months">
        {MONTHS.map((month,i)=>{const s=summaries[i];const total=s.dated+s.open;const selected=activeMonth(i+1);return <button key={month} className={'tc-month'+(selected?' tc-month-active':'')} type="button" aria-pressed={selected} aria-label={month+' '+year+': '+s.dated+' terminiert, '+s.open+' vorgemerkt'} onClick={()=>chooseMonth(i+1)}>
          <span>{month.slice(0,3)}</span><strong>{available?total:'–'}</strong>
          <span className="tc-density" aria-hidden="true">{EVENT_TYPES.filter(([key])=>s.byType[key]).map(([key,,color])=><i style={{width:s.byType[key]/maxMonthly*100+'%',background:color}} key={key}/>)}{s.open>0&&<i className="tc-density-open" style={{width:s.open/maxMonthly*100+'%'}}/>}</span>
          {s.open>0?<small>{s.open} offen</small>:<small>{total===1?'Termin':total?'Termine':'–'}</small>}
        </button>})}
      </div>
      
    </section>
    <section className="tc-panel tc-filter-panel" aria-label="Veranstaltungen filtern">
      <div className="tc-panel-title"><h2>WANN UND WOHIN?</h2>{hasFilters&&<button type="button" className="tc-text-button" onClick={()=>setFilters(EMPTY_FILTERS)}>Filter zurücksetzen</button>}</div>
      <div className="tc-search-top">
        <label className="tc-field"><span>Von</span><input type="date" value={start} onChange={e=>startChanged(e.target.value)}/></label>
        <label className="tc-field"><span>Bis</span><input type="date" value={end} min={start||undefined} onChange={e=>setEnd(e.target.value)}/></label>
        <SelectField label="Kontinent" value={filters.region} options={REGIONS} onChange={value=>setFilter('region',value)}/>
        <SelectField label="Land" value={filters.country} options={countries} onChange={value=>setFilter('country',value)}/>
        <SelectField label="Wettbewerbsart" value={filters.category} options={EVENT_TYPES} onChange={value=>setFilter('category',value)}/>
        <label className="tc-field tc-search"><span>Suche</span><input type="search" value={filters.search} placeholder="Turnier, Stadt, Land" onChange={e=>setFilter('search',e.target.value)}/></label>
      </div>
      <label className="tc-flex"><input type="checkbox" checked={flex} onChange={e=>setFlex(e.target.checked)}/><span>± 7 Tage flexibel</span></label>
      {!rangeValid&&<p className="tc-warning" role="alert">Bitte ein gültiges Start- und Enddatum auswählen.</p>}
    </section>
    <section id="tc-results" className="tc-panel tc-timeline-panel" aria-label="Veranstaltungen">
      <div className="tc-panel-title tc-result-header"><div><h2>DEIN REISEZEITRAUM</h2>{rangeValid&&<p>{shortDate(actualStart,true)} – {shortDate(actualEnd,true)}{flex?' · mit flexiblem Puffer':''} <span className="tc-result-count" aria-live="polite">· {matches.dated.length} {matches.dated.length===1?'Termin':'Termine'}{matches.planned.length>0?' · '+matches.planned.length+' vorgemerkt':''}</span></p>}</div><div className="tc-view-switch" aria-label="Ansicht"><button type="button" aria-pressed={view==='cards'} onClick={()=>setView('cards')}>Übersicht</button><button type="button" aria-pressed={view==='timeline'} onClick={()=>setView('timeline')}>Zeitleiste</button></div></div>
      {!available?<p className="tc-empty" role="status">Die Turnierdaten konnten gerade nicht geladen werden. Bitte versuche es später erneut.</p>:!rangeValid?<p className="tc-empty">Wähle einen gültigen Reisezeitraum.</p>:matches.dated.length===0?<div className="tc-empty"><strong>{events.length?'Keine terminierten Veranstaltungen für diese Auswahl.':'Der Turnierkompass wird gerade gefüllt.'}</strong><p>{events.length?'Wähle einen anderen Zeitraum oder passe die Filter an.':'Hier entstehen nach und nach unsere weltweiten Turnier- und Finalübersichten.'}</p>{hasFilters&&<button type="button" className="tc-outline" onClick={()=>setFilters(EMPTY_FILTERS)}>Filter zurücksetzen</button>}</div>:view==='cards'?<div className="tc-card-groups">{cardGroups.map(group=><section className="tc-card-group" key={group.month}>{cardGroups.length>1&&<h3>{MONTHS[Number(group.month.slice(5,7))-1]} {group.month.slice(0,4)}</h3>}<div className="tc-card-grid">{group.events.map(event=>renderEvent(event))}</div></section>)}</div>:<>
        <div className="tc-legend"><span><i className="tc-legend-dot"/> Einzeltermin</span><span><i className="tc-legend-bar"/> Turnier / Zeitraum</span><span><i className="tc-legend-dashed"/> Vorläufig</span></div>
        <div className="tc-axis"><span>VERANSTALTUNG</span><div className="tc-axis-dates">{ticks.map((tick,i)=><time key={tick.date} dateTime={tick.date} className={ticks.length>1&&i===0?'tc-tick-first':ticks.length>1&&i===ticks.length-1?'tc-tick-last':''} style={{left:tick.position+'%'}}>{shortDate(tick.date)}</time>)}</div><span/></div>
        {matches.dated.map(event=>renderEvent(event))}
        {activeTypes.length>0&&<div className="tc-type-legend" aria-label="Farben der Kategorien">{activeTypes.map(([key,label,color])=><span key={key}><i style={{background:color}}/>{label}</span>)}</div>}
      </>}
      {available&&rangeValid&&matches.planned.length>0&&<div className="tc-watch"><h3>VORGEMERKT · MONAT BEKANNT</h3><p>Diese Veranstaltungen könnten in deinen Zeitraum fallen. Ein genauer Termin steht noch aus.</p><div className={view==='cards'?'tc-card-grid':''}>{matches.planned.map(event=>renderEvent(event,true))}</div></div>}
      {available&&rangeValid&&matches.unknown.length>0&&<details className="tc-watch tc-watch-collapsible"><summary>VORGEMERKT · TERMIN OFFEN <span>{matches.unknown.length}</span></summary><p>Diese Veranstaltungen sind für das gewählte Jahr angekündigt, aber noch keinem Reisezeitraum zuzuordnen.</p><div className={view==='cards'?'tc-card-grid':''}>{matches.unknown.map(event=>renderEvent(event,true))}</div></details>}
    </section>
    {available&&<TournamentWorldMap events={filtered} year={year} start={actualStart} end={actualEnd} rangeValid={rangeValid} onCountry={showMapCountry}/>}
  </div>
}
