import {readGuide} from '../lib/readGuide'
import {GuideNav,GuideImage} from './GuideTools'
import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import CountryCommunity from './CountryCommunity'
import LeagueSeasonCalendar from './LeagueSeasonCalendar'
import {imageUrl} from '../lib/imageUrl'
import baseGuide from '../lib/tanzaniaContent.json'

function createPage(guide){
function Icon({kind}){
 const paths={
  flight:<path d="m3 13 6 1 4 7 2-1-2-7 7-5c1-.7 1-2 0-3s-2-.7-3 0l-7 5-7-2-1 2 5 3"/>,
  entry:<><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 10h6m-3-3v6m-4 4h8"/></>,
  car:<><path d="m5 10 2-5h10l2 5M5 10h14l2 3v5H3v-5l2-3Zm1 8v2m12-2v2M6 14h2m8 0h2"/></>,
  islands:<><path d="M2 19c2 2 4 2 6 0s4-2 6 0 4 2 8 0M3 15l4-8 4 8H3Zm12 0 4-5 3 5h-7Z"/></>,
  news:<><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M8 8h8m-8 4h8m-8 4h5"/></>,
  map:<><path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/></>,
  shield:<><path d="M12 3 4 6v6c0 4 3.5 7 8 9 4.5-2 8-5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></>,
  health:<><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M9 5V3h6v2m-3 4v7m-3.5-3.5h7"/></>,
  passport:<><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3.5"/><path d="M8.5 10h7M12 6.5c2 2 2 5 0 7m0-7c-2 2-2 5 0 7M8 17h8"/></>,
  tickets:<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM15 7v2m0 3v2m0 3h0"/>
 }
 return <svg className="et-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]||paths.news}</svg>
}


function Photo({id,hero=false}){
  const photo=guide.photos[id]
  if(!photo)return null
  const img=<GuideImage original={photo.url} src={imageUrl(photo.url,hero?1600:1100,82)} alt={photo.alt} width={photo.width} height={photo.height} loading={hero?'eager':'lazy'} decoding="async" fetchPriority={hero?'high':undefined}/>
  return <figure className={hero?'th-hero-photo et-hero-photo':'th-photo et-config-photo et-format-original'+(photo.height>photo.width?' tz-portrait':' tz-landscape')}>
    {img}
    <figcaption>{photo.caption}</figcaption>
  </figure>
}
function Copy({body=[]}){return <>{body.map((p,i)=><p key={i}>{p}</p>)}</>}
function Links({links=[],buttons=false}){return links.length>0?<div className={buttons?'tz-fixture-links':'cw-inline-links'}>{links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className={buttons?'et-fixtures-button':undefined}>{link.label} ↗</a>)}</div>:null}
function Story({block}){
  const photo=guide.photos[block.image]
  return <Link className="et-story-card" href={block.href}><img src={imageUrl(photo.url,760,82)} alt={photo.alt} loading="lazy" decoding="async"/><div><span className="et-story-label">{block.kind==='story'?'UNSER SPIELBERICHT · NOVEMBER 2026':'LÄNDERKOMPASS · SANSIBAR'}</span><strong>{block.title}</strong><Copy body={block.body}/><span className="et-story-action">{block.kind==='story'?'DEN BERICHT LESEN':'ZUM SANSIBAR-GUIDE'} ↗</span></div></Link>
}
function Season(){return <LeagueSeasonCalendar data={guide.leagueSeason}/>}
function PhotoGroup({ids}){
 const orientations=new Set(ids.map(id=>guide.photos[id].height>guide.photos[id].width?'portrait':'landscape'))
 const group=orientations.size>1?'is-mixed':orientations.has('portrait')?'is-portrait':'is-landscape'
 return <div className={'tz-photo-pair '+group+(ids.length===1?' is-single':'')}>{ids.map(id=><Photo key={id} id={id}/>)}</div>
}
function Terms({block}){return <><dl className="tz-terms">{block.terms.map(([term,meaning])=><div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl><div className="tz-searches"><strong>Suchbeispiele</strong>{block.searches.map(q=><a key={q} href={'https://www.google.com/search?q='+encodeURIComponent(q)} target="_blank" rel="noopener noreferrer">{q} ↗</a>)}</div></>}
function Block({block}){
  if(block.kind==='story'||block.kind==='related')return <Story block={block}/>
  if(block.kind==='season')return <Season block={block}/>
  if(block.kind==='clubs')return <div className="tz-clubs">{block.clubs.map(c=><article key={c.name}><Photo id={c.photo}/><div><span>{c.subtitle}</span><h3>{c.name}</h3><p>{c.text}</p></div></article>)}</div>
  if(block.kind==='steps')return <div className="et-block"><h3>{block.title}</h3><div className="tz-entry-steps">{block.rows.map(([label,price,desc,...links],i)=><article key={label}><div><strong><Icon kind={['entry','shield','health','passport'][i]}/>{label}</strong><span>{price}</span></div><p>{desc}</p><Links links={links}/></article>)}</div></div>
  if(block.kind==='fixtures')return <aside className="et-fixtures-box"><h3>{block.title}</h3><Copy body={block.body}/><Links links={block.links} buttons/></aside>
  if(block.kind==='weather')return <div className="et-block"><h3>{block.title}</h3><div className="tz-weather">{block.rows.map(([label,desc],i)=><article key={label} className={i===2?'tz-weather-best':''}><strong>{label}</strong><p>{desc}</p></article>)}</div><Copy body={block.body}/></div>
  const content=<><Copy body={block.body}/>{block.rows&&<div className="tz-data-table">{block.rows.map(([label,desc])=><div key={label}><strong>{label}</strong><span>{desc}</span></div>)}</div>}{block.terms&&<Terms block={block}/>}<Copy body={block.after}/>{block.photo&&<div className="cw-feature-photo"><Photo id={block.photo}/></div>}{block.photos&&<PhotoGroup ids={block.photos}/>}<Links links={block.links}/></>
  if(block.collapsed)return <details className="th-deep-dive et-details"><summary>{block.title}<span aria-hidden="true">+</span></summary><div>{content}</div></details>
  return <div className="et-block"><h3>{block.title}</h3>{content}</div>
}
function Bread({name}){return <nav className="th-breadcrumb" aria-label="Länderkompass"><Link href="/laender">LÄNDERKOMPASS</Link><span>/</span><span>OSTAFRIKA</span><span>/</span><strong>{name}</strong><i/></nav>}
function TanzaniaEditorialPage({communityEnabled}){
  return <><Header/><main className="th-country et-country cw-country tz-country">
    <Bread name="TANSANIA"/>
    <header className="th-hero et-hero"><div className="th-hero-copy"><p className="th-eyebrow">STADIEN · FANKULTUR · OSTAFRIKA</p><h1>TANSANIA<span>.</span></h1><p className="th-hero-deck">{guide.deck}</p><div className="th-hero-meta"><span>VOR ORT 11.2026</span><span>STAND 27.12.2026</span></div></div><Photo id="hero" hero/></header>
    <div className="th-facts" aria-label="Tansania: wichtige Reisedaten"><div><span>FUSSBALLVERBAND</span><strong>TFF · CAF · FIFA</strong><small>Sansibar separat</small></div><div><span>WÄHRUNG</span><strong><a href="#alltag">Schilling (TZS)</a></strong><small>Mobile Money verbreitet</small></div><div><span>ZEITVERSCHIEBUNG</span><strong>+1 / +2 Std.</strong><small>Gegenüber Deutschland</small></div><div><span>SPIELMONATE</span><strong><a href="#spiele">{guide.leagueSeason.factWindow}</a></strong><small>{guide.leagueSeason.factNote||"Je nach Saison"}</small></div></div>
    <section className="th-intro et-intro"><h2>Warum Tansania?</h2><div><Copy body={guide.intro}/></div></section>
    <section className="et-overview" aria-label="Reiseplanung"><p className="th-eyebrow">VOR DER REISE</p><div className="et-overview-grid">{guide.highlights.map(([target,label,title,desc,icon])=><a key={target} href={'#'+target}><span><Icon kind={icon}/>{label.toUpperCase()}</span><strong>{title}</strong><p>{desc}</p><b aria-hidden="true">↓</b></a>)}</div></section>
    <div className="th-content-layout"><GuideNav className="th-sticky-nav">{guide.sections.map((s,i)=><a key={s.id} href={'#'+s.id}><span>{String(i+1).padStart(2,'0')}</span> {s.label}</a>)}{communityEnabled&&<a href="#community">Community</a>}</GuideNav><div className="th-chapters">
      {guide.sections.map((s,i)=><section className="th-chapter et-chapter" key={s.id} id={s.id}><span className="th-chapter-number">{String(i+1).padStart(2,'0')} / {s.label.toUpperCase()}</span><h2>{s.title}</h2><p className="th-lead">{s.lead}</p>{s.blocks.map(block=><Block key={block.title} block={block}/>)}</section>)}
      <details className="th-deep-dive et-details cw-sources"><summary>Quellen & weitere Informationen<span aria-hidden="true">+</span></summary><div className="et-links et-links-grid">{guide.sources.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><Icon kind="news"/><span>{link.label}</span><b aria-hidden="true">↗</b></a>)}</div></details>
      {communityEnabled&&<section id="community"><CountryCommunity country="tansania"/></section>}
    </div></div>
  </main><Footer/></>
}
function ZanzibarPreview(){
  return <><Header/><main className="th-country et-country cw-country tz-country tz-zanzibar">
    <Bread name="SANSIBAR"/>
    <header className="th-hero et-hero"><div className="th-hero-copy"><p className="th-eyebrow">LÄNDERKOMPASS · IN VORBEREITUNG</p><h1>SANSIBAR<span>.</span></h1><p className="th-hero-deck">Eigene Liga, eigener Fußballverband und ein kurzer Weg aufs tansanische Festland. Unser ausführlicher Guide folgt.</p></div><Photo id="ferryhall" hero/></header>
    <section className="th-intro et-intro"><h2>Warum ein eigener Länderpunkt?</h2><div><p>Sansibar gehört politisch als teilautonomer Landesteil zur Vereinigten Republik Tansania. Fußballerisch hat der Archipel aber ein eigenes Ligasystem, einen eigenen Fußballverband und eine eigene Auswahl, die bei regionalen Wettbewerben antreten kann.</p><p>Der Verband ist kein FIFA-Mitglied, bei der CAF hat er einen assoziierten Status. Eine kurzzeitige CAF-Vollmitgliedschaft wurde 2017 wieder aufgehoben. Klubmannschaften können den Archipel in den CAF-Klubwettbewerben vertreten. Eine bevorstehende FIFA-Aufnahme ist derzeit nicht bestätigt.</p><p>Für unseren Länderkompass führen wir Sansibar deshalb getrennt vom Festland. Wer nur FIFA-Länder zählt, zählt Tansania einmal. Wer die unterschiedlichen Fußballverbände und Ligasysteme bereist, kann Sansibar als eigenen Punkt betrachten. Für diesen Punkt würden wir ein Spiel des eigenen Sansibar-Ligasystems besuchen.</p><Links links={[{label:'Zanzibar Football Federation',url:'https://zanzibar-fa.com/about-zfa/'},{label:'ZFF · Instagram',url:'https://www.instagram.com/zffzanzibar/'},{label:'Ligaverband · Instagram',url:'https://www.instagram.com/bodiyaligizanzibar/'}]}/></div></section>
    <section className="th-chapter et-chapter tz-preview-link"><h2>Schon jetzt: Tansania.</h2><p className="th-lead">Einreise, Mobile Money, Fähre und die großen Vereine in Dar es Salaam erklären wir im Festland-Guide. Zu Sansibar folgen unsere Erfahrungen mit der örtlichen Liga, Dala-Dalas und den Wegen von den Strandorten.</p><Link className="et-story-card" href="/laender/tansania"><img src={imageUrl(guide.photos.sky.url,760,82)} alt={guide.photos.sky.alt} loading="lazy"/><div><span className="et-story-label">LÄNDERKOMPASS · TANSANIA</span><strong>Fußball in Dar es Salaam</strong><p>Spielpläne, Tickets, Fähren und Reisetipps.</p><span className="et-story-action">ZUM TANSANIA-GUIDE ↗</span></div></Link></section>
  </main><Footer/></>
}

  return {Page:TanzaniaEditorialPage,ZanzibarPreview}
}

export default async function TanzaniaEditorialPage(props){
  const guide=await readGuide('tanzaniaEditorialSettings',baseGuide)
  const {Page}=createPage(guide)
  return <Page {...props}/>
}
export const {ZanzibarPreview}=createPage(baseGuide)
