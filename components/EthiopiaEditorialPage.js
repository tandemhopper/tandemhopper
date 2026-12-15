import Link from 'next/link'
import Header from './Header'
import Footer from './Footer'
import LeagueSeasonCalendar from './LeagueSeasonCalendar'
import CountryCommunity from './CountryCommunity'
import EthiopiaClock from './EthiopiaClock'
import {defaultEthiopiaGuide as d} from '../lib/ethiopiaGuideDefaults'
import {imageUrl} from '../lib/imageUrl'

export default function EthiopiaEditorialPage({settings,communityEnabled=false}){
 const g={...d,...(settings||{})}, images=new Map((settings?.images||[]).map(x=>[x.slot,x]))
 const sections=Array.isArray(settings?.sections)&&settings.sections.length?settings.sections:d.sections
 const Photo=({slot})=>{const p=images.get(slot);return p?.url?<figure className="th-photo th-photo-wide"><img src={imageUrl(p.url,1400,82)} alt={p.alt||''} loading="lazy" decoding="async"/>{p.caption&&<figcaption>{p.caption}</figcaption>}</figure>:null}
 const hero=images.get('hero')
 const reviewed=g.lastReviewed?.split('-').reverse().join('.')||'15.12.2026'
 return <><Header/><main className="th-country hk-country et-country">
 <nav className="th-breadcrumb" aria-label="Brotkrumennavigation"><Link href="/laender">LÄNDERKOMPASS</Link><span>/</span><span>AFRIKA</span><span>/</span><strong>ÄTHIOPIEN</strong><i/><span>GUIDE 03</span></nav>
 <header className={'th-hero hk-hero'+(!hero?.url?' et-no-hero':'')}><div className="th-hero-copy"><p className="th-eyebrow">STADIEN · FANKULTUR · OSTAFRIKA</p><h1>{g.title}<span>.</span></h1><p className="th-hero-deck">{g.deck}</p><div className="th-hero-meta"><span>GROUNDHOPPING-GUIDE</span><span>STAND {reviewed}</span></div></div>{hero?.url&&<figure className="th-hero-photo hk-hero-photo"><img src={imageUrl(hero.url,1800,87)} alt={hero.alt||''} fetchPriority="high"/>{hero.caption&&<figcaption>{hero.caption}</figcaption>}</figure>}</header>
 <div className="th-facts"><div><span>FUSSBALLVERBAND</span><strong>EFF</strong><small>Äthiopien</small></div><div><span>WÄHRUNG</span><strong>Birr · ETB</strong><small>Bargeld für kleine Ausgaben</small></div><div><span>STOPOVER</span><strong>8–24 Std.</strong><small>Bei berechtigter Verbindung</small></div><div><span>SPIELMONATE</span><strong><a href="#saison">{g.leagueSeason?.factWindow||'Okt–Jun'}</a></strong><small>September / Juli je nach Saison</small></div></div>
 <section className="th-intro hk-intro"><h2>{g.introTitle}</h2><div><p>{g.intro}</p></div></section>
 <aside className="th-critical hk-critical"><div><p className="th-eyebrow">DER WICHTIGSTE REISETIPP</p><h2>DEN ZWISCHENSTOPP GLEICH MITBUCHEN.</h2></div><div><p>Bei passenden Ethiopian-Airlines-Verbindungen kann das Transitpaket kostenlos sein. Hotel, Einreise und Gelbfieberbestimmungen für die gesamte Route prüfen.</p><a className="hk-priority-link" href="#stopover">SO FUNKTIONIERT DER STOPOVER ↓</a></div></aside>
 <div className="th-content-layout"><nav className="th-sticky-nav" aria-label="Inhaltsverzeichnis"><strong>DIREKT ZUM THEMA</strong>{sections.map((s,i)=><a key={s._key} href={'#'+s._key}><span>{String(i+1).padStart(2,'0')}</span> {s.label}</a>)}{communityEnabled&&<a href="#community">Community</a>}</nav>
 <div className="th-chapters">{sections.map((s,i)=><section className="th-chapter hk-chapter" id={s._key} key={s._key}><span className="th-chapter-number">{String(i+1).padStart(2,'0')} / {s.label}</span><h2>{s.title}</h2><p className="th-lead">{s.lead}</p>
 {s._key==='saison'&&<LeagueSeasonCalendar data={g.leagueSeason}/>}
 {s._key==='saison'&&<div className="hk-fixtures-box"><span>SPIELORT, UHRZEIT & KARTEN</span><h3>ERST DIE ANSETZUNG. DANN DER FLUG.</h3><p>Aktuelle Erstligaspiele direkt im Ticketportal prüfen.</p><a className="hk-fixtures-button" href="https://ticket.ethiosport.pro/home" target="_blank" rel="noopener noreferrer">ETHIOSPORT TICKETS ↗</a></div>}
 {s._key==='zeit'&&<EthiopiaClock/>}
 {s._key==='stopover'&&<div className="hk-groundhop-plan"><h3>UNSER STOPOVER IN ADDIS ABEBA</h3><div className="hk-groundhop-steps">{[['07:00','Landung aus Sansibar'],['07:30','Hotel-Check-in'],['Vormittag','Frauenfußball an der Sports Academy'],['Nachmittag','Ethiopian Coffee im Addis Ababa Stadium'],['Abend','Hotel, Buffet und Pause'],['Mitternacht','Weiterflug nach Frankfurt']].map(([time,label])=><div key={time} className="hk-groundhop-step"><span>{time}</span><div><h4>{label}</h4></div></div>)}</div></div>}
 {(s.photos||[]).slice(0,1).map(slot=><Photo key={slot} slot={slot}/>)}
 {(s.blocks||[]).map(b=><div key={b._key} className="et-block"><h3>{b.title}</h3><p>{b.text}</p>{(b.links||[]).map(l=><a key={l._key} className="th-source-link" href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}</div>)}
 {(s.photos||[]).slice(1).map(slot=><Photo key={slot} slot={slot}/>)}
 {s.video&&settings?.videoUrl&&<figure className="et-video"><video controls playsInline preload="none" poster={images.get('fans')?.url?imageUrl(images.get('fans').url,700,80):undefined} src={settings.videoUrl}/><figcaption>{settings.videoCaption||'Ethiopian Coffee · eigene Aufnahme'}</figcaption></figure>}
 </section>)}
 {communityEnabled&&<section id="community"><CountryCommunity country="aethiopien"/></section>}
 <p className="th-inline-tip">Redaktionell geprüft: {reviewed}. Preise, Spielpläne und Einreisebedingungen vor der Reise erneut kontrollieren.</p></div></div></main><Footer/></>
}
