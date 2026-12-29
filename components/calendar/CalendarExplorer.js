'use client'

import {useCallback, useEffect, useMemo, useState} from 'react'
import Link from 'next/link'
import ClubMarks from '../ClubMarks'
import CalendarFilters from './CalendarFilters'
import MatchDetails from './MatchDetails'
import {categoryLabels, regionsForMatch} from '../../lib/calendarTaxonomy'
import {findGuide} from '../../lib/guideLinks'
import {weekendRange,isWeekendMatch} from '../../lib/weekend'

function calendarEvent(name, match) {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || !['tandemhopper.de','www.tandemhopper.de'].includes(window.location.hostname)) return
  window.umami?.track(name, {matchId:match._id, match:[match.homeTeam,match.awayTeam].filter(Boolean).join(' – '), country:match.country || ''})
}

const dateFormatter = new Intl.DateTimeFormat('de-DE', {month: 'long', year: 'numeric'})
const weekdayFormatter = new Intl.DateTimeFormat('de-DE', {weekday: 'long'})

function isoToday() {
  const date = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function dateFromISO(value) {
  return new Date(`${value}T12:00:00`)
}

function shortDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('de-DE', {day: '2-digit', month: '2-digit'}).format(dateFromISO(value))
}

function displayDate(match, today) {
  if (match.dateStatus === 'window') {
    // Ein noch offenes Terminfenster erscheint nur einmal, nicht an jedem möglichen Spieltag.
    return match.dateFrom < today ? today : match.dateFrom
  }
  return match.matchDate
}

function scheduleLabel(match) {
  if (match.dateStatus === 'unscheduled') return 'Termin steht noch nicht fest'
  if (match.dateStatus === 'window') {
    return `${shortDate(match.dateFrom)}–${shortDate(match.dateTo)} · TBC`
  }
  return [shortDate(match.matchDate), match.kickoffTime, match.dateStatus === 'confirmed' ? null : 'TBC'].filter(Boolean).join(' · ')
}

