'use client'
import {useEffect,useRef,useState} from 'react'
import {colors, directions} from './model.mjs'
import {logo} from './field'
import {staffelBoundaries} from './boundaries.mjs'

let library
function leaflet(){
  if(window.L) return Promise.resolve(window.L)
  if(library) return library
  library=new Promise((resolve,reject)=>{
    if(!document.querySelector('link[data-tandem-leaflet]')){
      const css=document.createElement('link')
      css.rel='stylesheet'
      css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      css.dataset.tandemLeaflet='1'
      document.head.append(css)
    }
    const existing=document.querySelector('script[data-tandem-leaflet]')
    const script=existing || document.createElement('script')
    script.addEventListener('load',()=>resolve(window.L),{once:true})
    script.addEventListener('error',()=>{script.remove();library=null;reject(Error('Karte'))},{once:true})
    if(!existing){
      script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.dataset.tandemLeaflet='1'
      document.head.append(script)
    }
  })
  return library
}

const point=t=>[t.lat,t.lon]
function badge(team,k,active,size) {
  const box=document.createElement('span')
  box.className='kc-marker'+(active?' kc-marker-active':'')
  box.style.setProperty('--club',colors[k])
  box.style.setProperty('--badge',size+'px')
  const img=document.createElement('img')
  img.src=logo(team)
  img.alt=''
  img.referrerPolicy='no-referrer'
  img.onerror=()=>{box.textContent=team.name.replace(/[^A-ZÄÖÜ0-9]/g,'').slice(0,3)||'•'}
  box.append(img)
  return box
}

// Place colliding badges close to their stadium points. The leader always
// terminates at the original location, including for different tenants.
function spread(points,original,size,L) {
  for(let n=0;n<80;n++){
    let changed=false
    for(let i=0;i<points.length;i++){
      const p=points[i]
      for(let j=0;j<i;j++){
        const q=points[j]
        const d=p.distanceTo(q)
        if(d>size-.25) continue
        const shift=d<.01 ? L.point(size/2,0) : p.subtract(q).multiplyBy((size-d)/(2*d))
        points[i]=p.add(shift)
        points[j]=q.subtract(shift)
        changed=true
        break
      }
    }
    if(!changed) break
    if(n<35) points.forEach((v,i)=>{points[i]=v.add(original[i].subtract(v).multiplyBy(.025))})
  }
}

export default function LeagueMap({teams,groups,filter,fan,lines,onChoose}){
  const element=useRef(null), api=useRef(null), choose=useRef(onChoose)
  const [boundaries,setBoundaries]=useState(true)
  const [ready,setReady]=useState(false),[error,setError]=useState(false),[attempt,setAttempt]=useState(0)
  useEffect(()=>{choose.current=onChoose},[onChoose])
  useEffect(()=>{
    let live=true, instance
    leaflet().then(L=>{
      if(!live) return
      instance=L.map(element.current,{scrollWheelZoom:false,zoomSnap:.25,zoomDelta:.75,
        minZoom:4,maxZoom:17,attributionControl:true,preferCanvas:false})
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
        maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(instance)
      api.current={L,map:instance}
      setReady(true)
    }).catch(()=>{if(live) setError(true)})
    return ()=>{live=false;instance?.remove();api.current=null}
  },[attempt])
  useEffect(()=>{
    if(!ready || !api.current) return
    const {map,L}=api.current
    const show=groups.flatMap((g,k)=>filter===-1 || filter===k ? g.map(i=>({team:teams[i],k})) : [])
    const coords=show.map(({team})=>point(team))
    const layer=L.layerGroup().addTo(map)
    const borders=boundaries&&filter===-1&&!lines?staffelBoundaries(groups,teams):[]
    const draw=()=>{
      if(api.current?.map!==map) return
      layer.clearLayers()
      if(borders.length){
        // A pale halo makes the dashed divider visible on both roads and water.
        L.polyline(borders,{color:'#fff',opacity:.8,weight:4,interactive:false}).addTo(layer)
        L.polyline(borders,{color:'#39464d',opacity:.7,weight:1.75,dashArray:'6 5',interactive:false}).addTo(layer)
      }
      const small=map.getSize().x<500
      const size=map.getZoom()>=8 || filter!==-1 ? 32 : small?24:28
      const original=coords.map(c=>map.latLngToLayerPoint(c))
      const points=original.slice()
      spread(points,original,size+2,L)
      show.forEach(({team,k},i)=>{
        const pos=map.layerPointToLatLng(points[i])
        if(lines && team.id!==fan && team.path!==teams[fan].path){
          L.polyline([point(teams[fan]),coords[i]],{
            color:colors[k],opacity:.7,weight:1.75,interactive:false,dashArray:'6 4'
          }).addTo(layer)
        }
        if(points[i].distanceTo(original[i])>4) L.polyline([coords[i],pos],{
          color:'#313b43',opacity:.68,weight:1.3,interactive:false
        }).addTo(layer)
        const label=team.name+' · '+team.stadium+' · '+directions[k]
        const node=badge(team,k,team.id===fan,size)
        const marker=L.marker(pos,{title:label,alt:team.name,riseOnHover:true,zIndexOffset:team.id===fan?900:0,
          icon:L.divIcon({className:'kc-pin',html:node,iconSize:[size,size],iconAnchor:[size/2,size/2]})})
          .on('click',()=>choose.current(team.id)).addTo(layer)
        marker.getElement()?.setAttribute('aria-label',label)
        const tooltip=document.createElement('span')
        tooltip.textContent=team.name
        marker.bindTooltip(tooltip,{direction:'top',offset:[0,-size/2]})
      })
    }
    const fit=()=>{
      if(api.current?.map!==map) return
      map.invalidateSize({animate:false})
      const padding=map.getSize().x<500?34:45
      map.fitBounds(coords,{padding:[padding,padding],maxZoom:12,animate:false})
      draw()
    }
    api.current.fit=fit
    const key=(lines?'trips:':'clubs:')+coords.map(c=>c.join(',')).join('|')
    if(api.current.bounds===key){
      const selected=point(teams[fan])
      if(!map.getBounds().contains(selected)) map.panTo(selected,{animate:false})
      draw()
    }else{
      api.current.bounds=key
      fit()
    }
    map.on('zoomend',draw)
    const observer=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      if(width!==map.getSize().x || height!==map.getSize().y) fit()
    })
    observer.observe(element.current)
    return ()=>{observer.disconnect();map.off('zoomend',draw);map.removeLayer(layer)}
  },[teams,groups,filter,fan,lines,ready,boundaries])
  return <>
  <div className="kc-map-wrap">
    <div ref={element} className="kc-map" role="region" aria-label="Deutschlandkarte mit Vereinswappen"/>
    {error?<div className="kc-map-error">Die Karte konnte nicht geladen werden. Die Staffellisten bleiben verfügbar.
      <button onClick={()=>{setError(false);setAttempt(n=>n+1)}}>Erneut versuchen</button></div>:
      !ready?<div className="kc-map-error">Karte wird geladen …</div>:
      <button className="kc-fit" onClick={()=>api.current?.fit?.()} title="Alle sichtbaren Vereine zeigen">Übersicht</button>}
  </div>
  {!lines&&filter===-1&&<div className="kc-boundaries">
    <label><input type="checkbox" checked={boundaries} onChange={e=>setBoundaries(e.target.checked)}/> Staffelgrenzen</label>
    {boundaries&&<span>Grobe Orientierung nach Stadionlage, keine offiziellen Grenzen.</span>}
  </div>}
  </>
}

