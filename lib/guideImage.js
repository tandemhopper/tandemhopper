import {imageUrl} from './imageUrl'
// Shared by future editorial country guides. Sanity crop is applied server-side;
// hotspot is relative to the remaining rectangle, then used for responsive formats.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
function bounds(photo){
 const crop=photo?.image?.crop||{}
 return {left:clamp(crop.left||0,0,.99),right:clamp(crop.right||0,0,.99),top:clamp(crop.top||0,0,.99),bottom:clamp(crop.bottom||0,0,.99)}
}
export function guideImagePosition(photo){
 const {left,right,top,bottom}=bounds(photo)
 const h=photo?.image?.hotspot
 if(!h)return '50% 50%'
 return clamp((h.x-left)/Math.max(.01,1-left-right)*100,0,100)+'% '+clamp((h.y-top)/Math.max(.01,1-top-bottom)*100,0,100)+'%'
}
export function guideImageSrc(photo,width=1800){
 const url=photo?.url
 if(!url)return null
 const dims=/-(\d+)x(\d+)\.[a-z]+(?:\?|$)/i.exec(url)
 const {left,right,top,bottom}=bounds(photo)
 if(dims&&(left||right||top||bottom)&&url.includes('cdn.sanity.io/images/')){
  const w=Number(dims[1]),h=Number(dims[2]),x=Math.round(left*w),y=Math.round(top*h)
  const rw=Math.max(1,w-x-Math.round(right*w)),rh=Math.max(1,h-y-Math.round(bottom*h))
  return imageUrl(url+(url.includes('?')?'&':'?')+'rect='+[x,y,rw,rh].join(','),width,88)
 }
 return imageUrl(url,width,88)
}
