'use client'

import {useState} from 'react'

const routes=[
 {id:'Norden',name:'1000 Steps & Rincon',stops:['Kralendijk','1000 Steps','Karpata','Rincon','Kralendijk'],note:'Küstenstraße nach Norden, anschließend durch Rincon zurück nach Kralendijk. Den Nationalpark separat einplanen; dort sind Golfcarts nicht zugelassen.',fare:'Golfcart oder Auto'},
 {id:'Süden',name:'Salzfelder & Flamingos',stops:['Kralendijk','Salzfelder','Sklavenhütten','Willemstoren','Lac / Sorobon'],note:'Von Lac geht es zurück nach Kralendijk. Unterwegs Zeit für Fotostopps und kurze Badepausen einplanen.',fare:'Golfcart oder Auto'},
 {id:'Bus',name:'Playa – Rincon',stops:['Kralendijk (Playa)','Rincon','Kralendijk (Playa)'],note:'Acht Rundfahrten montags bis samstags sind geplant. Letzte Abfahrt Richtung Rincon am Mentor-Haltepunkt: 18:04 Uhr. Für den Rückweg nach einem Abendspiel ein anderes Verkehrsmittel einplanen.',fare:'Start noch offen'}
]
export default function BonaireIslandRoutes(){
 const [active,setActive]=useState('Norden')
 const route=routes.find(item=>item.id===active)||routes[0]
 return <section className="cw-bus" aria-label="Interaktive Routenübersicht">
  <header><span>UNTERWEGS AUF BONAIRE</span><h3>Zwei Inselrunden und der Bus nach Rincon</h3></header>
  <div className="cw-bus-select" role="group" aria-label="Route auswählen">
    {routes.map(r=><button type="button" key={r.id} aria-pressed={r.id===active} onClick={()=>setActive(r.id)}><strong>{r.id}</strong><span>{r.name}</span></button>)}
  </div>
  <div className="cw-bus-panel" aria-live="polite">
    <div className="cw-bus-route-title"><strong>{route.name}</strong><span>{route.fare}</span></div>
    <ol className="cw-route" aria-label="Schematische Routenübersicht">{route.stops.map((stop,i)=><li key={i}><i aria-hidden="true"/><span>{stop}</span></li>)}</ol>
    <p>{route.note}</p>
    <small className="cw-bus-disclaimer">Ausgewählte Ziele schematisch dargestellt, keine Navigationskarte. Busbetrieb noch nicht bestätigt (Stand 19.12.2026).</small>
  </div>
 </section>
}
