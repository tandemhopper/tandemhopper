import {GuideNav,GuideImage} from '../../../components/GuideTools'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {PortableText} from '@portabletext/react'
import Header from '../../../components/Header'
import Footer from '../../../components/Footer'
import {getCountryGuide} from '../../../lib/countryGuides'
import {getArticles} from '../../../lib/sanity'
import {imageUrl} from '../../../lib/imageUrl'
import MacauEditorialPage from '../../../components/MacauEditorialPage'
import CuracaoEditorialPage from '../../../components/CuracaoEditorialPage'
import BonaireEditorialPage from '../../../components/BonaireEditorialPage'
import TanzaniaEditorialPage, {ZanzibarPreview} from '../../../components/TanzaniaEditorialPage'
import EthiopiaEditorialPage from '../../../components/EthiopiaEditorialPage'
import {getEthiopiaEditorialSettings} from '../../../lib/ethiopiaEditorialSettings'
import HongkongEditorialPage from '../../../components/HongkongEditorialPage'
import LeagueSeasonCalendar from '../../../components/LeagueSeasonCalendar'
import CountryCommunity from '../../../components/CountryCommunity'
import {getMacauEditorialSettings} from '../../../lib/macauEditorialSettings'
import {getHongkongEditorialSettings} from '../../../lib/hongkongEditorialSettings'
import '../../macau-editorial.css'
import '../../hongkong-editorial.css'
import '../../country-community.css'
import '../../laenderkompass.css'
import '../../ethiopia-editorial.css'
import '../../curacao.css'
import '../../tanzania-editorial.css'
import '../../guide-tools.css'

// Public content has no request-specific data. Render new slugs on first visit,
// then reuse the rendered page until its hourly ISR refresh.
export const revalidate = 3600
export const dynamic = 'force-static'
export function generateStaticParams(){ return [] }
const topics = {tickets:['🎟️','Fußball & Tickets'],fanszenen:['🔥','Fanszenen & Spiele'],einreise:['✈️','Anreise & Einreise'],verkehr:['🚆','Verkehr vor Ort'],tipps:['💡','Tipps & Tricks'],weiteres:['📌','Weitere Informationen']}
const portableComponents = {types:{image:({value})=>value?.src?<figure className="country-inline-image"><GuideImage original={value.src} src={imageUrl(value.src,1400,82)} alt={value.alt||''} loading="lazy"/>{value.caption&&<figcaption>{value.caption}</figcaption>}</figure>:null}}

function countryMetadata(slug,name,description,hero,alt){
  const title=(['curacao','bonaire'].includes(slug)?'Groundhopping auf ':'Groundhopping in ')+name+' – Länderkompass'
  const url='/laender/'+slug
  const image=slug==='curacao' ? '/assets/laender/curacao/willemstad.webp' : slug==='bonaire' ? 'https://cdn.sanity.io/images/90kx3kio/production/ec65dbddaaad466eaed4cd27d426e27749809fd2-1942x809.png' : (hero || '/assets/grounds-oldschool.jpg')
  return {title,description,alternates:{canonical:url},
    openGraph:{type:'website',locale:'de_DE',siteName:'Tandemhopper',url,title,description,images:[{url:image,width:1200,height:630,alt:alt||name+' – Tandemhopper Länderkompass'}]},
    twitter:{card:'summary_large_image',title,description,images:[image]}}
}
export async function generateMetadata({params}) {
  const {slug}=await params
  if(slug==='aethiopien'){
    const settings=await getEthiopiaEditorialSettings()
    const hero=settings?.images?.find(x=>x.slot==='hero'&&x.url)||settings?.images?.find(x=>x.slot==='tile'&&x.url)
    return countryMetadata(slug,'Äthiopien',settings?.teaser||'Stopover, Sheger Derby, Spielpläne und Groundhopping in Addis Abeba.',hero?.url,hero?.alt)
  }
  if(slug==='hongkong'){
    const settings=await getHongkongEditorialSettings()
    const hero=settings?.images?.find(x=>x.slot==='hero'&&x.url)
    return countryMetadata(slug,'Hongkong','Hongkong für Groundhopper: Saisonkalender, Stadien, HKFA-Spielplan, Shenzhen-Pendeln und Spartipps.',hero?.url||'/assets/laender/hongkong/kai-tak-hong-kong-fans.webp',hero?.alt)
  }
  const country=await getCountryGuide(slug)
  if(!country) return {title:'Land nicht gefunden'}
  if(country.placeholder)return {...countryMetadata(slug,country.title,country.teaser,country.hero,country.heroAlt),robots:{index:false,follow:true}}
  const settings=slug==='macau'?await getMacauEditorialSettings():null
  const photo=settings?.images?.find(x=>x.slot==='hero'&&x.url)
  return countryMetadata(slug,country.title,country.teaser||'Groundhopping-Guide für '+country.title,photo?.url||country.hero||country.tile,photo?.alt||country.heroAlt)
}

