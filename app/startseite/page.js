import Link from 'next/link'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import WeekendTips from '../../components/WeekendTips'
import {getCalendarData} from '../../lib/calendar'
import {getArticles} from '../../lib/sanity'
import {imageUrl} from '../../lib/imageUrl'
import {absoluteUrl} from '../../lib/site'

export const revalidate = 300

function selectHeroArticles(articles){
  const featured=articles
    .filter(article=>article.featured && article.hero)
    .sort((a,b)=>{
      const orderA=Number.isFinite(a.featuredOrder)?a.featuredOrder:99
      const orderB=Number.isFinite(b.featuredOrder)?b.featuredOrder:99
      if(orderA!==orderB) return orderA-orderB
      return new Date(b.date||0).getTime()-new Date(a.date||0).getTime()
    })
    .slice(0,6)

  const selected=[...featured]
  const selectedSlugs=new Set(selected.map(article=>article.slug))
  for(const article of articles){
    if(selected.length>=5) break
    if(article.hero && !selectedSlugs.has(article.slug)){
      selected.push(article)
      selectedSlugs.add(article.slug)
    }
  }
  return selected.slice(0,6)
}

export async function generateMetadata(){
  const articles = await getArticles()
  const lead = selectHeroArticles(articles)[0] || articles[0]
  const image = lead?.hero ? absoluteUrl(imageUrl(lead.hero,1600,84)) : null
  const description = 'Groundhopping, Fankultur, Stadien, Fanszenen und Fußballreisen – mit Berichten direkt aus den Kurven und von den Plätzen.'

  return {
    title: 'Magazin – Berichte & News',
    description,
    alternates:{canonical:'/startseite'},
    openGraph:{
      type:'website',
      locale:'de_DE',
      url:'/startseite',
      siteName:'Tandemhopper',
      title:'Tandemhopper – Groundhopping & Fankultur',
      description,
      images:image?[{url:image,alt:lead?.heroAlt||lead?.title||'Tandemhopper'}]:undefined,
    },
    twitter:{
      card:'summary_large_image',
      title:'Tandemhopper – Groundhopping & Fankultur',
      description,
      images:image?[image]:undefined,
    },
  }
}

