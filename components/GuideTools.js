'use client'
import {useState} from 'react'

export function GuideNav({children,className}){
  const [expanded,setExpanded]=useState(false)
  function jump(event){
    const link=event.target.closest('a')
    if(!link?.hash)return
    const target=document.getElementById(link.hash.slice(1))
    if(target?.tagName==='DETAILS')target.open=true
    setExpanded(false)
  }
  return <nav className={className+' guide-nav'} aria-label="Inhaltsverzeichnis" onClick={jump}>
    <strong>DIREKT ZUM THEMA</strong>
    <button type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>Inhaltsverzeichnis <span aria-hidden="true">{expanded?'−':'+'}</span></button>
    {children}
  </nav>
}

export function GuideImage({original,alt='',...props}){
  const [shape,setShape]=useState('')
  function measure(img){
    if(img?.naturalWidth)setShape(img.naturalHeight>img.naturalWidth?'portrait':'landscape')
  }
  return <a className="guide-zoom" href={original||props.src} target="_blank" rel="noopener noreferrer"
    aria-label={(alt||'Foto')+' in Originalgröße öffnen (neuer Tab)'}>
    <img {...props} alt={alt} ref={measure} onLoad={e=>measure(e.currentTarget)} data-shape={shape}/>
  </a>
}
