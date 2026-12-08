'use client'
import Link from 'next/link'
import {usePathname,useSearchParams} from 'next/navigation'
const items=[
 ['/', 'STARTSEITE'], ['/geschichten?filter=spielbericht','SPIELBERICHTE'],
 ['/geschichten?filter=fankultur','KURZMELDUNGEN'], ['/kalender','SPIELTIPPS'],
 ['/laender','LÄNDER'], ['/flugfinder','FLUGFINDER'], ['/ueber-uns','ÜBER UNS']
]
function NavLinks({className,path='',filter=''}) {
 return <nav className={className} aria-label="Hauptnavigation">{items.map(([href,label])=>{
  const [base,query]=href.split('?')
  const active=query?path===base&&query==='filter='+filter:base==='/'?path==='/':path===base||path.startsWith(base+'/')
  return <Link key={href} href={href} aria-current={active?'page':undefined} className={active?'nav-active':undefined}>{label}</Link>
 })}</nav>
}
function CurrentNavigation({className}){
 const path=usePathname()||''
 const filter=useSearchParams().get('filter')||''
 return <NavLinks className={className} path={path} filter={filter}/>
}
export default function Navigation({className,staticMode=false}){
 return staticMode?<NavLinks className={className}/>:<CurrentNavigation className={className}/>
}
