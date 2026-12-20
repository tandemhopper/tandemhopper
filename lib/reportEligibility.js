import 'server-only'
import {unstable_cache} from 'next/cache'
import {sanityClient,getArticleBySlug} from './sanity'

const readPublishedCategories=unstable_cache(async()=>{
  const rows=await sanityClient.fetch('*[_type == "article" && defined(slug.current) && !(_id in path("drafts.**"))]{"slug":slug.current,category}',{},{perspective:'published',cache:'no-store'})
  if(!Array.isArray(rows))throw new Error('Article registry unavailable')
  return rows
},['public-report-eligibility-v1'],{revalidate:300})

export async function isReportEligible(slug){
  try{
    const rows=await readPublishedCategories()
    const article=rows.find(row=>row.slug===slug)
    if(article)return article.category==='spielbericht'
  }catch(error){
    console.warn('Report category registry unavailable; using individual lookup')
  }
  // New publications and legacy fallbacks may not yet be in the shared list.
  // Keep the original individual lookup for those rare misses so their views count.
  const article=await getArticleBySlug(slug)
  return article?.categoryKey==='spielbericht'
}
