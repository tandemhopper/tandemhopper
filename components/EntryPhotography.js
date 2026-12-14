'use client'

import {useEffect,useRef,useState} from 'react'

const base='https://cdn.sanity.io/images/90kx3kio/production/'
const photos=[
  {file:'b0f1464fbf64d57daf1a4cf6ebc8f4ed9d734769-4080x3072.jpg',label:'Shymkent, Kasachstan',position:'50% 45%'},
  {file:'e00259f1a95a761fa65527bbaf12f2a9a99d6474-4080x3072.jpg',label:'Genemuiden, Niederlande',position:'50% 48%'},
  {file:'98f7c3129539782cbd1867970af62cfcb432f982-4080x3072.jpg',label:'Excelsior’31, Niederlande',position:'50% 45%'},
  {file:'4f9edfd1bc5b65af344e6d11380ba7f16dc47975-8160x6144.jpg',label:'Krakau, Polen',position:'50% 45%'},
]
const url=(photo,w)=>base+photo.file+'?w='+w+'&fit=max&auto=format&q=76'
const sizes='100vw'
const srcSet=photo=>[960,1440,1920,2560].map(w=>url(photo,w)+' '+w+'w').join(', ')

export default function EntryPhotography(){
  const [current,setCurrent]=useState(0)
  const [loaded,setLoaded]=useState([0])
  const [failed,setFailed]=useState([])
  const [paused,setPaused]=useState(false)
  const [reduced,setReduced]=useState(false)
  const [visible,setVisible]=useState(true)
  const [inView,setInView]=useState(true)
  const section=useRef(null)
  const pending=useRef(null)
  const generation=useRef(0)

  useEffect(()=>{
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReduced(motion.matches)
    const visibility=()=>setVisible(!document.hidden)
    update();visibility()
    motion.addEventListener('change',update)
    document.addEventListener('visibilitychange',visibility)
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:0.1}):null
    if(section.current)observer?.observe(section.current)
    return ()=>{motion.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility);observer?.disconnect();generation.current++}
  },[])

  function move(step){
    let target=(current+step+photos.length)%photos.length
    for(let i=0;i<photos.length-1&&failed.includes(target);i++)target=(target+step+photos.length)%photos.length
    if(target===current||failed.includes(target))return
    const id=++generation.current
    if(loaded.includes(target)){setCurrent(target);return}
    const image=new Image()
    pending.current=image
    image.sizes=sizes
    image.srcset=srcSet(photos[target])
    image.onload=()=>{if(generation.current!==id)return;setLoaded(old=>old.includes(target)?old:[...old,target]);setCurrent(target)}
    image.onerror=()=>{if(generation.current===id){pending.current=null;setFailed(old=>old.includes(target)?old:[...old,target])}}
    image.src=url(photos[target],1920)
    if(image.complete&&image.naturalWidth)image.onload()
  }

  useEffect(()=>{
    if(paused||reduced||!visible||!inView)return
    const timer=setTimeout(()=>move(1),7500)
    return ()=>clearTimeout(timer)
  },[current,paused,reduced,visible,inView,failed])

  return <>
    <div className="entry-photography" ref={section} aria-hidden="true">
      {photos.map((photo,index)=>loaded.includes(index)&&<img key={photo.file} className={'entry-photo'+(index===current?' is-current':'')} src={url(photo,1920)} srcSet={srcSet(photo)} sizes={sizes} alt="" style={{objectPosition:photo.position}} fetchPriority={index===0?'high':'low'} decoding="async"/>)}
    </div>
    <div className="entry-photo-controls" aria-label="Hintergrundbilder">
      <span className="entry-photo-location">{photos[current].label}</span>
      <span className="entry-photo-count">{String(current+1).padStart(2,'0')} / {String(photos.length).padStart(2,'0')}</span>
      <button type="button" title="Vorheriges Bild" aria-label="Vorheriges Hintergrundbild" onClick={()=>move(-1)}>‹</button>
      {!reduced&&<button type="button" aria-label={paused?'Diashow fortsetzen':'Diashow anhalten'} onClick={()=>setPaused(v=>!v)}>{paused?'▶':'Ⅱ'}</button>}
      <button type="button" title="Nächstes Bild" aria-label="Nächstes Hintergrundbild" onClick={()=>move(1)}>›</button>
    </div>
  </>
}
