import clubs from '../data/teams.json'

// Only the exact existing catalogue badges are permitted, never arbitrary URLs.
// This same-origin endpoint is used on demand by the share image, not the map.
export async function GET(request){
  const query=new URL(request.url).searchParams
  const raw=query.get('id')||''
  const team=/^\d{1,4}$/.test(raw)?clubs[Number(raw)]:null
  const file=team?.crest
  if(!file||!(/^[a-f0-9]+\.(?:png|gif)$/i.test(file))||query.get('v')!==file)
    return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}})
  try {
    const res=await fetch('https://www.europlan-online.de/files/'+file,{
      next:{revalidate:2592000},signal:AbortSignal.timeout(6000),
      redirect:'error',headers:{'User-Agent':'Tandemhopper Regionalliga-Kompass (https://tandemhopper.de)'}
    })
    if(!res.ok||Number(res.headers.get('content-length'))>524288)throw Error('Wappen')
    const bytes=await res.arrayBuffer()
    if(bytes.byteLength<8||bytes.byteLength>524288)throw Error('Wappen')
    const u=new Uint8Array(bytes)
    const png=u[0]===137&&u[1]===80&&u[2]===78&&u[3]===71
    const gif=u[0]===71&&u[1]===73&&u[2]===70
    if(!png&&!gif)throw Error('Wappen')
    return new Response(bytes,{headers:{
      'Content-Type':png?'image/png':'image/gif',
      'X-Content-Type-Options':'nosniff',
      'Cache-Control':'public, max-age=2592000, stale-while-revalidate=86400',
      'CDN-Cache-Control':'public, max-age=2592000',
      'Vercel-CDN-Cache-Control':'public, max-age=2592000'
    }})
  }catch{
    return new Response(null,{status:404,headers:{'Cache-Control':'public, max-age=300'}})
  }
}
