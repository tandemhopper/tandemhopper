import {getCountryGuide} from '../../../../lib/countryGuides'
import {getEthiopiaEditorialSettings} from '../../../../lib/ethiopiaEditorialSettings'
import {getHongkongEditorialSettings} from '../../../../lib/hongkongEditorialSettings'
import {getMacauEditorialSettings} from '../../../../lib/macauEditorialSettings'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
export const runtime='nodejs'
export const revalidate=3600
export async function GET(request,{params}){
 const {slug}=await params
 let photo='/assets/unterwegs.jpg'
 if(slug!=='overview'){
  const settings=slug==='aethiopien'?await getEthiopiaEditorialSettings():slug==='hongkong'?await getHongkongEditorialSettings():slug==='macau'?await getMacauEditorialSettings():null
  const country=await getCountryGuide(slug)
  photo=settings?.images?.find(x=>x.slot==='hero'&&x.url)?.url||settings?.images?.find(x=>x.slot==='tile'&&x.url)?.url||country?.hero||country?.tile||(slug==='hongkong'?'/assets/laender/hongkong/kai-tak-hong-kong-fans.webp':photo)
 }
 async function load(src){
  if(src.startsWith('/assets/'))return readFile(path.join(process.cwd(),'public',src))
  const url=new URL(src)
  if(url.protocol!=='https:'||!['cdn.sanity.io','tandemhopper.de','www.tandemhopper.de'].includes(url.hostname))throw new Error('Unsupported image host')
  const response=await fetch(url,{next:{revalidate:3600}})
  if(!response.ok)throw new Error('Image unavailable')
  return Buffer.from(await response.arrayBuffer())
 }
 let image
 try{image=await sharp(await load(photo)).rotate().resize(300,400,{fit:'cover',position:'centre'}).jpeg({quality:85}).toBuffer()}
 catch{image=await sharp(await load('/assets/unterwegs.jpg')).rotate().resize(300,400,{fit:'cover'}).jpeg({quality:85}).toBuffer()}
 return new Response(new Uint8Array(image),{headers:{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=3600, s-maxage=3600'}})
}
