'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
const items=[
 ['/startseite', 'STARTSEITE'], ['/geschichten','BERICHTE'], ['/kalender','SPIELTIPPS'],
 ['/laender','LÄNDERKOMPASS'], ['/flugfinder','FLUGFINDER'], ['/ueber-uns','ÜBER UNS']
]
export default function Navigation({className,staticMode=false}){
 const path=usePathname()||''
 return <nav className={className} aria-label="Hauptnavigation">{items.map(([href,label])=>{
  const active=!staticMode&&(href==='/startseite'?path==='/startseite':path===href||path.startsWith(href+'/')||(href==='/geschichten'&&path==='/flugrouten'))
  return <Link key={href} href={href} aria-current={active?'page':undefined} className={active?'nav-active':undefined}>{label}</Link>
 })}<Link className="nav-search" href="/geschichten#suche" aria-label="Berichte suchen" title="Berichte suchen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5 5"/></svg><span>SUCHE</span></Link></nav>
}
