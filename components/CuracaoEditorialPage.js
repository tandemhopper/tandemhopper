import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import CountryCommunity from './CountryCommunity'
import CuracaoClock from './CuracaoClock'
import guide from '../lib/curacaoContent.json'

function Photo({id}){
  const {url,alt,caption} = guide.photos[id]
  const hero = id==='city'
  const img = <img src={url} alt={alt} loading={hero?'eager':'lazy'} decoding="async" width={hero?1672:2048} height={hero?941:1536}/>
  return <figure className={hero?'th-hero-photo et-hero-photo':'th-photo et-config-photo et-format-original'}>
    {hero ? img : <a href={url} target="_blank" rel="noopener noreferrer" aria-label={alt+' In Originalgröße öffnen'}>{img}</a>}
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
function Calendar(){
  return <div className="season"><strong>PROMÉ DIVISHON · 2026/27</strong>
    <div className="calendar">{guide.months.map(([name,year,active])=>
      <div key={name} className={active?'active':''} aria-label={name+' 20'+year+(active?', Spiele gelistet':', Termine offen')}>{name}<small>20{year}</small></div>
    )}</div><small>{guide.calendarNote}</small>
  </div>
}

function Copy({body}){
  return body.map((item,i)=>{
    if(item==='%season')return <Calendar key={i}/>
    if(!Array.isArray(item))return <p key={i} >{item}</p>
    const [head,...rows] = item
    return <table key={i} className={'cw-table t'+head.length}>
      <thead><tr>{head.map(label=><th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{rows.map((row,j)=><tr key={j}>{row.map((cell,k)=><td key={k}>{cell}</td>)}</tr>)}</tbody>
    </table>
  })
}

function Block({block}){
  const {title,time,photo,body,links,collapsed,afterPhoto} = block
  if(block.kind==='fixtures')return <aside className="et-fixtures-box">
    <span>SPIELORT · UHRZEIT · EINTRITT</span><h3>{title}</h3><Copy body={body}/>
    {links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="et-fixtures-button">{link.label} ↗</a>)}
  </aside>
  const copy=<div className="et-block-copy">
    {time&&<p className="stamp">{time}</p>}
    {!collapsed&&<h3>{title}</h3>}
    <Copy body={body}/>
  </div>
  const side=['6975','6965','6943','7292'].includes(photo)?'left':'right'
  const content=<>
    {photo?<div className={'et-split et-width-medium et-split-'+side}>{copy}<Photo id={photo}/></div>:copy}
    {block.kind==='clock'&&<CuracaoClock/>}
    {links.length>0&&<div className={'et-links'+(links.length>1?' et-links-grid':'')}>
      {links.map(link=><a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer"><span>{link.label}</span><b aria-hidden="true">↗</b></a>)}
    </div>}
    {afterPhoto&&<div className="et-photo-grid et-photo-single"><Photo id={afterPhoto}/></div>}
  </>
  if(collapsed)return <details className="th-deep-dive et-details"><summary>{title}<span aria-hidden="true">+</span></summary><div>{content}</div></details>
  return <div className="et-block">{content}</div>
}

export default function CuracaoEditorialPage({communityEnabled}){
  return <><Header/><main className="th-country et-country cw-country">
    <nav className="th-breadcrumb" aria-label="Länderkompass"><Link href="/laender">LÄNDERKOMPASS</Link><span>/</span><span>KARIBIK</span><span>/</span><strong>CURAÇAO</strong><i/></nav>
    <header className="th-hero et-hero">
      <div className="th-hero-copy"><p className="th-eyebrow">STADIEN · FANKULTUR · KARIBIK</p>
        <h1>CURAÇAO<span>.</span></h1><p className="th-hero-deck">{guide.deck}</p>
        <div className="th-hero-meta"><span>VOR ORT 09.2022</span><span>STAND 19.12.2026</span></div>
      </div>
      <Photo id="city"/>
    </header>
    <div className="th-facts">
      <div><span>FUSSBALLVERBAND</span><strong><a href="#saison">FFK</a></strong><small>Federashon Futbòl Kòrsou</small></div>
      <div><span>WÄHRUNG</span><strong><a href="#alltag">Gulden · XCG</a></strong><small>1 US-Dollar = 1,79 Cg</small></div>
      <div><span>ZEITVERSCHIEBUNG</span><strong>−5 oder −6 Std.</strong><small>Gegenüber Deutschland</small></div>
      <div><span>ERSTLIGATERMINE</span><strong><a href="#saison">Dez. 26 – März 27</a></strong><small>Erster veröffentlichter Block</small></div>
    </div>
    <section className="th-intro et-intro"><h2>Tagsüber Strand,<br/><em>abends zwei Spiele.</em></h2><div><Copy body={guide.intro}/></div></section>
    <section className="et-overview" aria-label="Reiseplanung"><p className="th-eyebrow">AUF EINEN BLICK</p>
      <div className="et-overview-grid">{guide.highlights.map(([target,label,title,description])=>
        <a key={target} href={'#'+target}><span>{label.toUpperCase()}</span><strong>{title}</strong><p>{description}</p><b aria-hidden="true">↓</b></a>
      )}</div>
    </section>
    <div className="th-content-layout">
      <nav className="th-sticky-nav" aria-label="Kapitel"><strong>DIREKT ZUM THEMA</strong>
        {guide.sections.map(s=><a key={s.id} href={'#'+s.id}><span>{s.n}</span> {s.label}</a>)}
        {communityEnabled&&<a href="#community">Community</a>}
      </nav>
      <div className="th-chapters">
        {guide.sections.map(s=><section className="th-chapter et-chapter" key={s.id} id={s.id}>
          <span className="th-chapter-number">{s.n} / {s.label.toUpperCase()}</span><h2>{s.title}</h2><p className="th-lead">{s.lead}</p>
          {s.blocks.map(block=><Block key={block.title} block={block}/>)}
          {s.id==='jong'&&<TravelReport/>}
        </section>)}
        {communityEnabled&&<section id="community"><CountryCommunity country="curacao"/></section>}
      </div>
    </div>
  </main><Footer/></>
}
