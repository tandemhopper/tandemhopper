import 'server-only'
import {sanityClient} from './sanity'
import baseline from '../data/report-view-baseline.json'

export async function getReportRanking(articles){
  const reports=new Map(articles.filter(a=>a.categoryKey==='spielbericht').map(a=>[a.slug,a]))
  const counts=new Map()
  function add(row){
    if(reports.has(row.slug)&&Number.isSafeInteger(row.views)&&row.views>0)counts.set(row.slug,(counts.get(row.slug)||0)+row.views)
  }
  baseline.items.forEach(add)
  try{
    const rows=await sanityClient.fetch('*[_type == "reportViewTotal" && !(_id in path("drafts.**"))]{slug,views}',{},{next:{revalidate:300}})
    ;(rows||[]).forEach(add)
  }catch{console.warn('Report view totals unavailable; displaying imported baseline')}
  return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,4).map(([slug])=>reports.get(slug))
}
