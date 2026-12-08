import Link from 'next/link'
import Header from '../components/Header'
import Footer from '../components/Footer'
import HeroRotator from '../components/HeroRotator'
import {getArticles,sanityClient} from '../lib/sanity'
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
  const latest = [...articles].sort((a,b)=>new Date(b.date||0)-new Date(a.date||0)).slice(0,6)
  let flightImage='/assets/flugrouten-airplane-start.svg'
  try{
    const settings=await sanityClient.fetch('*[_id == "flightRoutesSettings" && _type == "flightRoutesSettings"][0]{"url":heroImage.asset->url}',{},{next:{revalidate:300}})
    if(settings?.url)flightImage=imageUrl(settings.url,900,80)
  }catch{}
  const heroItems = heroArticles.map(article=>({
    slug:article.slug,
    title:article.title,
    shortTitle:article.shortTitle,
    teaser:article.teaser,
    href:'/geschichten/'+article.slug,
    image:article.hero?imageUrl(article.hero,1800,84):null,
    alt:article.heroAlt,
  }))

  return <><Header/><main className="portal-home">
    <HeroRotator items={heroItems}/>
    <section className="home-tools" aria-label="Groundhopping-Reiseplanung">
      {[
        {href:'/kalender',image:'/assets/grounds-oldschool.jpg',title:'SPIELTIPPS',text:'Derbys, Fanszenen & besondere Termine'},
        {href:'/laender',image:'/assets/unterwegs.jpg',title:'LÄNDERKOMPASS',text:'Stadien, Tickets & Reisetipps'},
        {href:'/flugfinder',image:flightImage,title:'FLUGFINDER',text:'Direktverbindungen für deine nächste Tour'}
      ].map(tool=><Link className="home-tool" href={tool.href} key={tool.href}>
        <img src={tool.image} alt="" loading="lazy" decoding="async"/>
        <div className="home-tool-copy"><div><h2>{tool.title}</h2><p>{tool.text}</p></div><span aria-hidden="true">→</span></div>
      </Link>)}
    </section>
    <section className="latest home-latest" aria-labelledby="latest-title">
      <div className="home-latest-head"><h2 id="latest-title">NEUESTE BERICHTE</h2><Link href="/geschichten">ALLE BERICHTE →</Link></div>
      <nav className="home-archive-links" aria-label="Berichte nach Kategorie">
        <Link href="/geschichten">ALLE</Link><Link href="/geschichten?filter=spielbericht">SPIELBERICHTE</Link><Link href="/geschichten?filter=fankultur">KURZMELDUNGEN</Link><Link href="/geschichten?filter=reisen">REISEN</Link><Link className="home-search-link" href="/geschichten#suche">BERICHTE SUCHEN →</Link>
      </nav>
      <div className="story-grid portal-editorial-grid home-article-grid">{latest.map(a=>{
        const category=a.categoryKey==='spielbericht'?'SPIELBERICHT':a.categoryKey==='fankultur'?'KURZMELDUNG':a.categoryKey==='reisen'?'REISEN':(a.category||'BERICHT').toUpperCase()
        return <Link className="story-card" href={'/geschichten/'+a.slug} key={a.slug}>
          {a.hero?<img src={imageUrl(a.hero,720,80)} alt={a.heroAlt} loading="lazy" decoding="async"/>:<div className="home-article-placeholder" aria-hidden="true">TANDEMHOPPER</div>}
          <div><span className="tag">{category}</span><h3>{a.title}</h3><time>{a.dateDisplay||a.displayDate}</time></div>
        </Link>
      })}</div>
    </section>
  </main><Footer/></>
}
