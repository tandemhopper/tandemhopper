'use client'

import {useState} from 'react'

const routes=[
 {id:'10B',name:'Zum Stadion',stops:['Punda','Kaminda Brievengat','Ergilio Hato / Jean Francisca'],note:'Richtung Bonam / Brievengat fahren. Bei Kaya Augustino Boelijn aussteigen; den Rest zum Stadion zu Fuß einplanen.',fare:'Stadttarif: 2 Cg',walk:true},
 {id:'6A',name:'Strände im Osten',stops:['Mambo Beach','Caracasbaai','Jan Thiel'],note:'Für den Strandtag im Osten und für die Unterkunft in Jan Thiel interessant. Ausgangshaltestelle und Rückfahrt im Routenplaner prüfen.',fare:'2 Cg'},
 {id:'3C',name:'Buchten im Westen',stops:['Lagun','Richtung Playa Kenepa'],note:'Für Lagun und einen Besuch der Knips. Die tatsächliche Ausstiegshaltestelle und den Fußweg zur Bucht prüfen.',fare:'2,50 Cg Richtung Westen'},
 {id:'9A',name:'Nationalpark & Westpunt',stops:['Christoffelpark','Westpunt'],note:'Für einen Ausflug in den Westen. Insbesondere vor einem Aufstieg am frühen Morgen die erste Verbindung prüfen.',fare:'2,50 Cg Richtung Westen'},
 {id:'4B',name:'Flughafen',stops:['Flughafen Hato','Otrobanda'],note:'Eine günstige Option vom Flughafen Richtung Willemstad. Letzte Fahrt und Gepäckbedingungen im Routenplaner prüfen.',fare:'Tarif im Routenplaner prüfen'}
]

export default function CuracaoBusRoutes(){
 const [active,setActive]=useState('10B')
 const route=routes.find(item=>item.id===active)||routes[0]
 return <section className="cw-bus" aria-label="Interaktive Buslinienübersicht">
  <header><span>BUS AUF CURAÇAO</span><h3>Welche Linie brauche ich?</h3><p>Wählt ein Ziel, um die passende Buslinie und wichtige Hinweise anzuzeigen.</p></header>
  <div className="cw-bus-select" role="group" aria-label="Buslinie auswählen">
    {routes.map(r=><button type="button" key={r.id} aria-pressed={r.id===active} onClick={()=>setActive(r.id)}><strong>{r.id}</strong><span>{r.name}</span></button>)}
  </div>
  <div className="cw-bus-panel" aria-live="polite">
   <div className="cw-bus-route-title"><strong>{route.id} · {route.name}</strong><span>{route.fare}</span></div>
   <ol className="cw-route" aria-label="Schematische Linienübersicht">
    {route.stops.map((stop,i)=><li className={route.walk&&i===route.stops.length-1?'cw-walk':''} key={stop}><i aria-hidden="true"/><span>{stop}</span>{route.walk&&i===route.stops.length-1&&<small>Fußweg ab Bushaltestelle</small>}</li>)}
   </ol>
   <p>{route.note}</p>
   <small className="cw-bus-disclaimer">Ausgewählte Ziele schematisch dargestellt, kein vollständiger Linienverlauf. Fahrplan und Haltestellen beim Betreiber prüfen (Stand 19.12.2026).</small>
  </div>
 </section>
}
