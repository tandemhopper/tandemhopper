// Deterministic editorial scoring. Only confirmed fixtures in the current week.
const weights={abschiedsspiel:12,seltenes_spiel:10,dorfderby:8,besonderes_stadion:7,rivalitaet:6,fanszene:5,anlass:5,unter_dem_radar:4,auswaertsfahrt:4,krawallspiel:0}
const iso=d=>d.toISOString().slice(0,10)
export function weekRange(now=new Date()){
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
  const monday=new Date(today+'T12:00:00Z')
  monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7)
  const sunday=new Date(monday)
  sunday.setUTCDate(sunday.getUTCDate()+6)
  return {today,from:iso(monday),to:iso(sunday)}
}
export function scoreWeeklyTip(m){
  const cats=[...new Set(m.categories||[])].map(c=>weights[c]||0).sort((a,b)=>b-a)
  const priority=Math.max(1,Math.min(3,Number(m.priority)||1))
  let score=priority*5+(cats[0]||0)+(cats[1]||0)*.7+(cats[2]||0)*.35
  if(m.awayFans==='banned')score-=7
  if(m.ticketSituation==='difficult')score-=4
  if(m.ticketSituation==='tight')score-=2
  if(m.kickoffTime)score+=1
  if(m.stadium)score+=1
  return score
}
export function selectWeeklyTip(matches,now=new Date()){
  const range=weekRange(now)
  const eligible=matches.filter(m=>m._id&&m.homeTeam&&m.awayTeam&&(!m.sport||m.sport==='football')
    &&m.dateStatus==='confirmed'&&m.matchDate>=range.today&&m.matchDate<=range.to
    &&m.weeklyTipPreference!=='exclude'&&m.ticketSituation!=='sold_out'
    &&(m.shortDescription||'').trim()&&(m.sources?.some(s=>s.url)||m.sourceUrls?.length))
  const ranked=eligible.sort((a,b)=>Number(b.weeklyTipPreference==='prefer')-Number(a.weeklyTipPreference==='prefer')
    ||scoreWeeklyTip(b)-scoreWeeklyTip(a)||a.matchDate.localeCompare(b.matchDate)
    ||(a.kickoffTime||'99').localeCompare(b.kickoffTime||'99')||a._id.localeCompare(b._id))
  return {match:ranked[0]||null,range}
}
