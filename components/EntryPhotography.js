'use client'

import {createContext,useContext,useEffect,useRef,useState} from 'react'

const MotionContext=createContext(null)
const sizes='100vw'
const url=(photo,w)=>photo.src+(photo.src.includes('?')?'&':'?')+'w='+Math.min(photo.width,w)+'&fit=max&auto=format&q=76'
const srcSet=photo=>[...new Set([960,1440,1920,2560].map(w=>Math.min(w,photo.width)))].map(w=>url(photo,w)+' '+w+'w').join(', ')

export function EntryMotionToggle(){
  const motion=useContext(MotionContext)
  if(!motion||motion.count<2||motion.reduced)return null
  return <button className="entry-motion-toggle" type="button" onClick={()=>motion.setPaused(value=>!value)}>{motion.paused?'Hintergrundwechsel fortsetzen':'Hintergrundwechsel anhalten'}</button>
}

export function EntryPhotoCaption(){
  const motion=useContext(MotionContext)
  return <div className="entry-photo-caption">{motion?.caption&&<span key={motion.caption}>{motion.caption}</span>}</div>
}

export default function EntryPhotography({photos,children}){
  const [current,setCurrent]=useState(0)
  const [loaded,setLoaded]=useState([0])
  const [failed,setFailed]=useState([])
  const [paused,setPaused]=useState(false)
  const [reduced,setReduced]=useState(false)
  const [visible,setVisible]=useState(true)
  const [inView,setInView]=useState(true)
  const section=useRef(null)

  useEffect(()=>{
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>setReduced(motion.matches)
    const visibility=()=>setVisible(!document.hidden)
    update();visibility()
    motion.addEventListener('change',update)
    document.addEventListener('visibilitychange',visibility)
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:0.1}):null
    if(section.current)observer?.observe(section.current)
    return ()=>{motion.removeEventListener('change',update);document.removeEventListener('visibilitychange',visibility);observer?.disconnect()}
  },[])

  useEffect(()=>{
    if(photos.length<2||paused||reduced||!visible||!inView)return
    let cancelled=false
    let image
    const timer=setTimeout(()=>{
      let target=(current+1)%photos.length
      for(let i=0;i<photos.length-1&&failed.includes(target);i++)target=(target+1)%photos.length
      if(target===current||failed.includes(target))return
      if(loaded.includes(target)){setCurrent(target);return}
      image=new Image()
      image.sizes=sizes
      image.onload=()=>{if(!cancelled){setLoaded(old=>old.includes(target)?old:[...old,target]);setCurrent(target)}}
      image.onerror=()=>{if(!cancelled)setFailed(old=>old.includes(target)?old:[...old,target])}
      image.srcset=srcSet(photos[target])
      image.src=url(photos[target],1920)
    },failed.includes(current)?0:7500)
    return ()=>{cancelled=true;clearTimeout(timer);if(image){image.onload=null;image.onerror=null}}
  },[photos,current,loaded,failed,paused,reduced,visible,inView])

  return <MotionContext.Provider value={{count:photos.length,paused,setPaused,reduced,caption:failed.includes(current)?'':photos[current]?.caption||''}}>
    <div className={'entry-photography'+(photos.length>1?' has-slideshow':'')+(paused||!visible||!inView?' is-paused':'')} ref={section} aria-hidden="true">
      {failed.includes(current)&&<img className="entry-photo is-current" src="/assets/grounds-oldschool.jpg" alt="" decoding="async"/>}
      {photos.map((photo,index)=>loaded.includes(index)&&!failed.includes(index)&&<img key={photo.src+'-'+index} className={'entry-photo'+(index===current?' is-current':'')} src={url(photo,1920)} srcSet={srcSet(photo)} sizes={sizes} alt="" style={{objectPosition:photo.position}} fetchPriority={index===0?'high':'low'} decoding="async" onError={()=>setFailed(old=>old.includes(index)?old:[...old,index])}/>)}
    </div>
    {children}
  </MotionContext.Provider>
}
