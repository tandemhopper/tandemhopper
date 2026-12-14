'use client'
import {useState} from 'react'
import Link from 'next/link'

const labels={allTime:'GESAMTZEITRAUM',last30Days:'LETZTE 30 TAGE'}
const format=d=>new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(d.slice(0,10)+'T12:00:00Z'))
export default function PopularTabs({periods}){
  const keys=Object.keys(labels).filter(k=>periods[k])
  const [selected,setSelected]=useState(keys[0])
  const key=keys.includes(selected)?selected:keys[0]
  const period=periods[key]
  if(!period)return null
  return <>
    <div className="popular-toolbar"><div className="popular-tabs" role="group" aria-label="Zeitraum">{keys.map(k=><button type="button" key={k} aria-pressed={key===k} onClick={()=>setSelected(k)}>{labels[k]}</button>)}</div><span>Seitenaufrufe · {format(period.since)} – {format(period.until)}</span></div>
    <div className="popular-grid">{period.items.map((item,i)=><Link className="popular-card" key={item.slug} href={'/geschichten/'+item.slug}>
      <div className="popular-image">{item.image&&<img src={item.image} alt="" loading="lazy" decoding="async"/>}<span>{String(i+1).padStart(2,'0')}</span></div>
      <div className="popular-copy"><span className="eyebrow">{item.tag}</span><h3>{item.title}</h3><span className="popular-arrow" aria-hidden="true">↗</span></div>
    </Link>)}</div>
  </>
}
