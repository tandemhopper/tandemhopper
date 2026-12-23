// IDs refer to clubs, never to a position in the live table. Do not reuse IDs.
export const quotas = [4,16,14,17,14,15]
export const regions = ['3. Liga','West','Nordost','Südwest','Bayern','Nord']
export const directions = ['Nord','West','Ost','Süd']
export const colors = ['#0057cc','#bd3a09','#8126b2','#007a3d']
export const derbyPairs = [
  [1,2],[0,18],[21,32],[31,35],[38,46],[44,50],[39,48],[42,48],
  [39,42],[62,64],[75,80],[81,83],[77,92],[97,101],[94,102],[9,56]
]
export const numeric = (a,b) => a-b
export const isStarter = t => t.league === 0 ? t.rank >= 17 && t.rank <= 20 : t.league < 6 && t.rank <= quotas[t.league]
export function counts(ids,teams,leagues) {
  return regions.map((_,i)=>ids.filter(id=>leagues[teams[id].league].region===i).length)
}
export function eligible(ids, teams) {
  return ids.length === 80 && new Set(ids).size === 80 &&
    ids.every(i=>Number.isInteger(i) && teams[i] && !teams[i].third && !ids.includes(teams[i].parent))
}
export function distance(a,b) {
  if (a.path && a.path === b.path) return 0
  const rad=Math.PI/180
  const h=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2
  return 12742*Math.asin(Math.sqrt(h))
}

// Always one distance basis for the entire field. Distances are directed.
export function matrix(ids, teams, road) {
  if (road && (road.length !== ids.length || road.some((row,i)=>
    row.length!==ids.length || row.some((value,j)=>!Number.isInteger(value) || value<0 ||
      value>25000 || (i===j && value!==0) || value/10+2 < distance(teams[ids[i]],teams[ids[j]]))))) {
    throw Error('Fehlerhafte Streckenmatrix')
  }
  const km=[]
  ids.forEach((a,i)=>{
    km[a]=[]
    ids.forEach((b,j)=>{
      km[a][b]=teams[a].path===teams[b].path ? 0 : road ? road[i][j]/10 : distance(teams[a],teams[b])
    })
  })
  return km
}

export function inspect(groups, teams, pairs) {
  const membership=[], territories=new Map()
  const seconds=groups.map((g,k)=>{
    let n=0
    for(const id of g){
      const team=teams[id]
      if(team.reserve) n++
      membership[id]=k
      if(!territories.has(team.area)) territories.set(team.area,new Set())
      territories.get(team.area).add(k)
    }
    return n
  })
  const split=[...territories].filter(([,groups])=>groups.size>2).map(([id])=>id)
  const active=pairs.filter(([a,b])=>membership[a]!=null && membership[b]!=null)
  const apart=active.filter(([a,b])=>membership[a]!==membership[b])
  return {membership,seconds,split,active,apart}
}
export function trips(group, home, km) {
  return group.filter(id=>id!==home).map(id=>({
    id, out:km[home][id], back:km[id][home], total:km[home][id]+km[id][home]
  })).sort((a,b)=>a.total-b.total || a.id-b.id)
}
export function exchange(groups,a,b) {
  return groups.map(g=>g.map(t=>t===a?b:t===b?a:t))
}

// Enumerate labels by the positions of all four centroids, independent of seed orientation.
function label(groups,teams) {
  const centers=groups.map(group=>group.reduce(([x,y],id)=>[x+teams[id].lon*.63,y+teams[id].lat],[0,0]))
  let best=-Infinity, order
  for(const n of [0,1,2,3]) for(const w of [0,1,2,3]) for(const e of [0,1,2,3]){
    if(w===e || w===n || e===n) continue
    const s=6-n-w-e
    const score=centers[n][1]-centers[s][1]+centers[e][0]-centers[w][0]
    if(score>best){best=score;order=[n,w,e,s]}
  }
  return order.map(g=>groups[g].slice().sort(numeric))
}

