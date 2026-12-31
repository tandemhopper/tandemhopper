import 'server-only'
import {sanityClient} from './sanity'
const base='https://cdn.sanity.io/images/90kx3kio/production/'
const variants=['flight','calendar','countries','about','tournament']
// These are editorial photos, not live data. The About page stays current within an hour.
const refreshSeconds={flight:3600,calendar:900,countries:3600,about:3600,tournament:300}
const projection='"src":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height,crop,hotspot'
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
export function normalizeCoverImage(image){
 if(!image?.src?.startsWith(base)||!image.width||!image.height)return null
 const w=image.width,h=image.height,c=image.crop||{}
 const left=clamp(Math.round(w*(c.left||0)),0,w-1)
 const top=clamp(Math.round(h*(c.top||0)),0,h-1)
 const width=clamp(Math.round(w*(1-(c.left||0)-(c.right||0))),1,w-left)
 const height=clamp(Math.round(h*(1-(c.top||0)-(c.bottom||0))),1,h-top)
 const x=clamp(((image.hotspot?.x??.5)*w-left)/width*100,0,100)
 const y=clamp(((image.hotspot?.y??.5)*h-top)/height*100,0,100)
 const rect=width!==w||height!==h||left||top?'&rect='+[left,top,width,height].join(','):''
 const widths=[480,768,1200,1600,2200].filter(size=>size<width)
 widths.push(Math.min(width,2560))
 const srcFor=size=>image.src+'?auto=format&q=82&w='+size+rect
 return {src:srcFor(Math.min(width,1600)),srcSet:[...new Set(widths)].sort((a,b)=>a-b).map(size=>srcFor(size)+' '+size+'w').join(', '),position:x+'% '+y+'%'}
}
export async function getDestinationCover(variant){
 if(!variants.includes(variant))return null
 try{
  const result=await sanityClient.fetch('*[_id == "destinationCoverSettings" && _type == "destinationCoverSettings"][0]{'+variant+'{image{'+projection+'},mobileImage{'+projection+'}}}',{},{perspective:'published',next:{revalidate:refreshSeconds[variant]}})
  const setting=result?.[variant]
  const desktop=normalizeCoverImage(setting?.image),mobile=normalizeCoverImage(setting?.mobileImage)
  return desktop||mobile?{desktop,mobile}:null
 }catch(error){console.error('Destination cover settings unavailable:',error);return null}
}
