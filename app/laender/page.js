import Link from 'next/link'
import Header from '../../components/Header'
import DestinationCover from '../../components/DestinationCover'
import {getDestinationCover} from '../../lib/destinationCovers'
import Footer from '../../components/Footer'
import {getCountryGuides} from '../../lib/countryGuides'
import {getMacauEditorialSettings} from '../../lib/macauEditorialSettings'
import {getHongkongEditorialSettings} from '../../lib/hongkongEditorialSettings'
import {getEthiopiaEditorialSettings} from '../../lib/ethiopiaEditorialSettings'
import {guideImageSrc,guideImagePosition} from '../../lib/guideImage'
import {getCountryPreviewSettings} from '../../lib/countryPreviewSettings'
import '../macau-editorial.css'

export const revalidate = 300
export const metadata = {
  title:'Länderkompass – Fußballreisen & Groundhopping',
  description:'Groundhopping weltweit: Stadien, Fußballspiele, Einreise, Tickets und Tipps aus eigener Erfahrung. Der Tandemhopper Länderkompass.',
  alternates:{canonical:'/laender'},
  openGraph:{type:'website',locale:'de_DE',siteName:'Tandemhopper',url:'/laender',title:'Länderkompass – Unser Groundhopping-Guide',description:'Stadien, Tickets, Fanszenen und Reisetipps für eure nächsten Fußballreisen.',images:[{url:'/assets/grounds-oldschool.jpg',width:1200,height:630,alt:'Tandemhopper Länderkompass'}]},
  twitter:{card:'summary_large_image',title:'Länderkompass – Unser Groundhopping-Guide',description:'Stadien, Tickets, Fanszenen und Reisetipps für eure nächsten Fußballreisen.',images:['/assets/grounds-oldschool.jpg']},
}

const continents=[['europa','Europa'],['asien','Asien'],['afrika','Afrika'],['nordamerika','Nordamerika'],['suedamerika','Südamerika'],['ozeanien','Ozeanien']]

