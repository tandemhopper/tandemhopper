import {createHash} from 'node:crypto'
import {sanityClient} from '../../../lib/sanity'
import {isReportEligible} from '../../../lib/reportEligibility'

export const runtime='nodejs'
// POST is never cached; only the public eligibility registry is cached.
const recent=new Map()
const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
const allowedOrigins=new Set(['https://tandemhopper.de','https://www.tandemhopper.de'])

export async function POST(request){
  if(process.env.VERCEL_ENV!=='production')return reply(204)
  if(!allowedOrigins.has(request.headers.get('origin'))||request.headers.get('sec-fetch-site')!=='same-origin')return reply(403)
  if(request.headers.get('sec-gpc')==='1'||request.headers.get('dnt')==='1')return reply(204)
  if(/bot|crawler|spider|headless|slurp|preview/i.test(request.headers.get('user-agent')||''))return reply(204)
  if(Number(request.headers.get('content-length')||0)>512)return reply(413)
  let slug
  try{
    const body=await request.text()
    if(body.length>512)return reply(413)
    slug=JSON.parse(body).slug
  }catch{return reply(400)}
  if(typeof slug!=='string'||slug.length>180||!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(slug))return reply(400)
  const token=process.env.SANITY_REPORT_VIEWS_WRITE_TOKEN||process.env.SANITY_COMMENT_WRITE_TOKEN
  if(!token)return reply(503)
  if(!await isReportEligible(slug))return reply(404)
  // Lightweight per-instance burst guard, keyed only by public article slug.
  // This is an aggregate readership signal, not audited unique visitor analytics.
  const now=Date.now()
  if(recent.size>500)for(const [key,value] of recent)if(value.until<=now)recent.delete(key)
  let bucket=recent.get(slug)
  if(!bucket||bucket.until<=now)bucket={until:now+60000,count:0}
  if(bucket.count>=60)return reply(429)
  bucket.count++
  recent.set(slug,bucket)
  const id='reportViewTotal-'+createHash('sha256').update(slug).digest('hex')
  try{
    const writer=sanityClient.withConfig({token,useCdn:false,perspective:'published'})
    await writer.transaction()
      .createIfNotExists({_id:id,_type:'reportViewTotal',slug,views:0})
      .patch(id,p=>p.inc({views:1}))
      .commit()
    return reply(204)
  }catch{console.error('Report view counter write failed');return reply(503)}
}
