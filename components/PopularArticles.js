import Link from 'next/link'
import {imageUrl} from '../lib/imageUrl'
import snapshot from '../data/popular-articles.json'
import PopularTabs from './PopularTabs'

export default function PopularArticles({articles}){
  const bySlug=new Map(articles.map(a=>[a.slug,a]))
  function prepare(period){
    if(!period?.since||!period?.until||!Array.isArray(period.items))return null
    const seen=new Set()
    const rows=[...period.items].filter(x=>Number.isFinite(x.views)&&x.views>0&&bySlug.has(x.slug))
      .sort((a,b)=>b.views-a.views||a.slug.localeCompare(b.slug))
      .filter(x=>{if(seen.has(x.slug))return false;seen.add(x.slug);return true})
      .slice(0,4)
    if(!rows.length)return null
    return {since:period.since,until:period.until,items:rows.map(x=>{
      const a=bySlug.get(x.slug)
      return {slug:a.slug,title:a.title,tag:a.tag,image:imageUrl(a.hero,480,76)}
    })}
  }
  const periods={allTime:prepare(snapshot.allTime),last30Days:prepare(snapshot.last30Days)}
  if(!periods.allTime&&!periods.last30Days)return null
  return <section className="latest popular-articles" aria-labelledby="popular-title">
    <div className="section-head"><h2 id="popular-title">MEISTGELESEN</h2><Link href="/geschichten">ALLE BERICHTE →</Link></div>
    <PopularTabs periods={periods}/>
  </section>
}
