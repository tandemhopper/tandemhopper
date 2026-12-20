import {sanityClient} from './sanity'

const base='https://cdn.sanity.io/images/90kx3kio/production/'
const fallback=[
  ['b0f1464fbf64d57daf1a4cf6ebc8f4ed9d734769-4080x3072.jpg',4080,'50% 45%','Shymkent, Kasachstan'],
  ['e00259f1a95a761fa65527bbaf12f2a9a99d6474-4080x3072.jpg',4080,'50% 48%','Genemuiden, Niederlande'],
  ['98f7c3129539782cbd1867970af62cfcb432f982-4080x3072.jpg',4080,'50% 45%','Excelsior’31, Niederlande'],
  ['4f9edfd1bc5b65af344e6d11380ba7f16dc47975-8160x6144.jpg',8160,'50% 45%','Krakau, Polen'],
].map(([file,width,position,caption])=>({src:base+file,width,position,caption}))

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
function normalizePhoto(photo){
  if(!photo?.src?.startsWith(base)||!photo.width||!photo.height)return null
  const w=photo.width,h=photo.height,c=photo.crop||{}
  const left=clamp(Math.round(w*(c.left||0)),0,w-1)
  const top=clamp(Math.round(h*(c.top||0)),0,h-1)
  const width=clamp(Math.round(w*(1-(c.left||0)-(c.right||0))),1,w-left)
  const height=clamp(Math.round(h*(1-(c.top||0)-(c.bottom||0))),1,h-top)
  const x=clamp(((photo.hotspot?.x??.5)*w-left)/width*100,0,100)
  const y=clamp(((photo.hotspot?.y??.5)*h-top)/height*100,0,100)
  const rect=width!==w||height!==h||left||top?'?rect='+[left,top,width,height].join(','):''
  return {src:photo.src+rect,width,position:x+'% '+y+'%',caption:typeof photo.caption==='string'?photo.caption.trim().slice(0,100):''}
}
export async function getLandingPhotos(){
  try{
    const settings=await sanityClient.fetch(
      '*[_id == "landingPageSettings" && _type == "landingPageSettings"][0]{photos[]{"src":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height,crop,hotspot,caption}}',
      {},{perspective:'published',next:{revalidate:300}}
    )
    const photos=(settings?.photos||[]).map(normalizePhoto).filter(Boolean).slice(0,10)
    return photos.length?photos:fallback
  }catch(error){
    console.error('Landingpage backgrounds unavailable:',error)
    return fallback
  }
}
