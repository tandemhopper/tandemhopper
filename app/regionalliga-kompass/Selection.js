import {useState} from 'react'
import {clubs,grounds,leagues,europlan,startIds} from './field'
import {regions,counts,quotas,derbyPairs,eligible} from './model.mjs'
import {Crest,GroundSelect,ClubSelect,External} from './Common'

const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss')
export default function Selection({draft,update,run,reset,revert,busy,notice,changed}){
  const [league,setLeague]=useState(1),[query,setQuery]=useState(''),[only,setOnly]=useState(false)
  const [first,setFirst]=useState(null), [other,setOther]=useState(null)
  const [licenses,setLicenses]=useState(()=>draft.ids.filter(i=>clubs[i].parent!=null))
  const {ids,choices,up,flags,extra}=draft
  const n=counts(ids,clubs,leagues), diff=80-ids.length
  const ok=eligible(ids,clubs), matches=n.every((v,k)=>v===quotas[k])
  const filter=norm(query.trim())
  const rows=clubs.filter(t=>(!only || ids.includes(t.id)) &&
    (filter?norm([t.name,...grounds[t.id].map(g=>g.stadium)].join(' ')).includes(filter):league===-1||league===t.league))
  const pairs=[...derbyPairs,...extra]
  const active=pairs.filter(([a,b])=>ids.includes(a)&&ids.includes(b))
  const canPair=first!==null && other!==null && first!==other && ids.includes(first) && ids.includes(other) &&
    !pairs.some(p=>p.includes(first)&&p.includes(other)) && extra.length<20
  function select(id){
    const remove=ids.includes(id)
    update({ids:remove?ids.filter(i=>i!==id):[...ids,id],up:up.filter(i=>i!==id)})
  }
  function promote(id) {
    // When possible keep the regional quota by advancing the next eligible side.
    const league=clubs[id].league
    const here=clubs.filter(t=>t.league===league)
    if(up.includes(id)){
      const replacement=here.filter(t=>ids.includes(t.id) && !startIds.includes(t.id)).sort((a,b)=>b.rank-a.rank)[0]
      update({up:up.filter(i=>i!==id),ids:replacement?[...ids.filter(i=>i!==replacement.id),id]:ids})
      return
    }
    const next=here.filter(t=>!ids.includes(t.id)&&!up.includes(t.id)&&id!==t.id&&
      !ids.some(i=>clubs[i].parent===t.id)).sort((a,b)=>a.rank-b.rank)[0]
    const remaining=ids.filter(i=>i!==id)
    update({up:[...up,id],ids:ids.includes(id)&&next?[...remaining,next.id]:remaining})
  }
  return <div className="kc-builder">
    <aside className="kc-side kc-panel">
      <div className="kc-flex"><h2>Dein Teilnehmerfeld</h2><strong className={ok?'kc-good':'kc-alert'}>{ids.length} / 80</strong></div>
      <p className="kc-small">Zum Start zählen die Plätze 17–20 der 3. Liga und je Regionalliga alle Teams ab Rang 1 bis zum Kontingent. Die Tabellenführer bleiben dabei.</p>
      <div className="kc-counts">{n.map((v,k)=><button key={k} className={v===quotas[k]?'':'kc-warn'}
        onClick={()=>{setLeague(k);setQuery('');setOnly(false)}}>{regions[k]} <b>{v} / {quotas[k]}</b></button>)}</div>
      <p className="kc-small" role="status">{diff>0?'Noch '+diff+' Teams auswählen.':diff<0?(-diff)+' Teams abwählen.':matches?'Alle sechs Kontingente stimmen.':'Freies Szenario mit abweichenden Kontingenten.'} {ids.filter(i=>clubs[i].league>5).length} aus Oberligen.</p>
      {up.length>0&&<div className="kc-small"><b>In die 3. Liga</b>{up.map(i=><button className="kc-remove" key={i} onClick={()=>promote(i)}>{clubs[i].name} ×</button>)}</div>}
      <button className="kc-primary kc-full" disabled={busy||!ok} onClick={run}>{busy?'Berechne Strecken …':'Staffeln berechnen →'}</button>
      {notice&&<p role="status" className="kc-small">{notice}</p>}
      <div className="kc-flex">
        <button className="kc-text" onClick={()=>{reset();setLicenses([])}}>Tabellenstand laden</button>
        {changed&&<button className="kc-text" onClick={revert}>Verwerfen</button>}
      </div>
      <details className="kc-more"><summary>Reisewege & Sonderfälle</summary>
        <label><input type="checkbox" checked={draft.road} onChange={()=>update({road:!draft.road})}/> Straßenkilometer anfragen</label>
        {['Derbys zusammenhalten','Mehr als sieben Zweite vermeiden','Je Oberliga höchstens zwei Staffeln anstreben'].map((title,i)=>
          <label key={title}><input type="checkbox" checked={!!(flags&(1<<i))} onChange={()=>update({flags:flags^(1<<i)})}/>{title}</label>)}
        <p className="kc-small">Ohne Straßenkilometer rechnet der Kompass mit Luftlinien. Die drei Zusatzkriterien sind gewichtet und können sich gegenseitig beeinflussen.</p>
      </details>
      <details className="kc-more"><summary>Derbys festlegen · {active.length}</summary>
        <p className="kc-small">Ergänze bis zu 20 Paarungen aus deiner Auswahl. Bei der Berechnung zählen nur Duelle im Teilnehmerfeld.</p>
        <ClubSelect label="Erster Derbyverein" ids={ids} value={first} onChange={setFirst} placeholder="Erster Verein"/>
        <ClubSelect label="Zweiter Derbyverein" ids={ids} value={other} onChange={setOther} placeholder="Zweiter Verein"/>
        <button className="kc-secondary" disabled={!canPair} onClick={()=>{update({extra:[...extra,[first,other]]});setFirst(null);setOther(null)}}>Derby hinzufügen</button>
        {active.map(([a,b])=><p className="kc-small" key={a+'-'+b}>{clubs[a].name} – {clubs[b].name}
          {extra.some(p=>p[0]===a&&p[1]===b)&&<button className="kc-text" onClick={()=>update({extra:extra.filter(p=>p[0]!==a||p[1]!==b)})}>Entfernen</button>}</p>)}
      </details>
    </aside>
    <div className="kc-panel kc-catalogue">
      <div className="kc-flex"><h2>Wer spielt wo?</h2><b>{rows.length} von {clubs.length}</b></div>
      <p className="kc-small">Häkchen setzen oder entfernen, um Absteiger, Aufsteiger und Nachrücker zu wählen. Bei „↑ 3. Liga“ rückt nach Möglichkeit der nächste freie Regionalligist nach. Wer aus der Oberliga kommt, zählt zum jeweiligen Verbandsgebiet.</p>
      <div className="kc-search">
        <select aria-label="Liga anzeigen" value={filter?-1:league} onChange={e=>{setQuery('');setLeague(+e.target.value)}}>
          <option value={-1}>Alle 20 Ligen</option>
          {leagues.map((l,i)=><option key={i} value={i}>{l.name}</option>)}
        </select>
        <input aria-label="Verein oder Stadion suchen" placeholder="Alle Vereine und Stadien suchen" type="search" value={query} onChange={e=>setQuery(e.target.value)}/>
      </div>
      <div className="kc-flex kc-small">
        <label><input type="checkbox" checked={only} onChange={()=>setOnly(!only)}/>Nur ausgewählte Teams</label>
        {league>=0&&!filter&&<External href={leagues[league].table}>Tabelle vom {leagues[league].checked} ↗</External>}
      </div>
      <div className="kc-table" key={league+'-'+filter+'-'+only}>
        {!rows.length&&<p>Kein Treffer. Prüfe den Suchbegriff oder den Auswahlfilter.</p>}
        {rows.map(t=>{
          const {id}=t, picked=ids.includes(id), ground=grounds[id][choices[id]||0]
          const parentIn=ids.includes(t.parent), childIn=ids.some(i=>clubs[i].parent===id)
          const needs=t.parent!=null&&!licenses.includes(id)&&!picked
          const blocked=!!(t.third||parentIn||childIn||needs)
          return <div key={id} className={'kc-record'+(picked?' in':'')}>
            <label className="kc-pick">
              <input aria-label={t.name+' auswählen'} type="checkbox" checked={picked} disabled={blocked} onChange={()=>select(id)}/>
              <span className="kc-rank">{t.rank}.</span><Crest id={id}/>
              <span><b>{t.name}</b><small>{(filter||league===-1)&&leagues[t.league].name+' · '}{t.played} Spiele · {t.points} Pkt.{t.reserve?' · Zweite':''}{t.league===0&&picked?' · Abstieg':''}{t.league>5&&picked?' · Aufstieg':''}</small></span>
            </label>
            <div className="kc-record-actions">
              {t.league>0&&t.league<=5&&<button className="kc-promote" aria-pressed={up.includes(id)} disabled={!up.includes(id)&&(!picked||up.length>=4)} onClick={()=>promote(id)}>{up.includes(id)?'Aufstieg ×':'↑ 3. Liga'}</button>}
            </div>
            <div className="kc-ground">
              {grounds[id].length>1?<GroundSelect id={id} value={choices[id]} onChange={v=>update({choices:{...choices,[id]:v}})}/>:<span>{ground.stadium}</span>}
              <External href={europlan+ground.path}>Ground ↗</External>
              {t.proof&&<External href={t.proof}>Quelle ↗</External>}
            </div>
            {t.third?<small className="kc-note">Dritte Mannschaft · im Modell gesperrt</small>:
             parentIn||childIn?<small className="kc-note">Erste und Zweite können nicht gemeinsam antreten.</small>:
             t.parent!=null&&<label className="kc-note"><input type="checkbox" checked={picked||licenses.includes(id)}
                onChange={e=>{if(picked)select(id);setLicenses(e.target.checked?[...licenses,id]:licenses.filter(v=>v!==id))}}/>Annahme für 2028/29 · Die Erste spielt in der Bundesliga oder 2. Liga.</label>}
          </div>
        })}
      </div>
      <div className="kc-mobile-run"><button className="kc-primary kc-full" disabled={busy||!ok} onClick={run}>{busy?'Berechne …':ids.length+' / 80 · Staffeln berechnen →'}</button></div>
    </div>
  </div>
}
