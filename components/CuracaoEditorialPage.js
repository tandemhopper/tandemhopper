import {readGuide} from '../lib/readGuide'
import {GuideNav,GuideImage} from './GuideTools'
import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import CountryCommunity from './CountryCommunity'
import CuracaoClock from './CuracaoClock'
import LeagueSeasonCalendar from './LeagueSeasonCalendar'
import CuracaoBusRoutes from './CuracaoBusRoutes'
import baseGuide from '../lib/curacaoContent.json'
import bonaireGuide from '../lib/bonaireContent.json'
import {imageUrl} from '../lib/imageUrl'

function createPage(guide){
function Photo({id}){
  const {url,alt,caption} = guide.photos[id]
  const hero = id==='city'
  const img=<GuideImage original={url} src={imageUrl(url,hero?1600:1400)} alt={alt} loading={hero?'eager':'lazy'} decoding="async" width={hero?1672:2048} height={hero?941:1536}/>
  return <figure className={hero?'th-hero-photo et-hero-photo':'th-photo et-config-photo et-format-original'}>
    {img}
    <figcaption>{caption}</figcaption>
  </figure>
}

function TravelReport(){
  const photo=guide.photos['7140']
  return <Link className="et-story-card" href="/geschichten/curacao-groundhopping-september-2022">
    <img src={photo.url} alt={photo.alt} loading="lazy" decoding="async"/>
    <div><span className="et-story-label">UNSER REISEBERICHT · SEPTEMBER 2022</span><strong>Zehn Tage Curaçao: Jong Colombia und ein verpasster Ground</strong><p>Doppelspiele zum Preis von einem, ein ganzer Ort auf der Tribüne und ein verpasstes Spiel, obwohl wir direkt am Stadion nachgefragt hatten. Unsere Reise im September 2022.</p><span className="et-story-action">DEN BERICHT LESEN ↗</span></div>
  </Link>
}
function Icon({kind}){
 const paths={
  flight:<path d="m3 13 6 1 4 7 2-1-2-7 7-5c1-.7 1-2 0-3s-2-.7-3 0l-7 5-7-2-1 2 5 3"/>,
  entry:<><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 10h6m-3-3v6m-4 4h8"/></>,
  car:<><path d="m5 10 2-5h10l2 5M5 10h14l2 3v5H3v-5l2-3Zm1 8v2m12-2v2M6 14h2m8 0h2"/></>,
  islands:<><path d="M2 19c2 2 4 2 6 0s4-2 6 0 4 2 8 0M3 15l4-8 4 8H3Zm12 0 4-5 3 5h-7Z"/></>,
  news:<><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M8 8h8m-8 4h8m-8 4h5"/></>,
  map:<><path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/></>,
  tickets:<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM15 7v2m0 3v2m0 3h0"/>
 }
 return <svg className="et-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]||paths.news}</svg>
}

function Copy({body}){
  return body.map((item,i)=>{
    if(!Array.isArray(item))return <p key={i}>{item}</p>
    const [, ...rows] = item
    return <ul key={i} className="cw-info-list">
      {rows.map((row,j)=><li key={j}><strong>{row[0]}</strong><span>{row.slice(1).join(' · ')}</span></li>)}
    </ul>
  })
}

function Block({block}){
  const {title,time,photo,body,links,collapsed,afterPhoto,anchor} = block
  if(block.kind==='season')return <LeagueSeasonCalendar data={guide.leagueSeason}/>
  if(block.kind==='tips')return <div className="et-block"><h3>{title}</h3><div className="th-budget-list">{block.tips.map(([label,desc],i)=><article className="th-budget-tip" key={label}><span>{String(i+1).padStart(2,'0')}</span><div><h3>{label}</h3><p>{desc}</p></div></article>)}</div></div>
  if(block.kind==='fixtures')return <aside className="et-fixtures-box">
    <span>OFFIZIELLE SPIELPLÄNE</span><h3>{title}</h3><Copy body={body}/>
    {links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="et-fixtures-button">{link.label} ↗</a>)}
  </aside>
  const copy=<div className="et-block-copy">
    {time&&<p className="stamp">{time}</p>}
    {!collapsed&&<h3>{title}</h3>}
    <Copy body={body}/>
  </div>
  const content=<>
    {copy}
    {block.kind==='bus'&&<CuracaoBusRoutes/>}
    {photo&&<div className="cw-feature-photo"><Photo id={photo}/></div>}
    {block.kind==='clock'&&<CuracaoClock/>}
    {links.length>0&&<div className="cw-inline-links">
      {links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><span>{link.label}</span> <b aria-hidden="true">↗</b></a>)}
    </div>}
    {afterPhoto&&<div className="cw-feature-photo"><Photo id={afterPhoto}/></div>}
  </>
  if(collapsed)return <details className="th-deep-dive et-details"><summary>{title}<span aria-hidden="true">+</span></summary><div>{content}</div></details>
  return <div className="et-block" id={anchor||undefined}>{content}</div>
}

