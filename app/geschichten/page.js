import Link from 'next/link'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import {getArticles,sanityClient} from '../../lib/sanity'
import {imageUrl} from '../../lib/imageUrl'

const baseMetadata={
  title:'Berichte',
  description:'Spielberichte, Kurzmeldungen und Fußballreisen von Tandemhopper.',
  alternates:{canonical:'/geschichten'},
  openGraph:{
    type:'website',
    locale:'de_DE',
    url:'/geschichten',
    siteName:'Tandemhopper',
    title:'Berichte | Tandemhopper',
    description:'Spielberichte, Kurzmeldungen und Fußballreisen von Tandemhopper.',
    images:[{url:'/assets/fankultur-pyro.jpg',alt:'Fankultur bei Tandemhopper'}],
  },
  twitter:{
    card:'summary_large_image',
    title:'Berichte | Tandemhopper',
    description:'Spielberichte, Kurzmeldungen und Fußballreisen von Tandemhopper.',
    images:['/assets/fankultur-pyro.jpg'],
  },
}
const archiveViews = {
  '': { title: 'Berichte', description: 'Spielberichte, Kurzmeldungen und Reisen. Nicht alles muss groß sein – nur interessant genug, um genauer hinzuschauen.' },
  spielbericht: { title: 'Spielberichte', description: 'Unsere Eindrücke aus Stadien und Kurven – von großen Derbys bis zu kleinen Grounds.' },
  fankultur: { title: 'Neuigkeiten', description: 'Aktuelles aus der Fankultur und der Groundhopping-Welt: Termine, Fanszenen, Reiseinfos und mehr.' },
  reisen: { title: 'Reisen', description: 'Fußballreisen, Reiseberichte und praktische Tipps für unterwegs.' },
}
const normalizeFilter = value => typeof value === 'string' && Object.hasOwn(archiveViews,value.toLowerCase()) ? value.toLowerCase() : ''

