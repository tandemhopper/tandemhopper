export const MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']
export const REGIONS = [
  ['europe','Europa'],['africa','Afrika'],['asia','Asien'],
  ['north-central-america','Nord-/Mittelamerika & Karibik'],['south-america','Südamerika'],['oceania','Ozeanien'],
  ['unknown','Austragungsort offen']
]
export const EVENT_TYPES = [
  ['national-team-tournament','Nationalmannschaftsturniere','#17644c'],
  ['club-tournament','Vereinsturniere','#376b93'],
  ['regional-tournament','Regionale Turniere','#937134'],
  ['national-cup-final','Nationale Pokalfinals','#b02a20'],
  ['continental-final','Kontinentale Endspiele','#694395'],
  ['intercontinental-final','Interkontinentale Endspiele','#365987'],
  ['league-final','Meisterschaftsfinals','#a55029'],
  ['supercup','Supercups','#536c35'],
  ['other','Weitere Turniere & Endspiele','#575f65']
]
export const COMPETITIONS = [['national','Nationalmannschaften'],['club','Vereine'],['other','Sonstige / offen']]
export const GENDERS = [['men','Männer / Jungen'],['women','Frauen / Mädchen'],['mixed','Gemischt'],['unknown','Offen']]
export const AGES = [['senior','Senioren'],['youth','Nachwuchs'],['other','Sonstige / offen']]
export const STATUSES = [['confirmed','Bestätigt'],['preliminary','Vorläufig'],['open','Termin offen']]
export const LEAGUE_STATUSES = [
  ['confirmed','Ligaspiele bestätigt'],['likely','Ligabetrieb voraussichtlich'],['no','Kein paralleler Ligabetrieb (bestätigt)'],
  ['unknown','Noch nicht geprüft']
]
export const labelFor = (options,key,fallback='Offen') => options.find(([value])=>value===key)?.[1] || fallback
export const colorFor = type => EVENT_TYPES.find(([value])=>value===type)?.[2] || '#575f65'
export const DAY = 86400000
const pad = n => String(n).padStart(2,'0')
export function dayIndex(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null
  const ms=Date.parse(value+'T00:00:00Z')
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value?ms/DAY:null
}
export function fromDay(day) { return new Date(day*DAY).toISOString().slice(0,10) }
export function shiftDate(value,days) {const i=dayIndex(value);return i===null?'':fromDay(i+days)}
export function monthRange(year, month) {
  const start=`${year}-${pad(month)}-01`
  const end=new Date(Date.UTC(year,month,0)).toISOString().slice(0,10)
  return [start,end]
}
export const yearRange = year => [`${year}-01-01`,`${year}-12-31`]
export function validRange(start,end) {
  const a=dayIndex(start),b=dayIndex(end)
  return a!==null&&b!==null&&a<=b
}
export function overlaps(start,end,a,b) {
  return validRange(start,end)&&validRange(a,b)&&start<=b&&end>=a
}
export function eventBounds(event) {
  if(event.dateStatus==='open'||dayIndex(event.startDate)===null)return null
  const end=event.endDate || event.startDate
  return validRange(event.startDate,end)?[event.startDate,end]:null
}
export function openMonthBounds(event) {
  const year=Number(event.year),month=Number(event.plannedMonth)
  if(eventBounds(event)||!Number.isInteger(year)||year<1900||year>2200||!Number.isInteger(month)||month<1||month>12)return null
  return monthRange(year,month)
}
export function yearsFor(event) {
  const bounds=eventBounds(event)
  if(bounds){
    const from=Number(bounds[0].slice(0,4)),to=Number(bounds[1].slice(0,4))
    return Array.from({length:Math.min(20,to-from+1)},(_,i)=>from+i)
  }
  const year=Number(event.year)
  return Number.isInteger(year)&&year>=1900&&year<=2200?[year]:[]
}
export function normalizeEvent(event) {
  return {...event,hosts:(Array.isArray(event.hosts)?event.hosts:[]).filter(h=>h&&typeof h.country==='string'&&h.country.trim()),dateStatus:STATUSES.some(([k])=>k===event.dateStatus)?event.dateStatus:'open'}
}
export function filterEvents(events,filters) {
  return events.filter(event=>{
    const hosts=event.hosts||[]
    if(filters.region&&!(hosts.length?hosts.some(host=>host.region===filters.region):filters.region==='unknown'))return false
    if(filters.country&&!hosts.some(host=>host.country===filters.country))return false
    for(const key of ['category','competition','gender','ageGroup','dateStatus']){
      if(filters[key]&&event[key]!==filters[key])return false
    }
    const search=filters.search?.trim().toLocaleLowerCase('de')
    return !search||[event.title,event.city,...hosts.map(host=>host.country),labelFor(EVENT_TYPES,event.category)].filter(Boolean).join(' ').toLocaleLowerCase('de').includes(search)
  })
}
export function monthSummary(events,year,month) {
  const [start,end]=monthRange(year,month)
  let dated=0,open=0
  const byType={}
  for(const event of events){
    const bounds=eventBounds(event),planned=openMonthBounds(event)
    if(bounds&&overlaps(...bounds,start,end)){
      dated++
      byType[event.category]=(byType[event.category]||0)+1
    }else if(planned&&overlaps(...planned,start,end))open++
  }
  return {dated,open,byType}
}
export function selectEvents(events,start,end) {
  if(!validRange(start,end))return {dated:[],planned:[],unknown:[]}
  const dated=[],planned=[],unknown=[]
  for(const event of events){
    const bounds=eventBounds(event)
    if(bounds){
      if(overlaps(...bounds,start,end))dated.push(event)
      continue
    }
    const month=openMonthBounds(event)
    if(month){
      if(overlaps(...month,start,end))planned.push(event)
    }else if(yearsFor(event).some(year=>overlaps(...yearRange(year),start,end)))unknown.push(event)
  }
  dated.sort((a,b)=>a.startDate.localeCompare(b.startDate)||(a.endDate||a.startDate).localeCompare(b.endDate||b.startDate)||a.title.localeCompare(b.title,'de'))
  planned.sort((a,b)=>a.year-b.year||a.plannedMonth-b.plannedMonth||a.title.localeCompare(b.title,'de'))
  unknown.sort((a,b)=>a.year-b.year||a.title.localeCompare(b.title,'de'))
  return {dated,planned,unknown}
}
export function positionFor(event,start,end) {
  const bounds=eventBounds(event)
  if(!bounds||!overlaps(...bounds,start,end))return null
  const first=dayIndex(start),last=dayIndex(end),a=dayIndex(bounds[0]),b=dayIndex(bounds[1]),length=last-first+1
  const left=(Math.max(a,first)-first)/length*100
  const right=(Math.min(b,last)-first+1)/length*100
  return {left,width:right-left,point:a===b,continuesBefore:a<first,continuesAfter:b>last}
}
export function axisTicks(start,end,maxTicks=7) {
  if(!validRange(start,end))return []
  const a=dayIndex(start),b=dayIndex(end),length=b-a+1
  if(length<=1)return [{date:start,position:50}]
  const n=Math.min(maxTicks,length)
  const days=Array.from({length:n},(_,i)=>Math.round(i*(length-1)/(n-1)))
  return [...new Set(days)].map(day=>({date:fromDay(a+day),position:(day+.5)/length*100}))
}
export function shortDate(value,withYear=false) {
  if(dayIndex(value)===null)return ''
  return new Intl.DateTimeFormat('de-DE',{day:'numeric',month:'short',...(withYear?{year:'numeric'}:{}),timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'))
}
export function dateLabel(event) {
  const bounds=eventBounds(event)
  if(bounds){
    const [a,b]=bounds
    return a===b?shortDate(a,true):`${shortDate(a,a.slice(0,4)!==b.slice(0,4))} – ${shortDate(b,true)}`
  }
  return event.plannedMonth&&MONTHS[event.plannedMonth-1]?`${MONTHS[event.plannedMonth-1]} ${event.year} · Termin offen`:`${event.year||''} · Termin offen`
}

// Group each overlapping event once, in the first visible month of the selected range.
export function groupEventsByMonth(events,rangeStart) {
  const groups=new Map()
  for(const event of events){
    const bounds=eventBounds(event)
    if(!bounds)continue
    const month=(rangeStart&&rangeStart>bounds[0]?rangeStart:bounds[0]).slice(0,7)
    if(!groups.has(month))groups.set(month,[])
    groups.get(month).push(event)
  }
  return [...groups].sort(([a],[b])=>a.localeCompare(b)).map(([month,events])=>({month,events}))
}
