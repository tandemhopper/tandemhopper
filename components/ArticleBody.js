import React from 'react'
import Gallery from './Gallery'
import ZoomImage from './ZoomImage'
import ClubMarks from './ClubMarks'
import SocialEmbed from './SocialEmbed'
import InternationalBreakMap from './InternationalBreakMap'
import {imageUrl} from '../lib/imageUrl'

function renderMarkedSpan(span, index, markDefs = []) {
  let node = span.text
  const marks = span.marks || []
  if (marks.includes('strong')) node = <strong>{node}</strong>
  if (marks.includes('em')) node = <em>{node}</em>
  if (marks.includes('underline')) node = <u>{node}</u>
  if (marks.includes('strike-through')) node = <s>{node}</s>
  if (marks.includes('code')) node = <code>{node}</code>

  for (const mark of marks) {
    const annotation = markDefs.find(def => def?._key === mark)
    if (annotation?._type !== 'link' || !annotation.href) continue
    const newTab = annotation.openInNewTab === true
    node = <a href={annotation.href} target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}>{node}</a>
  }

  return <React.Fragment key={span._key || index}>{node}</React.Fragment>
}

function isEmptyTextBlock(block) {
  if (block?._type !== 'block') return false
  return !(block.children || []).some(child => typeof child?.text === 'string' && child.text.trim().length > 0)
}

function blockText(block) {
  return (block?.children || []).map((child) => child?.text || '').join('').trim()
}

function rankedMatch(block) {
  if (block?.style !== 'h2') return null
  const match = blockText(block).match(/^\s*(\d+)\.\s+(.+?)\s+[–—]\s+(.+?)\s*$/)
  if (!match) return null
  return {rank: Number(match[1]), homeTeam: match[2].trim(), awayTeam: match[3].trim()}
}

function TextBlock({block}) {
  const children = (block.children || []).map((span, index) => renderMarkedSpan(span, index, block.markDefs || []))
  if (block.listItem === 'bullet') return <ul><li>{children}</li></ul>
  if (block.listItem === 'number') return <ol><li>{children}</li></ol>
  if (block.style === 'h2') {
    const fixture = rankedMatch(block)
    if (fixture) {
      return <div className="cms-ranked-match-heading">
        <h2>{children}</h2>
        <ClubMarks
          homeTeam={fixture.homeTeam}
          awayTeam={fixture.awayTeam}
          variant="article"
          priority={fixture.rank <= 5}
        />
      </div>
    }
    return <h2>{children}</h2>
  }
  if (block.style === 'h3') return <h3>{children}</h3>
  if (block.style === 'blockquote') return <blockquote>{children}</blockquote>
  return <p>{children}</p>
}

const cafEmbeds = [
  {match:'Für ein algerisch-marokkanisches Fantreffen',provider:'instagram',id:'DemvWdTu9Ia',title:'Raja- und Mouloudia-Fans treffen sich in Nigeria',url:'https://www.instagram.com/p/DemvWdTu9Ia/'},
  {match:'Rund hundert MCA-Fans machen die Reise',provider:'facebook',id:'',title:'Raja-Fans in Nigeria',url:'https://www.facebook.com/reel/1691906612658112/'},
  {match:'Bei MC Alger bleibt es allerdings nicht',provider:'facebook',id:'',title:'Mouloudia-Fans im Kabinentrakt',url:'https://www.facebook.com/reel/1918690009502489/'},
  {match:'Schon vor Espérance Tunis gegen',provider:'instagram',id:'De4cTgINeps',title:'Ärger beim Aufwärmen vor Espérance Tunis',url:'https://www.instagram.com/p/De4cTgINeps/'},
  {match:'Auf Videos ist zu sehen, wie ein Mitglied',provider:'instagram',id:'De7JbB3NGtw',title:'Zwischenfall vor Club Africain gegen TP Mazembe',url:'https://www.instagram.com/p/De7JbB3NGtw/'},
]