export default async function CountriesPage(){
  const [sanityGuides,macauSettings,hongkongSettings,background,ethiopiaSettings,previewSettings]=await Promise.all([getCountryGuides({summaryOnly:true}),getMacauEditorialSettings(),getHongkongEditorialSettings(),getDestinationCover('countries'),getEthiopiaEditorialSettings(),getCountryPreviewSettings()])
  const imageOverride=macauSettings?.images?.find(image=>image.slot==='tile'&&image.url)
  const hkTile=hongkongSettings?.images?.find(image=>image.slot==='tile'&&image.url)
  const hongkong={_id:'static-hongkong-guide',slug:'hongkong',title:'Hongkong',continent:'asien',region:'Ostasien',flag:'🇭🇰',teaser:'Ein Wochenende, viele Grounds: Nationalmannschaft, Rennbahn, Hongkongs Ligakalender und günstige Reisetipps.',tile:hkTile?.url||'/assets/laender/hongkong/kai-tak-hong-kong-fans.webp',editorialTile:hkTile}
  const etImages=ethiopiaSettings?.images||[]
  const etTile=etImages.find(x=>x.slot==='tile'&&x.url)
  // Portraits are difficult to fit in the overview without losing the subject.
  const tileDimensions=etTile?.url?.match(/-(\d+)x(\d+)\./)
  const etPreview=tileDimensions&&Number(tileDimensions[1])>=Number(tileDimensions[2])?etTile:etImages.find(x=>x.slot==='fans'&&x.url)||etImages.find(x=>x.slot==='hero'&&x.url)||etTile
  const ethiopia={_id:'static-ethiopia-guide',slug:'aethiopien',title:'Äthiopien',continent:'afrika',region:'Ostafrika',flag:'🇪🇹',teaser:ethiopiaSettings?.teaser||'Spielpläne, Tickets, Fanszenen und Stopover in Addis Abeba.',tile:etPreview?.url,editorialTile:etPreview}
  const guides=[...sanityGuides.filter(c=>!['hongkong','aethiopien'].includes(c.slug)),hongkong,ethiopia]
  const previewImages={
    curacao:{url:'/assets/laender/curacao/willemstad.webp',alt:'Willemstad auf Curaçao – Illustration der Handelskade'},
    bonaire:{url:'https://cdn.sanity.io/images/90kx3kio/production/ec65dbddaaad466eaed4cd27d426e27749809fd2-1942x809.png',alt:'Flamingos in einer Lagune auf Bonaire – KI-aufbereitet nach eigener Reiseaufnahme'},
  }
  function CountryPhoto({country,featured=false}){
    const custom=previewSettings[country.slug]
    const fallback=previewImages[country.slug]||(country.slug==='macau'&&imageOverride?imageOverride:country.editorialTile)|| (country.tilePhoto?.url?{url:country.tilePhoto.url,alt:country.tilePhoto.alt,image:country.tilePhoto}:null)||{url:country.tile,alt:country.tileAlt||country.heroAlt}
    const width=featured?1200:850
    const desktop=custom?.desktop||{src:guideImageSrc(fallback,width),position:fallback.image?guideImagePosition(fallback):country.tilePosition||'50% 50%'}
    const mobile=custom?.mobile
    const alt=(custom?.desktop||mobile)?custom.alt||country.title+' – Groundhopping':fallback.alt||country.title+' – Groundhopping'
    return <div className={featured?'th-country-feature-photo':'th-country-list-photo'} style={{'--preview-position':desktop.position,'--preview-mobile-position':mobile?.position||desktop.position,'--preview-fit':custom?.fit||'cover'}}>
      {(desktop.src||mobile?.src)&&<picture>{mobile&&<source media="(max-width:570px)" srcSet={mobile.srcSet||mobile.src} sizes="100vw"/>}<img src={desktop.src||mobile?.src} srcSet={desktop.srcSet} sizes={featured?'(max-width:570px) 100vw, 60vw':'(max-width:570px) 100vw, 50vw'} alt={alt} loading={featured?'eager':'lazy'} decoding="async"/></picture>}
    </div>
  }
  return <><Header/><main className="destination-shell">
    <DestinationCover variant="countries" background={background} eyebrow="TANDEMHOPPER / LÄNDERKOMPASS" title="FUSSBALL." accent="WELTWEIT." description="Stadien, Tickets, Fanszenen und Reisetipps für eure nächsten Fußballreisen." photo="/assets/unterwegs.jpg" position="50% 50%" target="laenderguides" action="LÄNDER ENTDECKEN"><div className="destination-cover-tags">{continents.filter(([key])=>guides.some(g=>g.continent===key)).filter(()=>new Set(guides.map(g=>g.continent)).size>1).map(([key,label])=><a key={key} href={'#continent-'+key}>{label} ↘</a>)}<span>{guides.length} LÄNDERGUIDES</span></div></DestinationCover>
    <div className="th-countries destination-tool" id="laenderguides"><div className="destination-section-heading"><p className="eyebrow">DEIN LÄNDERKOMPASS</p><h2>UNSERE LÄNDERGUIDES</h2></div>
    <aside className="th-guide-progress"><strong>DER LÄNDERKOMPASS WÄCHST.</strong><p>Unser Ziel: rund 60 Länder, die bei Groundhoppern besonders beliebt sind. Wir fangen mit den kleineren an, die größeren folgen nach und nach. Schaut also gerne immer mal wieder rein.</p></aside>
    {continents.map(([key,label],ci)=>{
      const countries=guides.filter(g=>g.continent===key)
      if(!countries.length)return null
      const featured=countries.length===1?countries[0]:null
      return <section className="th-continent" key={key} aria-labelledby={'continent-'+key}>
        <div className="th-continent-head"><span>{String(ci+1).padStart(2,'0')}</span><h2 id={'continent-'+key}>{label.toUpperCase()}</h2><small>{countries.length} {countries.length===1?'LÄNDERGUIDE':'LÄNDERGUIDES'}</small></div>
        {featured?<Link className="th-country-feature" href={'/laender/'+featured.slug}>
          <CountryPhoto country={featured} featured/>
          <div className="th-country-feature-copy"><span>LÄNDERGUIDE · {featured.region?.toUpperCase()||label.toUpperCase()}</span><h3>{featured.title.toUpperCase()}</h3><p>{featured.teaser||'Stadien, Fußball & Reiseplanung'}</p><strong>GUIDE ANSEHEN ↗</strong></div>
        </Link>:<div className="th-country-list">{countries.map(country=><Link href={'/laender/'+country.slug} key={country._id}>
          <CountryPhoto country={country}/>
          <strong>{country.title.toUpperCase()}</strong><p>{country.teaser}</p>
        </Link>)}</div>}
      </section>
    })}
    {!guides.length&&<div className="th-upcoming"><strong>DIE ERSTEN GUIDES ENTSTEHEN.</strong><p>Hier sammeln wir bald unsere ersten Tipps für Fußballreisen.</p></div>}
    </div>
  </main><Footer/></>
}