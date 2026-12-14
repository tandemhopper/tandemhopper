import Link from 'next/link'
import {imageUrl} from '../lib/imageUrl'
import {getReportRanking} from '../lib/reportViews'

export default async function PopularArticles({articles}){
  const reports=await getReportRanking(articles)
  if(!reports.length)return null
  return <section className="latest popular-articles" aria-labelledby="popular-title">
    <div className="section-head"><h2 id="popular-title">MEISTGELESENE SPIELBERICHTE</h2><Link href="/geschichten?filter=spielbericht">ALLE SPIELBERICHTE →</Link></div>
    <div className="popular-toolbar"><span>Erfasste Aufrufe seit 14.11.2026</span></div>
    <div className="popular-grid">{reports.map((a,i)=><Link className="popular-card" key={a.slug} href={'/geschichten/'+a.slug}>
      <div className="popular-image">{a.hero&&<img src={imageUrl(a.hero,480,76)} alt="" loading="lazy" decoding="async"/>}<span>{String(i+1).padStart(2,'0')}</span></div>
      <div className="popular-copy"><span className="eyebrow">{a.tag}</span><h3>{a.shortTitle||a.title}</h3><span className="popular-arrow" aria-hidden="true">↗</span></div>
    </Link>)}</div>
  </section>
}