function extractSocialMedia(url) {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '')
    if (parsed.protocol !== 'https:') return null
    if (host === 'instagram.com') {
      const match = parsed.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)/)
      return match ? {provider:'instagram',id:match[2]} : null
    }
    if (host === 'facebook.com' || host === 'fb.watch') return {provider:'facebook'}
    if (host === 'youtube.com' || host === 'youtu.be') {
      const id = host === 'youtu.be' ? parsed.pathname.split('/')[1] : parsed.pathname.startsWith('/shorts/') ? parsed.pathname.split('/')[2] : parsed.searchParams.get('v')
      if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null
      const time = parsed.searchParams.get('t') || parsed.searchParams.get('start') || '0'
      const start = /^\d+$/.test(time) ? Number(time) : (/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.test(time) ? (Number(time.match(/(\d+)h/)?.[1] || 0)*3600 + Number(time.match(/(\d+)m/)?.[1] || 0)*60 + Number(time.match(/(\d+)s/)?.[1] || 0)) : 0)
      return {provider:'youtube',id,start}
    }
  } catch {}
  return null
}

function CupFixture({value}) {
  const match = String(value || '').match(/^(.+?)\s+[–—]\s+(.+?)(?:\s+·\s+(.+))?$/)
  if (!match) return <span>{value}</span>
  return <div style={{display:'flex',alignItems:'center',gap:10,minWidth:0}}>
    <ClubMarks homeTeam={match[1]} awayTeam={match[2]} variant="article"/>
    <span>{match[1]} – {match[2]}{match[3] && <small style={{display:'block',fontWeight:500,opacity:.7}}>{match[3]}</small>}</span>
  </div>
}

function EredivisieFixtures({block}) {
  return <section aria-label={block.title || 'Spielübersicht'} style={{background:'#f5f3ef',borderLeft:'3px solid var(--red)',padding:'16px',margin:'1.2rem 0',borderRadius:3}}>
    {block.title && <h3 style={{margin:'0 0 10px',fontSize:'1rem'}}>{block.title}</h3>}
    <div>{(block.items || []).map((item, index) => <div key={item._key || index} style={{display:'flex',flexWrap:'wrap',alignItems:'center',columnGap:14,rowGap:6,padding:'10px 0',borderTop:'1px solid var(--line)'}}>
      <span style={{color:'var(--red)',fontWeight:700,fontSize:'.82rem',fontVariantNumeric:'tabular-nums',minWidth:105}}>{item.label}</span>
      <div style={{display:'grid',gap:6,flex:'1 1 190px',minWidth:0}}>
        {String(item.value || '').split(' oder ').map((fixture, fixtureIndex) => <div key={fixtureIndex} style={{minWidth:0}}>
          {fixtureIndex > 0 && <small style={{display:'block',color:'var(--muted)',marginBottom:4}}>oder</small>}
          <CupFixture value={fixture}/>
        </div>)}
      </div>
    </div>)}</div>
  </section>
}

function CupRoute({block, showDay}) {
  const [day, ...region] = block.title.split(' · ')
  const isRoute = day === 'SAMSTAG' || day === 'SONNTAG'
  return <>
    {showDay && <h3 style={{margin:'1.4rem 0 .65rem'}}>{day === 'SAMSTAG' ? 'Samstag · 9. Januar' : 'Sonntag · 10. Januar'}</h3>}
    <section style={{background:'#f5f3ef',borderLeft:'3px solid var(--red)',padding:'12px 16px',margin:'0 0 10px',borderRadius:3}}>
      <div style={{fontWeight:700,fontSize:'1rem',marginBottom:8}}>{isRoute ? region.join(' · ') : block.title}</div>
      {(block.items || []).map((item,i) => item.label === 'Transfer'
        ? <div key={i} style={{fontSize:'.82rem',lineHeight:1.45,color:'var(--muted)',marginTop:8}}>↳ {item.value}</div>
        : <div key={i} style={{display:'grid',gridTemplateColumns:isRoute?'3.5rem minmax(0,1fr)':'minmax(5rem,25%) minmax(0,1fr)',alignItems:'center',gap:8,padding:'6px 0',borderTop:'1px solid var(--line)',fontWeight:600,fontSize:'.95rem',lineHeight:1.35}}>
          <span style={{color:'var(--red)',fontVariantNumeric:'tabular-nums'}}>{item.label}</span><CupFixture value={item.value}/>
        </div>)}
    </section>
  </>
}

