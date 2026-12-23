import clubs from './data/teams.json'
import grounds from './data/grounds.json'
import leagues from './data/leagues.json'
import roads from './data/roads.json'
import {isStarter, numeric, matrix, optimise, eligible, derbyPairs, groundKey} from './model.mjs'

export {clubs,grounds,leagues}
const dates=leagues.map(l=>l.checked).filter(s=>/^\d{2}\.\d{2}\.\d{4}$/.test(s)).sort((a,b)=>a.split('.').reverse().join('').localeCompare(b.split('.').reverse().join('')))
const season=leagues[0].table.match(/saison(\d{2})(\d{2})/)
export const tableSeason=season?'20'+season[1]+'/'+season[2]:'der laufenden Saison'
export const tableDate=dates.length===leagues.length?(dates[0]===dates.at(-1)?dates[0]:dates[0]+' – '+dates.at(-1)):'siehe Quellen'
export const europlan='https://www.europlan-online.de/'
export const logo=t=>europlan+'files/'+t.crest
export const startIds=clubs.filter(isStarter).map(t=>t.id).sort(numeric)
export const field=choices=>clubs.map((t,i)=>({...t,...grounds[i][choices[i]||0]}))
export const startKey=groundKey(roads.ids,{})
export const catalogue=field({})
let base
try {base=matrix(roads.ids,catalogue,roads.distances)} catch {base=null}
const initialRoad=!!base && groundKey(startIds,{})===startKey
const initialKm=initialRoad?base:matrix(startIds,catalogue)
export function initial() {
  const groups=optimise(startIds,catalogue,initialKm,derbyPairs)
  return {groups,km:initialKm,road:initialRoad,manual:false,up:[],choices:{},extra:[],flags:7,fan:startIds.includes(19)?19:groups[0][0]}
}

const cache=new Map()
export async function calculate(draft, saved, signal) {
  const ids=draft.ids.slice().sort(numeric)
  if(!eligible(ids,clubs)) throw Error('Prüfe die Mannschaftsauswahl.')
  const {choices,flags}=draft, teams=field(choices)
  const extra=draft.extra.filter(([a,b])=>ids.includes(a)&&ids.includes(b))
  const key=groundKey(ids,choices)
  let km, road=false
  if(draft.road){
    if(key===startKey && base) km=base
    else try{
      if(!cache.has(key)){
        const res=await fetch('/regionalliga-kompass/strecken?orte='+key,{signal})
        if(!res.ok) throw Error('Routing')
        const data=await res.json()
        km=matrix(ids,teams,data)
        if(cache.size>=8) cache.delete(cache.keys().next().value)
        cache.set(key,km)
      }
      km=cache.get(key)
    } catch (e) { if(signal.aborted) throw e }
    road=!!km
  }
  if(signal.aborted) throw Error('Abbruch')
  km=km||matrix(ids,teams)
  const groups=saved?.groups || optimise(ids,teams,km,[...derbyPairs,...extra],flags)
  return {groups,km,road,choices,flags,extra,up:draft.up||[],manual:saved?.manual||false,fan:ids.includes(draft.fan)?draft.fan:groups[0][0]}
}

export function asDraft(result) {
  const {groups,fan,choices,flags,road,extra,up=[]}=result
  return {ids:groups.flat().sort(numeric),fan,choices,flags,road,extra,up}
}

// Previous preview links used team names. Only known clubs can be restored.
export function legacy(hash) {
  const data=JSON.parse(decodeURIComponent(hash.slice(1)))
  const byName=name=>clubs.find(t=>t.name===name)?.id
  if(data.groups.length!==4 || data.groups.some(g=>g.length!==20)) throw Error('Gruppen')
  const groups=[0,2,3,1].map(i=>data.groups[i].map(byName))
  if(!eligible(groups.flat(),clubs)) throw Error('Teilnehmer')
  return {groups,fan:byName(data.fan)??groups[0][0],choices:{},flags:7,extra:[],road:false,manual:true}
}

