import {notFound} from 'next/navigation'
import Link from 'next/link'
import Header from '../../../components/Header'
import Footer from '../../../components/Footer'
import ReportViewCounter from '../../../components/ReportViewCounter'
import Gallery from '../../../components/Gallery'
import ArticleBody from '../../../components/ArticleBody'
import WhatsAppCTA from '../../../components/WhatsAppCTA'
import {getArticleBySlug, getArticles} from '../../../lib/sanity'
import {imageUrl} from '../../../lib/imageUrl'
import {getCountryGuides} from '../../../lib/countryGuides'
import {findGuide} from '../../../lib/guideLinks'
import {absoluteUrl, siteUrl} from '../../../lib/site'

// Public content has no request-specific data. Render new slugs on first visit,
// then reuse the rendered page until its five-minute ISR refresh.
export const revalidate = 300
export const dynamic = 'force-static'
export function generateStaticParams(){ return [] }

function relatedScore(article, current) {
  let score = 0
  if(article.place?.country && current.place?.country && article.place.country.toLocaleLowerCase('de-DE')===current.place.country.toLocaleLowerCase('de-DE')) score += 12
  if (article.categoryKey && article.categoryKey === current.categoryKey) score += 5
  if (article.competition && current.competition && article.competition === current.competition) score += 3
  if (article.tag && current.tag && article.tag === current.tag) score += 2

  const articleTags = new Set(article.tags || [])
  const sharedTags = (current.tags || []).filter(tag => articleTags.has(tag)).length
  score += sharedTags * 3

  return score
}

export async function generateMetadata({params}){
  const {slug}=await params
  const a=await getArticleBySlug(slug)
  if(!a) return {}

  const description=a.seoDescription||a.teaser
  const canonical=`/geschichten/${slug}`
  const socialImage=a.hero ? absoluteUrl(imageUrl(a.hero,1600,84)) : null

  return {
    title:a.title,
    description,
    alternates:{canonical},
    openGraph:{
      type:'article',
      locale:'de_DE',
      url:canonical,
      siteName:'Tandemhopper',
      title:a.title,
      description,
      publishedTime:a.date||undefined,
      images:socialImage?[{url:socialImage,alt:a.heroAlt||a.title}]:undefined,
    },
    twitter:{
      card:'summary_large_image',
      title:a.title,
      description,
      images:socialImage?[socialImage]:undefined,
    },
  }
}

