import {useState} from 'react'
import {clubs,leagues} from './field'
import {counts,derbyPairs,eligible,quotas} from './model.mjs'
import {ClubSelect,Crest} from './Common'

const goals=[
  ['Derbys erhalten','Ein regionales Derby kann als Härtefall berücksichtigt werden. Du kannst eigene Paarungen ergänzen.'],
  ['Zweitvertretungen verteilen','Bei mehr als sieben Zweiten von Lizenzvereinen in einer Staffel kann die Einteilung angepasst werden.'],
  ['Oberligagebiete zusammenhalten','Die Teams eines Oberligagebiets sollen nach Möglichkeit in höchstens zwei Staffeln spielen.']
]

export default function Rules({draft,update,run,openTeams,revert,changed}){
  const [first,setFirst]=useState(null), [other,setOther]=useState(null)
  const {ids,flags,extra,road}=draft
  const allowed=eligible(ids,clubs)
  const matches=counts(ids,clubs,leagues).every((n,i)=>n===quotas[i])
  const active=[...derbyPairs,...extra].filter(([a,b])=>ids.includes(a)&&ids.includes(b))
  const canAdd=ids.includes(first)&&ids.includes(other)&&first!==other&&
    !active.some(p=>p.includes(first)&&p.includes(other))&&extra.length<20
  function add(){
    update({flags:flags|1,extra:[...extra,[first,other]]})
    setFirst(null);setOther(null)
  }
  return <section className="kc-rules">
    <div className="kc-panel kc-settings">
      <div className="kc-label">Kompassmodell · 2028/29</div>
      <h2>Was soll die Einteilung berücksichtigen?</h2>
      <p>Wir bilden vier Staffeln mit je 20 Teams und suchen nach möglichst kurzen Reisewegen. Die Zusatzkriterien orientieren sich am DFB-Beschluss. Ihre Gewichtung stammt von uns.</p>
      <div className="kc-modes">
        <button aria-pressed={flags===7} onClick={()=>update({flags:7})}>Alle Kriterien</button>
        <button aria-pressed={flags===0} onClick={()=>update({flags:0})}>Nur Reisewege</button>
      </div>
      {goals.map(([title,description],i)=><label className="kc-goal" key={title}>
        <input type="checkbox" checked={!!(flags&(1<<i))} onChange={()=>update({flags:flags^(1<<i)})}/>
        <span><b>{title}</b><small>{description}</small></span>
      </label>)}
      <label className="kc-method">Reisewege
        <select aria-label="Entfernungsmaß" value={road?'car':'air'} onChange={e=>update({road:e.target.value==='car'})}>
          <option value="car">Straßenkilometer</option><option value="air">Luftlinie</option>
        </select>
      </label>
      <div className="kc-flex"><button className="kc-text" onClick={openTeams}>{ids.length} / 80 Teams · Auswahl ändern</button>
        {changed&&<button className="kc-text" onClick={revert}>Verwerfen</button>}</div>
      {!allowed?<p role="status">Bitte wähle genau 80 zugelassene Teams aus.</p>:!matches&&<p role="status">Freies Szenario · Die Verteilung weicht von den Startkontingenten ab.</p>}
      <button className="kc-primary kc-full" disabled={!allowed} onClick={run}>Staffeln berechnen →</button>
    </div>
    <div className="kc-panel kc-settings">
      <div className="kc-label">Regionale Härtefälle</div>
      <h2>Deine Derbys</h2>
      <p>Diese Paarungen sind im aktuellen Teilnehmerfeld möglich. Ergänze bis zu 20 eigene Duelle.</p>
      <div className="kc-pair">
        <ClubSelect label="Erster Derbyverein" ids={ids} value={first} onChange={setFirst} placeholder="Erster Verein"/>
        <ClubSelect label="Zweiter Derbyverein" ids={ids} value={other} onChange={setOther} placeholder="Zweiter Verein"/>
      </div>
      <button className="kc-secondary" disabled={!canAdd} onClick={add}>Derby hinzufügen</button>
      {first!==null&&other!==null&&!canAdd&&<p role="status">{first===other?'Wähle zwei verschiedene Vereine.':extra.length>=20?'Du hast 20 eigene Derbys angelegt.':'Dieses Derby ist schon in der Liste.'}</p>}
      <strong>{flags&1?active.length+' Derbys berücksichtigt':'Derbyregel ausgeschaltet'}</strong>
      <ul className="kc-duels">{active.slice().reverse().map(pair=>{
        const [a,b]=pair
        return <li key={a+'-'+b}><Crest id={a}/><span>{clubs[a].name} – {clubs[b].name}</span><Crest id={b}/>
          {extra.includes(pair)&&<button aria-label={'Derby entfernen '+clubs[a].name+' – '+clubs[b].name} onClick={()=>update({extra:extra.filter(p=>p!==pair)})}>×</button>}
        </li>
      })}</ul>
      <button className="kc-mobile-run kc-primary kc-full" disabled={!allowed} onClick={run}>Staffeln berechnen →</button>
    </div>
  </section>
}
