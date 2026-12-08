import Link from 'next/link'
import Header from '../components/Header'
import Footer from '../components/Footer'
import HeroRotator from '../components/HeroRotator'
import {getArticles} from '../lib/sanity'
import {imageUrl} from '../lib/imageUrl'
import {absoluteUrl} from '../lib/site'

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
    title: 'Tandemhopper – Groundhopping & Fankultur',
    description,
    alternates:{canonical:'/'},
    openGraph:{
      type:'website',
      locale:'de_DE',
      url:'/',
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
  const articles = await getArticles()
  const heroArticles = selectHeroArticles(articles)
  const news = articles.filter(article => article.categoryKey==='fankultur').slice(0,4)
  const latest = articles.filter(article => article.categoryKey==='spielbericht').slice(0,4)
  const heroItems = heroArticles.map(article=>({
    slug:article.slug,
    title:article.title,
    shortTitle:article.shortTitle,
    teaser:article.teaser,
    href:'/geschichten/'+article.slug,
    image:article.hero?imageUrl(article.hero,1800,84):null,
    alt:article.heroAlt,
  }))

  return <><Header/><main>
    <HeroRotator items={heroItems}/>
    <div className="portal-section-head"><h2>DEINE NÄCHSTE FUSSBALLREISE</h2><Link href="/ueber-uns">UNSER PROJEKT →</Link></div>
    <section className="category-grid">

      <Link className="category-card" href="/kalender"><img src="/assets/grounds-oldschool.jpg" alt="Tandemhopper-Spieltipps" loading="lazy" decoding="async"/><span className="shade"></span><div><h2>SPIELTIPPS</h2><p>Derbys, Fanszenen, Stadien<br/>&amp; seltene Termine.</p><strong>→</strong></div></Link>
      <Link className="category-card" href="/laender"><img src="/assets/unterwegs.jpg" alt="Länderkompass – Fußballreisen" loading="lazy" decoding="async"/><span className="shade"></span><div><h2>LÄNDERKOMPASS</h2><p>Stadien, Anreise &amp; Fußball<br/>weltweit planen.</p><strong>→</strong></div></Link>
      <Link className="category-card portal-flight-card" href="/flugfinder"><svg viewBox="0 0 360 180" aria-hidden="true"><path d="M25 154Q130 -45 310 36M65 170Q180 40 310 36M170 166Q250 130 310 36" stroke="currentColor" fill="none" strokeWidth="1.5" strokeDasharray="5 6"/><circle cx="310" cy="36" r="6" fill="currentColor"/><circle cx="25" cy="154" r="4" fill="currentColor"/><circle cx="65" cy="170" r="4" fill="currentColor"/><circle cx="170" cy="166" r="4" fill="currentColor"/></svg><span className="shade"></span><div><h2>FLUGFINDER</h2><p>Direktverbindungen &amp; Ideen<br/>für die nächste Tour.</p><strong>→</strong></div></Link>
    </section>
    <div className="portal-quick"><Link href="/geschichten#suche">BERICHTE DURCHSUCHEN →</Link><a href="https://whatsapp.com/channel/0029Vb8tvGq29756PquCbC1F" target="_blank" rel="noreferrer">NEWS PER WHATSAPP →</a></div>

    <section className="latest">
      <div className="section-head"><h2>AKTUELLE KURZMELDUNGEN</h2><Link href="/geschichten?filter=fankultur">ALLE MELDUNGEN →</Link></div>
      <div className="story-grid">{news.map(a=><Link className="story-card" href={'/geschichten/'+a.slug} key={a.slug}>{a.hero&&<img src={imageUrl(a.hero,720,80)} alt={a.heroAlt} loading="lazy" decoding="async"/>}<div><span className="tag">{a.tag.toUpperCase()}</span><h3>{a.title.toUpperCase()}</h3><time>{a.dateDisplay||a.displayDate}</time></div></Link>)}</div>
    </section>

    <section className="latest">
      <div className="section-head"><h2>NEUESTE SPIELBERICHTE</h2><Link href="/geschichten?filter=spielbericht">ALLE SPIELBERICHTE →</Link></div>
      <div className="story-grid">{latest.map(a=>{
        const facts=[a.result,a.attendance?`${a.attendance} ZUSCHAUER`:null].filter(Boolean).join(' · ')
        return <Link className="story-card" href={'/geschichten/'+a.slug} key={a.slug}>{a.hero && <img src={imageUrl(a.hero,720,80)} alt={a.heroAlt} loading="lazy" decoding="async"/>}<div><span className="tag">{a.tag.toUpperCase()}</span><h3>{a.shortTitle.toUpperCase()}</h3>{facts&&<p className="story-facts">{facts}</p>}<time>{a.displayDate || a.dateDisplay}</time></div></Link>
      })}</div>
    </section>
  </main><Footer/></>
}