function MatchCard({match, onOpen, archived=false, saved=false, onSave, guides}) {
  const guide=findGuide(match.country,guides)
  const categories = (match.categories || []).map((key) => categoryLabels[key] || key.toUpperCase())

  function openDetails(event) {
    // Mittelklick/Strg-Klick soll den Deep-Link regulär in einem neuen Tab öffnen können.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onOpen(match)
  }

  if(match.eventType==='groundhop') return <article className="calendar-match" style={{background:'#e9ebed',color:'#202428',border:0,boxSizing:'border-box'}}>
    <p className="calendar-tip-label" style={{color:"#505960"}}>GROUNDHOPPING-EVENT · GROUNDHOP UK</p>
    <div className="calendar-match-head"><div><h3 style={{color:"#202428"}}>{match.homeTeam}</h3><p style={{color:"#505960"}}>{match.country} · {shortDate(match.dateFrom)}–{shortDate(match.dateTo)} · {match.count} Spiele · Vorläufig</p></div><div className="calendar-match-visual" style={{alignSelf:"center"}}><span className="calendar-status calendar-status-window">TBC</span></div></div>
    <p className="calendar-match-copy" style={{color:"#343a40"}}>{match.shortDescription}</p>
    <details id={`program-${match._id}`} style={{marginTop:12}}> <summary style={{cursor:"pointer",fontWeight:700}}>Spielplan & Informationen</summary><div style={{whiteSpace:'pre-line',lineHeight:1.7,margin:'12px 0'}}>{match.program}</div><p>Die Termine sind noch nicht bestätigt. Alle Zeiten sind Ortszeit.</p><a style={{color:'#343a40',textDecoration:'underline'}} href={match.sourceUrls[0]} target="_blank" rel="noopener noreferrer">Offizielle Veranstalterseite →</a></details>
    <div className="calendar-match-foot"><span>Groundhop UK</span><div className="calendar-match-links"><button type="button" className="portal-save" aria-pressed={saved} onClick={()=>onSave(match._id)}><svg viewBox="0 0 20 20" aria-hidden="true" fill={saved?'currentColor':'none'} stroke="currentColor" strokeWidth="1.5"><path d="M5 3h10v14l-5-3-5 3Z"/></svg>{saved?'Gemerkt':'Merken'}</button><a href={`#program-${match._id}`} onClick={event=>{event.preventDefault();const el=document.getElementById(`program-${match._id}`);if(el){el.open=!el.open;if(el.open)calendarEvent('calendar-details',match)}}}>Details →</a></div></div>
  </article>
  return (
    <article className={`calendar-match${match.priority === 3 ? ' calendar-match-featured' : ''}`}>
      {match.priority === 3 ? <p className="calendar-tip-label">TANDEMHOPPER-HIGHLIGHT</p> : null}
      {match.sport === 'speedway' ? <p className="calendar-other-sport-label">SPEEDWAY · KEIN FUSSBALL</p> : null}
      <div className="calendar-match-head">
        <div>
          <h3>{match.homeTeam} – {match.awayTeam}</h3>
          <p>{[match.city || match.country, scheduleLabel(match)].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="calendar-match-visual">
          {match.sport === 'speedway'
            ? <span className="calendar-other-sport-icon" aria-label="Speedway">🏁</span>
            : <ClubMarks homeTeam={match.homeTeam} awayTeam={match.awayTeam} homeBadge={match.homeBadge} awayBadge={match.awayBadge} variant="calendar" />}
          <span className={`calendar-status calendar-status-${match.dateStatus}`}>
            {archived ? 'ARCHIV' : match.dateStatus === 'confirmed' ? 'FIX' : match.dateStatus === 'unscheduled' ? 'TERMIN OFFEN' : 'TBC'}
          </span>
        </div>
      </div>
      {categories.length ? <div className="calendar-tags">{categories.map((category) => <span key={category}>{category}</span>)}</div> : null}
      <p className="calendar-match-copy">{match.shortDescription}</p>
      <div className="calendar-match-foot">
        {match.stadium ? <span>{match.stadium}</span> : <span />}
        <div className="calendar-match-links">
          {guide&&<Link href={'/laender/'+guide.slug} prefetch={false}>Länderkompass →</Link>}
          <button type="button" className="portal-save" aria-pressed={saved} onClick={()=>onSave(match._id)}><svg viewBox="0 0 20 20" aria-hidden="true" fill={saved?'currentColor':'none'} stroke="currentColor" strokeWidth="1.5"><path d="M5 3h10v14l-5-3-5 3Z"/></svg>{saved?'Gemerkt':'Merken'}</button>
          {match.article?.slug ? <Link href={`/geschichten/${match.article.slug}`} prefetch={false}>Artikel →</Link> : null}
          <Link href={`/kalender?spiel=${encodeURIComponent(match._id)}`} prefetch={false} onClick={openDetails}>Details →</Link>
        </div>
      </div>
    </article>
  )
}

const groundhopEvents = [
  {
    "_id": "groundhop-2027-nw",
    "eventType": "groundhop",
    "homeTeam": "North West Counties Hop",
    "awayTeam": "",
    "country": "England",
    "dateFrom": "2027-02-26",
    "dateTo": "2027-02-28",
    "dateStatus": "window",
    "priority": 3,
    "categories": [
      "anlass"
    ],
    "shortDescription": "7 Spiele auf einer organisierten Groundhopping-Tour. Vorläufiger Spielplan von Groundhop UK.",
    "program": "Fr 26.02.: 19:45 Thornton-Cleveleys – AFC Blackpool\nSa 27.02.: 11:00 Burscough – Charnock Richard; 13:45 Maghull – Ashton Town; 17:00 Ashville – AFC Knowsley; 19:45 Cammell Laird 1907 – Halewood Apollo\nSo 28.02.: 11:30 Prestwich Heys – Abbey Hey; 14:30 Chadderton – Trafford",
    "count": 7,
    "sourceUrls": [
      "https://groundhopuk.wordpress.com/looking-forward/"
    ]
  },
  {
    "_id": "groundhop-2027-nl",
    "eventType": "groundhop",
    "homeTeam": "Northern League Hop",
    "awayTeam": "",
    "country": "England",
    "dateFrom": "2027-03-25",
    "dateTo": "2027-03-29",
    "dateStatus": "window",
    "priority": 3,
    "categories": [
      "anlass"
    ],
    "shortDescription": "12 Spiele auf einer organisierten Groundhopping-Tour. Vorläufiger Spielplan von Groundhop UK.",
    "program": "Do 25.03.: Shildon – Crook Town\nFr 26.03.: Alnwick Town – AFC Newbiggin; Blyth Town – Newcastle Benfield; Whickham – Birtley Town\nSa 27.03.: Redcar Town – Marske United; Darlington Town – Grangetown Boys Club; Newton Aycliffe – Bishop Auckland\nSo 28.03.: Seaton Carew – Stokesley Sports Club; Horden CW – Easington Colliery; Seaham Red Star – FC Hartlepool\nMo 29.03.: Boldon CA – Jarrow; Chester-le-Street Town – Park View\nBus ab Birmingham International, East Midlands Parkway und M18 J1 (Morrisons) geplant.",
    "count": 12,
    "sourceUrls": [
      "https://groundhopuk.wordpress.com/looking-forward/"
    ]
  },
  {
    "_id": "groundhop-2027-sc",
    "eventType": "groundhop",
    "homeTeam": "Scottish Hop",
    "awayTeam": "",
    "country": "Schottland",
    "dateFrom": "2027-04-16",
    "dateTo": "2027-04-18",
    "dateStatus": "window",
    "priority": 3,
    "categories": [
      "anlass"
    ],
    "shortDescription": "6 Spiele auf einer organisierten Groundhopping-Tour. Vorläufiger Spielplan von Groundhop UK.",
    "program": "Fr 16.04.: Inverkeithing Hillfield Swifts – Cowdenbeath Central (Dalgetty Bay Sports Centre)\nSa 17.04.: Stoneyburn – Ormiston Primrose; Livingston United – Tweedmouth Rangers; Livingston Community – Linton Hotspur; Heriot Watt University – Whitehill Welfare\nSo 18.04.: Fauldhouse United – Tynecastle",
    "count": 6,
    "sourceUrls": [
      "https://groundhopuk.wordpress.com/looking-forward/"
    ]
  }
]

export default function CalendarExplorer({matches: regularMatches = [],guides=[]}) {
  const matches = useMemo(()=>[...regularMatches,...groundhopEvents],[regularMatches])
  const [today] = useState(isoToday)
  const [category, setCategory] = useState('')
  const [region, setRegion] = useState('')
  const [onlyHighlights, setOnlyHighlights] = useState(false)
  const [activeMatch, setActiveMatch] = useState(null)
  const [detailResult, setDetailResult] = useState({id: null, status: 'idle', data: null})
  const [detailRetry, setDetailRetry] = useState(0)
  const [view,setView]=useState('upcoming')
  const [query,setQuery]=useState('')
  const [season,setSeason]=useState('')
  const [country,setCountry]=useState('')
  const [weekendOnly,setWeekendOnly]=useState(false)
  const [range]=useState(weekendRange)
  const [savedIds,setSavedIds]=useState([])
  const [storageReady,setStorageReady]=useState(false)
  const [storageError,setStorageError]=useState(false)
  useEffect(()=>{try{const stored=JSON.parse(localStorage.getItem('th-saved-matches')||'[]');if(Array.isArray(stored))setSavedIds(stored.filter(id=>typeof id==='string'))}catch{setStorageError(true)}finally{setStorageReady(true)}},[])
  useEffect(()=>{if(storageReady)try{localStorage.setItem('th-saved-matches',JSON.stringify(savedIds))}catch{setStorageError(true)}},[savedIds,storageReady])
  const toggleSaved=id=>{
    const match=matches.find(item=>item._id===id)
    const removing=savedIds.includes(id)
    if(match) calendarEvent(removing?'calendar-unsave':'calendar-save',match)
    setSavedIds(ids=>ids.includes(id)?ids.filter(item=>item!==id):[...ids,id])
  }

  useEffect(() => {
    function syncFromUrl() {
      const params=new URLSearchParams(window.location.search)
      const id=params.get('spiel')
      setView(params.get('ansicht')==='archiv'?'archive':params.get('ansicht')==='merkliste'?'saved':'upcoming')
      setQuery(params.get('q')||'')
      setCountry(params.get('land')||'')
      setSeason(params.get('saison')||'')
      setWeekendOnly(params.get('zeit')==='wochenende' && !['archiv','merkliste'].includes(params.get('ansicht')))
      setActiveMatch(matches.find((match) => match._id === id) || null)
    }
    syncFromUrl()
    const initial=new URLSearchParams(window.location.search)
    if(['spiel','zeit','ansicht','q','land','saison'].some(key=>initial.has(key))&&!window.location.hash){document.getElementById('spieltipps')?.scrollIntoView({behavior:'instant',block:'start'})}
    window.addEventListener('popstate', syncFromUrl)
    return () => window.removeEventListener('popstate', syncFromUrl)
  }, [matches])

  const openDetails = useCallback((match) => {
    calendarEvent('calendar-details',match)
    const url = new URL(window.location.href)
    url.searchParams.set('spiel', match._id)
    window.history.pushState({}, '', url)
    setActiveMatch(match)
  }, [])

  const closeDetails = useCallback(() => {
    const url = new URL(window.location.href)
    url.searchParams.delete('spiel')
    window.history.replaceState({}, '', url)
    setActiveMatch(null)
  }, [])

  useEffect(() => {
    const id = activeMatch?._id
    if (!id || activeMatch.eventType === 'groundhop') return undefined

    const controller = new AbortController()
    let active = true
    setDetailResult({id, status: 'loading', data: null})
    fetch(`/api/calendar-match?id=${encodeURIComponent(id)}`, {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error('Spieldetails nicht verfügbar')
        return response.json()
      })
      .then(data => {
        if (data._id !== id) throw new Error('Falsche Spieldetails')
        if (active) setDetailResult({id, status: 'ready', data})
      })
      .catch(error => {
        if (active && error.name !== 'AbortError') setDetailResult({id, status: 'error', data: null})
      })
    return () => {active = false; controller.abort()}
  }, [activeMatch?._id, activeMatch?.eventType, detailRetry])

  const detailsStatus = activeMatch?.eventType === 'groundhop' ? 'ready'
    : detailResult.id === activeMatch?._id ? detailResult.status : 'loading'
  const displayMatch = activeMatch && detailsStatus === 'ready' && detailResult.id === activeMatch._id
    ? {...activeMatch, ...detailResult.data} : activeMatch

  const switchView=next=>{
    const url=new URL(window.location.href)
    if(next==='upcoming')url.searchParams.delete('ansicht')
    else url.searchParams.set('ansicht',next==='archive'?'archiv':'merkliste')
    url.searchParams.delete('saison')
    url.searchParams.delete('zeit')
    setWeekendOnly(false)
    window.history.pushState({},'',url)
    setView(next);setSeason('')
  }
  const isPast=match=>match.dateStatus==='window'?Boolean(match.dateTo&&match.dateTo<today):Boolean(match.matchDate&&match.matchDate<today)
  const archiveDate=match=>match.dateStatus==='window'?match.dateFrom:match.matchDate
  const seasonKey=match=>{
    const date=archiveDate(match)
    if(!date)return ''
    const year=Number(date.slice(0,4))-(Number(date.slice(5,7))<7?1:0)
    return Number.isFinite(year)?year+'/'+String(year+1).slice(-2):''
  }
  const normalize=value=>String(value||'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/ł/g,'l')
  const matchesView=match=>view==='archive'?isPast(match):view==='saved'?savedIds.includes(match._id):!isPast(match)
  const matchesFilters=match=>{
    if(!matchesView(match))return false
    if(weekendOnly&&!isWeekendMatch(match,range))return false
    if(category&&!(match.categories||[]).includes(category))return false
    if(region&&!regionsForMatch(match).includes(region))return false
    if(onlyHighlights&&match.priority!==3)return false
    if(country&&match.country!==country)return false
    if(season&&seasonKey(match)!==season)return false
    const haystack=normalize([match.homeTeam,match.awayTeam,match.country,match.city,match.stadium,match.shortDescription].join(' '))
    return normalize(query).trim().split(/\s+/).every(term=>haystack.includes(term))
  }
  const seasons=[...new Set(matches.filter(isPast).map(seasonKey).filter(Boolean))].sort().reverse()
  const countries=[...new Set(matches.filter(matchesView).map(m=>m.country).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de'))
  const filtered = useMemo(() => matches.filter((match) => {
    if(!match.matchDate&&!match.dateFrom)return false
    if(match.dateStatus==='window'&&(!match.dateFrom||!match.dateTo))return false
    return matchesFilters(match)
  }).sort((a,b)=>{
    const dateA=isPast(a)?archiveDate(a):displayDate(a,today)
    const dateB=isPast(b)?archiveDate(b):displayDate(b,today)
    const dateCompare=(dateA||'').localeCompare(dateB||'')*(view==='archive'?-1:1)
    if(dateCompare)return dateCompare
    return (a.kickoffTime||'99:99').localeCompare(b.kickoffTime||'99:99')||(b.priority||0)-(a.priority||0)
  }),[matches,today,category,region,onlyHighlights,view,query,season,country,savedIds,weekendOnly,range])

  const watchlist=useMemo(()=>matches.filter(match=>match.dateStatus==='unscheduled'&&!match.matchDate&&!match.dateFrom&&matchesFilters(match)),[matches,today,category,region,onlyHighlights,view,query,season,country,savedIds,weekendOnly,range])

  const monthGroups = useMemo(() => {
    const months = []
    for (const match of filtered) {
      const iso = isPast(match)?archiveDate(match):displayDate(match,today)
      const monthKey = iso.slice(0, 7)
      let month = months[months.length - 1]
      if (!month || month.key !== monthKey) {
        month = {key: monthKey, label: dateFormatter.format(dateFromISO(iso)), days: []}
        months.push(month)
      }
      let day = month.days[month.days.length - 1]
      if (!day || day.date !== iso) {
        const date = dateFromISO(iso)
        day = {
          date: iso,
          weekday: weekdayFormatter.format(date),
          day: date.getDate(),
          matches: [],
        }
        month.days.push(day)
      }
      day.matches.push(match)
    }
    return months
  }, [filtered, today])

  function resetFilters() {
    setCategory('')
    setRegion('')
    setOnlyHighlights(false)
    setQuery('');setCountry('');setSeason('');setWeekendOnly(false)
    const url=new URL(window.location.href);['q','land','saison','zeit'].forEach(key=>url.searchParams.delete(key));window.history.replaceState({},'',url)
  }

  return (
    <section className="calendar-explorer">
      <div className="portal-calendar-tabs" role="group" aria-label="Spieltipps Ansicht">
        <button type="button" aria-pressed={view==='upcoming'} onClick={()=>switchView('upcoming')}>KOMMENDE SPIELE</button>
        <button type="button" aria-pressed={view==='archive'} onClick={()=>switchView('archive')}>SPIELARCHIV</button>
        <button type="button" aria-pressed={view==='saved'} onClick={()=>switchView('saved')}>MERKLISTE ({savedIds.length})</button>
        <a href="mailto:kontakt@tandemhopper.de?subject=Spielhinweis%20f%C3%BCr%20Tandemhopper&body=Spiel%3A%0ADatum%3A%0AOrt%3A%0AWarum%20interessant%3A%0AQuelle%3A">SPIEL MELDEN →</a>
      </div>
      {view==='archive'&&<p className="portal-calendar-note">Hier stehen unsere bisherigen Spieltipps. Ob ein Spiel tatsächlich stattgefunden hat, lässt sich daraus nicht ablesen. Ticket- und Gästefaninfos entsprechen dem damaligen Stand.</p>}
      {view==='saved'&&<p className="portal-calendar-note">Deine Merkliste wird in diesem Browser gespeichert – ganz ohne Anmeldung. Auch vergangene Spiele bleiben hier stehen. {storageError?'In diesem Browser können wir deine Merkliste gerade nicht dauerhaft speichern.':''}</p>}
      {view==='upcoming'&&<div className="calendar-weekend-toggle"><button type="button" aria-pressed={weekendOnly} onClick={()=>{const next=!weekendOnly;const url=new URL(window.location.href);if(next)url.searchParams.set('zeit','wochenende');else url.searchParams.delete('zeit');window.history.replaceState({},'',url);setWeekendOnly(next)}}>{weekendOnly?'✓ ':''}DIESES WOCHENENDE</button><span>Freitag bis Sonntag · nur datierte Spiele</span></div>}
      <CalendarFilters
        category={category}
        region={region}
        onlyHighlights={onlyHighlights}
        extraActive={Boolean(query||country||season||weekendOnly)}
        onCategoryChange={setCategory}
        onRegionChange={setRegion}
        onHighlightsChange={setOnlyHighlights}
        onReset={resetFilters}
        resultCount={filtered.length + watchlist.length}
      >
        <label className="spieltipps-filter portal-query-field"><span>VEREIN, STADION ODER ORT</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="z. B. Krakau"/></label>
        <label className="spieltipps-filter"><span>LAND</span><select value={country} onChange={event=>setCountry(event.target.value)}><option value="">Alle Länder</option>{countries.map(name=><option key={name}>{name}</option>)}{country&&!countries.includes(country)&&<option>{country}</option>}</select></label>
        {view==='archive'&&<label className="spieltipps-filter"><span>SAISON</span><select value={season} onChange={event=>setSeason(event.target.value)}><option value="">Alle Saisons</option>{seasons.map(name=><option key={name}>{name}</option>)}</select></label>}
      </CalendarFilters>

      {monthGroups.map((month) => (
        <section className="spieltipps-month" key={month.key} aria-label={month.label}>
          <h2 className="spieltipps-month-title">{month.label}</h2>
          {month.days.map((day) => (
            <div className="spieltipps-day" key={day.date} style={day.matches.every(m=>m.eventType==='groundhop')?{background:'#e9ebed'}:undefined}>
              <aside className="spieltipps-date" style={day.matches.every(m=>m.eventType==='groundhop')?{background:'var(--groundhop-date-bg, #fff)'}:undefined} aria-label={`${day.weekday}, ${day.day}. ${month.label}`}>
                <span>{day.weekday}</span>
                <strong>{day.day}</strong>
                <small>{month.label}</small>
              </aside>
              <div className="spieltipps-day-matches" style={day.matches.every(m=>m.eventType==='groundhop')?{background:'#e9ebed',color:'#202428',boxShadow:'-1px 0 0 #e9ebed',position:'relative'}:undefined}>
                {day.matches.every(m=>m.eventType==='groundhop')&&<span aria-hidden="true" style={{position:'absolute',right:'100%',top:0,bottom:0,width:'var(--groundhop-gap, 0px)',background:'#e9ebed',pointerEvents:'none'}}/>}
                {day.matches.map((match) => <MatchCard key={match._id} match={match} onOpen={openDetails} archived={isPast(match)} saved={savedIds.includes(match._id)} onSave={toggleSaved} guides={guides} />)}
              </div>
            </div>
          ))}
        </section>
      ))}
      {watchlist.length > 0 && (
        <section className="spieltipps-undated" aria-label="Vorgemerkte Begegnungen ohne Termin">
          <h2 className="spieltipps-month-title">Vorgemerkt · Termin offen</h2>
          <p className="spieltipps-watchlist-note">Diese Spiele haben wir schon auf dem Zettel. Wann sie stattfinden, steht aber noch nicht fest.</p>
          <div className="spieltipps-undated-items">
            {watchlist.map((match) => <MatchCard key={match._id} match={match} onOpen={openDetails} archived={isPast(match)} saved={savedIds.includes(match._id)} onSave={toggleSaved} guides={guides} />)}
          </div>
        </section>
      )}
      {!monthGroups.length && !watchlist.length && (
        <div className="calendar-empty" role="status">
          <h3>{view==='saved'?'Keine passenden Spiele auf deiner Merkliste.':'Hier haben wir gerade keine passenden Spiele gefunden.'}</h3>
          <p>{view==='saved'?'Mit „Merken“ kannst du Spiele für später aufheben.':'Probier einen anderen Suchbegriff oder ändere die Filter.'}</p>
          {(category || region || onlyHighlights || query || season || country || weekendOnly) && <button type="button" onClick={resetFilters}>Alle Spieltipps anzeigen →</button>}
        </div>
      )}
      <MatchDetails match={displayMatch} detailsStatus={detailsStatus} onRetry={()=>setDetailRetry(value=>value+1)} onClose={closeDetails} archived={activeMatch?isPast(activeMatch):false} guide={activeMatch?findGuide(activeMatch.country,guides):null} />
    </section>
  )
}

