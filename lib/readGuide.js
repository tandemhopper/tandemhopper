import {sanityClient} from './sanity'
import {mergeGuide} from './guideFields'

export async function readGuide(id,base){
  try{
    const doc=await sanityClient.fetch(
      `*[_id==$id && _type==$id][0]{...,photos[]{slot,alt,caption,"url":image.asset->url,"dimensions":image.asset->metadata.dimensions}}`,
      {id},{next:{revalidate:300}})
    if(!doc)return base
    const copy=Object.keys(doc).filter(k=>/^chapter\d+$/.test(k)).flatMap(k=>doc[k]||[])
    return mergeGuide(base,{...doc,copy})
  }catch(error){
    console.error('Guide unavailable',id,error)
    return base
  }
}