export default async function CountryPage({params}) {
  const {slug}=await params
  const communityEnabled=Boolean(process.env.SANITY_COMMENT_WRITE_TOKEN)
  if(slug==='aethiopien'){
    const [settings,articles]=await Promise.all([getEthiopiaEditorialSettings(),getArticles(3600)])
    return <EthiopiaEditorialPage settings={settings} articles={articles} communityEnabled={communityEnabled}/>
  }
  if(slug==='hongkong'){
    const settings=await getHongkongEditorialSettings()
    return <HongkongEditorialPage settings={settings} communityEnabled={communityEnabled}/>
  }
  const country=await getCountryGuide(slug)
  if(!country) notFound()
  if(slug==='tansania' && country._id==='static-tansania-guide')return <TanzaniaEditorialPage communityEnabled={communityEnabled}/>
  if(slug==='sansibar' && country._id==='static-sansibar-guide')return <ZanzibarPreview/>
  if(slug==='curacao' && country._id==='static-curacao-guide')return <CuracaoEditorialPage communityEnabled={communityEnabled}/>
  if(slug==='bonaire' && country._id==='static-bonaire-guide')return <BonaireEditorialPage communityEnabled={communityEnabled}/>
  if(slug === 'macau') {
    const settings = await getMacauEditorialSettings()
    return <MacauEditorialPage settings={settings} communityEnabled={communityEnabled}/>
  }
  const articles=await getArticles(3600)
  const related=articles.filter(a=>a.place?.country?.toLocaleLowerCase('de')===country.title.toLocaleLowerCase('de')).slice(0,6)
  const sections=(country.sections||[]).filter(s=>s.topic&&(s.content?.length||s.tip||s.sources?.length||s.notice?.text))
  return <><Header/><main className="country-guide">
    <div className="country-hero">
      {country.hero&&<img src={imageUrl(country.hero,2000,85)} alt={country.heroAlt||''} fetchPriority="high"/>}
      <div className="country-hero-shade"/>
      <div className="country-hero-content"><Link href="/laender">← ALLE LÄNDER</Link><p className="eyebrow">TANDEMHOPPER LÄNDERKOMPASS</p><h1>{country.flag&&<span aria-hidden="true">{country.flag} </span>}{country.title}</h1><p>{country.teaser}</p></div>
    </div>
    <div className="country-guide-inner">
      {country.fifaRanking&&<div className="country-fifa-strip"><div><span>FIFA-WELTRANGLISTE · MÄNNER</span><strong>#{country.fifaRanking}</strong></div><p>Stand: {country.fifaRankingDate ? new Intl.DateTimeFormat('de-DE').format(new Date(country.fifaRankingDate)) : 'siehe FIFA'}</p><a href="https://inside.fifa.com/fifa-rankings/world-ranking/MAC" target="_blank" rel="noopener noreferrer">Offizielle Rangliste ↗</a></div>}
      {country.intro?.length>0&&<div className="country-guide-intro"><PortableText value={country.intro} components={portableComponents}/></div>}
      {country.leagueSeason&&<LeagueSeasonCalendar data={country.leagueSeason}/>}
      {country.essentials?.length>0&&<section className="country-essentials"><h2>AUF EINEN BLICK</h2><ul>{country.essentials.map((item,i)=><li key={i}>{item}</li>)}</ul></section>}
      {sections.length>0&&<GuideNav className="country-topic-nav"><div>{sections.map((s,i)=><a href={'#thema-'+i} key={i}>{topics[s.topic]?.[0]||'•'} {s.heading||topics[s.topic]?.[1]||'Mehr erfahren'} ↓</a>)}</div></GuideNav>}
      <div className="country-section-grid">{sections.map((section,i)=>{
        const accordion=section.presentation==='accordion'
        const inner=<><div className="country-topic-body">
          {section.notice?.text&&<aside className={'country-notice country-notice-'+(section.notice.level||'info')}><strong>{section.notice.title||'WICHTIG ZU WISSEN'}</strong><p>{section.notice.text}</p></aside>}
          {section.content?.length>0&&<PortableText value={section.content} components={portableComponents}/>}
          {section.tip&&<aside className="country-tip"><strong>💡 TANDEMHOPPER-TIPP</strong><p>{section.tip}</p></aside>}
          {section.sources?.some(s=>s.url)&&<div className="country-sources"><strong>QUELLEN & LINKS</strong><ul>{section.sources.filter(s=>s.url).map((s,j)=><li key={j}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label||'Quelle ansehen'} ↗</a></li>)}</ul></div>}
        </div></>
        const heading=<><span aria-hidden="true">{topics[section.topic]?.[0]||'📌'}</span><h2>{section.heading||topics[section.topic]?.[1]||'Wissenswertes'}</h2></>
        return accordion?<details id={'thema-'+i} className="country-topic country-topic-accordion" key={section._key||i}><summary className="country-topic-title">{heading}<span className="country-expand" aria-hidden="true">+</span></summary>{inner}</details>:<section id={'thema-'+i} className={'country-topic '+(section.presentation==='card'?'country-topic-card':'')} key={section._key||i}><div className="country-topic-title">{heading}</div>{inner}</section>
      })}</div>
      {communityEnabled&&<CountryCommunity country={slug}/>}
      {country.checkedAt&&<p className="country-updated">Zuletzt überprüft: {new Intl.DateTimeFormat('de-DE').format(new Date(country.checkedAt))}. Bitte aktuelle Ticket- und Einreiseregeln vor der Reise nochmals prüfen.</p>}
      {related.length>0&&<section className="country-related"><h2>UNSERE GESCHICHTEN AUS {country.title.toLocaleUpperCase('de')}</h2><div>{related.map(a=><Link key={a.slug} href={'/geschichten/'+a.slug}>{a.hero&&<img src={imageUrl(a.hero,600,78)} alt="" loading="lazy"/>}<strong>{a.title}</strong><span>WEITERLESEN →</span></Link>)}</div></section>}
    </div>
  </main><Footer/></>
}
