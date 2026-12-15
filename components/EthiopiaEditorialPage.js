import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import LeagueSeasonCalendar from './LeagueSeasonCalendar'
import CountryCommunity from './CountryCommunity'
import EthiopiaClock from './EthiopiaClock'
import {defaultEthiopiaGuide as d} from '../lib/ethiopiaGuideDefaults'
import {imageUrl} from '../lib/imageUrl'

const normalize = value => String(value||'').toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const isEthiopia = a => ['athiopien','aethiopien','ethiopia'].includes(normalize(a?.place?.country))
function ArticleCard({slot,article,photo}){
 const url=photo?.url
 const content=<>{url&&<img src={imageUrl(url,850,82)} alt={photo?.alt||''} loading="lazy" decoding="async"/>}<div><span className="et-story-label">{slot.label}</span><strong>{article?.title||slot.title}</strong><p>{article?.teaser||slot.teaser}</p><span className="et-story-action">{article?.slug?'DEN BERICHT LESEN ↗':'BERICHT IN VORBEREITUNG'}</span></div></>
 return article?.slug?<Link className="et-story-card" href={'/geschichten/'+article.slug}>{content}</Link>:<aside className="et-story-card et-story-pending">{content}</aside>
}
function Photo({photo,wide=true}){
 if(!photo?.url)return null
 return <figure className={'th-photo'+(wide?' th-photo-wide':'')}><a href={photo.url} target="_blank" rel="noopener noreferrer" aria-label={(photo.alt||'Foto')+' in Originalgröße öffnen'}><img src={imageUrl(photo.url,wide?1400:850,82)} alt={photo.alt||''} loading="lazy" decoding="async"/></a>{photo.caption&&<figcaption>{photo.caption}</figcaption>}</figure>
}
function Block({block,photo}){
 const links=(block.links||[]).filter(l=>l.url)
 const contents=<><p>{block.text}</p>{photo&&<Photo photo={photo}/>}{links.length>0&&<div className={'et-links'+(links.length>2?' et-links-grid':'')}>{links.map(l=><a key={l._key} href={l.url} target="_blank" rel="noopener noreferrer"><span>{l.label}</span><b aria-hidden="true">↗</b></a>)}</div>}</>
 return block.collapsed?<details className="th-deep-dive et-details"><summary>{block.title}<span aria-hidden="true">+</span></summary><div>{contents}</div></details>:<div className="et-block"><h3>{block.title}</h3>{contents}</div>
}
export default function EthiopiaEditorialPage({settings,articles=[],communityEnabled=false}){
 const g={...d,...(settings||{})}, images=new Map((settings?.images||[]).map(x=>[x.slot,x]))
 const sections=Array.isArray(settings?.sections)&&settings.sections.length?settings.sections:d.sections
 const slots=Array.isArray(settings?.storySlots)&&settings.storySlots.length?settings.storySlots:d.storySlots
 const etArticles=articles.filter(a=>isEthiopia(a)&&a.slug)
 const explicit=new Set(slots.map(x=>x.articleSlug).filter(Boolean))
 const used=new Set()
 const resolved=slots.map(slot=>{
  let article=articles.find(a=>a.slug===slot.articleSlug)
  if(!article&&!slot.articleSlug){
   const candidates=etArticles.filter(a=>!explicit.has(a.slug)&&!used.has(a.slug))
   article=slot._key==='football'?candidates.find(a=>/ethiopian\s*(coffee|bunna?)|ethiopia\s*bun|hadiya/i.test([a.title,a.match?.homeTeam,a.match?.awayTeam].join(' '))):candidates.find(a=>a.categoryKey==='reisen')
  }
  if(article)used.add(article.slug)
  return {...slot,article}
 })
 const hero=images.get('hero')
 const photoKey=url=>String(url||'').split('?')[0]
 // A photo should have one editorial role on this page, even after Studio edits.
 const seen=new Set(hero?.url?[photoKey(hero.url)]:[])
 const take=p=>{const key=photoKey(p?.url);if(!key||seen.has(key))return null;seen.add(key);return p}
 const layouts=sections.map(section=>({section,photos:(section.photos||[]).map(slot=>take(images.get(slot))).filter(Boolean),blockPhotos:new Map((section.blocks||[]).map(block=>[block._key,take(images.get(block.photoSlot))]))}))
 const storyPhotos=new Map(resolved.map(slot=>[slot._key,take(slot.article?.hero?{url:slot.article.hero,alt:slot.article.heroAlt}:null)||take(images.get(slot.photoSlot))]))
 const reviewed=g.lastReviewed?.split('-').reverse().join('.')||'15.12.2026'
 const essentials=Array.isArray(g.essentials)&&g.essentials.length?g.essentials:d.essentials
 return <><Header/><main className="th-country et-country">
 <nav className="th-breadcrumb" aria-label="Brotkrumennavigation"><Link href="/laender">LÄNDERKOMPASS</Link><span>/</span><span>AFRIKA</span><span>/</span><strong>ÄTHIOPIEN</strong><i/><span>GUIDE 03</span></nav>
 <header className={'th-hero et-hero'+(!hero?.url?' et-no-hero':'')}><div className="th-hero-copy"><p className="th-eyebrow">STADIEN · FANKULTUR · OSTAFRIKA</p><h1>{g.title}<span>.</span></h1><p className="th-hero-deck">{g.deck}</p><div className="th-hero-meta"><span>GROUNDHOPPING-GUIDE</span><span>STAND {reviewed}</span></div></div>{hero?.url&&<figure className="th-hero-photo et-hero-photo"><img src={imageUrl(hero.url,1800,87)} alt={hero.alt||''} fetchPriority="high"/>{hero.caption&&<figcaption>{hero.caption}</figcaption>}</figure>}</header>
 <div className="th-facts"><div><span>FUSSBALLVERBAND</span><strong>EFF</strong><small>Äthiopien</small></div><div><span>WÄHRUNG</span><strong>Birr · ETB</strong><small>Bargeld für kleine Ausgaben</small></div><div><span>STOPOVER</span><strong>8–24 Std.</strong><small>Bei berechtigter Verbindung</small></div><div><span>SPIELMONATE</span><strong><a href="#saison">{g.leagueSeason?.factWindow||'Okt–Jun'}</a></strong><small>September / Juli je nach Saison</small></div></div>
 <section className="th-intro et-intro"><h2>{g.introTitle}</h2><div><p>{g.intro}</p></div></section>
 <section className="et-overview" aria-label="Reiseplanung auf einen Blick"><p className="th-eyebrow">AUF EINEN BLICK</p><div className="et-overview-grid">{essentials.map(e=><a key={e._key} href={'#'+e.target}><span>{e.label}</span><strong>{e.title}</strong><p>{e.text}</p><b aria-hidden="true">↓</b></a>)}</div></section>
 <div className="th-content-layout"><nav className="th-sticky-nav" aria-label="Inhaltsverzeichnis"><strong>DIREKT ZUM THEMA</strong>{sections.map((s,i)=><a key={s._key} href={'#'+s._key}><span>{String(i+1).padStart(2,'0')}</span> {s.label}</a>)}{communityEnabled&&<a href="#community">Community</a>}</nav>
 <div className="th-chapters">{layouts.map(({section:s,photos,blockPhotos},i)=>{
 const sectionSlots=resolved.filter(slot=>slot.section===s._key)
 return <section className="th-chapter et-chapter" id={s._key} key={s._key}><span className="th-chapter-number">{String(i+1).padStart(2,'0')} / {s.label}</span><h2>{s.title}</h2><p className="th-lead">{s.lead}</p>
 {s._key==='saison'&&<LeagueSeasonCalendar data={g.leagueSeason}/>}
 {s._key==='saison'&&<div className="et-fixtures-box"><span>SPIELORT, UHRZEIT & KARTEN</span><h3>AKTUELLE ANSETZUNGEN</h3><p>Hier könnt ihr den tatsächlichen Spielort, die Anstoßzeit und das Kartenangebot noch einmal abgleichen.</p><a className="et-fixtures-button" href="https://ticket.ethiosport.pro/home" target="_blank" rel="noopener noreferrer">ETHIOSPORT TICKETS ↗</a></div>}
 {s._key==='zeit'&&<EthiopiaClock/>}
 {s._key==='fans'&&photos[0]&&<Photo photo={photos[0]}/>}
 {(s.blocks||[]).map(b=><Block key={b._key} block={b} photo={blockPhotos.get(b._key)}/>)}
 {s._key!=='fans'&&photos.length>0&&<div className={'et-photo-grid'+(photos.length===1?' et-photo-single':'')}>{photos.slice(0,2).map(p=><Photo key={p.slot} photo={p} wide={photos.length===1}/>)}</div>}
 {s._key==='stopover'&&<details className="th-deep-dive et-details et-timeline"><summary>Beispiel für einen Stopover-Tagesablauf<span aria-hidden="true">+</span></summary><div><ol>{[['07:00','Ankunft in Addis Abeba'],['07:30','Hotel-Check-in'],['Vormittag','Kleinere Fußballspiele und Stadtbesuch'],['Nachmittag','Erstligaspiel'],['Abend','Hotel und Rückfahrt zum Flughafen'],['Mitternacht','Weiterflug']].map(([time,label])=><li key={time}><span>{time}</span><strong>{label}</strong></li>)}</ol><p>Ungefähre Zeiten aus unserem Aufenthalt; kein allgemeingültiger Ablauf.</p></div></details>}
 {sectionSlots.map(slot=><ArticleCard key={slot._key} slot={slot} article={slot.article} photo={storyPhotos.get(slot._key)}/>)}
 {photos.length>(s._key==='fans'?1:2)&&<details className="th-deep-dive et-details et-gallery"><summary>Weitere Fotos<span aria-hidden="true">+</span></summary><div className="et-gallery-grid">{photos.slice(s._key==='fans'?1:2).map(p=><Photo key={p.slot} photo={p} wide={false}/>)}</div></details>}
 {s.video&&settings?.videoUrl&&<details className="th-deep-dive et-details et-video-details"><summary>Video: Gesänge von Ethiopian Coffee<span aria-hidden="true">+</span></summary><div><figure className="et-video"><video controls playsInline preload="none" src={settings.videoUrl}/><figcaption>{settings.videoCaption||'Ethiopian Coffee · eigene Aufnahme'}</figcaption></figure></div></details>}
 </section>})}
 {communityEnabled&&<section id="community"><CountryCommunity country="aethiopien"/></section>}
 <p className="th-inline-tip">Redaktionell geprüft: {reviewed}. Preise, Spielpläne und Einreisebedingungen vor der Reise erneut kontrollieren.</p></div></div></main><Footer/></>
}
