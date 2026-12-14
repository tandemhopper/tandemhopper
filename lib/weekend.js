// Friday through Sunday, using the editorial timezone rather than the build server's timezone.
export function weekendRange(now=new Date()){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
  const day=new Date(today+'T12:00:00Z')
  const weekday=day.getUTCDay()
  const friday=new Date(day)
  friday.setUTCDate(day.getUTCDate()+(weekday===0?-2:5-weekday))
  const sunday=new Date(friday)
  sunday.setUTCDate(friday.getUTCDate()+2)
  const iso=d=>d.toISOString().slice(0,10)
  return {today,from:iso(friday),to:iso(sunday)}
}
export function isWeekendMatch(match,range){
  return Boolean(match.matchDate && match.dateStatus!=='window' && match.dateStatus!=='unscheduled' && match.matchDate>=range.from && match.matchDate>=range.today && match.matchDate<=range.to)
}
