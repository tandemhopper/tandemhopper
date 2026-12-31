import Link from 'next/link'
import KompassIcon from '../../components/KompassIcon'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import WeekendTips from '../../components/WeekendTips'
import MagazineRotator from '../../components/MagazineRotator'
import PopularArticles from '../../components/PopularArticles'
import {getCalendarData} from '../../lib/calendar'
import {getArticles} from '../../lib/sanity'
import {imageUrl} from '../../lib/imageUrl'
import {absoluteUrl} from '../../lib/site'

export const revalidate = 300

// Old featured flags and positions are deliberately ignored. An unset new field
// means visible, including articles published before this change.
function selectHeroArticles(articles){
  return articles
    .filter(article=>article.showOnHomepage!==false)
    .sort((a,b)=>new Date(b.date||0).getTime()-new Date(a.date||0).getTime()||String(a.slug).localeCompare(String(b.slug)))
    .slice(0,5)
}

export async function generateMetadata(){
  const articles = await getArticles()
  const lead = selectHeroArticles(articles)[0]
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

const countryCodes={Deutschland:'DE',Niederlande:'NL',Belgien:'BE',Polen:'PL',Frankreich:'FR',Italien:'IT',Spanien:'ES',Portugal:'PT',Irland:'IE',Österreich:'AT',Schweiz:'CH',Tschechien:'CZ',Dänemark:'DK',Schweden:'SE',Norwegen:'NO',Finnland:'FI',Kasachstan:'KZ',Tunesien:'TN',Marokko:'MA',Algerien:'DZ',Libanon:'LB',Griechenland:'GR',Türkei:'TR',Kroatien:'HR',Serbien:'RS',Ungarn:'HU',Rumänien:'RO','Saudi-Arabien':'SA'}
function countryFlag(a){
  const country=String(a.place?.country||a.tag?.split('·')[0]||'').trim()
  const code=countryCodes[country]
  return code?String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0))):''
}
function articleTag(a){return [countryFlag(a),a.tag].filter(Boolean).join(' ')}

function homepageTeaser(a){
  const custom=a.homepageTeaser?.trim()
  if(custom)return custom
  const teaser=(a.teaser||'').trim()
  if(teaser.length>=180)return teaser
  const paragraphs=[...(a.openingParagraphs||[]).map(p=>p.text),a.lead].filter(Boolean)
  const words=t=>new Set(t.toLocaleLowerCase('de-DE').match(/[\p{L}\p{N}]+/gu)?.filter(w=>w.length>3)||[])
  const existing=words(teaser)
  const segmenter=new Intl.Segmenter('de',{granularity:'sentence'})
  for(const p of paragraphs){
    for(const entry of segmenter.segment(p)){
      const sentence=entry.segment.trim()
      if(sentence.length<35||sentence.length>300-teaser.length-1||!/[.!?]$/.test(sentence))continue
      const nextWords=words(sentence)
      const shared=[...nextWords].filter(w=>existing.has(w)).length
      if(shared/Math.max(1,nextWords.size)>.45||teaser.includes(sentence))continue
      return [teaser,sentence].filter(Boolean).join(' ')
    }
  }
  return teaser
}

function ToolIcon({type}){
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type==='calendar'&&<><rect x="4" y="7" width="24" height="22"/><path d="M4 13h24M10 3v7M22 3v7M9 18h4M9 23h4m5 0 3 3 5-7"/></>}
    {type==='guide'&&<><circle cx="16" cy="16" r="13"/><path d="M3 16h26M16 3c-9 7-9 19 0 26M16 3c9 7 9 19 0 26M6 9h20M6 23h20"/></>}
    {type==='tournament'&&<><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 9h20M6 23h20"/><path d="m21 25 6-7 3 3-6 7-5 1z" fill="currentColor" stroke="none"/></>}
    {type==='flight'&&<path d="m15 3 4 9 9-5 2 2-7 8 3 9-2 2-7-8-7 4-2-2 6-7-3-10z"/>}
  </svg>
}

