'use client';
import Link from 'next/link';
import {Suspense,useEffect,useRef,useState} from 'react';
import Navigation from './Navigation';

const IconInstagram=()=> <svg viewBox="0 0 24 24"><rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="17.6" cy="6.6" r="1.15" fill="currentColor"/></svg>;
const IconFacebook=()=> <svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.8 21v-8h2.8l.42-3.1H13.8V8c0-.9.25-1.5 1.58-1.5H17V3.75c-.28-.04-1.24-.12-2.36-.12-2.34 0-3.94 1.43-3.94 4.05V9.9H8.05V13h2.65v8h3.1Z"/></svg>;
const IconYoutube=()=> <svg viewBox="0 0 24 24"><path fill="currentColor" d="M21.25 7.1a3 3 0 0 0-2.1-2.12C17.3 4.5 12 4.5 12 4.5s-5.3 0-7.15.48A3 3 0 0 0 2.75 7.1 31 31 0 0 0 2.3 12a31 31 0 0 0 .45 4.9 3 3 0 0 0 2.1 2.12c1.85.48 7.15.48 7.15.48s5.3 0 7.15-.48a3 3 0 0 0 2.1-2.12A31 31 0 0 0 21.7 12a31 31 0 0 0-.45-4.9ZM10.05 15.25v-6.5L15.7 12l-5.65 3.25Z"/></svg>;
const IconWhatsapp=()=> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7Z"/><path d="M9.2 8.4c.3 2.7 2.2 4.7 4.9 5.2"/><path d="M9.2 8.4l1.1-.5.8 1.8-.8.7"/><path d="M14.1 13.6l.7-.9 1.8.8-.5 1.1"/></svg>;

const Socials=({className})=> <div className={className}><a href="https://www.instagram.com/tandemhopper/" target="_blank" rel="noreferrer" aria-label="Instagram"><IconInstagram/></a><a href="https://www.facebook.com/dietandemhopper/" target="_blank" rel="noreferrer" aria-label="Facebook"><IconFacebook/></a><a href="https://www.youtube.com/@tandemhopper" target="_blank" rel="noreferrer" aria-label="YouTube"><IconYoutube/></a><a href="https://whatsapp.com/channel/0029Vb8tvGq29756PquCbC1F" target="_blank" rel="noreferrer" aria-label="WhatsApp-Kanal"><IconWhatsapp/></a></div>;

export default function Header(){
 const header=useRef(null);
 const [hidden,setHidden]=useState(false);
 useEffect(()=>{
  let last=Math.max(0,window.scrollY), direction=0, distance=0, frame=0;
  const root=document.documentElement;
  const measure=()=>{if(header.current)root.style.setProperty('--th-header-height',header.current.offsetHeight+'px')};
  measure();
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
  if(header.current)observer?.observe(header.current);
  function update(){
   frame=0;
   const y=Math.max(0,window.scrollY), delta=y-last;
   last=y;
   if(y<90||header.current?.matches(':has(:focus-visible)')||header.current?.querySelector('details[open],button[aria-expanded="true"]')){
    distance=0;setHidden(false);return;
   }
   if(!delta)return;
   const nextDirection=Math.sign(delta);
   if(nextDirection!==direction){direction=nextDirection;distance=0;}
   distance+=Math.abs(delta);
   if(distance>= (direction>0?32:12)){setHidden(direction>0);distance=0;}
  }
  function scroll(){if(!frame)frame=requestAnimationFrame(update);}
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  return ()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('resize',measure);observer?.disconnect();if(frame)cancelAnimationFrame(frame);root.style.removeProperty('--th-header-height');};
 },[]);
 return <header ref={header} onFocusCapture={()=>setHidden(false)} className={'site-header th-scroll-header'+(hidden?' th-header-hidden':'')}>
  <Link className="brand" href="/"><span className="brand-mark"><img src="/tandem-logo" alt="Tandemhopper Tandem-Signet"/></span><span className="brand-copy"><strong>TANDEMHOPPER</strong><small>FUSSBALL. FANKULTUR. FERNWEH.</small></span></Link>
  <Suspense fallback={<Navigation className="main-nav" staticMode/>}><Navigation className="main-nav"/></Suspense>
  <Socials className="social-nav"/>
  <details className="mobile-menu">
   <summary aria-label="Menü öffnen"><span></span><span></span><span></span></summary>
   <div className="mobile-menu-panel">
    <Suspense fallback={<Navigation className="mobile-nav" staticMode/>}><Navigation className="mobile-nav"/></Suspense>
    <Socials className="mobile-socials"/>
   </div>
  </details>
 </header>
}
