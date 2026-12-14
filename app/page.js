import Link from 'next/link'

export const metadata={
  title:{absolute:'Tandemhopper – Groundhopping & Fankultur'},
  description:'Handverlesene Spieltipps, Berichte aus den Kurven, Flugverbindungen und Groundhopping-Guides für deine nächste Fußballreise.',
  alternates:{canonical:'/'},
  openGraph:{url:'/',type:'website',locale:'de_DE',siteName:'Tandemhopper',title:'Tandemhopper – Groundhopping & Fankultur',images:[{url:'/assets/fankultur-pyro.jpg',alt:'Flutlicht und Fankultur'}]},
}

const destinations=[
  {number:'01',title:'Berichte & News',copy:'Spielberichte, Fankultur und aktuelle Meldungen.',href:'/startseite'},
  {number:'02',title:'Spieltipps',copy:'Handverlesene Spiele, Derbys und besondere Stadien.',href:'/kalender'},
  {number:'03',title:'Flugfinder',copy:'Direktverbindungen für deine nächste Tour.',href:'/flugfinder'},
  {number:'04',title:'Länderkompass',copy:'Groundhopping-Guides, Tickets und Reisetipps.',href:'/laender'},
]

export default function Landing(){
  return <main className="stadium-entry">
    <img className="entry-wallpaper" src="/assets/fankultur-pyro.jpg" alt="" fetchPriority="high" decoding="async"/>
    <div className="entry-overlay" aria-hidden="true"/>
    <header className="entry-header">
      <details className="entry-menu">
        <summary><span className="entry-menu-icon" aria-hidden="true"><i/><i/><i/></span><span>MENÜ</span></summary>
        <nav className="entry-menu-panel" aria-label="Hauptnavigation">
          {destinations.map(item=><Link key={item.href} href={item.href} prefetch={false}>{item.title}<span aria-hidden="true">↗</span></Link>)}
          <Link href="/geschichten" prefetch={false}>Alle Geschichten <span aria-hidden="true">↗</span></Link>
          <Link href="/ueber-uns" prefetch={false}>Über uns <span aria-hidden="true">↗</span></Link>
          <div className="entry-menu-meta"><Link href="/datenschutz" prefetch={false}>Datenschutz</Link><a href="mailto:kontakt@tandemhopper.de">Kontakt</a></div>
        </nav>
      </details>
      <span className="entry-header-note">GROUNDHOPPING / FANKULTUR / FUSSBALLREISEN</span>
    </header>
    <div className="entry-center">
      <div className="entry-brand"><img src="/tandem-logo" alt="" width="200" height="193"/><span>TANDEMHOPPER</span></div>
      <h1>FUSSBALL DORT, WO’S<br className="entry-title-break"/> SPANNEND WIRD<span>.</span></h1>
      <p>Von der Kurve bis zur nächsten Tour.</p>
    </div>
    <div className="entry-destinations">
      <p className="entry-destination-label"><span>WO SOLL’S HINGEHEN?</span><span>01 — 04</span></p>
      <nav className="entry-options" aria-label="Unsere Angebote">
        {destinations.map(item=><Link className="entry-option" key={item.href} href={item.href} prefetch={false}>
          <div className="entry-option-top"><span>{item.number}</span><span className="entry-arrow" aria-hidden="true">↗</span></div>
          <h2>{item.title}</h2><p>{item.copy}</p>
        </Link>)}
      </nav>
      <div className="entry-bottom"><span>VON GROUNDHOPPERN FÜR GROUNDHOPPER.</span><Link href="/ueber-uns" prefetch={false}>DAS PROJEKT ↗</Link></div>
    </div>
  </main>
}