export default async function Article({params}){
  const {slug}=await params
  const a=await getArticleBySlug(slug)
  if(!a) notFound()

  const [allArticles,guides] = await Promise.all([getArticles(),getCountryGuides({summaryOnly:true})])
  const countryGuide=findGuide(a.place?.country,guides)
  const categoryFilter=['spielbericht','fankultur','reisen'].includes(a.categoryKey)?a.categoryKey:''
  const related = allArticles
    .filter(article => article.slug !== a.slug)
    .map(article => ({article, score: relatedScore(article, a)}))
    .sort((left, right) => {
      if (right.score !== left.score) return right.score - left.score
      return new Date(right.article.date || 0).getTime() - new Date(left.article.date || 0).getTime()
    })
    .slice(0, 3)
    .map(item => item.article)

  const canonical=`${siteUrl}/geschichten/${slug}`
  const jsonLd={
    '@context':'https://schema.org',
    '@type':'Article',
    headline:a.title,
    description:a.seoDescription||a.teaser,
    datePublished:a.date||undefined,
    mainEntityOfPage:canonical,
    image:a.hero?[absoluteUrl(a.hero)]:undefined,
    author:{'@type':'Organization',name:'Tandemhopper',url:siteUrl},
    publisher:{'@type':'Organization',name:'Tandemhopper',url:siteUrl},
  }

  return <><Header/>{a.categoryKey==='spielbericht'&&<ReportViewCounter key={a.slug} slug={a.slug}/>}<article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
    <header className="article-head">
      <Link href={categoryFilter?`/geschichten?filter=${categoryFilter}`:"/geschichten"} className="back">← {categoryFilter==='spielbericht'?'SPIELBERICHTE':categoryFilter==='fankultur'?'KURZMELDUNGEN':categoryFilter==='reisen'?'REISEN':'ALLE BERICHTE'}</Link>
      <p className="eyebrow">{a.tag.toUpperCase()}</p>
      <h1>{a.title.toUpperCase()}</h1>
      <p className="deck">{a.teaser}</p>
    </header>

    {a.competition&&<div className="match-grid">
      <div><span>SPIEL</span><strong>{a.shortTitle}</strong></div>
      <div><span>WETTBEWERB</span><strong>{a.competition}</strong></div>
      <div><span>DATUM</span><strong>{a.matchDateDisplay || a.displayDate || '–'}</strong></div>
      <div><span>STADION</span><strong>{a.stadium||'–'}</strong></div>
      <div><span>ZUSCHAUER</span><strong>{a.attendance||'–'}</strong></div>
      <div><span>ERGEBNIS</span><strong>{a.result||'–'}</strong></div>
    </div>}

    {a.hero&&<figure className="article-hero"><img src={imageUrl(a.hero,2000,85)} alt={a.heroAlt} fetchPriority="high" decoding="async"/>{a.heroCaption&&<figcaption>{a.heroCaption}{a.heroCredit?.sourceUrl&&<> · <a href={a.heroCredit.sourceUrl} target="_blank" rel="noopener noreferrer">Bildquelle</a></>}{a.heroCredit?.licenseUrl&&<> · <a href={a.heroCredit.licenseUrl} target="_blank" rel="noopener noreferrer">{a.heroCredit.licenseLabel||'Lizenz'}</a></>}</figcaption>}</figure>}

    {a.body?.length
      ? <div className="article-layout"><div className="article-body">
          <ArticleBody blocks={a.body} slug={slug}/>
          {slug==='aethiopien-mein-bisher-einfachster-laenderpunkt'&&<p className="ethiopia-next-part">
            <span>WEITERLESEN</span>
            <Link href="/geschichten/ethiopian-coffee-1000-ground">Hier geht es zu Teil 2: Ethiopian Coffee und mein 1000. Ground →</Link>
          </p>}
        </div></div>
      : <><div className="article-layout"><div className="article-body"><p className="lead">{a.lead}</p>{a.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div></div>{a.galleryPlacement&&<Gallery images={a.gallery}/>}</>}

    <div className="article-end">
      {['aethiopien-mein-bisher-einfachster-laenderpunkt','ethiopian-coffee-1000-ground'].includes(slug)&&
        <Link className="ethiopia-compass-banner" href="/laender/aethiopien" aria-label="Alle Groundhopping-Informationen zu Äthiopien im Länderkompass öffnen">
          <span className="ethiopia-compass-banner-kicker">TANDEMHOPPER · LÄNDERKOMPASS</span>
          <span className="ethiopia-compass-banner-main">
            <strong>GROUNDHOPPING IN ÄTHIOPIEN?</strong>
            <span>Spielpläne, Tickets, Fanszenen, Stopover und Tipps für Addis Abeba – alles im Länderkompass.</span>
          </span>
          <span className="ethiopia-compass-banner-action">ALLE INFOS ZU ÄTHIOPIEN <span aria-hidden="true">↗</span></span>
        </Link>}
      <aside className="portal-related-tools">
        <h2>DEINE NÄCHSTE FUSSBALLREISE</h2>
        <p>Von der Spielauswahl bis zur Anreise.</p>
        <div className="article-tool-grid">
          <Link href={a.place?.country?'/kalender?land='+encodeURIComponent(a.place.country):'/kalender'}><strong>Spieltipps</strong><small>{a.place?.country?'Spiele in '+a.place.country:'Besondere Spiele entdecken'}</small><span aria-hidden="true">→</span></Link>
          <Link href="/flugfinder"><strong>Flugfinder</strong><small>Direktverbindungen finden</small><span aria-hidden="true">→</span></Link>
          <Link href={countryGuide?'/laender/'+countryGuide.slug:'/laender'}><strong>Länderkompass</strong><small>{countryGuide?countryGuide.title+' · Groundhopping-Guide':'Stadien, Tickets und Reisetipps'}</small><span aria-hidden="true">→</span></Link>
        </div>
      </aside>
      <WhatsAppCTA/>
    </div>

    {related.length>0&&<section className="related-stories">
      <div className="related-head"><h2>WEITERE BERICHTE</h2><Link href="/geschichten">ALLE BERICHTE →</Link></div>
      <div className="related-grid">{related.map(item=><Link className="related-card" href={'/geschichten/'+item.slug} key={item.slug}>
        {item.hero&&<img src={imageUrl(item.hero,760,80)} alt={item.heroAlt} loading="lazy" decoding="async"/>}
        <span className="tag">{item.tag.toUpperCase()}</span>
        <h3>{item.title}</h3>
        <time>{item.displayDate || item.dateDisplay}</time>
      </Link>)}</div>
    </section>}
  </article><Footer hideWhatsApp/></>
}
