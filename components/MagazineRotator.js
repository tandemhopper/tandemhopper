'use client'

import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'

const delay=5500
export default function MagazineRotator({items}){
  const count=items.length
  const [index,setIndex]=useState(0)
  const [paused,setPaused]=useState(false)
  const [focus,setFocus]=useState(false)
  const [visible,setVisible]=useState(true)
  const [inView,setInView]=useState(true)
  const [reduced,setReduced]=useState(false)
  const [loaded,setLoaded]=useState([0])
  const root=useRef(null)
  const active=index%Math.max(1,count)
  const running=count>1&&!paused&&!focus&&!reduced&&visible&&inView

  useEffect(()=>{
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReduced(mq.matches)
    const visibility=()=>setVisible(!document.hidden)
    update();visibility()
    mq.addEventListener('change',update)
    document.addEventListener('visibilitychange',visibility)
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.1}):null
    if(root.current)observer?.observe(root.current)
    return ()=>{mq.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility);observer?.disconnect()}
  },[])

  useEffect(()=>{
    if(!running)return
    const next=(active+1)%count
    // Mount the next high-resolution image before switching, leaving its thumbnail as a visual fallback.
    setLoaded(old=>old.includes(next)?old:[...old,next])
    const timer=setTimeout(()=>setIndex(next),delay)
    return ()=>clearTimeout(timer)
  },[active,count,running])

  if(!count)return <Link className="magazine-archive-link" href="/geschichten">ALLE GESCHICHTEN <span aria-hidden="true">→</span></Link>
  return <div ref={root} className="magazine-grid magazine-rotator" aria-label="Die neuesten Beiträge"
    onFocusCapture={event=>setFocus(event.target.matches(':focus-visible'))}
    onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocus(false)}}>
    <div className="magazine-stage">
      {items.map((item,i)=><Link className={'magazine-lead'+(active===i?' is-active':'')} href={item.href} key={item.slug} tabIndex={active===i?0:-1} aria-hidden={active!==i}>
        <div className="magazine-lead-image">{item.image?<img src={loaded.includes(i)?item.image:item.thumbnail||item.image} alt={item.alt||item.title} fetchPriority={i===0?'high':'low'} loading={loaded.includes(i)?'eager':'lazy'} decoding="async"/>:<span aria-hidden="true">TANDEMHOPPER</span>}</div>
        <div className="magazine-lead-copy">
          <div className="magazine-meta"><span className="eyebrow">{item.tag}</span><time>{item.date}</time><span className="magazine-lead-arrow" aria-hidden="true">↗</span></div>
          <h2>{item.title}</h2>
          {item.teaser&&<p>{item.teaser}</p>}
        </div>
      </Link>)}
    </div>
    <div className="magazine-rail">
      <div className="magazine-rail-head"><span>NEU IM MAGAZIN</span>{count>1&&!reduced&&<button type="button" className="magazine-auto" onClick={()=>setPaused(v=>!v)} aria-pressed={!paused} aria-label={paused?'Automatischen Artikelwechsel aktivieren':'Automatischen Artikelwechsel deaktivieren'}>AUTOMATIK: {paused?'AUS':'AN'}</button>}</div>
      <div className="magazine-secondary" style={{'--magazine-count':count,'--magazine-duration':delay+'ms'}}>
        {items.map((item,i)=><div className={'magazine-row'+(active===i?' is-active':'')} key={item.slug} style={{gridTemplateColumns:'minmax(0,1fr)'}}>
          <Link className="magazine-small" href={item.href}>
            <span className="magazine-thumb">{item.thumbnail&&<img src={item.thumbnail} alt="" loading="lazy" decoding="async"/>}</span>
            <span className="magazine-small-copy"><span className="eyebrow">{item.tag}</span><strong>{item.title}</strong><time>{item.date}</time></span>
          </Link>
          {active===i&&running&&<span key={i} className="magazine-progress" aria-hidden="true"/>}
        </div>)}
      </div>
      <Link className="magazine-archive-link" href="/geschichten">ALLE GESCHICHTEN <span aria-hidden="true">→</span></Link>
    </div>
  </div>
}