export default async function Home(){
  const [articles,{matches}] = await Promise.all([getArticles(),getCalendarData()])
  const heroArticles = selectHeroArticles(articles)
  const news = articles.filter(article => article.categoryKey==='fankultur').slice(0,4)
  const latest = articles.filter(article => article.categoryKey==='spielbericht').slice(0,4)
  const lead=heroArticles[0]||articles[0]
  const secondary=heroArticles.filter(a=>a.slug!==lead?.slug).slice(0,3)

  return <><Header/><main className="portal-home">
    <section className="magazine-front" aria-labelledby="magazine-title">
      <div className="magazine-heading"><div><p className="eyebrow">TANDEMHOPPER · MAGAZIN</p><h1 id="magazine-title">BERICHTE & NEWS</h1></div><Link href="/geschichten">ALLE GESCHICHTEN →</Link></div>
      {lead&&<div className="magazine-grid"><Link className="magazine-lead" href={'/geschichten/'+lead.slug}>{lead.hero&&<img src={imageUrl(lead.hero,1400,82)} alt={lead.heroAlt||lead.title} fetchPriority="high" decoding="async"/>}<div><span className="eyebrow">IM FOKUS · {lead.tag}</span><h2>{lead.title}</h2><p>{lead.teaser}</p><span className="magazine-read">ARTIKEL LESEN →</span></div></Link><div className="magazine-secondary">{secondary.map(a=><Link className="magazine-small" href={'/geschichten/'+a.slug} key={a.slug}>{a.hero&&<img src={imageUrl(a.hero,480,78)} alt={a.heroAlt||a.title} loading="lazy" decoding="async"/>}<div><span className="eyebrow">{a.tag}</span><h2>{a.title}</h2><time>{a.dateDisplay||a.displayDate}</time></div></Link>)}</div></div>}
    </section>
    <WeekendTips matches={matches}/>
    <section className="portal-planning" aria-labelledby="planning-title">
      <div className="portal-section-head"><h2 id="planning-title">DEINE NÄCHSTE FUSSBALLREISE</h2><Link href="/ueber-uns">UNSER PROJEKT →</Link></div>
      <div className="portal-tools">
        <Link className="portal-tool" href="/kalender">
          <div className="portal-tool-image"><img src="/assets/grounds-oldschool.jpg" alt="" loading="lazy" decoding="async"/><span>01 / SPIELE</span></div>
          <div className="portal-tool-copy"><div><h3>SPIELTIPPS</h3><p>Derbys, Fanszenen und besondere Termine.</p></div><span className="portal-tool-arrow" aria-hidden="true">→</span></div>
        </Link>
        <Link className="portal-tool" href="/laender">
          <div className="portal-tool-image"><img src="/assets/unterwegs.jpg" alt="" loading="lazy" decoding="async"/><span>02 / LÄNDER</span></div>
          <div className="portal-tool-copy"><div><h3>LÄNDERKOMPASS</h3><p>Stadien, Tickets und Reisetipps weltweit.</p></div><span className="portal-tool-arrow" aria-hidden="true">→</span></div>
        </Link>
        <Link className="portal-tool" href="/flugfinder">
          <div className="portal-tool-image portal-tool-flight">
            <svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="route-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#fff" strokeOpacity=".09"/></pattern></defs><rect width="360" height="150" fill="url(#route-grid)"/><g fill="none" stroke="#d9948a" strokeWidth="1.5" strokeDasharray="4 5"><path d="M58 123Q115 -8 294 43M120 133Q175 15 294 43M231 119Q245 71 294 43M294 43Q325 47 350 13"/></g><g fill="#f3eee6"><circle cx="58" cy="123" r="3"/><circle cx="120" cy="133" r="3"/><circle cx="231" cy="119" r="3"/></g><circle cx="294" cy="43" r="15" fill="none" stroke="#d9948a" strokeOpacity=".6"/><circle cx="294" cy="43" r="6" fill="#d9948a"/><path d="m210 28-12 24 6 2 9-9 13 8 4-2-10-12 9-9-3-4-10 5-6-3Z" fill="#fff" opacity=".8"/></svg>
            <span>03 / ANREISE</span>
          </div>
          <div className="portal-tool-copy"><div><h3>FLUGFINDER</h3><p>Direktverbindungen für die nächste Tour.</p></div><span className="portal-tool-arrow" aria-hidden="true">→</span></div>
        </Link>
      </div>
    </section>

    <section className="latest">
      <div className="section-head"><h2>AKTUELLE KURZMELDUNGEN</h2><Link href="/geschichten?filter=fankultur">ALLE MELDUNGEN →</Link></div>
      <div className="story-grid portal-editorial-grid">{news.map(a=><Link className="story-card" href={'/geschichten/'+a.slug} key={a.slug}>{a.hero&&<img src={imageUrl(a.hero,720,80)} alt={a.heroAlt} loading="lazy" decoding="async"/>}<div><span className="tag">{a.tag.toUpperCase()}</span><h3>{a.title.toUpperCase()}</h3><time>{a.dateDisplay||a.displayDate}</time></div></Link>)}</div>
    </section>

    <section className="latest">
      <div className="section-head"><h2>NEUESTE SPIELBERICHTE</h2><Link href="/geschichten?filter=spielbericht">ALLE SPIELBERICHTE →</Link></div>
      <div className="story-grid portal-editorial-grid">{latest.map(a=>{
        const facts=[a.result,a.attendance?`${a.attendance} ZUSCHAUER`:null].filter(Boolean).join(' · ')
        return <Link className="story-card" href={'/geschichten/'+a.slug} key={a.slug}>{a.hero && <img src={imageUrl(a.hero,720,80)} alt={a.heroAlt} loading="lazy" decoding="async"/>}<div><span className="tag">{a.tag.toUpperCase()}</span><h3>{a.shortTitle.toUpperCase()}</h3>{facts&&<p className="story-facts">{facts}</p>}<time>{a.displayDate || a.dateDisplay}</time></div></Link>
      })}</div>
    </section>
  </main><Footer/></>
}
