import grounds from '../data/grounds.json'
import {parseGrounds} from '../model.mjs'

// Only allow a canonical list of 80 distinct clubs from our catalogue.
// No user-provided coordinates, addresses or upstream URLs.
let nextRequest=0
const waiting=new Map()
async function table(places) {
  const coords=places.map(p=>p.lon+','+p.lat).join(';')
  const res=await fetch('https://router.project-osrm.org/table/v1/driving/'+coords+'?annotations=distance&generate_hints=false',{
    headers:{'User-Agent':'Tandemhopper Regionalliga-Kompass (https://tandemhopper.de)'},
    signal:AbortSignal.timeout(10500),next:{revalidate:604800}
  })
  if(!res.ok) throw Error('Routenserver')
  const result=await res.json()
  if(result.code!=='Ok' || result.sources.length!==80 || result.sources.some(s=>!(s.distance<=1000)) ||
    result.distances.length!==80 || result.distances.some(row=>row.length!==80 || row.some(m=>!Number.isFinite(m)||m<0))) throw Error('Streckendaten')
  return result.distances.map(row=>row.map(m=>Math.round(m/100)))
}
export async function GET(request) {
  const key=new URL(request.url).searchParams.get('orte')
  let places
  try { places=parseGrounds(key,grounds) }
  catch { return new Response(null,{status:400}) }
  if(!waiting.has(key)){
    if(Date.now()<nextRequest) return new Response(null,{status:429,headers:{'Retry-After':'2'}})
    nextRequest=Date.now()+1500
    waiting.set(key,table(places).finally(()=>waiting.delete(key)))
  }
  try {
    return Response.json(await waiting.get(key),{headers:{'Cache-Control':'public, max-age=86400, s-maxage=604800'}})
  } catch {return new Response(null,{status:503})}
}