// Minimise Σ mean km for unordered pairs in the same division, plus soft constraints.
// A separated derby costs 850, every reserve over 7 costs 6000, every extra
// division of one territory over 2 costs 4000, all expressed in pair-kilometres.
// Twelve balanced geometric starts; choose the steepest improving exchange.
// The maintained sums make an individual exchange test O(1).
export function optimise(ids, teams, km, pairs, flags=7) {
  if (!eligible(ids,teams)) throw Error('Ungültiges Teilnehmerfeld')
  const cost=[], area=[], second=[]
  for(const i of ids){
    area[i]=teams[i].area
    second[i]=teams[i].reserve ? 1 : 0
    cost[i]=[]
    for(const j of ids) cost[i][j]=(km[i][j]+km[j][i])/2
  }
  if(flags&1) for(const [a,b] of pairs){
    if(cost[a] && cost[b]){cost[a][b]-=850;cost[b][a]-=850}
  }
  const reservePenalty=n=>(flags&2) ? Math.max(0,n-7)*6000 : 0
  const areaPenalty=n=>(flags&4) ? Math.max(0,n-2)*4000 : 0
  let winner, minimum=Infinity
  for(let seed=0;seed<12;seed++){
    const angle=Math.PI*seed/12, cos=Math.cos(angle), sin=Math.sin(angle)
    const x=[], y=[]
    for(const i of ids){
      const dx=teams[i].lon*.63, dy=teams[i].lat
      x[i]=dx*cos+dy*sin
      y[i]=dy*cos-dx*sin
    }
    const row=ids.slice().sort((i,j)=>x[i]-x[j] || i-j)
    const groups=[row.slice(0,40),row.slice(40)].flatMap(half=>{
      half.sort((i,j)=>y[i]-y[j] || i-j)
      return [half.slice(0,20),half.slice(20)]
    })
    const qty=Array.from({length:20},()=>[0,0,0,0])
    const reserves=[0,0,0,0], sums=[]
    groups.forEach((g,k)=>g.forEach(i=>{qty[area[i]][k]++;reserves[k]+=second[i]}))
    const spans=qty.map(row=>row.filter(Boolean).length)
    for(const i of ids) sums[i]=groups.map(g=>g.reduce((n,j)=>n+cost[i][j],0))
    let score=reserves.reduce((n,v)=>n+reservePenalty(v),0)+spans.reduce((n,v)=>n+areaPenalty(v),0)
    groups.forEach((g,k)=>g.forEach(i=>{score+=sums[i][k]/2}))
    const stretch=(zone,from,to)=>spans[zone]-Number(qty[zone][from]===1)+Number(qty[zone][to]===0)
    const shift=(zone,from,to)=>areaPenalty(stretch(zone,from,to))-areaPenalty(spans[zone])
    for(let iter=0;iter<100;iter++){
      let best=-1e-6, swap
      for(let p=0;p<3;p++) for(let q=p+1;q<4;q++){
        for(const a of groups[p]) for(const b of groups[q]){
          const d=second[b]-second[a]
          let delta=sums[a][q]+sums[b][p]-sums[a][p]-sums[b][q]-2*cost[a][b]
          if(d) delta+=reservePenalty(reserves[p]+d)+reservePenalty(reserves[q]-d)-reservePenalty(reserves[p])-reservePenalty(reserves[q])
          if(area[a]!==area[b]) delta+=shift(area[a],p,q)+shift(area[b],q,p)
          if(delta<best){best=delta;swap=[p,q,a,b]}
        }
      }
      if(!swap) break
      const [p,q,a,b]=swap
      groups[p][groups[p].indexOf(a)]=b
      groups[q][groups[q].indexOf(b)]=a
      score+=best
      reserves[p]+=second[b]-second[a]
      reserves[q]+=second[a]-second[b]
      if(area[a]!==area[b]){
        spans[area[a]]=stretch(area[a],p,q)
        spans[area[b]]=stretch(area[b],q,p)
        qty[area[a]][p]--;qty[area[a]][q]++
        qty[area[b]][q]--;qty[area[b]][p]++
      }
      for(const i of ids){
        const diff=cost[i][b]-cost[i][a]
        sums[i][p]+=diff
        sums[i][q]-=diff
      }
    }
    if(score<minimum-1e-6){minimum=score;winner=groups}
  }
  return label(winner,teams)
}

// Format 1. Two base-36 characters per permanent team ID. A third denotes the ground.
const code=n=>n.toString(36).padStart(2,'0')
const read=s=>parseInt(s,36)
export const groundKey=(ids,choices)=>ids.map(i=>code(i)+(choices[i]||0)).join('')
export function parseGrounds(key,grounds){
  if(typeof key!=='string' || !/^[0-9a-z]{240}$/.test(key)) throw Error('Spielorte')
  let last=-1
  return key.match(/.../g).map(s=>{
    const i=read(s.slice(0,2))
    const place=grounds[i]?.[+s[2]]
    if(i<=last || !place) throw Error('Ungültiger Spielort')
    last=i
    return place
  })
}
export function encode({groups,fan,choices,flags,extra,road,manual,up=[]}) {
  const ids=groups.flat()
  const grounds=ids.filter(i=>choices[i]).map(i=>code(i)+choices[i]).join('')
  return ['2',ids.map(code).join(''),code(fan),grounds,flags,extra.flat().map(code).join(''),Number(road),Number(manual),up.map(code).join('')].join('.')
}
export function decode(raw,teams,grounds) {
  if(typeof raw!=='string' || raw.length>600 || /[^.a-z0-9]/.test(raw)) throw Error('Link')
  const parts=raw.split('.')
  const [v,s,f,p,options,d,r,m,u]=parts
  if(parts.length!==9 || u.length>8 || u.length%2 || !['1','2'].includes(v) || s.length!==160 || f.length!==2 || p.length%3 ||
    !/^[0-7]$/.test(options) || d.length%4 || d.length>80 || !/^[01]$/.test(r) || !/^[01]$/.test(m)) throw Error('Format')
  const ids=s.match(/../g).map(read),fan=read(f)
  if(!eligible(ids,teams) || !ids.includes(fan)) throw Error('Teilnehmer')
  const groups=[0,20,40,60].map(i=>ids.slice(i,i+20))
  const choices={}
  for(const entry of p.match(/.../g)||[]){
    const id=read(entry.slice(0,2)), g=+entry[2]
    if(!ids.includes(id) || choices[id] || !grounds[id][g]) throw Error('Stadion')
    choices[id]=g
  }
  // Four reserve pitches were listed first in the original preview.
  if(v==='1') for(const id of [211,215,244,327]) if(ids.includes(id)){
    choices[id]=choices[id]?0:1
  }
  const extra=[]
  for(const entry of d.match(/..../g)||[]){
    const a=read(entry.slice(0,2)), b=read(entry.slice(2))
    if(a===b || !ids.includes(a) || !ids.includes(b) ||
      [...derbyPairs,...extra].some(pair=>pair.includes(a)&&pair.includes(b))) throw Error('Paarung')
    extra.push([a,b])
  }
  const up=(u.match(/../g)||[]).map(read)
  if(new Set(up).size!==up.length || up.some(i=>ids.includes(i) || !(teams[i]?.league>=1 && teams[i].league<=5))) throw Error('Aufstieg')
  return {groups,up,fan,choices,flags:+options,extra,road:r==='1',manual:m==='1'}
}

