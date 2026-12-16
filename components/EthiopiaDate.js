'use client'
import {useState} from 'react'
import {etMonths,etMonthDays,etToGregorian,gregorianToEt} from '../lib/ethiopianDate.mjs'
const pad=n=>String(n).padStart(2,'0')
export default function EthiopiaDate(){
 const [mode,setMode]=useState('et'),[year,setYear]=useState('2019'),[month,setMonth]=useState(4),[day,setDay]=useState(7),[date,setDate]=useState('2026-12-16')
 const max=etMonthDays(Number(year),month)
 const result=mode==='et'?etToGregorian(Number(year),month,day):gregorianToEt(...date.split('-').map(Number))
 const label=result?(mode==='et'?pad(result.day)+'.'+pad(result.month)+'.'+result.year:result.day+' '+etMonths[result.month-1]+' '+result.year+' E.C.'):'Bitte ein gültiges Datum eingeben.'
 return <div className="th-detail-note et-clock et-date"><h3>ÄTHIOPISCHER DATUMSRECHNER</h3><p>Für Spieltagsgrafiken auf Amharisch: 12 Monate mit je 30 Tagen, dazu Pagume mit fünf oder sechs Tagen. Beispielwerte können frei geändert werden.</p><label>Umrechnungsrichtung<select value={mode} onChange={e=>setMode(e.target.value)}><option value="et">Äthiopisch → Gregorianisch</option><option value="greg">Gregorianisch → Äthiopisch</option></select></label><div className="et-date-controls">{mode==='et'?<><label>Tag<select value={day} onChange={e=>setDay(Number(e.target.value))}>{Array.from({length:max},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label><label>Monat<select value={month} onChange={e=>{const m=Number(e.target.value);setMonth(m);setDay(v=>Math.min(v,etMonthDays(Number(year),m)))}}>{etMonths.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></label><label>Jahr (E.C.)<input type="number" min="1" max="9991" value={year} onChange={e=>{setYear(e.target.value);setDay(v=>Math.min(v,etMonthDays(Number(e.target.value),month)))}}/></label></>:<label>Gregorianisches Datum<input type="date" min="0008-01-01" max="9999-12-31" value={date} onChange={e=>setDate(e.target.value)}/></label>}</div><output aria-live="polite">{label}</output></div>
}
