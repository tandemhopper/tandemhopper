import Link from 'next/link'
import EntryPhotography, {EntryMotionToggle} from '../components/EntryPhotography'
import {getLandingPhotos} from '../lib/landingPhotos'

export const revalidate=60

export const metadata={
  title:{absolute:'Tandemhopper – Groundhopping & Fankultur'},
  description:'Handverlesene Spieltipps, Berichte aus den Kurven, Flugverbindungen und Groundhopping-Guides für deine nächste Fußballreise.',
  alternates:{canonical:'/'},
  openGraph:{url:'/',type:'website',locale:'de_DE',siteName:'Tandemhopper',title:'Tandemhopper – Groundhopping & Fankultur',images:[{url:'/assets/grounds-oldschool.jpg',alt:'Zuschauer an einem alten Fußballplatz'}]},
}

const destinations=[
  {number:'01',title:'Berichte & News',copy:'Spielberichte, Fankultur und aktuelle Meldungen.',href:'/startseite',icon:'news',action:'Zum Magazin'},
  {number:'02',title:'Spieltipps',copy:'Handverlesene Spiele, Derbys und besondere Stadien.',href:'/kalender',icon:'calendar',action:'Zum Kalender'},
  {number:'03',title:'Flugfinder',copy:'Direktverbindungen für deine nächste Tour.',href:'/flugfinder',icon:'flight',action:'Flüge finden'},
  {number:'04',title:'Länderkompass',copy:'Groundhopping-Guides, Tickets und Reisetipps.',href:'/laender',icon:'guide',action:'Länder entdecken'},
]

function EntryIcon({type}){
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type==='news'&&<><rect x="10" y="12" width="44" height="40"/><path d="M17 20h30M17 27h13v13H17zM36 28h11M36 34h11M36 40h11M17 46h30"/></>}
    {type==='calendar'&&<><rect x="10" y="15" width="44" height="39"/><path d="M10 26h44M21 10v10M43 10v10M20 33h5M31 33h5M42 33h5M20 42h5M31 42h5m5 1 3 3 5-7"/></>}
    {type==='flight'&&<><path d="M9 51c9-4 9-16 20-16s12 11 22 3" strokeDasharray="3 5"/><path d="m30 11 8 15 13-7 4 3-10 11 5 14-4 3-10-12-10 5-4-4 9-9-5-16z"/><circle cx="9" cy="51" r="3"/></>}
    {type==='guide'&&<><circle cx="32" cy="32" r="23"/><path d="M9 32h46M32 9c-17 11-17 35 0 46M32 9c17 11 17 35 0 46M13 20h38M13 44h38"/><path d="m32 18 5 14-5 14-5-14z" fill="currentColor" stroke="none"/></>}
  </svg>
}

export default async function Landing(){
  const photos=await getLandingPhotos()
  return <main className="entry-page">
    <section className="stadium-entry" aria-labelledby="entry-title">
      <EntryPhotography photos={photos}>
      <div className="entry-overlay" aria-hidden="true"/>
      <header className="entry-header">
        <details className="entry-menu">
          <summary><span className="entry-menu-icon" aria-hidden="true"><i/><i/><i/></span><span>MENÜ</span></summary>
          <nav className="entry-menu-panel" aria-label="Hauptnavigation">
            {destinations.map(item=><Link key={item.href} href={item.href} prefetch={false}>{item.title}<span aria-hidden="true">↗</span></Link>)}
            <Link href="/geschichten" prefetch={false}>Alle Geschichten <span aria-hidden="true">↗</span></Link>
            <Link href="/ueber-uns" prefetch={false}>Über uns <span aria-hidden="true">↗</span></Link>
            <EntryMotionToggle/>
            <div className="entry-menu-meta"><Link href="/datenschutz" prefetch={false}>Datenschutz</Link><a href="mailto:kontakt@tandemhopper.de">Kontakt</a></div>
          </nav>
        </details>
        <span className="entry-header-note">GROUNDHOPPING / FANKULTUR / FUSSBALLREISEN</span>
      </header>
      <div className="entry-center">
        <div className="entry-brand"><img src="/tandem-logo" alt="" width="200" height="193"/><span>TANDEMHOPPER</span></div>
        <h1 id="entry-title">FUSSBALL DORT, WO’S SPANNEND WIRD<span>.</span></h1>
      </div>
      <div className="entry-destinations">
        <p className="entry-destination-label"><span>WO SOLL’S HINGEHEN?</span><span>01 — 04</span></p>
        <nav className="entry-options" aria-label="Unsere Angebote">
          {destinations.map(item=><Link className="entry-option" key={item.href} href={item.href} prefetch={false}>
            <div className="entry-option-top"><span>{item.number}</span><EntryIcon type={item.icon}/></div>
            <h2>{item.title}</h2><p>{item.copy}</p>
            <span className="entry-action">{item.action}<span className="entry-arrow" aria-hidden="true">↗</span></span>
          </Link>)}
        </nav>
      </div>
      <div className="entry-bottom"><span>VON GROUNDHOPPERN FÜR GROUNDHOPPER.</span><a className="entry-scroll" href="#projekt">DAS PROJEKT <span aria-hidden="true">↓</span></a></div>
      </EntryPhotography>
    </section>
    <section className="entry-about" id="projekt" aria-labelledby="entry-about-title">
      <div className="entry-about-inner">
        <div className="entry-about-copy">
          <p className="eyebrow">ÜBER TANDEMHOPPER</p>
          <h2 id="entry-about-title">VON GROUNDHOPPERN.<br/>FÜR GROUNDHOPPER<span>.</span></h2>
          <p>Wir möchten ein Portal aufbauen, das Fußballreisen einfacher macht, relevantes Wissen bündelt und Groundhopper miteinander vernetzt.</p>
          <p>Wir betreiben Tandemhopper in unserer Freizeit. Ein privates Projekt, das mit euren Erfahrungen und eurem Feedback wächst.</p>
          <div className="entry-about-actions"><Link href="/ueber-uns">MEHR ÜBER UNS <span aria-hidden="true">→</span></Link><Link href="/startseite">ZUM MAGAZIN <span aria-hidden="true">→</span></Link></div>
        </div>
        <figure className="entry-about-photo"><img src="/assets/grounds-oldschool.jpg" alt="Zuschauer an einem alten Fußballplatz" loading="lazy" decoding="async"/><figcaption>FUSSBALL ABSEITS DER GROSSEN ARENEN.</figcaption></figure>
      </div>
      <div className="entry-about-footer"><span>© TANDEMHOPPER</span><div><Link href="/datenschutz">Datenschutz</Link><a href="mailto:kontakt@tandemhopper.de">Kontakt</a><a href="https://www.instagram.com/tandemhopper/" target="_blank" rel="noreferrer">Instagram</a></div><a href="#entry-title">Nach oben ↑</a></div>
    </section>
  </main>
}
