'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect,useId,useRef,useState} from 'react'

const items=[
 ['/startseite','BERICHTE'], ['/kalender','SPIELTIPPS'], ['/turnierkompass','TURNIERKOMPASS'],
 ['/laender','LÄNDERKOMPASS'], ['/flugfinder','FLUGFINDER'], ['/regionalliga-kompass','REGIONALLIGA-KOMPASS'], ['/ueber-uns','ÜBER UNS']
]
const reportItems=[
 ['/geschichten','Alle Geschichten'],
 ['/geschichten?filter=spielbericht','Spielberichte'],
 ['/geschichten?filter=fankultur','Kurzmeldungen'],
 ['/geschichten?filter=reisen','Reisen']
]
export default function Navigation({className,staticMode=false}){
 const path=usePathname()||''
 const [open,setOpen]=useState(false)
 const group=useRef(null)
 const toggle=useRef(null)
 const menuId=useId()
 const desktop=className==='main-nav'
 useEffect(()=>{setOpen(false)},[path])
 useEffect(()=>{
   if(!open)return
   const close=e=>{if(!group.current?.contains(e.target))setOpen(false)}
   document.addEventListener('pointerdown',close)
   return ()=>document.removeEventListener('pointerdown',close)
 },[open])
 function navigate(e){
   setOpen(false)
   const mobile=e.currentTarget.closest('.mobile-menu')
   if(mobile)mobile.open=false
 }
 return <nav className={className} aria-label="Hauptnavigation">{items.map(([href,label])=>{
  const reports=href==='/startseite'
  const inArchive=path==='/geschichten'||path.startsWith('/geschichten/')||path==='/flugrouten'
  const active=!staticMode&&(path===href||path.startsWith(href+'/')||(reports&&inArchive))
  if(href==='/regionalliga-kompass')return <Link key={href} href={href} prefetch={false} onClick={navigate} aria-label="Regionalliga-Kompass" aria-current={active?'page':undefined} className={active?'nav-active':undefined}>{desktop?'REGIONALLIGA':label}</Link>
  if(href==='/turnierkompass')return <Link key={href} href={href} prefetch={false} onClick={navigate} aria-label="Turnierkompass" aria-current={active?'page':undefined} className={active?'nav-active':undefined}>{desktop?'TURNIERE':label}</Link>
  const link=<Link href={href} prefetch={false} onClick={navigate} aria-current={active&&path===href?'page':undefined} className={active?'nav-active':undefined}>{label}</Link>
  if(!reports)return <Link key={href} href={href} prefetch={false} onClick={navigate} aria-current={active?'page':undefined} className={active?'nav-active':undefined}>{label}</Link>
  return <div key={href} className="nav-reports" ref={group} onPointerEnter={e=>{if(desktop&&e.pointerType==='mouse')setOpen(true)}} onPointerLeave={e=>{if(desktop&&e.pointerType==='mouse'&&!group.current?.contains(document.activeElement))setOpen(false)}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus();e.stopPropagation()}}}>
    <div className="nav-reports-main">{link}<button ref={toggle} type="button" className="nav-reports-toggle" aria-label="Untermenü Berichte" aria-expanded={open} aria-controls={menuId} onClick={()=>setOpen(v=>!v)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6"/></svg></button></div>
    <div id={menuId} className="nav-reports-sub" hidden={!open}>{reportItems.map(([url,name])=><Link key={url} href={url} prefetch={false} onClick={navigate}>{name}<span aria-hidden="true">→</span></Link>)}</div>
  </div>
 })}<Link className="nav-search" href="/geschichten#suche" onClick={navigate} aria-label="Berichte suchen" title="Berichte suchen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5 5"/></svg><span>SUCHE</span></Link></nav>
}

