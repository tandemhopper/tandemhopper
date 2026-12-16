import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import LeagueSeasonCalendar from './LeagueSeasonCalendar'
import CountryCommunity from './CountryCommunity'
import EthiopiaClock from './EthiopiaClock'
import EthiopiaDate from './EthiopiaDate'
import {Glossary,GroundMap,FAQ} from './EthiopiaExtras'
import {guideImageSrc,guideImagePosition} from '../lib/guideImage'
import {defaultEthiopiaGuide as d} from '../lib/ethiopiaGuideDefaults'

const normalize = value => String(value||'').toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const isEthiopia = a => ['athiopien','aethiopien','ethiopia'].includes(normalize(a?.place?.country))
function Icon({kind}){
 const paths={plan:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h3m4 0h3m-10 3h3"/></>,tickets:<><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM15 7v2m0 3v2m0 3h0"/></>,stop:<path d="m3 12 18-8-5 16-5-6-5 3 2-6z"/>,entry:<><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 10h6m-3-3v6m-4 4h8"/></>,facebook:<path d="M14 21v-8h3l.5-4H14V7c0-1 .5-2 2-2h2V2h-3c-3 0-5 2-5 5v2H7v4h3v8"/>,telegram:<path d="m3 11 18-7-4 16-6-5-3 3v-5l10-6-8 7z"/>,news:<><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M8 8h8m-8 4h8m-8 4h5"/></>}
 return <svg className="et-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]||paths.news}</svg>
}
function linkKind(url){return /t\.me\//.test(url)?'telegram':/facebook\.com/.test(url)?'facebook':/ticket/.test(url)?'tickets':'news'}
function ArticleCard({slot,article,photo}){
 const url=photo?.url
 const content=<>{url&&<img src={guideImageSrc(photo,1000)} style={{objectPosition:guideImagePosition(photo)}} alt={photo?.alt||''} loading="lazy" decoding="async"/>}<div><span className="et-story-label">{slot.label}</span><strong>{article?.title||slot.title}</strong><p>{article?.teaser||slot.teaser}</p><span className="et-story-action">{article?.slug?'DEN BERICHT LESEN ↗':'BERICHT IN VORBEREITUNG'}</span></div></>
 return article?.slug?<Link className="et-story-card" href={'/geschichten/'+article.slug}>{content}</Link>:<aside className="et-story-card et-story-pending">{content}</aside>
}
function Photo({photo,wide=true}){
 if(!photo?.url||photo.hidden)return null
 const format=photo.format||(wide?'landscape':'original')
 return <figure className={'th-photo et-config-photo et-format-'+format+(photo.width==='full'?' et-photo-full':'')}><a href={photo.url} target="_blank" rel="noopener noreferrer" aria-label={(photo.alt||'Foto')+' in Originalgröße öffnen'}><img src={guideImageSrc(photo,wide?1800:1100)} style={{objectPosition:guideImagePosition(photo),...(photo.maxHeight?{maxHeight:photo.maxHeight}: {})}} alt={photo.alt||''} loading="lazy" decoding="async"/></a>{photo.caption&&<figcaption>{photo.caption}</figcaption>}</figure>
}
function Block({block,photo}){
 const links=(block.links||[]).filter(l=>l.url)
 const copy=<div className="et-block-copy"><p>{block.text}</p>{links.length>0&&<div className={'et-links'+(links.length>2&&photo?.width!=='half'?' et-links-grid':'')}>{links.map(l=><a key={l._key} href={l.url} target="_blank" rel="noopener noreferrer"><Icon kind={linkKind(l.url)}/><span>{l.label}</span><b aria-hidden="true">↗</b></a>)}</div>}</div>
 const contents=photo?.url&&!photo.hidden&&['half','medium','compact'].includes(photo.width)?<div className={'et-split et-split-'+(photo.side||'right')+' et-width-'+photo.width+(photo.align==='center'?' et-align-center':'')}>{copy}<Photo photo={photo} wide={false}/></div>:<>{copy}{photo&&<Photo photo={photo}/>}</>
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
 const hero=images.get('hero')?.hidden?null:images.get('hero')
 const photoKey=url=>String(url||'').split('?')[0]
 // A photo should have one editorial role on this page, even after Studio edits.
 const seen=new Set(hero?.url?[photoKey(hero.url)]:[])
 const take=p=>{const key=photoKey(p?.url);if(p?.hidden||!key||seen.has(key))return null;seen.add(key);return p}
 const women=images.get('women'),academy=images.get('academy')
 // Until the match photo is supplied, use the existing, accurately captioned academy photo once.
 const useAcademyFallback=!women?.url&&!women?.hidden&&academy?.url&&!academy?.hidden
 const blockImage=slot=>slot==='women'&&useAcademyFallback?{...academy,width:'half',format:'original',side:'right'}:images.get(slot)
 const layouts=sections.map(section=>({section,photos:(section.photos||[]).filter(slot=>!(useAcademyFallback&&slot==='academy')).map(slot=>take(images.get(slot))).filter(Boolean),blockPhotos:new Map((section.blocks||[]).map(block=>[block._key,take(blockImage(block.photoSlot))]))}))
 const storyPhotos=new Map(resolved.map(slot=>[slot._key,take(slot.article?.hero?{url:slot.article.hero,alt:slot.article.heroAlt}:null)||take(images.get(slot.photoSlot))]))
 const reviewed=g.lastReviewed?.split('-').reverse().join('.')||'15.12.2026'
 const essentials=Array.isArray(g.essentials)&&g.essentials.length?g.essentials:d.essentials
 return <><Header/><main className="th-country et-country">
 <nav className="th-breadcrumb" aria-label="Brotkrumennavigation"><Link href="/laender">LÄNDERKOMPASS</Link><span>/</span><span>AFRIKA</span><span>/</span><strong>ÄTHIOPIEN</strong><i/><span>GUIDE 03</span></nav>
 <header className={'th-hero et-hero'+(!hero?.url?' et-no-hero':'')}><div className="th-hero-copy"><p className="th-eyebrow">STADIEN · FANKULTUR · OSTAFRIKA</p><h1>{g.title}<span>.</span></h1><p className="th-hero-deck">{g.deck}</p><div className="th-hero-meta"><span>GROUNDHOPPING-GUIDE</span><span>STAND {reviewed}</span></div></div>{hero?.url&&<figure className="th-hero-photo et-hero-photo"><img src={guideImageSrc(hero,1800)} style={{objectPosition:guideImagePosition(hero)}} alt={hero.alt||''} fetchPriority="high"/>{hero.caption&&<figcaption>{hero.caption}</figcaption>}</figure>}</header>
 <div className="th-facts"><div><span>FUSSBALLVERBAND</span><strong>EFF</strong><small>Äthiopien</small></div><div><span>WÄHRUNG</span><strong>Birr · ETB</strong><small>Bargeld für kleine Ausgaben</small></div><div><span>STOPOVER MIT ETHIOPIAN AIRLINES</span><strong>8 bis 24 Stunden</strong><small>Bei berechtigter Verbindung</small></div><div><span>SPIELMONATE</span><strong><a href="#saison">{g.leagueSeason?.factWindow||'Okt–Jun'}</a></strong><small>September / Juli je nach Saison</small></div></div>
 <section className="th-intro et-intro"><h2>{g.introTitle}</h2><div><p>{g.intro}</p></div></section>
 <section className="et-overview" aria-label="Reiseplanung auf einen Blick"><p className="th-eyebrow">AUF EINEN BLICK</p><div className="et-overview-grid">{essentials.map(e=><a key={e._key} href={'#'+e.target}><span><Icon kind={e._key}/>{e.label}</span><strong>{e.title}</strong><p>{e.text}</p><b aria-hidden="true">↓</b></a>)}</div></section>
 <div className="th-content-layout"><nav className="th-sticky-nav" aria-label="Inhaltsverzeichnis"><strong>DIREKT ZUM THEMA</strong>{sections.map((s,i)=><a key={s._key} href={'#'+s._key}><span>{String(i+1).padStart(2,'0')}</span> {s.label}</a>)}{communityEnabled&&<a href="#community">Community</a>}</nav>
 <div className="th-chapters">{layouts.map(({section:s,photos,blockPhotos},i)=>{
 const sectionSlots=resolved.filter(slot=>slot.section===s._key)
 const leadPhoto=photos[0]?.width==='half'?photos[0]:null
 const bodyPhotos=leadPhoto?photos.slice(1):photos
 return <section className="th-chapter et-chapter" id={s._key} key={s._key}><span className="th-chapter-number">{String(i+1).padStart(2,'0')} / {s.label}</span><h2>{s.title}</h2>{leadPhoto?<div className={'et-split et-split-'+(leadPhoto.side||'right')}><p className="th-lead et-block-copy">{s.lead}</p><Photo photo={leadPhoto} wide={false}/></div>:<p className="th-lead">{s.lead}</p>}
 {s._key==='saison'&&<><LeagueSeasonCalendar data={g.leagueSeason}/>{(s.blocks||[]).filter(b=>b._key==='highlights').map(b=><Block key={b._key} block={b}/>)}</>}
 {s._key==='saison'&&<div className="et-fixtures-box"><span>SPIELORT, UHRZEIT & KARTEN</span><h3>AKTUELLE ANSETZUNGEN</h3><p>Telegram ist unsere erste Anlaufstelle. Hier könnt ihr Spielort, Anstoßzeit und Kartenangebot abgleichen.</p><a className="et-fixtures-button et-telegram-button" href="https://t.me/ethiopianlea" target="_blank" rel="noopener noreferrer"><Icon kind="telegram"/> PREMIER LEAGUE · TELEGRAM ↗</a><a className="et-fixtures-button" href="https://ticket.ethiosport.pro/home" target="_blank" rel="noopener noreferrer">ETHIOSPORT TICKETS ↗</a></div>}
 {s._key==='zeit'&&<><EthiopiaClock/><EthiopiaDate/><Glossary/></>}
 {s._key==='fans'&&bodyPhotos[0]&&<Photo photo={bodyPhotos[0]}/>} 
 {s._key==='stopover'&&bodyPhotos[0]&&<Photo photo={bodyPhotos[0]}/>}
 {(s.blocks||[]).filter(b=>s._key!=='saison'||b._key!=='highlights').map(b=><Block key={b._key} block={b} photo={blockPhotos.get(b._key)}/>)}
 {s._key!=='fans'&&s._key!=='stopover'&&bodyPhotos.length>0&&<div className={'et-photo-grid'+(bodyPhotos.length===1?' et-photo-single':'')}>{bodyPhotos.slice(0,2).map(p=><Photo key={p.slot} photo={p} wide={p.width==='full'||bodyPhotos.length===1}/>)}</div>}
 {s._key==='stopover'&&<details className="th-deep-dive et-details et-timeline"><summary>Beispiel für einen Stopover-Tagesablauf<span aria-hidden="true">+</span></summary><div><ol>{[['07:00','Ankunft in Addis Abeba'],['07:30','Hotel-Check-in'],['Vormittag','Kleinere Fußballspiele und Stadtbesuch'],['Nachmittag','Erstligaspiel'],['Abend','Hotel und Rückfahrt zum Flughafen'],['Mitternacht','Weiterflug']].map(([time,label])=><li key={time}><span>{time}</span><strong>{label}</strong></li>)}</ol><p>Ungefähre Zeiten aus unserem Aufenthalt; kein allgemeingültiger Ablauf.</p></div></details>}
 {sectionSlots.map(slot=><ArticleCard key={slot._key} slot={slot} article={slot.article} photo={storyPhotos.get(slot._key)}/>)}
 {bodyPhotos.length>(['fans','stopover'].includes(s._key)?1:2)&&<details className="th-deep-dive et-details et-gallery"><summary>Weitere Fotos<span aria-hidden="true">+</span></summary><div className="et-gallery-grid">{bodyPhotos.slice(['fans','stopover'].includes(s._key)?1:2).map(p=><Photo key={p.slot} photo={p} wide={false}/>)}</div></details>}
 {s.video&&settings?.videoUrl&&<details className="th-deep-dive et-details et-video-details"><summary>Video: Gesänge von Ethiopian Coffee<span aria-hidden="true">+</span></summary><div><figure className="et-video"><video controls playsInline preload="none" src={settings.videoUrl}/><figcaption>{settings.videoCaption||'Ethiopian Coffee · eigene Aufnahme'}</figcaption></figure></div></details>}
 </section>})}
 <GroundMap/><FAQ/>{communityEnabled&&<section id="community"><CountryCommunity country="aethiopien"/></section>}
 <p className="th-inline-tip">Redaktionell geprüft: {reviewed}. Preise, Spielpläne und Einreisebedingungen vor der Reise erneut kontrollieren.</p></div></div></main><Footer/></>
}
