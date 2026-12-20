import Link from 'next/link'
import Header from '../../components/Header'
import DestinationCover from '../../components/DestinationCover'
import {getDestinationCover} from '../../lib/destinationCovers'
import Footer from '../../components/Footer'
import styles from './about.module.css'

export const metadata={
  title:'Über Tandemhopper',
  description:'Tandemhopper ist ein privates Groundhopping-Projekt: Spieltipps, Fankultur, Länderkompass, Reiseplanung und aktuelle Informationen für Fußballreisende.',
  alternates:{canonical:'/ueber-uns'},
  openGraph:{
    type:'website',
    locale:'de_DE',
    url:'/ueber-uns',
    siteName:'Tandemhopper',
    title:'Über Tandemhopper',
    description:'Groundhopping, Fankultur und Fußballreisen – mit persönlichem Blick, lokaler Recherche und Interesse an den Geschichten neben dem Platz.',
    images:[{url:'/assets/grounds-oldschool.jpg',alt:'Zuschauer an einem alten Fußballplatz'}],
  },
  twitter:{
    card:'summary_large_image',
    title:'Über Tandemhopper',
    description:'Groundhopping, Fankultur und Fußballreisen – mit Blick auf die Geschichten neben dem Platz.',
    images:['/assets/grounds-oldschool.jpg'],
  },
}

const offers = [
  { title: 'Spieltipps', text: 'Ausgewählte Derbys, besondere Stadien und interessante Fanszenen – mit Terminen und Gründen für einen Besuch.', href: '/kalender', link: 'Spieltipps ansehen' },
  { title: 'Länderkompass', status: 'Im Aufbau', text: 'Spielpläne, Ticketkauf, Fanszenen und Reisetipps für Länderpunktsammler. Hongkong und Macau sind unsere ersten Modellversuche.', href: '/laender', link: 'Länder entdecken' },
  { title: 'Kurzmeldungen', text: 'Terminierungen, Gästefanverbote, Stadionwechsel und andere für Hopper relevante Neuigkeiten.', href: '/geschichten?filter=fankultur', link: 'Meldungen lesen' },
  { title: 'WhatsApp-Kanal', text: 'Die nützlichsten Meldungen und Spieltipps regelmäßig direkt aufs Handy.', href: 'https://whatsapp.com/channel/0029Vb8tvGq29756PquCbC1F', link: 'Kanal abonnieren' },
  { title: 'Flugfinder', status: 'Im Aufbau', text: 'Flugverbindungen und Ideen für die nächste Fußballreise.', href: '/flugfinder', link: 'Flugfinder öffnen' },
  { title: 'Spielberichte', text: 'Eigene Eindrücke und Hintergründe mit journalistischem Anspruch, auch aus wenig beachteten Ligen, Regionen und Wettbewerben.', href: '/geschichten?filter=spielbericht', link: 'Berichte lesen' },
]

export const revalidate=86400
export default async function About(){
  const background=await getDestinationCover('about')
  return <>
    <Header/>
    <main className="destination-shell about-destination">
      <DestinationCover variant="about" background={background} eyebrow="DAS PROJEKT / TANDEMHOPPER" title="VON HOPPERN." accent="FÜR HOPPER." description="Fußballreisen einfacher machen, Erfahrungen teilen und die Welt abseits der großen Arenen entdecken. Ein privates Projekt aus der Kurve." photo="/assets/grounds-oldschool.jpg" position="50% 46%" target="unser-projekt" action="LERNE UNS KENNEN"/>
      <div className={styles.page} id="unser-projekt">
      <section className="about-manifesto">
        <p className="eyebrow">WAS UNS ANTREIBT</p>
        <h2>FUSSBALL<span>.</span><br/>FANKULTUR<span>.</span><br/>FERNWEH<span>.</span></h2>
        <div><p>Wir betreiben Tandemhopper in unserer Freizeit. Uns interessieren nicht nur die großen Spiele, sondern auch die Geschichten neben dem Platz, die kleinen Stadien und die nächste Reise.</p><p>Wir bündeln unser Reisewissen und entwickeln das Projekt mit euren Erfahrungen und eurem Feedback weiter.</p></div>
      </section>
      <section className={styles.formats}>
        <h2>WAS DU HIER FINDEST</h2>
        <div className={styles.formatGrid}>
          {offers.map(offer => <article className={styles.formatCard} key={offer.title}>
            <h3>{offer.title}{offer.status && <span className={styles.eyebrow} style={{margin: 0, fontSize: 12, whiteSpace: 'nowrap'}}> · {offer.status}</span>}</h3>
            <p>{offer.text}</p>
            {offer.href.startsWith('https://')
              ? <a href={offer.href} target="_blank" rel="noreferrer">{offer.link} →</a>
              : <Link href={offer.href}>{offer.link} →</Link>}
          </article>)}
        </div>
      </section>

      <section className={styles.photoGrid} aria-label="Tandemhopper unterwegs">
        <figure>
          <img src="/assets/fans-close.jpg" alt="Dicht gefüllte Fußballkurve" loading="lazy" decoding="async"/>
          <figcaption>GROSSE KURVEN. KLEINE DETAILS.</figcaption>
        </figure>
        <figure>
          <img src="/assets/fankultur-pyro.jpg" alt="Fanszene mit Pyrotechnik" loading="lazy" decoding="async"/>
          <figcaption>FANKULTUR AUS NÄCHSTER NÄHE.</figcaption>
        </figure>
        <figure>
          <img src="/assets/unterwegs.jpg" alt="Fußballreise abseits der großen Arenen" loading="lazy" decoding="async"/>
          <figcaption>FUSSBALL DORT, WO NICHT JEDER HINSCHAUT.</figcaption>
        </figure>
      </section>

      <section className={styles.closing}>
        <div className={styles.closingGrid}>
          <div>
            <h2>WORAN WIR ARBEITEN</h2>
            <p>Wir möchten den Länderkompass auf weitere Länderpunkte ausweiten, den Flugfinder verbessern und möglicherweise eine Austauschplattform für Hopper aufbauen. Wir probieren aus, was funktioniert – und was nicht.</p>
          </div>
          <div className={styles.feedback}>
            <h2>EUER FEEDBACK</h2>
            <p>Kennt ihr spannende Derbys, bestimmte Länder oder Fanszenen besonders gut? Habt ihr Tipps zu Tickets, Spielplänen oder der Reiseplanung? Teilt eure Erfahrungen gerne mit uns. Auch Korrekturen, Ideen und ehrliche Kritik sind willkommen.</p>
          </div>
        </div>
        <div className={styles.contact}>
          <h2>KONTAKT</h2>
          <div className={styles.closingActions}>
            <a href="mailto:kontakt@tandemhopper.de">kontakt@tandemhopper.de →</a>
            <a href="https://www.instagram.com/tandemhopper/" target="_blank" rel="noreferrer">Instagram →</a>
            <a href="https://www.facebook.com/dietandemhopper/" target="_blank" rel="noreferrer">Facebook →</a>
          </div>
        </div>
      </section>
      </div>
    </main>
    <Footer/>
  </>
}
