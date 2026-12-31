import Header from '../../components/Header'
import Footer from '../../components/Footer'
import TournamentExplorer from './TournamentExplorer'
import {getTournamentEvents} from '../../lib/tournamentData'
import 'flag-icons/css/flag-icons.min.css'
import './tournament.css'

export const revalidate=900
export const metadata={
  title:'Turnierkompass – Fußballturniere & Endspiele weltweit',
  description:'Fußballreisen planen: Turniere, Pokalfinals, internationale Endspiele und ungewöhnliche Fußballziele auf einer weltweiten Zeitleiste entdecken.',
  alternates:{canonical:'/turnierkompass'},
}
export default async function Turnierkompass(){
  const {events,available}=await getTournamentEvents()
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
  return <><Header/><main className="tc-shell">
    <section className="tc-intro">
      <div className="tc-hero-copy"><h1>TURNIER<span>KOMPASS.</span></h1><p>Wann lohnt sich eine Fußballreise? Finde Turniere, Endspiele und besondere Fußballtermine weltweit – passend zu deiner Reisezeit.</p></div>
      <div className="tc-hero-mark" aria-hidden="true"><svg viewBox="0 0 124 102" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="58" cy="50" r="44"/><ellipse cx="58" cy="50" rx="22" ry="44"/><path d="M14 50h88M22 28h72M22 72h72"/><path d="M77 84l25-24 13 13-25 24-19 4z" fill="#b02a20" stroke="#fff"/><path d="M86 89l-7-7m22-12 5 5" stroke="#fff"/></svg></div>
    </section>
    <TournamentExplorer events={events} available={available} today={today}/>
    <p className="tc-note"><strong>Ein Turnier fehlt?</strong> <a href="mailto:kontakt@tandemhopper.de">Schreib uns.</a> Bestätigte Termine können sich trotzdem ändern. Prüfe Spielplan, Einreise und Tickets vor der Buchung.</p>
  </main><Footer/></>
}
