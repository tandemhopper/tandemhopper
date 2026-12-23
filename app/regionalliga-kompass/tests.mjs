// Run with node --test app/regionalliga-kompass/tests.mjs
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {counts,decode,derbyPairs,eligible,encode,exchange,groundKey,inspect,
  isStarter,matrix,numeric,optimise,parseGrounds,quotas,trips} from './model.mjs'

const read=name=>JSON.parse(readFileSync(new URL('./data/'+name+'.json',import.meta.url)))
const grounds=read('grounds'), leagues=read('leagues'), road=read('roads')
const teams=read('teams').map((t,i)=>({...t,...grounds[i][0]}))
const ids=teams.filter(isStarter).map(t=>t.id).sort(numeric)
const km=matrix(ids,teams,road.distances)
const result=optimise(ids,teams,km,derbyPairs)

test('Complete catalogue and contiguous ranks per league',()=>{
  assert.equal(teams.length,351)
  assert.equal(leagues.length,20)
  assert.equal(grounds.length,teams.length)
  assert.equal(grounds.flat().length,432)
  assert.equal(grounds.filter(r=>r.length>1).length,80)
  for(const [i,t] of teams.entries()){
    assert.equal(t.id,i)
    assert.ok(t.name && t.crest && leagues[t.league] && t.area>=6 && t.area<20)
    assert.ok(Number.isInteger(t.points) && Number.isInteger(t.played))
    for(const place of grounds[i]){
      assert.ok(place.lat>47 && place.lat<55.2 && place.lon>5.5 && place.lon<15.2)
      assert.ok(place.path && place.stadium)
    }
  }
  leagues.forEach((league,i)=>{
    const rows=teams.filter(t=>t.league===i)
    assert.deepEqual(rows.map(t=>t.rank).sort(numeric),rows.map((_,j)=>j+1))
  })
  assert.equal(teams[102].name,'SSV Jeddeloh II')
  assert.ok(!teams[102].reserve)
  assert.match(teams[19].stadium,/Wilhelm-Langrehr/)
  assert.equal(grounds[19].length,3)
})

test('All current leaders and the four clubs in positions 17 to 20',()=>{
  assert.deepEqual(ids,road.ids)
  assert.deepEqual(counts(ids,teams,leagues),quotas)
  for(const [i,n] of quotas.entries()){
    const ranks=ids.filter(j=>teams[j].league===i).map(j=>teams[j].rank).sort(numeric)
    assert.deepEqual(ranks,Array.from({length:n},(_,k)=>k+(i===0?17:1)))
  }
  assert.ok(eligible(ids,teams))
  for(const field of [ids.slice(1),[18,...ids.slice(1)],[219,...ids.slice(1)],[178,...ids.slice(1)]]){
    assert.ok(!eligible(field,teams))
  }
})

test('Directed routes, ground sharing and deterministic groups',()=>{
  assert.deepEqual(result,optimise(ids,teams,km,derbyPairs))
  assert.deepEqual(result.map(g=>g.length),[20,20,20,20])
  assert.deepEqual(result.flat().sort(numeric),ids)
  const report=inspect(result,teams,derbyPairs)
  assert.ok(Math.max(...report.seconds)<=7)
  assert.equal(report.split.length,0)
  assert.equal(report.apart.length,0)
  assert.equal(report.active.length,12)
  for(const g of result) for(const a of g){
    const schedule=trips(g,a,km)
    assert.equal(schedule.length,19)
    for(const r of schedule){
      assert.ok(r.id!==a && Number.isFinite(r.total))
      assert.equal(r.total,km[a][r.id]+km[r.id][a])
    }
  }
  assert.equal(km[75][80],0)
  assert.equal(km[81][83],0)
  const other=trips(result[report.membership[75]],75,km).map(t=>teams[t.id].path)
  assert.equal(new Set(other.filter(x=>x!==teams[75].path)).size,17)
  assert.throws(()=>matrix(ids,teams,road.distances.slice(1)))
  assert.throws(()=>matrix(ids,teams,road.distances.map(r=>r.map(()=>null))))
})

test('Full objective for all 2,400 possible exchanges',()=>{
  function score(groups){
    const {seconds,split,apart}=inspect(groups,teams,derbyPairs)
    let sum=seconds.reduce((n,k)=>n+Math.max(0,k-7)*6000,0)+apart.length*850
    for(const z of split) sum+=4000*(groups.filter(g=>g.some(i=>teams[i].area===z)).length-2)
    for(const g of groups) for(const a of g) for(const b of g) if(a<b) sum+=(km[a][b]+km[b][a])/2
    return sum
  }
  let checks=0
  const best=score(result)
  for(let i=0;i<4;i++) for(let j=i+1;j<4;j++) for(const a of result[i]) for(const b of result[j]){
    assert.ok(score(exchange(result,a,b))>=best-1e-5)
    checks++
  }
  assert.equal(checks,2400)
})

test('Validated road input and scenario link round trip',()=>{
  const edited=exchange(result,21,19)
  assert.ok(inspect(edited,teams,derbyPairs).apart.length>0)
  const scenario={groups:edited,fan:21,choices:{19:2},flags:5,extra:[[19,94]],road:true,manual:true,up:[36]}
  const code=encode(scenario)
  assert.deepEqual(decode(code,teams,grounds),scenario)
  for(const raw of ['x',code.slice(2),code.replace('0j2','0j9'),code+'...','a'.repeat(650)]){
    assert.throws(()=>decode(raw,teams,grounds))
  }
  const key=groundKey(ids,scenario.choices)
  assert.equal(parseGrounds(key,grounds)[3],grounds[19][2])
  assert.throws(()=>parseGrounds('...',grounds))
  assert.throws(()=>parseGrounds('000'.repeat(80),grounds))
  assert.throws(()=>parseGrounds(groundKey(ids,{19:9}),grounds))
})

test('All 14 Oberligen, every combination of preferences',()=>{
  const newcomers=teams.filter(t=>t.league>5 && t.rank===1).map(t=>t.id)
  const next=ids.slice(14).concat(newcomers)
  for(let flags=0;flags<=7;flags++){
    const groups=optimise(next,teams,matrix(next,teams),derbyPairs,flags)
    assert.deepEqual(groups.map(g=>g.length),[20,20,20,20])
    assert.deepEqual(groups.flat().sort(numeric),next.slice().sort(numeric))
  }
})


test('Staffel boundaries separate different groups and adapt to the selected stadiums',async()=>{
  const {staffelBoundaries}=await import('./boundaries.mjs')
  const locations=[{lat:51,lon:7},{lat:51,lon:9},{lat:53,lon:9}]
  assert.equal(staffelBoundaries([[0,1,2]],locations).length,0)
  const simple=staffelBoundaries([[0],[1]],locations)
  assert.equal(simple.length,1)
  assert.ok(simple[0].every(p=>Math.abs(p[1]-8)<1e-8))
  assert.ok(staffelBoundaries([[0],[1,2]],locations).length>=1)
  const actual=staffelBoundaries(result,teams)
  assert.ok(actual.length>4)
  assert.ok(actual.flat(2).every(Number.isFinite))
  const changed=exchange(result,result[0][0],result[1][0])
  assert.notDeepEqual(staffelBoundaries(changed,teams),actual)
})
