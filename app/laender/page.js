import Link from 'next/link'
import Header from '../../components/Header'
import DestinationCover from '../../components/DestinationCover'
import {getDestinationCover} from '../../lib/destinationCovers'
import Footer from '../../components/Footer'
import {getCountryGuides} from '../../lib/countryGuides'
import {getMacauEditorialSettings} from '../../lib/macauEditorialSettings'
import {getHongkongEditorialSettings} from '../../lib/hongkongEditorialSettings'
import {getEthiopiaEditorialSettings} from '../../lib/ethiopiaEditorialSettings'
import {imageUrl} from '../../lib/imageUrl'
import '../macau-editorial.css'

export const revalidate = 3600
export const metadata = {
  title:'Länderkompass – Fußballreisen & Groundhopping',
  description:'Groundhopping weltweit: Stadien, Fußballspiele, Einreise, Tickets und Tipps aus eigener Erfahrung. Der Tandemhopper Länderkompass.',
  alternates:{canonical:'/laender'},
  openGraph:{type:'website',locale:'de_DE',siteName:'Tandemhopper',url:'/laender',title:'Länderkompass – Unser Groundhopping-Guide',description:'Stadien, Tickets, Fanszenen und Reisetipps für eure nächsten Fußballreisen.',images:[{url:'/assets/grounds-oldschool.jpg',width:1200,height:630,alt:'Tandemhopper Länderkompass'}]},
  twitter:{card:'summary_large_image',title:'Länderkompass – Unser Groundhopping-Guide',description:'Stadien, Tickets, Fanszenen und Reisetipps für eure nächsten Fußballreisen.',images:['/assets/grounds-oldschool.jpg']},
}

const continents=[['europa','Europa'],['asien','Asien'],['afrika','Afrika'],['nordamerika','Nordamerika'],['suedamerika','Südamerika'],['ozeanien','Ozeanien']]

export default async function CountriesPage(){
  const [sanityGuides,macauSettings,hongkongSettings,background,ethiopiaSettings]=await Promise.all([getCountryGuides({summaryOnly:true}),getMacauEditorialSettings(),getHongkongEditorialSettings(),getDestinationCover('countries'),getEthiopiaEditorialSettings()])
  const imageOverride=macauSettings?.images?.find(image=>image.slot==='tile'&&image.url)?.url
  const hkTile=hongkongSettings?.images?.find(image=>image.slot==='tile'&&image.url)?.url
  const hongkong={_id:'static-hongkong-guide',slug:'hongkong',title:'Hongkong',continent:'asien',region:'Ostasien',flag:'🇭🇰',teaser:'Ein Wochenende, viele Grounds: Nationalmannschaft, Rennbahn, Hongkongs Ligakalender und günstige Reisetipps.',tile:hkTile||'/assets/laender/hongkong/kai-tak-hong-kong-fans.webp'}
  const etTile=ethiopiaSettings?.images?.find(x=>x.slot==='tile'&&x.url)?.url||ethiopiaSettings?.images?.find(x=>x.slot==='hero'&&x.url)?.url
  const ethiopia={_id:'static-ethiopia-guide',slug:'aethiopien',title:'Äthiopien',continent:'afrika',region:'Ostafrika',flag:'🇪🇹',teaser:ethiopiaSettings?.teaser||'Spielpläne, Tickets, Fanszenen und Stopover in Addis Abeba.',tile:etTile}
  const guides=[...sanityGuides.filter(c=>!['hongkong','aethiopien'].includes(c.slug)),hongkong,ethiopia]
  const previewImages={
    curacao:{url:'/assets/laender/curacao/willemstad.webp',alt:'Willemstad auf Curaçao – Illustration der Handelskade'},
    bonaire:{url:'https://cdn.sanity.io/images/90kx3kio/production/ec65dbddaaad466eaed4cd27d426e27749809fd2-1942x809.png',alt:'Flamingos in einer Lagune auf Bonaire – KI-aufbereitet nach eigener Reiseaufnahme'},
  }
  const countryTile=country=>previewImages[country.slug]?.url||(country.slug==='macau'&&imageOverride?imageOverride:country.tile)
  const countryTileAlt=country=>previewImages[country.slug]?.alt||country.tileAlt||country.title+' – Groundhopping'
  return <><Header/><main className="destination-shell">
    <DestinationCover variant="countries" background={background} eyebrow="TANDEMHOPPER / LÄNDERKOMPASS" title="FUSSBALL." accent="WELTWEIT." description="Stadien, Tickets, Fanszenen und Reisetipps für eure nächsten Fußballreisen." photo="/assets/unterwegs.jpg" position="50% 50%" target="laenderguides" action="LÄNDER ENTDECKEN"><div className="destination-cover-tags">{continents.filter(([key])=>guides.some(g=>g.continent===key)).filter(()=>new Set(guides.map(g=>g.continent)).size>1).map(([key,label])=><a key={key} href={'#continent-'+key}>{label} ↘</a>)}<span>{guides.length} LÄNDERGUIDES</span></div></DestinationCover>
    <div className="th-countries destination-tool" id="laenderguides"><div className="destination-section-heading"><p className="eyebrow">DEIN LÄNDERKOMPASS</p><h2>UNSERE LÄNDERGUIDES</h2></div>
    {continents.map(([key,label],ci)=>{
      const countries=guides.filter(g=>g.continent===key)
      if(!countries.length)return null
      const featured=countries.length===1?countries[0]:null
      return <section className="th-continent" key={key} aria-labelledby={'continent-'+key}>
        <div className="th-continent-head"><span>{String(ci+1).padStart(2,'0')}</span><h2 id={'continent-'+key}>{label.toUpperCase()}</h2><small>{countries.length} {countries.length===1?'LÄNDERGUIDE':'LÄNDERGUIDES'}</small></div>
        {featured?<Link className="th-country-feature" href={'/laender/'+featured.slug}>
          <div className="th-country-feature-photo">{countryTile(featured)&&<img src={imageUrl(countryTile(featured),1200,84)} alt={countryTileAlt(featured)} style={featured.tilePosition?{objectPosition:featured.tilePosition}:undefined} loading="eager"/>}</div>
          <div className="th-country-feature-copy"><span>LÄNDERGUIDE · {featured.region?.toUpperCase()||label.toUpperCase()}</span><h3>{featured.title.toUpperCase()}</h3><p>{featured.teaser||'Stadien, Fußball & Reiseplanung'}</p><strong>GUIDE ANSEHEN ↗</strong></div>
        </Link>:<div className="th-country-list">{countries.map(country=><Link href={'/laender/'+country.slug} key={country._id}>
          <div className="th-country-list-photo">{countryTile(country)&&<img src={imageUrl(countryTile(country),850,82)} alt={countryTileAlt(country)} style={country.tilePosition?{objectPosition:country.tilePosition}:undefined} loading="lazy"/>}</div>
          <strong>{country.title.toUpperCase()}</strong><p>{country.teaser}</p>
        </Link>)}</div>}
      </section>
    })}
    {!guides.length&&<div className="th-upcoming"><strong>DIE ERSTEN GUIDES ENTSTEHEN.</strong><p>Hier sammeln wir bald unsere ersten Tipps für Fußballreisen.</p></div>}
    {guides.length>0&&<aside className="th-upcoming"><strong>WEITERE LÄNDER FOLGEN.</strong><p>Als Nächstes planen wir einen Guide für China. Mit unseren Reisen und euren Tipps kommen nach und nach weitere Länder dazu.</p></aside>}
    </div>
  </main><Footer/></>
}