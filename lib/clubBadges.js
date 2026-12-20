import 'server-only'
import {sanityClient} from './sanity'

const base='https://cdn.sanity.io/images/90kx3kio/production/'
export const normalizeBadgeName=value=>String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const compact=value=>normalizeBadgeName(value).replace(/ /g,'')
export function buildBadgeLookup(rows){
  const exact=new Map(), compressed=new Map()
  function add(map,key,src){
    if(!key)return
    if(!map.has(key))map.set(key,src)
    else if(map.get(key)!==src)map.set(key,null)
  }
  for(const row of rows||[]){
    if(typeof row.src!=='string'||!row.src.startsWith(base))continue
    // SVGs are served as original assets; raster images use Sanity's image CDN.
    const src=/\.svg$/i.test(row.src)?row.src:row.src+'?w=192&h=192&fit=max&auto=format'
    for(const name of [row.name,...(Array.isArray(row.aliases)?row.aliases:[])]){
      add(exact,normalizeBadgeName(name),src)
      add(compressed,compact(name),src)
    }
  }
  return team=>{
    const key=normalizeBadgeName(team)
    return exact.has(key)?exact.get(key):compressed.get(compact(team))||null
  }
}
export async function readClubBadges(){
  try{
    return await sanityClient.fetch('*[_type == "clubBadge" && !(_id in path("drafts.**")) && defined(badge.asset._ref)]{name,aliases,"src":badge.asset->url}',{},{perspective:'published',next:{revalidate:3600}})||[]
  }catch(error){
    console.error('Published club badge registry unavailable:',error)
    return []
  }
}
export async function getClubBadgeLookup(){
  return buildBadgeLookup(await readClubBadges())
}
