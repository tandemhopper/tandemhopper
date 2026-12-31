import Link from 'next/link'
import KompassIcon from '../components/KompassIcon'
import EntryPhotography, {EntryMotionToggle,EntryPhotoCaption} from '../components/EntryPhotography'
import {getLandingPhotos} from '../lib/landingPhotos'

export const revalidate=300

export const metadata={
  title:{absolute:'Tandemhopper – Groundhopping & Fankultur'},
  description:'Spieltipps, Reiseberichte, Fanszenen und praktische Tools für Groundhopper. Von Fußballfans, die selbst gerne unterwegs sind.',
  alternates:{canonical:'/'},
  openGraph:{url:'/',type:'website',locale:'de_DE',siteName:'Tandemhopper',title:'Tandemhopper – Groundhopping & Fankultur',images:[{url:'/assets/grounds-oldschool.jpg',alt:'Zuschauer an einem alten Fußballplatz'}]},
}

const destinations=[
  {title:'Berichte & News',copy:'Spielberichte, Fankultur und aktuelle Meldungen.',href:'/startseite',icon:'news'},
  {title:'Spieltipps',copy:'Derbys, besondere Grounds und unsere Empfehlungen.',href:'/kalender',icon:'calendar'},
  {title:'Turniere',copy:'Turniere und Endspiele weltweit',href:'/turnierkompass',icon:'tournament',menuTitle:'Turnierkompass'},
  {title:'Länder',copy:'Groundhopping-Guides und Tickets',href:'/laender',icon:'guide'},
  {title:'Flüge',copy:'Direktflüge finden',href:'/flugfinder',icon:'flight',menuTitle:'Flugfinder'},
  {title:'Regionalliga-Kompass',copy:'Staffeln einteilen und Auswärtsfahrten berechnen.',href:'/regionalliga-kompass',icon:'compass'},
]
const primary=destinations.slice(0,2)
const travel=destinations.slice(2,5)
const regional=destinations[5]
const reports=[
  ['/startseite','Berichte & News'],
  ['/geschichten','Alle Geschichten'],
  ['/geschichten?filter=spielbericht','Spielberichte'],
  ['/geschichten?filter=fankultur','Kurzmeldungen'],
  ['/geschichten?filter=reisen','Reisen'],
]

function EntryIcon({type}){
  if(type==='compass')return <KompassIcon/>
  return <svg className={'entry-symbol entry-symbol-'+type} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type==='news'&&<><rect x="10" y="12" width="44" height="40"/><path d="M17 20h30M17 27h13v13H17zM36 28h11M36 34h11M36 40h11M17 46h30"/></>}
    {type==='calendar'&&<><rect x="10" y="15" width="44" height="39"/><path d="M10 26h44M21 10v10M43 10v10M20 33h5M31 33h5M42 33h5M20 42h5M31 42h5m5 1 3 3 5-7"/></>}
    {type==='tournament'&&<><path d="M19 11h26v14a13 13 0 0 1-26 0zM19 15H9v5a12 12 0 0 0 12 12m24-17h10v5a12 12 0 0 1-12 12M32 38v11M21 54h22v-5H21z"/></>}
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
            <details className="entry-report-menu">
              <summary>Berichte</summary>
              <div className="entry-report-links">{reports.map(([href,title])=><Link key={href} href={href} prefetch={false}>{title}<span aria-hidden="true">↗</span></Link>)}</div>
            </details>
            {destinations.slice(1).map(item=><Link key={item.href} href={item.href} prefetch={false}>{item.menuTitle||item.title}<span aria-hidden="true">↗</span></Link>)}
            <EntryMotionToggle/>
            <div className="entry-menu-meta"><Link href="/datenschutz" prefetch={false}>Datenschutz</Link><a href="mailto:kontakt@tandemhopper.de">Kontakt</a></div>
          </nav>
        </details>
        <span className="entry-header-note">GROUNDHOPPING / FANKULTUR / FUSSBALLREISEN</span>
      </header>
      <div className="entry-center">
        <div className="entry-brand"><img src="/tandem-logo" alt="" width="200" height="193"/><span>TANDEMHOPPER</span></div>
        <h1 id="entry-title">FUSSBALL. FANKULTUR. <span className="entry-motto-last">FERNWEH<span>.</span></span></h1>
      </div>
      <div className="entry-destinations">
        <p className="entry-destination-label"><span>WO SOLL’S HINGEHEN?</span></p>
        <nav className="entry-hub" aria-label="Unsere Angebote">
          {primary.map(item=><Link className="entry-hub-primary" key={item.href} href={item.href} prefetch={false}>
            <EntryIcon type={item.icon}/>
            <div><h2>{item.title}</h2><p>{item.copy}</p></div>
            <span className="entry-hub-arrow" aria-hidden="true">↗</span>
          </Link>)}
          <section className="entry-hub-travel" aria-labelledby="entry-travel-title">
            <h2 id="entry-travel-title">Deine nächste Tour</h2>
            <div className="entry-hub-travel-links">{travel.map(item=><Link key={item.href} href={item.href} prefetch={false}>
              <EntryIcon type={item.icon}/>
              <div className="entry-hub-travel-text"><strong>{item.title}</strong><span>{item.copy}</span></div>
              <span className="entry-hub-arrow" aria-hidden="true">↗</span>
            </Link>)}</div>
          </section>
          <Link className="entry-hub-regional" href={regional.href} prefetch={false}>
            <EntryIcon type={regional.icon}/>
            <div><h2>{regional.title}</h2><p>{regional.copy}</p></div>
            <span className="entry-hub-arrow" aria-hidden="true">↗</span>
          </Link>
        </nav>
      </div>
      <div className="entry-bottom"><EntryPhotoCaption/><a className="entry-scroll" href="#projekt">DAS PROJEKT <span aria-hidden="true">↓</span></a></div>
      </EntryPhotography>
    </section>
    <section className="entry-about" id="projekt" aria-labelledby="entry-about-title">
      <div className="entry-about-inner">
        <div className="entry-about-copy">
          <p className="eyebrow">ÜBER TANDEMHOPPER</p>
          <h2 id="entry-about-title">VON GROUNDHOPPERN.<br/>FÜR GROUNDHOPPER<span>.</span></h2>
          <p>Bei Tandemhopper sammeln wir Spieltipps, berichten von unseren Touren und teilen, was euch bei der Planung weiterhelfen kann.</p>
          <p>Wir betreiben das Projekt in unserer Freizeit und entwickeln es mit euren Erfahrungen und eurem Feedback weiter.</p>
          <div className="entry-about-actions"><Link href="/ueber-uns">MEHR ÜBER UNS <span aria-hidden="true">→</span></Link><Link href="/startseite">ZU DEN BERICHTEN <span aria-hidden="true">→</span></Link></div>
        </div>
        <figure className="entry-about-photo"><img src="/assets/grounds-oldschool.jpg" alt="Zuschauer an einem alten Fußballplatz" loading="lazy" decoding="async"/><figcaption>FUSSBALL ABSEITS DER GROSSEN ARENEN.</figcaption></figure>
      </div>
      <div className="entry-about-footer"><span>© TANDEMHOPPER</span><div><Link href="/datenschutz">Datenschutz</Link><a href="mailto:kontakt@tandemhopper.de">Kontakt</a><a href="https://www.instagram.com/tandemhopper/" target="_blank" rel="noreferrer">Instagram</a></div><a href="#entry-title">Nach oben ↑</a></div>
    </section>
  </main>
}