export default async function Home(){
  const [articles,{matches}] = await Promise.all([getArticles(),getCalendarData()])
  const heroArticles = selectHeroArticles(articles)
  const featuredSlugs=new Set(heroArticles.map(a=>a.slug))
  const news = articles.filter(a=>a.categoryKey==='fankultur'&&!featuredSlugs.has(a.slug)).slice(0,4)
  const latest = articles.filter(a=>a.categoryKey==='spielbericht'&&!featuredSlugs.has(a.slug)).slice(0,4)
  const items=heroArticles.map(a=>({slug:a.slug,href:'/geschichten/'+a.slug,title:a.title,tag:articleTag(a),teaser:homepageTeaser(a),date:a.dateDisplay||a.displayDate||'',image:imageUrl(a.hero,1400,82),thumbnail:imageUrl(a.hero,480,78),alt:a.heroAlt||a.title}))
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
  const upcoming=matches.filter(m=>(m.dateStatus==='window'?Boolean(m.dateFrom&&m.dateTo&&m.dateTo>=today):Boolean(m.matchDate&&m.matchDate>=today))&&m.sport!=='speedway').length

  return <><Header/><main className="portal-home">
    <section className="magazine-front" aria-labelledby="magazine-title">
      <div className="magazine-heading"><div><p className="eyebrow">TANDEMHOPPER · MAGAZIN</p><h1 id="magazine-title">BERICHTE & NEWS</h1></div><Link href="/geschichten">ALLE GESCHICHTEN →</Link></div>
      <MagazineRotator key={items.map(a=>a.slug).join('|')} items={items}/>
    </section>
    <WeekendTips matches={matches}/>
    {news.length>0&&<section className="latest">
      <div className="section-head"><h2>AKTUELLE KURZMELDUNGEN</h2><Link href="/geschichten?filter=fankultur">ALLE MELDUNGEN →</Link></div>
      <div className="story-grid portal-editorial-grid">{news.map(a=><Link className="story-card" href={'/geschichten/'+a.slug} key={a.slug}>{a.hero&&<span className="story-card-photo"><img src={imageUrl(a.hero,720,80)} alt={a.heroAlt} loading="lazy" decoding="async"/></span>}<div><span className="tag">{articleTag(a).toUpperCase()}</span><h3>{a.title.toUpperCase()}</h3><time>{a.dateDisplay||a.displayDate}</time></div></Link>)}</div>
    </section>}

    {latest.length>0&&<section className="latest">
      <div className="section-head"><h2>NEUESTE SPIELBERICHTE</h2><Link href="/geschichten?filter=spielbericht">ALLE SPIELBERICHTE →</Link></div>
      <div className="story-grid portal-editorial-grid">{latest.map(a=>{
        const facts=[a.stadium,a.result,a.attendance?`${a.attendance} ZUSCHAUER`:null].filter(Boolean).join(' · ')
        return <Link className="story-card" href={'/geschichten/'+a.slug} key={a.slug}>{a.hero && <span className="story-card-photo"><img src={imageUrl(a.hero,720,80)} alt={a.heroAlt} loading="lazy" decoding="async"/></span>}<div><span className="tag">{articleTag(a).toUpperCase()}</span><h3>{a.shortTitle.toUpperCase()}</h3>{facts&&<p className="story-facts">{facts}</p>}<time>{a.displayDate || a.dateDisplay}</time></div></Link>
      })}</div>
    </section>}
    <PopularArticles articles={articles}/>
    <section className="portal-planning magazine-planning" aria-labelledby="planning-title">
      <div className="portal-section-head"><h2 id="planning-title">DEINE NÄCHSTE TOUR</h2><Link href="/">ALLE TOOLS →</Link></div>
      <div className="magazine-tools magazine-tools-five">
        <Link href="/kalender"><ToolIcon type="calendar"/><span><strong>SPIELTIPPS</strong><small>{upcoming>0?upcoming+' Spiele mit Datum':'Spiele, Derbys und besondere Grounds'}</small></span><i aria-hidden="true">→</i></Link>
        <Link href="/turnierkompass" prefetch={false}><ToolIcon type="tournament"/><span><strong>TURNIERKOMPASS</strong><small>Turniere &amp; Endspiele weltweit</small></span><i aria-hidden="true">→</i></Link>
        <Link href="/laender"><ToolIcon type="guide"/><span><strong>LÄNDERKOMPASS</strong><small>Tickets, Stadien und Reisetipps</small></span><i aria-hidden="true">→</i></Link>
        <Link href="/flugfinder"><ToolIcon type="flight"/><span><strong>FLUGFINDER</strong><small>Passende Direktverbindungen</small></span><i aria-hidden="true">→</i></Link>
        <Link href="/regionalliga-kompass" prefetch={false}><KompassIcon/><span><strong>REGIONALLIGA-<wbr/>KOMPASS</strong><small>Staffeln und Auswärtsfahrten simulieren</small></span><i aria-hidden="true">→</i></Link>
      </div>
    </section>
  </main><Footer/></>
}

