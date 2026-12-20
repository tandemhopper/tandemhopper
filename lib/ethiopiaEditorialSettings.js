import {sanityClient} from './sanity'
import {defaultEthiopiaGuide as d} from './ethiopiaGuideDefaults'

function imageAssetUrl(ref){
 const match=/^image-([a-f0-9]+)-(\d+x\d+)-([a-z0-9]+)$/.exec(ref||'')
 return match?'https://cdn.sanity.io/images/90kx3kio/production/'+match[1]+'-'+match[2]+'.'+match[3]:null
}
function fileAssetUrl(ref){
 const match=/^file-([a-f0-9]+)-([a-z0-9]+)$/.exec(ref||'')
 return match?'https://cdn.sanity.io/files/90kx3kio/production/'+match[1]+'.'+match[2]:null
}
function withMedia(settings){
 const base={...d,...(settings||{})}
 const photos=new Map(d.images.map(p=>[p.slot,p]))
 for(const p of settings?.images||[])photos.set(p.slot,{...photos.get(p.slot),...p,image:p.image})
 return {...base,images:[...photos.values()].map(p=>({...p,url:p.hidden?null:(p.url||imageAssetUrl(p.image?.asset?._ref))})),videoUrl:settings?settings.videoUrl||fileAssetUrl(settings.video?.asset?._ref):fileAssetUrl(d.video?.asset?._ref)}
}
export async function getEthiopiaEditorialSettings(){
 try{const settings=await sanityClient.fetch('*[_type == "ethiopiaEditorialSettings" && _id == "ethiopiaEditorialSettings"][0]{...,images[]{...,"url":image.asset->url},storySlots[]{...,"articleSlug":article->slug.current},"videoUrl":video.asset->url}',{},{next:{revalidate:3600}});return withMedia(settings)}
 catch(error){console.error('Ethiopia guide settings unavailable',error);return withMedia(null)}
}
