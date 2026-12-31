import {sanityClient} from './sanity'
import {normalizeEvent} from './tournamentModel.mjs'

const published=sanityClient.withConfig({perspective:'published'})
const summaryProjection=`{_id,title,category,competition,gender,ageGroup,ageLabel,year,dateStatus,startDate,endDate,plannedMonth,hosts[]{_key,country,region,countryCode},city,"logoUrl":logo.asset->url}`
const detailProjection=`{_id,description,venues,leagueStatus,leagueNotes,leagueSourceUrl,combinationNotes,ticketNotes,officialUrl,scheduleUrl,ticketUrl,hosts[]{_key,country,guideSlug},sources[]{_key,label,url},lastChecked}`

export async function getTournamentEvents() {
  try{
    const rows=await published.fetch(`*[_type == "tournamentEvent" && defined(title) && defined(year)] | order(year asc, startDate asc, title asc) ${summaryProjection}`,{},{next:{revalidate:900}})
    return {events:(rows||[]).map(normalizeEvent),available:true}
  }catch(error){
    console.error('Turnierkompass: Veranstaltungen nicht verfügbar',error)
    return {events:[],available:false}
  }
}
export async function getTournamentDetails(id) {
  return await published.fetch(`*[_type == "tournamentEvent" && _id == $id][0] ${detailProjection}`,{id},{next:{revalidate:900}})
}
