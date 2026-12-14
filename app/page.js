import Link from 'next/link'
import Header from '../components/Header'
import Footer from '../components/Footer'

export const metadata={
  title:{absolute:'Tandemhopper – Groundhopping & Fankultur'},
  description:'Handverlesene Spieltipps, Berichte aus den Kurven, Flugverbindungen und Groundhopping-Guides für deine nächste Fußballreise.',
  alternates:{canonical:'/'},
  openGraph:{url:'/',title:'Tandemhopper – Groundhopping & Fankultur'},
}

const destinations=[
  {number:'01',label:'MAGAZIN',title:'Berichte & News',copy:'Spielberichte, Fankultur und aktuelle Meldungen.',action:'Zur Startseite',href:'/startseite',icon:'news'},
  {number:'02',label:'SPIELPLANUNG',title:'Spieltipps',copy:'Derbys, besondere Stadien und Fanszenen. Handverlesen von uns.',action:'Zum Kalender',href:'/kalender',icon:'calendar'},
  {number:'03',label:'ANREISE',title:'Flugfinder',copy:'Direktverbindungen für deine nächste Fußballreise.',action:'Flüge finden',href:'/flugfinder',icon:'flight'},
  {number:'04',label:'REISEWISSEN',title:'Länderkompass',copy:'Groundhopping-Guides zu Stadien, Tickets und Anreise.',action:'Länder entdecken',href:'/laender',icon:'guide'},
]

function TileIcon({type}){
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type==='news'&&<><rect x="11" y="12" width="42" height="40"/><path d="M17 20h30M17 27h13v13H17zM36 28h11M36 34h11M36 40h11M17 46h30"/></>}
    {type==='calendar'&&<><rect x="10" y="15" width="44" height="39"/><path d="M10 26h44M21 10v10M43 10v10M20 33h5M31 33h5M42 33h5M20 42h5M31 42h5"/><path d="m41 43 3 3 5-7"/></>}
    {type==='flight'&&<><path d="M10 51c9-4 9-16 20-16s12 11 22 3" strokeDasharray="3 5"/><path d="m30 11 8 15 13-7 4 3-10 11 5 14-4 3-10-12-10 5-4-4 9-9-5-16z"/><circle cx="10" cy="51" r="3"/></>}
    {type==='guide'&&<><circle cx="32" cy="32" r="23"/><path d="M9 32h46M32 9c-17 11-17 35 0 46M32 9c17 11 17 35 0 46M13 20h38M13 44h38"/><path d="m32 18 5 14-5 14-5-14z" fill="currentColor" stroke="none"/></>}
  </svg>
}

export default function Landing(){
  return <><Header/><main className="landing-portal">
    <div className="landing-intro"><p className="eyebrow">GROUNDHOPPING · FANKULTUR · FUSSBALLREISEN</p><h1>FUSSBALL DORT, WO’S<br className="landing-break"/> SPANNEND WIRD.</h1><p>Alles für deine nächste Tour. Und für die Zeit dazwischen.</p></div>
    <div className="landing-grid" aria-label="Unsere Angebote">
      {destinations.map(item=><Link className={'landing-tile landing-'+item.icon} key={item.href} href={item.href}>
        <div className="landing-tile-top"><span>{item.number} / {item.label}</span><TileIcon type={item.icon}/></div>
        <div><h2>{item.title}</h2><p>{item.copy}</p></div>
        <span className="landing-action">{item.action}<span aria-hidden="true">→</span></span>
      </Link>)}
    </div>
    <div className="landing-bottom"><span>Von Groundhoppern für Groundhopper.</span><Link href="/ueber-uns">Über Tandemhopper →</Link></div>
  </main><Footer/></>
}