function CuracaoEditorialPage({communityEnabled}){
  return <><Header/><main className="th-country et-country cw-country">
    <nav className="th-breadcrumb" aria-label="Länderkompass"><Link href="/laender">LÄNDERKOMPASS</Link><span>/</span><span>KARIBIK</span><span>/</span><strong>CURAÇAO</strong><i/></nav>
    <header className="th-hero et-hero">
      <div className="th-hero-copy"><p className="th-eyebrow">STADIEN · FANKULTUR · KARIBIK</p>
        <h1>CURAÇAO<span>.</span></h1><p className="th-hero-deck">{guide.deck}</p>
        <div className="th-hero-meta"><span>VOR ORT 09.2022</span><span>STAND 19.12.2026</span></div>
      </div>
      <Photo id="city"/>
    </header>
    <div className="th-facts" aria-label="Curaçao: wichtige Reisedaten">
      <div><span>FUSSBALLVERBAND</span><strong><a href="#saison">FFK</a></strong><small>Federashon Futbòl Kòrsou</small></div>
      <div><span>WÄHRUNG</span><strong><a href="#alltag">Gulden · XCG</a></strong><small>1 US-Dollar = 1,79 Cg</small></div>
      <div><span>ZEITVERSCHIEBUNG</span><strong>−5 oder −6 Std.</strong><small>Gegenüber Deutschland</small></div>
      <div><span>LIGA · SPIELMONATE</span><strong><a href="#saison">{guide.leagueSeason.factWindow}</a></strong><small>{guide.leagueSeason.factNote}</small></div>
    </div>
    <section className="th-intro et-intro"><h2>Warum Curaçao?</h2><div><Copy body={guide.intro}/></div></section>
    <section className="et-overview" aria-label="Reiseplanung"><p className="th-eyebrow">VOR DER REISE</p>
      <div className="et-overview-grid">{guide.highlights.map(([target,label,title,description,icon])=>
        <a key={target} href={'#'+target}><span><Icon kind={icon}/>{label.toUpperCase()}</span><strong>{title}</strong><p>{description}</p><b aria-hidden="true">↓</b></a>
      )}</div>
    </section>
    <div className="th-content-layout">
      <GuideNav className="th-sticky-nav">
        {guide.sections.map(s=><a key={s.id} href={'#'+s.id}><span>{s.n}</span> {s.label}</a>)}
        {communityEnabled&&<a href="#community">Community</a>}
      </GuideNav>
      <div className="th-chapters">
        {guide.sections.map(s=><section className="th-chapter et-chapter" key={s.id} id={s.id}>
          <span className="th-chapter-number">{s.n} / {s.label.toUpperCase()}</span><h2>{s.title}</h2><p className="th-lead">{s.lead}</p>
          {s.blocks.map(block=><Block key={block.title} block={block}/>)}
          {s.id==='jong'&&<TravelReport/>}
          {s.id==='abc'&&<Link className="et-story-card" href="/laender/bonaire"><img src={imageUrl(bonaireGuide.photos.city.url,760)} alt={bonaireGuide.photos.city.alt} loading="lazy" decoding="async"/><div><span className="et-story-label">LÄNDERKOMPASS · BONAIRE</span><strong>Weiter nach Bonaire?</strong><p>Fußball in Rincon, Saisonzeiten, Anreise, Golfcarts und die wichtigsten Spartipps für die kleinere Nachbarinsel.</p><span className="et-story-action">ZUM LÄNDERKOMPASS ↗</span></div></Link>}
        </section>)}
        <details className="th-deep-dive et-details cw-sources"><summary>Quellen & weitere Informationen<span aria-hidden="true">+</span></summary><div className="et-links et-links-grid">{guide.sources.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><Icon kind="news"/><span>{link.label}</span><b aria-hidden="true">↗</b></a>)}</div></details>
        {communityEnabled&&<section id="community"><CountryCommunity country="curacao"/></section>}
      </div>
    </div>
  </main><Footer/></>
}

  return {Page:CuracaoEditorialPage}
}

export default async function CuracaoEditorialPage(props){
  const guide=await readGuide('curacaoEditorialSettings',baseGuide)
  const {Page}=createPage(guide)
  return <Page {...props}/>
}

