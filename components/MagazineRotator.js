'use client'

import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'

const delay=8000
export default function MagazineRotator({items}){
  const count=items.length
  const [index,setIndex]=useState(0)
  const [paused,setPaused]=useState(false)
  const [hover,setHover]=useState(false)
  const [focus,setFocus]=useState(false)
  const [visible,setVisible]=useState(true)
  const [inView,setInView]=useState(true)
  const [reduced,setReduced]=useState(false)
  const [loaded,setLoaded]=useState([0])
  const root=useRef(null)
  const active=index%Math.max(1,count)

  useEffect(()=>{
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReduced(mq.matches)
    const visibility=()=>setVisible(!document.hidden)
    update();visibility()
    mq.addEventListener('change',update)
    document.addEventListener('visibilitychange',visibility)
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.15}):null
    if(root.current)observer?.observe(root.current)
    return ()=>{mq.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility);observer?.disconnect()}
  },[])

  useEffect(()=>{
    if(count<2||paused||hover||focus||reduced||!visible||!inView)return
    const next=(active+1)%count
    const image=items[next].image
    let preload
    if(image){preload=new Image();preload.src=image}
    const timer=setTimeout(()=>{setLoaded(old=>old.includes(next)?old:[...old,next]);setIndex(next)},delay)
    return ()=>clearTimeout(timer)
  },[active,count,paused,hover,focus,reduced,visible,inView,items])

  function select(i){setLoaded(old=>old.includes(i)?old:[...old,i]);setIndex(i);setPaused(true)}
  if(!count)return null
  return <div ref={root} className="magazine-grid magazine-rotator" aria-label="Die neuesten Beiträge" onPointerEnter={event=>{if(event.pointerType==='mouse')setHover(true)}} onPointerLeave={()=>setHover(false)} onFocus={()=>setFocus(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocus(false)}}>
    <div className="magazine-stage">
      {items.map((item,i)=><Link className={'magazine-lead'+(active===i?' is-active':'')} href={item.href} key={item.slug} tabIndex={active===i?0:-1} aria-hidden={active!==i}>
        <div className="magazine-lead-image">{item.image&&loaded.includes(i)?<img src={item.image} alt={item.alt||item.title} fetchPriority={i===0?'high':'auto'} decoding="async"/>:<span aria-hidden="true">TANDEMHOPPER</span>}</div>
        <div className="magazine-lead-copy"><div className="magazine-meta"><span className="eyebrow">{item.tag}</span><time>{item.date}</time></div><h2>{item.title}</h2><p>{item.teaser}</p><span className="magazine-lead-arrow" aria-hidden="true">↗</span></div>
      </Link>)}
    </div>
    <div className="magazine-rail">
      <div className="magazine-rail-head"><span>NEU IM MAGAZIN</span>{count>1&&!reduced&&<button type="button" className="magazine-pause" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Automatischen Artikelwechsel fortsetzen':'Automatischen Artikelwechsel anhalten'} title={paused?'Fortsetzen':'Anhalten'}>{paused?'▶':'Ⅱ'}</button>}</div>
      <div className="magazine-secondary" style={{'--magazine-count':count}}>
        {items.map((item,i)=><div className={'magazine-row'+(active===i?' is-active':'')} key={item.slug}>
          <button type="button" className="magazine-small" aria-pressed={active===i} onClick={()=>select(i)} aria-label={'Im Aufmacher anzeigen: '+item.title}>
            <span className="magazine-thumb">{item.thumbnail&&<img src={item.thumbnail} alt="" loading="lazy" decoding="async"/>}</span>
            <span className="magazine-small-copy"><span className="eyebrow">{item.tag}</span><strong>{item.title}</strong><time>{item.date}</time></span>
          </button>
          <Link className="magazine-row-link" href={item.href} aria-label={'Artikel lesen: '+item.title}>↗</Link>
        </div>)}
      </div>
    </div>
  </div>
}