const searchQuery=value=>typeof value==='string'?value.trim().slice(0,120):''
const archiveHref=(filter='',q='',page=1)=>{
 const params=new URLSearchParams()
 if(filter)params.set('filter',filter)
 if(q)params.set('q',q)
 if(page>1)params.set('page',String(page))
 const query=params.toString()
 return '/geschichten'+(query?'?'+query:'')
}
const normalizeSearch=value=>String(value??'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/ł/g,'l')
const specialFlight={slug:'flugrouten-special',href:'/flugrouten',categoryKey:'fankultur',tag:'Kurzmeldungen',title:'Neue Flugrouten für Groundhopper',teaser:'Neue Direktverbindungen nach England, Marokko und Italien: Welche Strecken sich für Groundhopper lohnen, zeigt unsere interaktive Karte.',date:'2026-11-04',dateDisplay:'04.11.2026'}
function matchesSearch(a,q){
 const haystack=normalizeSearch([a.title,a.shortTitle,a.teaser,a.tag,a.stadium,a.competition,a.slug,JSON.stringify(a.place||{}),JSON.stringify(a.tags||[]),JSON.stringify(a.match||{})].join(' '))
 return normalizeSearch(q).split(/\s+/).every(term=>haystack.includes(term))
}
export async function generateMetadata({searchParams}){
  const sp=await searchParams
  const filter=normalizeFilter(sp?.filter)
  const view=archiveViews[filter]
  const q=searchQuery(sp?.q)
  const p=Number(sp?.page)
  const canonical=archiveHref(filter,'',Number.isSafeInteger(p)&&p>1?p:1)
  return {
    ...baseMetadata,
    alternates:{canonical},
    ...(q?{robots:{index:false,follow:true}}:{}),
    title:view.title,
    description:view.description,
    openGraph:{...baseMetadata.openGraph,url:canonical,title:view.title+' | Tandemhopper',description:view.description},
    twitter:{...baseMetadata.twitter,title:view.title+' | Tandemhopper',description:view.description},
  }
}
export const revalidate = 300

const filters=[
  {key:'',label:'ALLE'},
  {key:'spielbericht',label:'SPIELBERICHTE'},
  {key:'fankultur',label:'KURZMELDUNGEN'},
  {key:'reisen',label:'REISEN'}
]

export default async function Stories({searchParams}){
  const sp=await searchParams
  const filter=normalizeFilter(sp?.filter)
  const view=archiveViews[filter]
  const q=searchQuery(sp?.q)
  const articles=await getArticles()
  const list=[...articles,specialFlight].filter(a=>(!filter||a.categoryKey===filter)&&(!q||matchesSearch(a,q))).sort((a,b)=>new Date(b.date||0)-new Date(a.date||0))
  const pageSize=24
  const totalPages=Math.max(1,Math.ceil(list.length/pageSize))
  const requestedPage=Number(sp?.page)
  const page=Number.isSafeInteger(requestedPage)&&requestedPage>0?Math.min(requestedPage,totalPages):1
  const visible=list.slice((page-1)*pageSize,page*pageSize)
  let flightRoutesImage=null
  if(visible.some(a=>a===specialFlight)){
    try{
      flightRoutesImage=await sanityClient.fetch('*[_id == "flightRoutesSettings" && _type == "flightRoutesSettings"][0]{"url":heroImage.asset->url,"alt":heroImage.alt}',{},{next:{revalidate:300}})
    }catch{}
  }
  const pageHref=number=>archiveHref(filter,q,number)

  return <><Header/><main className="archive">
    <div className="archive-head">
      <p className="eyebrow">TANDEMHOPPER ARCHIV</p>
      <h1>{view.title.toUpperCase()}</h1>
      <p>{view.description}</p>
      <div className="portal-archive-tools">
      <div className="filterbar">{filters.map(item=><Link aria-current={filter===item.key?'page':undefined} className={filter===item.key?'active':''} key={item.key||'all'} href={archiveHref(item.key,q)}>{item.label}</Link>)}</div>
      <form className="archive-search" id="suche" action="/geschichten" method="get" role="search">
        {filter&&<input type="hidden" name="filter" value={filter}/>}
        <label htmlFor="archive-query">BERICHTE SUCHEN</label>
        <div><svg className="portal-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 5 5"/></svg><input id="archive-query" type="search" name="q" defaultValue={q} placeholder="Verein, Stadion, Land, Thema …" maxLength={120}/><button type="submit">SUCHEN →</button></div>
        {q&&<p>{list.length} Treffer für „{q}“ · <Link href={archiveHref(filter)}>Suche zurücksetzen</Link></p>}
      </form>
      </div>
    </div>
    {visible.length>0?<div className="archive-grid">
      {visible.map(a=>{
        const isSpecial=a===specialFlight
        const hero=isSpecial?flightRoutesImage?.url:a.hero
        return <Link prefetch={false} className="archive-card" href={a.href||'/geschichten/'+a.slug} key={a.slug}>
          {hero?<img src={imageUrl(hero,720,80)} srcSet={`${imageUrl(hero,360,76)} 360w, ${imageUrl(hero,720,80)} 720w, ${imageUrl(hero,900,80)} 900w`} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw" alt={isSpecial?(flightRoutesImage?.alt||'Flugzeug'):a.heroAlt} loading="lazy" decoding="async"/>:isSpecial?<div className="archive-flight-fallback">NEUE FLÜGE.<br/>NEUE GROUNDS.</div>:null}
          <span className="tag">{a.tag.toUpperCase()}</span><h2>{a.title}</h2><p>{a.teaser}</p><time>{a.displayDate||a.dateDisplay}</time>
        </Link>
      })}
    </div>:<div className="archive-empty">{q?'Keine passenden Berichte gefunden. Probiere einen anderen Suchbegriff oder wähle „Alle“.':'In diesem Bereich liegt gerade noch nichts.'}</div>}
    {totalPages>1&&<nav aria-label="Archivseiten" style={{display:'flex',justifyContent:'center',alignItems:'center',gap:16,margin:'32px auto',flexWrap:'wrap'}}>{page>1&&<Link href={pageHref(page-1)}>← Neuere Artikel</Link>}<span>Seite {page} von {totalPages}</span>{page<totalPages&&<Link href={pageHref(page+1)}>Ältere Artikel →</Link>}</nav>}
  </main><Footer/></>
}
