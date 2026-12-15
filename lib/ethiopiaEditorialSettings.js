import {sanityClient} from './sanity'
export async function getEthiopiaEditorialSettings(){
 try{return await sanityClient.fetch('*[_type == "ethiopiaEditorialSettings" && _id == "ethiopiaEditorialSettings"][0]{...,images[]{...,"url":image.asset->url},storySlots[]{...,"articleSlug":article->slug.current},"videoUrl":video.asset->url}',{},{next:{revalidate:60}})}
 catch(error){console.error('Ethiopia guide settings unavailable',error);return null}
}
