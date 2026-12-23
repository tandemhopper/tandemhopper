import 'server-only'
import {sanityClient} from './sanity'
import {normalizeCoverImage} from './destinationCovers'

const projection='"src":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height,crop,hotspot'
export async function getCountryPreviewSettings(){
 try{
  const result=await sanityClient.fetch('*[_id == "countryPreviewSettings" && _type == "countryPreviewSettings"][0]{previews[]{slug,alt,fit,image{'+projection+'},mobileImage{'+projection+'}}}',{},{perspective:'published',next:{revalidate:300}})
  return Object.fromEntries((result?.previews||[]).filter(row=>row.slug).map(row=>[row.slug,{desktop:normalizeCoverImage(row.image),mobile:normalizeCoverImage(row.mobileImage),alt:row.alt,fit:row.fit==='contain'?'contain':'cover'}]))
 }catch(error){console.error('Country preview settings unavailable:',error);return {}}
}
