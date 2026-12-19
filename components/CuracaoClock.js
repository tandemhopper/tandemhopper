'use client'

import {useState} from 'react'

const berlin = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin', weekday:'short', day:'2-digit', month:'2-digit',
  year:'numeric', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
})

export default function CuracaoClock(){
  const [day, dateChanged] = useState('2027-02-13')
  const [time, timeChanged] = useState('21:15')
  const instant = new Date(day+'T'+time+'-04:00')
  return <div className="cw-clock">
    <label>Datum auf Curaçao<input id="cw-day" type="date" value={day} onChange={event=>dateChanged(event.target.value)}/></label>
    <label>Anstoß vor Ort<input id="cw-time" type="time" value={time} onChange={event=>timeChanged(event.target.value)}/></label>
    <div><small>In Deutschland</small><output htmlFor="cw-day cw-time">{day&&time&&Number.isFinite(instant.getTime()) ? berlin.format(instant)+' Uhr' : 'Datum und Anstoßzeit wählen'}</output></div>
  </div>
}
