import {sanityClient} from './sanity'
import {macauGuide} from './macauGuide'
import bonaireContent from './bonaireContent.json'
import tanzaniaContent from './tanzaniaContent.json'

const summaryFields = `
  _id, title, "slug":slug.current, continent, region, flag, teaser, checkedAt, fifaRanking, fifaRankingDate, leagueSeason,
  "hero":heroImage.asset->url, "heroAlt":heroImage.alt, "heroCaption":heroImage.caption,
  "tile":coalesce(tileImage.asset->url,heroImage.asset->url),
  "tilePhoto":select(defined(tileImage.asset._ref)=>tileImage{"url":asset->url,crop,hotspot,alt},heroImage{"url":asset->url,crop,hotspot,alt})`
const listProjection = `{${summaryFields}}`
const projection = `{${summaryFields},
  intro[]{..., _type == "image" => {..., "src":asset->url}},
  sections[]{...,content[]{..., _type == "image" => {..., "src":asset->url}}}
}`

const curacaoGuide = {
  _id:'static-curacao-guide', slug:'curacao', title:'Curaçao',
  continent:'nordamerika', region:'Karibik', flag:'🇨🇼', checkedAt:'2026-12-19',
  teaser:'Tagsüber Strand, abends zwei Spiele. Wie ihr auf Curaçao Fußball findet, warum wir zu Jong Colombia gehen würden und wie wir einen Ground aus dem Bus verpasst haben.',
  hero:'/assets/laender/curacao/willemstad.webp',
  heroAlt:'Willemstad auf Curaçao – Illustration der Handelskade',
  tile:'/assets/laender/curacao/jean-francisca.webp'
}
const bonaireGuide = {
  _id:'static-bonaire-guide', slug:'bonaire', title:'Bonaire',
  continent:'nordamerika', region:'Karibik', flag:'🇧🇶', checkedAt:'2026-12-19',
  teaser:'Fußball in Rincon, günstige Pauschalreisen, Golfcarts und Flamingos: die wichtigsten Tipps für Bonaire und die Kombination mit Curaçao und Aruba.',
  hero:bonaireContent.photos.city.url, heroAlt:bonaireContent.photos.city.alt,
  tile:bonaireContent.photos.rinconNight.url
}
const tanzaniaGuide = {
  _id:'static-tansania-guide', slug:'tansania', title:'Tansania',
  continent:'afrika', region:'Ostafrika', flag:'🇹🇿', checkedAt:'2026-12-22',
  teaser:'Simba, Yanga, M-Pesa und die Fähre nach Sansibar: So plant ihr euren Fußballbesuch in Dar es Salaam.',
  hero:tanzaniaContent.photos.hero.url, heroAlt:tanzaniaContent.photos.hero.alt,
  tile:tanzaniaContent.photos.sky.url, tileAlt:tanzaniaContent.photos.sky.alt, tilePosition:'50% 66%'
}
const zanzibarGuide = {
  _id:'static-sansibar-guide', slug:'sansibar', title:'Sansibar',
  continent:'afrika', region:'Ostafrika', checkedAt:'2026-12-22', placeholder:true,
  teaser:'Eigener Fußballverband, eigene Liga und ein eigener Länderpunkt? Unser ausführlicher Guide ist in Vorbereitung.',
  hero:tanzaniaContent.photos.ferryhall.url, heroAlt:tanzaniaContent.photos.ferryhall.alt,
  tile:tanzaniaContent.photos.ferryhall.url, tileAlt:tanzaniaContent.photos.ferryhall.alt, tilePosition:'50% 65%'
}
const editorialGuides = [macauGuide,curacaoGuide,bonaireGuide,tanzaniaGuide,zanzibarGuide]

// Listing consumers never need every guide's full Portable Text body.
export async function getCountryGuides({summaryOnly=false}={}) {
  try {
    const fromSanity = await sanityClient.fetch(
      `*[_type == "countryGuide" && defined(slug.current)] | order(title asc) ${summaryOnly?listProjection:projection}`,
      {}, {next:{revalidate:3600}}
    ) || []
    const publishedSlugs = new Set(fromSanity.map(country => country.slug))
    return [...fromSanity, ...editorialGuides.filter(country => !publishedSlugs.has(country.slug))].sort((a,b)=>a.title.localeCompare(b.title, 'de'))
  } catch (error) {
    console.error('Country guides unavailable:', error)
    return editorialGuides
  }
}

export async function getCountryGuide(slug) {
  try {
    const fromSanity = await sanityClient.fetch(
      `*[_type == "countryGuide" && slug.current == $slug][0] ${projection}`,
      {slug}, {next:{revalidate:3600}}
    )
    return fromSanity || editorialGuides.find(country => country.slug === slug) || null
  } catch (error) {
    console.error('Country guide unavailable:', error)
    return editorialGuides.find(country => country.slug === slug) || null
  }
}
