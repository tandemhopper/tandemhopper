'use client'
import {useState} from 'react'
export default function EthiopiaClock(){
 const [hour,setHour]=useState(9),[minute,setMinute]=useState(0),[night,setNight]=useState(false)
 const pad=n=>String(n).padStart(2,'0')
 const result=((Number(hour)%12)+6+(night?12:0))%24
 return <div className="th-detail-note et-clock"><h3>ÄTHIOPISCHE UHR → INTERNATIONALE ORTSZEIT</h3><p>Traditionelle Uhrzeit auswählen. Tag = ab Sonnenaufgang, Nacht = ab Sonnenuntergang.</p><div className="et-clock-controls"><label>Stunde<select value={hour} onChange={e=>setHour(Number(e.target.value))}>{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select></label><label>Minute<select value={minute} onChange={e=>setMinute(Number(e.target.value))}>{Array.from({length:60},(_,i)=><option key={i} value={i}>{pad(i)}</option>)}</select></label><label>Zyklus<select value={night?'night':'day'} onChange={e=>setNight(e.target.value==='night')}><option value="day">Tag</option><option value="night">Nacht</option></select></label><output aria-live="polite">{pad(result)}:{pad(minute)} EAT</output></div></div>
}
