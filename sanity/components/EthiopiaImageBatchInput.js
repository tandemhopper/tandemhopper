'use client'
import {useRef,useState} from 'react'
import {set,useClient} from 'sanity'
import {defaultEthiopiaGuide as d} from '../../lib/ethiopiaGuideDefaults'

const mappings={
 'IMG_20261205_163413':['hero'],
 'IMG_20261205_172710':['fans'],
 'IMG_20261205_173734':['fans-street'],
 'IMG_20261205_151842':['city'],
 'IMG_20261205_174704':['park'],
 'IMG_20261126_101313':['airline'],
 'IMG_20261205_103813':['academy'],
 'IMG_20261205_120637':['tram'],
}
const slots=new Set(d.images.map(p=>p.slot))
function findSlots(name){const base=name.replace(/\.[^.]+$/,'');return mappings[base]||(slots.has(base)?[base]:[])}
export default function EthiopiaImageBatchInput(props){
 const client=useClient({apiVersion:'2026-08-20'})
 const input=useRef(null)
 const latest=useRef(props.value)
 latest.current=props.value
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function upload(files){
  const selected=Array.from(files||[])
  if(!selected.length)return
  setBusy(true);setMessage('')
  const updates=new Map(),errors=[]
  let done=0
  try{
   for(const file of selected){
    const target=findSlots(file.name)
    if(target.includes('ticket')){errors.push(file.name+' (Ticket bitte vollständig anonymisieren und einzeln hochladen)');continue}
    if(!target.length||!file.type.startsWith('image/')){errors.push(file.name+' (keine passende Bildposition)');continue}
    try{
     const asset=await client.assets.upload('image',file,{filename:file.name})
     for(const slot of target)updates.set(slot,{_type:'image',asset:{_type:'reference',_ref:asset._id}})
     done++;setMessage(done+' von '+selected.length+' Dateien verarbeitet')
    }catch(error){errors.push(file.name+' (Upload fehlgeschlagen)')}
   }
   if(updates.size){
    const map=new Map(d.images.map(p=>[p.slot,p]))
    for(const entry of latest.current||[])map.set(entry.slot,entry)
    for(const [slot,img] of updates){const current=map.get(slot);map.set(slot,{...current,image:img})}
    props.onChange(set(Array.from(map.values())))
   }
   setMessage((updates.size?updates.size+' Bildpositionen im Entwurf aktualisiert. Anschließend veröffentlichen. ':'')+(errors.length?'Nicht übernommen: '+errors.join(', '):''))
  }finally{setBusy(false);if(input.current)input.current.value=''}
 }
 return <div><div style={{border:'1px solid #aeb5bc',borderRadius:4,padding:12,marginBottom:12}}><strong>Äthiopien-Fotos gesammelt hochladen</strong><p style={{fontSize:13,lineHeight:1.55}}>ZIP entpacken und die freigegebenen Bilder gemeinsam auswählen. Die Dateinamen aus dem Bildpaket oder die ursprünglichen IMG-Dateinamen werden automatisch den Bildpositionen zugeordnet. Aufnahmen aus Bereichen mit Fotoverboten erst nach Klärung auswählen. Neue Fotos können auch einzeln im jeweiligen Bildfeld hochgeladen werden.</p><button type="button" disabled={busy||props.readOnly} onClick={()=>input.current?.click()} style={{padding:'9px 14px',cursor:'pointer'}}>{busy?'Upload läuft …':'Fotos auswählen und hochladen'}</button><input ref={input} type="file" accept="image/*" multiple hidden onChange={event=>upload(event.target.files)}/><div role="status" style={{fontSize:13,marginTop:8,overflowWrap:'anywhere'}}>{message}</div></div>{props.renderDefault(props)}</div>
}
