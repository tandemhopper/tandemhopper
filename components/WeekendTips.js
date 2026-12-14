import Link from 'next/link'
import ClubMarks from './ClubMarks'
import {weekendRange,isWeekendMatch} from '../lib/weekend'
import {selectWeeklyTip} from '../lib/weeklyTip'
import {categoryLabels} from '../lib/calendarTaxonomy'

export default function WeekendTips({matches=[]}){
  const range=weekendRange()
  const format=d=>new Intl.DateTimeFormat('de-DE',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))
  const all=matches.filter(m=>isWeekendMatch(m,range)&&m.sport!=='speedway')
  const {match:highlight}=selectWeeklyTip(all)
  const chronological=(a,b)=>a.matchDate.localeCompare(b.matchDate)||(a.kickoffTime||'99').localeCompare(b.kickoffTime||'99')
  const other=all.filter(m=>m._id!==highlight?._id)
    .sort((a,b)=>(b.priority||0)-(a.priority||0)||chronological(a,b))
    .slice(0,highlight?2:3).sort(chronological)
  const selected=highlight?[highlight,...other]:other
  return <section className="weekend-tips" aria-labelledby="weekend-heading">
    <div className="magazine-heading"><div><p className="eyebrow">{format(range.from)} – {format(range.to)}</p><h2 id="weekend-heading">DIESES WOCHENENDE</h2></div><Link className="weekend-cta" href="/kalender?zeit=wochenende">{all.length>0?all.length+' SPIELTIPPS FÜR DIESES WOCHENENDE':'ZUM WOCHENENDKALENDER'} <span aria-hidden="true">→</span></Link></div>
    {selected.length>0?<div className="weekend-grid">{selected.map(m=>{
      const featured=m._id===highlight?._id
      return <Link className={'weekend-card'+(featured?' weekend-card-highlight':'')} key={m._id} href={'/kalender?spiel='+encodeURIComponent(m._id)+'&zeit=wochenende'}>
        <div className="weekend-top"><div className="weekend-date">{featured&&<span className="weekend-highlight-label">UNSER TIPP DER WOCHE</span>}<span className="eyebrow">{m.country}</span><strong>{format(m.matchDate)}{m.kickoffTime?' · '+m.kickoffTime+' Uhr':''}{m.dateStatus!=='confirmed'?' · TBC':''}</strong></div><ClubMarks homeTeam={m.homeTeam} awayTeam={m.awayTeam} homeBadge={m.homeBadge} awayBadge={m.awayBadge} variant="calendar"/></div>
        <h3>{m.homeTeam} – {m.awayTeam}</h3>
        {m.categories?.length>0&&<div className="weekend-tags">{m.categories.slice(0,2).map(key=><span key={key}>{categoryLabels[key]||key}</span>)}</div>}
        <div className="weekend-card-foot"><span>{[m.city,m.stadium].filter(Boolean).join(" · ")}</span><span className="weekend-arrow" aria-hidden="true">↗</span></div>
      </Link>
    })}</div>:<p className="weekend-empty">Für dieses Wochenende haben wir aktuell keine fest datierten Empfehlungen. Weitere ausgewählte Spiele findest du im Kalender.</p>}
    <div className="weekend-footer"><p>Handverlesen von uns: Derbys, Fanszenen und besondere Grounds.</p><Link href="/kalender">ALLE KOMMENDEN SPIELE ENTDECKEN <span aria-hidden="true">→</span></Link></div>
  </section>
}
