// Nearest-stadium separation in a local planar approximation. These lines
// describe a scenario, not administrative borders or actual league territories.
const scale=Math.cos(51*Math.PI/180)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
const epsilon=1e-8

export function staffelBoundaries(groups,teams) {
  const sites=[]
  groups.forEach((group,k)=>group.forEach(id=>{
    const {lat,lon}=teams[id]
    if(Number.isFinite(lat)&&Number.isFinite(lon))
      sites.push({k,p:[lon*scale,lat]})
  }))
  if(sites.length<2)return []
  const xs=sites.map(s=>s.p[0]),ys=sites.map(s=>s.p[1])
  const pad=.45
  const xmin=Math.min(...xs)-pad,xmax=Math.max(...xs)+pad
  const ymin=Math.min(...ys)-pad,ymax=Math.max(...ys)+pad
  const edges=[]
  for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length;j++){
    const a=sites[i],b=sites[j]
    if(a.k===b.k)continue
    const delta=b.p.map((x,k)=>x-a.p[k]),len=Math.hypot(...delta)
    if(len<epsilon)continue
    const mid=a.p.map((x,k)=>(x+b.p[k])/2)
    const dir=[-delta[1]/len,delta[0]/len]
    let lo=-Infinity,hi=Infinity
    // Intersect the bisector with the bounding area and all nearest-site
    // half planes. No edge is drawn between teams in the same division.
    function clip(normal,limit){
      const offset=limit-dot(normal,mid),slope=dot(normal,dir)
      if(Math.abs(slope)<epsilon)return offset>=-epsilon
      const t=offset/slope
      if(slope>0)hi=Math.min(hi,t)
      else lo=Math.max(lo,t)
      return hi-lo>epsilon
    }
    if(!clip([1,0],xmax)||!clip([-1,0],-xmin)||!clip([0,1],ymax)||!clip([0,-1],-ymin))continue
    let visible=true
    for(const c of sites){
      if(c===a||c===b)continue
      const normal=c.p.map((x,k)=>2*(x-a.p[k]))
      if(!clip(normal,dot(c.p,c.p)-dot(a.p,a.p))){visible=false;break}
    }
    if(visible && hi-lo>epsilon){
      edges.push([lo,hi].map(t=>[mid[1]+t*dir[1],(mid[0]+t*dir[0])/scale]))
    }
  }
  return edges
}
