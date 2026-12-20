import 'server-only'
import {unstable_cache} from 'next/cache'
import {sanityClient,getArticleBySlug} from './sanity'
import {articles as fallbackArticles} from './articles'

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
    const article=await getArticleBySlug(slug)
    return article?.categoryKey==='spielbericht'
  }
  return fallbackArticles.some(article=>article.slug===slug&&String(article.category).toLowerCase()==='spielbericht')
}
