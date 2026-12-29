import Header from '../../components/Header'
import DestinationCover from '../../components/DestinationCover'
import {getDestinationCover} from '../../lib/destinationCovers'
import Footer from '../../components/Footer'
import CalendarExplorer from '../../components/calendar/CalendarExplorer'
import {getCalendarData} from '../../lib/calendar'
import {getCountryGuides} from '../../lib/countryGuides'
import {calendarSummary} from '../../lib/calendarPayload'

// Keep the full calendar response cached between periodic refreshes.
export const revalidate = 900

export const metadata = {
  title: 'Groundhopping-Spieltipps',
  description: 'Handverlesene Spieltipps für Groundhopper: Derbys, besondere Stadien und Spiele abseits des Radars. Mit Merkliste und aktuellen Infos zu Tickets und Gästefans.',
  alternates: {canonical: '/kalender'},
  robots: {index: true, follow: true},
}

export default async function Kalender() {
  const [{matches},guides,background] = await Promise.all([getCalendarData(),getCountryGuides({summaryOnly:true}),getDestinationCover('calendar')])

  return <>
    <Header />
    <main className="destination-shell">
      <DestinationCover variant="calendar" background={background} eyebrow="TANDEMHOPPER / GROUNDHOPPING-RADAR" title="SPIELE, DIE SICH" accent="LOHNEN." description="Unsere handverlesenen Spieltipps: große Derbys, selten bespielte Stadien und besondere Partien, die man leicht übersieht." photo="/assets/fans-close.jpg" position="50% 45%" target="spieltipps" action="ZU DEN SPIELTIPPS"/>
      <div className="calendar-page destination-tool" id="spieltipps"><div className="destination-section-heading"><p className="eyebrow">UNSERE AUSWAHL</p><h2>SPIELTIPPS</h2></div>
      <p className="portal-calendar-note"><strong>Spiele merken &amp; wieder reinschauen.</strong> In den Spieldetails ergänzen wir laufend neue Infos zu Kartenverkauf, Gästefans und Anstoßzeiten.</p>
      <CalendarExplorer matches={matches.map(calendarSummary)} guides={guides.map(({slug,title})=>({slug,title}))} />
      <p className="calendar-note"><strong>Ein Spiel fehlt?</strong> Unser Kalender ist eine Auswahl und kein vollständiger Spielplan. Wenn ihr einen Tipp habt, meldet euch gerne bei uns. Termine und Gästefanregeln solltet ihr vor der Reise noch einmal prüfen.</p>
      </div>
    </main>
    <Footer />
  </>
}

