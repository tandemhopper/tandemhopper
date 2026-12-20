import Header from '../../components/Header'
import DestinationCover from '../../components/DestinationCover'
import {getDestinationCover} from '../../lib/destinationCovers'
import Footer from '../../components/Footer'
import CalendarExplorer from '../../components/calendar/CalendarExplorer'
import {getCalendarData} from '../../lib/calendar'
import {getCountryGuides} from '../../lib/countryGuides'

// Keep the full calendar response cached between periodic refreshes.
export const revalidate = 900

export const metadata = {
  title: 'Groundhopping-Spieltipps',
  description: 'Ausgewählte Derbys, Fanszenen, besondere Stadien und seltene Spiele: Tandemhoppers Spieltipps in einer chronologischen Übersicht.',
  alternates: {canonical: '/kalender'},
  robots: {index: true, follow: true},
}

export default async function Kalender() {
  const [{matches},guides,background] = await Promise.all([getCalendarData(),getCountryGuides({summaryOnly:true}),getDestinationCover('calendar')])

  return <>
    <Header />
    <main className="destination-shell">
      <DestinationCover variant="calendar" background={background} eyebrow="TANDEMHOPPER / GROUNDHOPPING-RADAR" title="SPIELE, DIE SICH" accent="LOHNEN." description="Handverlesene Derbys, aktive Fanszenen und besondere Grounds. Kein gewöhnlicher Spielplan – sondern unsere Auswahl für deine nächste Tour." photo="/assets/fans-close.jpg" position="50% 45%" target="spieltipps" action="ZU DEN SPIELTIPPS"/>
      <div className="calendar-page destination-tool" id="spieltipps"><div className="destination-section-heading"><p className="eyebrow">HANDVERLESEN VON TANDEMHOPPER</p><h2>SPIELTIPPS</h2></div>
      <CalendarExplorer matches={matches} guides={guides.map(({slug,title})=>({slug,title}))} />
      <p className="calendar-note"><strong>Bewusst unvollständig.</strong> Fehlt ein Derby, ist das kein Datenfehler. Wir nehmen nur Spiele auf, bei denen wir einen konkreten Grund sehen, genauer hinzuschauen. Termine und Gästefanregeln vor der Reise bitte nochmals prüfen.</p>
      </div>
    </main>
    <Footer />
  </>
}
