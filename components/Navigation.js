'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
const items=[
 ['/startseite', 'STARTSEITE'], ['/geschichten','BERICHTE'], ['/kalender','SPIELTIPPS'],
 ['/laender','LÄNDER'], ['/flugfinder','FLUGFINDER'], ['/ueber-uns','ÜBER UNS']
]
export default function Navigation({className,staticMode=false}){
 const path=usePathname()||''
 return <nav className={className} aria-label="Hauptnavigation">{items.map(([href,label])=>{
  const active=!staticMode&&(href==='/startseite'?path==='/startseite':path===href||path.startsWith(href+'/')||(href==='/geschichten'&&path==='/flugrouten'))
  return <Link key={href} href={href} aria-current={active?'page':undefined} className={active?'nav-active':undefined}>{label}</Link>
 })}</nav>
}
