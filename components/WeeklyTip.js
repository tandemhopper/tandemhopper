import Link from 'next/link'
import ClubMarks from './ClubMarks'
import {categoryLabels} from '../lib/calendarTaxonomy'

export default function WeeklyTip({match}){
  if(!match)return null
  const date=new Intl.DateTimeFormat('de-DE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(match.matchDate+'T12:00:00Z'))
  return <section className="weekly-tip" aria-labelledby="weekly-tip-title">
    <div className="weekly-tip-top"><div><p className="eyebrow">TANDEMHOPPER EMPFIEHLT</p><h2 id="weekly-tip-title">UNSER TIPP DER WOCHE</h2></div><span className="weekly-tip-country">{match.country}</span></div>
    <div className="weekly-tip-content">
      <div className="weekly-tip-match">
        <ClubMarks homeTeam={match.homeTeam} awayTeam={match.awayTeam} variant="calendar"/>
        <h3>{match.homeTeam} – {match.awayTeam}</h3>
        <p className="weekly-tip-date">{date}{match.kickoffTime?' · '+match.kickoffTime+' Uhr (Ortszeit)':''}</p>
        <p className="weekly-tip-place">{[match.stadium,match.city].filter(Boolean).join(' · ')}</p>
      </div>
      <div className="weekly-tip-reason">
        <span className="weekly-tip-label">WARUM GERADE DIESES SPIEL?</span>
        <p>{match.shortDescription}</p>
        <div className="weekly-tip-tags">{(match.categories||[]).slice(0,3).map(c=><span key={c}>{categoryLabels[c]||c}</span>)}</div>
        {match.awayFans==='banned'&&<small>Hinweis: Gästefans ausgeschlossen.</small>}
        {match.ticketSituation==='difficult'&&<small>Hinweis: schwierige Ticketlage.</small>}
        <Link className="weekly-tip-link" href={'/kalender?spiel='+encodeURIComponent(match._id)}>SPIELINFORMATIONEN <span aria-hidden="true">→</span></Link>
      </div>
    </div>
    <div className="weekly-tip-note">Automatisch aus unseren redaktionellen Spieltipps ausgewählt. {match.lastChecked?'Stand: '+new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(match.lastChecked+'T12:00:00Z'))+'. ':''}Termin und Ticketlage vor der Anreise prüfen.</div>
  </section>
}