export default function ArticleBody({blocks = [], slug}) {
  const visibleBlocks = blocks.filter(block => !isEmptyTextBlock(block))

  return <div className="cms-body">
    {visibleBlocks.flatMap((block, index) => {
      if (slug === 'so-verrueckt-war-die-qualifikation-fuer-afrikas-klubwettbewerbe' && block._type === 'block' && blockText(block).startsWith('Für die Gruppenphase musste Scottland')) {
        return [block, {_type:'socialEmbed',_key:'professor-video',provider:'youtube',id:'b-4X-o4KidI',start:854,title:'Der deutsche Groundhopper „Professor“ bei Scottland FC (ab 14:14)',url:'https://www.youtube.com/watch?v=b-4X-o4KidI&t=854s'}]
      }
      const matched = slug === 'so-verrueckt-war-die-qualifikation-fuer-afrikas-klubwettbewerbe'
        ? cafEmbeds.find(entry => block._type === 'block' && blockText(block).startsWith(entry.match))
        : null
      return matched ? [block, {...matched, _type:'socialEmbed', _key:`social-${index}`}] : [block]
    }).map((block, index) => {
      const key = block._key || index
      if (block._type === 'block') {
        if (slug === 'laenderspielpause-groundhopping-tipps-november-2026' && index === 1) {
          return <React.Fragment key={key}><TextBlock block={block}/><InternationalBreakMap/></React.Fragment>
        }
        return <TextBlock key={key} block={block}/>
      }
      if (block._type === 'socialEmbed') {
        const details = block.provider ? {provider:block.provider,id:block.id,start:block.start} : extractSocialMedia(block.url)
        return details ? <SocialEmbed key={key} {...block} {...details} title={block.title || 'Social-Media-Beitrag'}/> : null
      }
      if (block._type === 'image' && block.src) {
        const width = block.width === 'text' ? 1100 : 1600
        return <figure key={key} className={`cms-image ${block.width === 'text' ? 'cms-image-text' : 'cms-image-wide'}`}>
          <ZoomImage src={imageUrl(block.src, width)} fullSrc={block.src} alt={block.alt || ''}/>
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      }
      if (block._type === 'imagePair') {
        return <figure key={key} className="cms-image-pair">
          <div>
            {block.left?.src && <ZoomImage src={imageUrl(block.left.src, 900)} fullSrc={block.left.src} alt={block.left.alt || ''}/>} 
            {block.right?.src && <ZoomImage src={imageUrl(block.right.src, 900)} fullSrc={block.right.src} alt={block.right.alt || ''}/>} 
          </div>
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      }
      if (block._type === 'gallery') {
        const images = (block.images || []).filter(image => image.src).map(image => ({src: image.src, alt: image.alt || ''}))
        return <div key={key} className="cms-gallery"><Gallery images={images}/></div>
      }
      if (block._type === 'linkTeaser' && block.url && block.title) {
        const newTab = block.openInNewTab === true
        return <a
          key={key}
          className="cms-link-teaser"
          href={block.url}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noopener noreferrer' : undefined}
        >
          <span>{block.eyebrow || 'WEITERLESEN'}</span>
          <strong>{block.title}</strong>
          <span>{block.cta || 'WEITERLESEN ↗'}</span>
        </a>
      }
      if (block._type === 'fixtureList') {
        return <div key={key} className="cms-fixture-list">
          <ol>{(block.matches || []).map((fixture, fixtureIndex) =>
            <li key={fixtureIndex}>{fixture}</li>
          )}</ol>
        </div>
      }
      if (block._type === 'factBox') {
        if (slug === 'eredivisie-terminierung-fruehjahr-2027' || (slug === 'silvesterspiele-2026-uebersicht-groundhopping' && block.title === 'Die Spiele im Überblick')) return <EredivisieFixtures key={key} block={block}/>
        if (slug === 'fa-cup-groundhopping-januar-2027' && /^(SAMSTAG ·|SONNTAG ·|5 Spiele in 4 Tagen)/.test(block.title || '')) {
          const day = block.title.split(' · ')[0]
          const previous = visibleBlocks[index-1]
          const showDay = (day === 'SAMSTAG' || day === 'SONNTAG') && !previous?.title?.startsWith(day + ' ·')
          return <CupRoute key={key} block={block} showDay={showDay}/>
        }
        return <aside key={key} className="cms-factbox">
          {block.title && <h3>{block.title}</h3>}
          <dl>{(block.items || []).map((item, itemIndex) => <div key={item._key || itemIndex}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
        </aside>
      }
      return null
    })}
  </div>
}
