'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {clubs,grounds,field,initial,calculate,asDraft,legacy} from './field'
import {exchange,encode,decode} from './model.mjs'
import Selection from './Selection'
import Results from './Results'

const sections=['Karte & Staffeln','Teams wählen','Auswärtsfahrten','Regeln & Daten']
function anchor(){document.getElementById('simulator')?.scrollIntoView({block:'start'})}
export default function Simulator({children}){
  const [result,setResult]=useState(initial)
  const [draft,setDraft]=useState(()=>asDraft(result))
  const [tab,setTab]=useState(0),[busy,setBusy]=useState(false),[changed,setChanged]=useState(false)
  const [notice,setNotice]=useState(''),[link,setLink]=useState(''),[history,setHistory]=useState([])
  const controller=useRef(null)
  const teams=useMemo(()=>field(result.choices),[result.choices])
  function apply(next){
    setResult(next);setDraft(asDraft(next));setChanged(false);setLink('')
  }
  function navigate(idx){
    setLink('');setNotice('');setTab(idx)
    requestAnimationFrame(anchor)
  }
  async function run(edit,saved,view=0,message=''){
    controller.current?.abort()
    const c=new AbortController()
    controller.current=c
    setBusy(true);setNotice('');setLink('')
    try{
      const next=await calculate(edit,saved,c.signal)
      if(c.signal.aborted)return
      apply(next);setHistory([]);setTab(view)
      setNotice(edit.road&&!next.road?'Straßendaten gerade nicht verfügbar. Alle Entfernungen sind Luftlinien. Unter „Teams wählen“ kannst du die Straßenberechnung erneut aktivieren.':message)
      requestAnimationFrame(anchor)
    } catch {
      if(!c.signal.aborted) setNotice('Berechnung fehlgeschlagen. Prüfe bitte die Auswahl und versuche es erneut.')
    } finally { if(!c.signal.aborted)setBusy(false) }
  }
  useEffect(()=>{
    try{
      const query=new URLSearchParams(location.search)
      const saved=query.has('spiel')?decode(query.get('spiel'),clubs,grounds):
        /^#(%7b|\{)/i.test(location.hash)?legacy(location.hash):null
      if(saved) run(asDraft(saved),saved,query.get('fan')==='1'?2:0,'Geteiltes Szenario geladen.')
    } catch {setNotice('Der Link ist unvollständig oder veraltet. Angezeigt wird der Tabellenstand.')}
    return ()=>controller.current?.abort()
  },[])
  async function share(){
    const url=new URL(location.pathname,location.origin)
    url.searchParams.set('spiel',encode(result))
    if(tab===2) url.searchParams.set('fan','1')
    url.hash='simulator'
    setLink(url.href)
    try{await navigator.clipboard.writeText(url.href);setNotice('Link kopiert. Er enthält deine Staffeln, Stadien und den ausgewählten Verein.')}
    catch{setNotice('Markiere und kopiere den Link zu deinem Szenario.')}
  }
  function setFan(fan){setResult(r=>({...r,fan}));setDraft(d=>({...d,fan}));setLink('');setNotice('')}
  function swap(a,b){
    setHistory(h=>[...h.slice(-19),result])
    const next={...result,manual:true,groups:exchange(result.groups,a,b)}
    apply(next);setNotice(clubs[a].name+' und '+clubs[b].name+' haben die Staffeln getauscht.')
  }
  function undo(){
    apply(history.at(-1));setHistory(h=>h.slice(0,-1));setNotice('Letzter Tausch rückgängig gemacht.')
  }
  function update(partial){setDraft(d=>({...d,...partial}));setChanged(true);setLink('');setNotice('')}
  return <section id="simulator" className="kc-shell">
    <div className="kc-top">
      <nav className="kc-nav" aria-label="Regionalliga-Kompass">
        {sections.map((title,i)=><button key={title} aria-current={tab===i?'page':undefined} onClick={()=>navigate(i)}>{title}{i===1&&changed?' •':''}</button>)}
      </nav>
      <button className="kc-share" disabled={busy||changed} onClick={share}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>
        </svg>Szenario teilen</button>
    </div>
    <div className="kc-status" role="status" aria-live="polite">
      {busy?'Reisewege werden berechnet …':notice}
      {link&&<input aria-label="Szenariolink" type="text" readOnly value={link} onFocus={e=>e.target.select()}/>}
      {changed&&tab!==1&&<div>Du siehst die letzte Berechnung. <button className="kc-text" onClick={()=>navigate(1)}>Offene Auswahl bearbeiten</button> <button className="kc-text" onClick={()=>apply(result)}>Änderungen verwerfen</button></div>}
    </div>
    <div inert={busy||undefined} aria-busy={busy}>
      {(tab===0||tab===2)&&<Results teams={teams} result={result} fanView={tab===2} select={setFan} openFan={()=>navigate(2)}
        busy={busy||changed} swap={swap} hasUndo={history.length>0&&!changed} undo={undo}
        ground={(id,v)=>{
          if(changed){navigate(1);return}
          const saved={...result,choices:{...result.choices,[id]:v}}
          run(asDraft(saved),saved,tab,'Spielort geändert. Die Staffeln bleiben erhalten. Für eine neue Einteilung „Teams wählen“ öffnen.')
        }}/>}
      {tab===1&&<Selection draft={draft} update={update} changed={changed} reset={()=>{setDraft(asDraft(initial()));setChanged(true);setNotice('Startauswahl geladen. Mit „Staffeln berechnen“ übernehmen.')}}
        revert={()=>{apply(result);setNotice('Auswahl zurückgesetzt.')}} busy={busy} run={()=>run(draft)} notice={notice}/>}
      {tab===3&&children}
    </div>
  </section>
}
