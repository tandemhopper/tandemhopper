import Header from '../../components/Header'
import Footer from '../../components/Footer'
import DestinationCover from '../../components/DestinationCover'
import {getDestinationCover} from '../../lib/destinationCovers'
import TournamentExplorer from './TournamentExplorer'
import {getTournamentEvents} from '../../lib/tournamentData'
import 'flag-icons/css/flag-icons.min.css'
import './tournament.css'

export const revalidate=300
export const metadata={
  title:'Turnierkompass – Fußballturniere & Endspiele weltweit',
  description:'Fußballreisen planen: Turniere, Pokalfinals, internationale Endspiele und ungewöhnliche Fußballziele auf einer weltweiten Zeitleiste entdecken.',
  alternates:{canonical:'/turnierkompass'},
}
export default async function Turnierkompass(){
  const [{events,available},background]=await Promise.all([getTournamentEvents(),getDestinationCover('tournament')])
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
  return <><Header/><main className="destination-shell tc-page">
    <DestinationCover variant="tournament" background={background} eyebrow="FUSSBALLREISEN · WELTWEIT" title="TURNIER" accent="KOMPASS." description="Wann lohnt sich eine Fußballreise? Finde Turniere, Endspiele und besondere Fußballtermine weltweit – passend zu deiner Reisezeit." photo="/assets/fans-close.jpg" position="50% 45%"/>
    <div className="tc-shell">
    <TournamentExplorer events={events} available={available} today={today}/>
    <p className="tc-note"><strong>Ein Turnier fehlt?</strong> <a href="mailto:kontakt@tandemhopper.de">Schreib uns.</a> Bestätigte Termine können sich trotzdem ändern. Prüfe Spielplan, Einreise und Tickets vor der Buchung.</p>
  </div>
  </main><Footer/></>
}
