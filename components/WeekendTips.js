import Link from 'next/link'
import ClubMarks from './ClubMarks'
import {weekendRange,isWeekendMatch} from '../lib/weekend'
import {categoryLabels} from '../lib/calendarTaxonomy'

export default function WeekendTips({matches=[]}){
  const range=weekendRange()
  const format=d=>new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))
  const selected=matches.filter(m=>isWeekendMatch(m,range)&&m.sport!=='speedway')
    .sort((a,b)=>(b.priority||0)-(a.priority||0)||a.matchDate.localeCompare(b.matchDate)||(a.kickoffTime||'99').localeCompare(b.kickoffTime||'99'))
    .slice(0,3).sort((a,b)=>a.matchDate.localeCompare(b.matchDate)||(a.kickoffTime||'99').localeCompare(b.kickoffTime||'99'))
  return <section className="weekend-tips" aria-labelledby="weekend-heading">
    <div className="magazine-heading"><div><p className="eyebrow">{format(range.from)} – {format(range.to)}</p><h2 id="weekend-heading">DIESES WOCHENENDE</h2></div><Link href="/kalender?zeit=wochenende">ALLE SPIELTIPPS →</Link></div>
    {selected.length>0?<div className="weekend-grid">{selected.map(m=><Link className="weekend-card" key={m._id} href={'/kalender?spiel='+encodeURIComponent(m._id)+'&zeit=wochenende'}>
      <div className="weekend-top"><span className="eyebrow">{m.country} · {format(m.matchDate)}{m.kickoffTime?' · '+m.kickoffTime:''}{m.dateStatus!=='confirmed'?' · TBC':''}</span><ClubMarks homeTeam={m.homeTeam} awayTeam={m.awayTeam} variant="calendar"/></div>
      <h3>{m.homeTeam} – {m.awayTeam}</h3>
      {m.categories?.length>0&&<div className="weekend-tags">{m.categories.slice(0,2).map(key=><span key={key}>{categoryLabels[key]||key}</span>)}</div>}
      <p>{m.shortDescription}</p><span className="magazine-read">DETAILS →</span>
    </Link>)}</div>:<p className="weekend-empty">Für dieses Wochenende haben wir aktuell keine fest datierten Empfehlungen. Weitere ausgewählte Spiele findest du im Kalender.</p>}
  </section>
}
