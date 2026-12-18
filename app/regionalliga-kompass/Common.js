import {useState} from 'react'
import {logo,clubs,grounds} from './field'
export const kmText=n=>Math.round(n).toLocaleString('de-DE')+' km'
export const sorted=ids=>ids.slice().sort((a,b)=>clubs[a].name.localeCompare(clubs[b].name,'de'))
export function Crest({id}){
  const [failed,setFailed]=useState(null)
  const t=clubs[id]
  return <span className="kc-crest" aria-hidden="true">{failed===id?
    t.name.replace(/[^A-ZÄÖÜ0-9]/g,'').slice(0,3)||'•':
    <img width="30" height="30" loading="lazy" src={logo(t)} alt="" referrerPolicy="no-referrer" onError={()=>setFailed(id)}/>}</span>
}
export function ClubSelect({ids,value,onChange,label,placeholder}){
  return <select value={value??''} aria-label={label} onChange={e=>onChange(e.target.value===''?null:Number(e.target.value))}>
    {placeholder&&<option value="">{placeholder}</option>}
    {sorted(ids).map(i=><option key={i} value={i}>{clubs[i].name}</option>)}
  </select>
}
export function GroundSelect({id,value,onChange}){
  return <select aria-label={'Stadion für '+clubs[id].name} value={value||0} onChange={e=>onChange(Number(e.target.value))}>
    {grounds[id].map((p,j)=><option key={j} value={j}>{p.stadium}</option>)}
  </select>
}
export function External({href,children}){
  return <a target="_blank" rel="noopener noreferrer" href={href}>{children}</a>
}
