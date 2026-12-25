'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {clubs,grounds,field,initial,calculate,asDraft,legacy} from './field'
import {exchange,encode,decode} from './model.mjs'
import Selection from './Selection'
import Results from './Results'
import Rules from './Rules'
import {createScenarioImage} from './share-image'

const sections=['Karte & Staffeln','Teams wählen','Regeln testen','Auswärtsfahrten']
const mobileSections=['Karte','Teams','Regeln','Fahrten']
const away=3
function anchor(){document.getElementById('simulator')?.scrollIntoView({block:'start'})}
function trackKompassEvent(name){
  if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return
  if(!['tandemhopper.de','www.tandemhopper.de'].includes(window.location.hostname))return
  // Analytics must not interrupt a download or clipboard action.
  try{Promise.resolve(window.umami?.track?.(name)).catch(()=>{})}catch{}
}
export default function Simulator({children}){
  const [result,setResult]=useState(initial)
  const [draft,setDraft]=useState(()=>asDraft(result))
  const [tab,setTab]=useState(0),[busy,setBusy]=useState(false),[changed,setChanged]=useState(false)
  const [notice,setNotice]=useState(''),[link,setLink]=useState(''),[history,setHistory]=useState([])
  const [exporting,setExporting]=useState(false),[imageUrl,setImageUrl]=useState('')
  const guide=useRef(null)
  const controller=useRef(null)
  const resultRef=useRef(result)
  resultRef.current=result
  useEffect(()=>{if(guide.current)guide.current.open=window.matchMedia('(min-width: 701px)').matches},[])
  useEffect(()=>()=>{if(imageUrl) URL.revokeObjectURL(imageUrl)},[imageUrl])
  useEffect(()=>{setImageUrl('')},[result])
  const teams=useMemo(()=>field(result.choices),[result.choices])
  function apply(next){
    setResult(next);setDraft(asDraft(next));setChanged(false);setLink('')
  }
  function navigate(idx){
    setLink('');setNotice('');setTab(idx)
    requestAnimationFrame(anchor)
  }
  async function run(edit,saved,message='',view=0){
    controller.current?.abort()
    const c=new AbortController()
    controller.current=c
    setBusy(true);setNotice('');setLink('')
    try{
      const next=await calculate(edit,saved,c.signal)
      if(c.signal.aborted)return
      if(!saved){
        const moved=next.groups.flatMap((g,k)=>g.filter(i=>!result.groups[k].includes(i)))
        message=moved.length===0?'Die Einteilung bleibt gleich.':
          moved.length+' '+(moved.length===1?'Team ist':'Teams sind')+' neu im Feld oder in einer anderen Staffel.'
      }
      apply(next);setHistory([]);setTab(view)
      setNotice(edit.road&&!next.road?'Straßendaten gerade nicht verfügbar. Alle Entfernungen sind Luftlinien. Unter „Regeln testen“ kannst du die Straßenberechnung erneut aktivieren.':message)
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
      const view=query.get('fan')==='1'?away:0
      if(saved) run(asDraft(saved),saved,'Geteiltes Szenario geladen.',view)
      else if(view===away) setTab(away)
    } catch {setNotice('Der Link ist unvollständig oder veraltet. Angezeigt wird der Tabellenstand.')}
    return ()=>controller.current?.abort()
  },[])
  async function share(){
    const url=new URL(location.pathname,location.origin)
    url.searchParams.set('spiel',encode(result))
    if(tab===away) url.searchParams.set('fan','1')
    url.hash='simulator'
    setLink(url.href)
    try{await navigator.clipboard.writeText(url.href);trackKompassEvent('regionalliga-link-share');setNotice('Link kopiert. Er enthält deine Staffeln, Stadien und den ausgewählten Verein.')}
    catch{setNotice('Markiere und kopiere den Link zu deinem Szenario.')}
  }
  async function saveImage(){
    if(exporting)return
    setLink('');setNotice('')
    if(imageUrl){
      downloadImage(imageUrl)
      setNotice('Bild erstellt. Du kannst es auch direkt öffnen und speichern.')
      return
    }
    const snapshot=result
    setExporting(true)
    try{
      const {url,missing}=await createScenarioImage(teams,snapshot)
      if(resultRef.current!==snapshot){URL.revokeObjectURL(url);return}
      setImageUrl(url)
      downloadImage(url)
      setNotice(missing?'Bild erstellt. '+missing+' Vereinswappen waren nicht verfügbar und wurden durch Kürzel ersetzt.':'Bild erstellt. Du kannst es auch direkt öffnen und speichern.')
    }catch{setNotice('Das Bild konnte nicht erstellt werden. Bitte versuche es erneut.')}
    finally{setExporting(false)}
  }
  function downloadImage(url){
    const a=document.createElement('a')
    a.download='tandemhopper-regionalliga-kompass.png';a.href=url
    document.body.append(a);a.click();a.remove()
    trackKompassEvent('regionalliga-image-download')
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
  // Keep the same handlers and tracking on both responsive layouts.
  const shareFeedback=Boolean(link||notice.startsWith('Bild erstellt.')||notice.startsWith('Das Bild konnte nicht erstellt werden.'))
  function renderShareActions(desktopOnly=false){
    return <div className={"kc-share-actions"+(desktopOnly?" kc-desktop-only":"")}>
        <button className="kc-share" disabled={busy||changed||exporting} onClick={share}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M10 13.5a4 4 0 0 0 6 0l3.5-3.5a4.25 4.25 0 0 0-6-6L11 6.5m2 4a4 4 0 0 0-6 0L3.5 14a4.25 4.25 0 0 0 6 6L12 17.5"/>
          </svg><span>Link teilen</span>
        </button>
        <button className="kc-share" disabled={busy||changed||exporting} onClick={saveImage} aria-busy={exporting}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="m3 17 5-5 4 4 4-6 5 7"/>
          </svg><span>{exporting?'Wird erstellt …':'Bild speichern'}</span>
        </button>
      </div>
  }
  function renderShareFeedback(desktopOnly=false){
    return <div className={"kc-status"+(desktopOnly?" kc-desktop-only":"")} role="status" aria-live="polite">
      {shareFeedback?notice:''}
      {imageUrl&&notice.startsWith('Bild erstellt.')&&<> <a href={imageUrl} target="_blank" rel="noopener" className="kc-text">Bild öffnen</a></>}
      {link&&<input aria-label="Szenariolink" type="text" readOnly value={link} onFocus={e=>e.target.select()} onCopy={e=>{const input=e.currentTarget;if(input.selectionStart===0&&input.selectionEnd===input.value.length)trackKompassEvent('regionalliga-link-share')}}/>}
    </div>
  }
  return <section id="simulator" className="kc-shell">
    <details ref={guide} className="kc-guide">
      <summary>
        <span className="kc-guide-title">So funktioniert der Kompass</span>
        <span className="kc-guide-refresh"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-14 5h4"/></svg><span className="kc-refresh-full">Tabellencheck: montags ab Februar 2027</span><span className="kc-refresh-short">Montags ab Feb. 2027</span></span>
      </summary>
      <div className="kc-guide-steps">
        <div><b>Verein wählen</b><p>Klicke auf ein Wappen und entdecke die Staffel und Auswärtsfahrten deines Vereins.</p></div>
        <div><b>Staffeln anpassen</b><p>Unter „Teams wählen“ und „Regeln testen“ stellst du dein eigenes Szenario zusammen.</p></div>
        <div><b>Ergebnis teilen</b><p>Verschicke dein Szenario als Link oder speichere die Staffeln als Grafik.</p></div>
      </div>
    </details>
    <div className="kc-top">
      <nav className="kc-nav" aria-label="Regionalliga-Kompass">
        {sections.map((title,i)=><button key={title} aria-label={title} aria-current={tab===i?'page':undefined} onClick={()=>navigate(i)}><span className="kc-nav-full">{title}</span><span className="kc-nav-short" aria-hidden="true">{mobileSections[i]}</span>{changed&&tab===i?' •':''}</button>)}
      </nav>
      {renderShareActions(tab===0)}
    </div>
    {renderShareFeedback(tab===0)}
    <div className="kc-status" role="status" aria-live="polite">
      {busy?'Staffeln werden berechnet …':!shareFeedback?notice:''}
      {changed&&(tab===0||tab===away)&&<div>Du siehst die letzte Berechnung. <button className="kc-text" onClick={()=>navigate(1)}>Auswahl prüfen</button> <button className="kc-text" onClick={()=>apply(result)}>Änderungen verwerfen</button></div>}
    </div>
    <div inert={busy||undefined} aria-busy={busy}>
      {(tab===0||tab===away)&&<Results fanView={tab===away} openTrips={()=>navigate(away)} openMap={()=>navigate(0)}
        teams={teams} result={result} select={setFan}
        mapActions={tab===0?<div className="kc-map-share">{renderShareActions()}{renderShareFeedback()}</div>:null} recalculate={()=>run(draft)} openRules={()=>navigate(2)}
        busy={busy||changed} swap={swap} hasUndo={history.length>0&&!changed} undo={undo}
        ground={(id,v)=>{
          if(changed){navigate(1);return}
          const saved={...result,choices:{...result.choices,[id]:v}}
          run(asDraft(saved),saved,'Spielort geändert. Die Staffeln bleiben erhalten. Mit „Neu berechnen“ kannst du die Einteilung anpassen.',tab)
        }}/>}
      {tab===1&&<Selection openRules={()=>navigate(2)} draft={draft} update={update} changed={changed} reset={()=>{setDraft(asDraft(initial()));setChanged(true);setNotice('Startauswahl geladen. Mit „Staffeln berechnen“ übernehmen.')}}
        revert={()=>{apply(result);setNotice('Auswahl zurückgesetzt.')}} busy={busy} run={()=>run(draft)} notice={notice}/>}
      {tab===2&&<Rules draft={draft} update={update} changed={changed} run={()=>run(draft)}
        openTeams={()=>navigate(1)} revert={()=>apply(result)}/>}
      <details className="kc-info"><summary>DFB-Beschluss, Modellannahmen und Datenquellen</summary>{children}</details>
    </div>
  </section>
}


