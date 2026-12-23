import {colors,directions,trips} from './model.mjs'
import {staffelBoundaries} from './boundaries.mjs'
import {tableDate} from './field'

// A self-contained, map-like share graphic: no remote tiles, logos, fonts
// or other cross-origin images are needed to export the current scenario.
export function createScenarioImage(teams,result){
  const canvas=document.createElement('canvas')
  canvas.width=1800;canvas.height=1700
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error('PNG')
  const {groups,fan,km,road,manual}=result
  const rows=groups.map(g=>g.map(id=>teams[id]).sort((a,b)=>a.name.localeCompare(b.name,'de')))
  const all=rows.flat()
  const color='#171c20'
  function rect(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
  function write(text,x,y,size=22,fill=color,weight='400',max=Infinity){
    ctx.fillStyle=fill;ctx.textBaseline='middle'
    ctx.font=weight+' '+size+'px Arial, sans-serif'
    while(ctx.measureText(text).width>max&&size>12){size--;ctx.font=weight+' '+size+'px Arial, sans-serif'}
    ctx.fillText(text,x,y)
  }
  function line(a,b,stroke,width=1,dash=[]){
    ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=stroke;ctx.lineWidth=width
    ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.setLineDash([])
  }
  rect(0,0,1800,1700,'#f8f6f2');rect(0,0,1800,14,'#b52e25')
  write('TANDEMHOPPER',48,45,24,color,'700')
  write('REGIONALLIGA-KOMPASS',48,102,58,color,'800')
  write('Deine vier Staffeln · Simulation 2028/29 · '+tableDate,50,154,25,'#4e5551','400')
  // Project longitude/latitude uniformly, keeping the correct aspect ratio.
  const cos=Math.cos(51*Math.PI/180)
  const minX=Math.min(...all.map(t=>t.lon*cos))-.52,maxX=Math.max(...all.map(t=>t.lon*cos))+.52
  const minY=Math.min(...all.map(t=>t.lat))-.52,maxY=Math.max(...all.map(t=>t.lat))+.52
  const scale=Math.min(1080/(maxX-minX),635/(maxY-minY))
  const centerX=590,centerY=515
  const project=(lat,lon)=>[centerX+(lon*cos-(minX+maxX)/2)*scale,centerY-(lat-(minY+maxY)/2)*scale]
  rect(48,191,1084,654,'#e8eeed')
  ctx.save();ctx.beginPath();ctx.rect(48,191,1084,654);ctx.clip()
  for(let lon=6;lon<=15;lon+=2)line(project(minY,lon),project(maxY,lon),'#d0d9d8',1,[4,5])
  for(let lat=48;lat<=55;lat+=2)line(project(lat,minX/cos),project(lat,maxX/cos),'#d0d9d8',1,[4,5])
  for(const [a,b] of staffelBoundaries(groups,teams))line(project(...a),project(...b),'#73817d',2,[7,6])
  const pins=rows.flatMap((list,k)=>list.map((t,i)=>{
    const original=project(t.lat,t.lon)
    return {t,k,n:i+1,original,p:[...original]}
  }))
  const minDistance=29
  for(let step=0;step<110;step++){
    let moved=false
    for(let i=0;i<pins.length;i++)for(let j=0;j<i;j++){
      const a=pins[i].p,b=pins[j].p
      let dx=a[0]-b[0],dy=a[1]-b[1],d=Math.hypot(dx,dy)
      if(d>=minDistance)continue
      if(d<.001){dx=1;dy=0;d=1}
      const force=(minDistance-d)/2
      a[0]+=dx/d*force;a[1]+=dy/d*force;b[0]-=dx/d*force;b[1]-=dy/d*force
      moved=true
    }
    if(!moved)break
    for(const {p} of pins){p[0]=Math.max(64,Math.min(1116,p[0]));p[1]=Math.max(208,Math.min(828,p[1]))}
  }
  for(const {original,p} of pins)if(Math.hypot(p[0]-original[0],p[1]-original[1])>5)line(original,p,'#8e9996',1.25)
  for(const {t,k,n,p} of pins){
    ctx.beginPath();ctx.arc(...p,13,0,Math.PI*2);ctx.fillStyle=colors[k];ctx.fill()
    ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()
    if(t.id===fan){ctx.beginPath();ctx.arc(...p,16,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke()}
    ctx.textAlign='center';write(String(n),p[0],p[1]+.5,13,'#fff','700');ctx.textAlign='left'
  }
  ctx.restore()
  write('N ↑',67,214,21,color,'700')
  write('Stadionstandorte · schematisch',67,818,19,color,'700')
  write('Dein Verein',1170,223,21,'#606763','700')
  write(teams[fan].name,1170,266,37,color,'700',580)
  const k=groups.findIndex(g=>g.includes(fan))
  write('Staffel '+directions[k],1170,311,28,colors[k],'700')
  const sum=trips(groups[k],fan,km).reduce((n,t)=>n+t.total,0)
  write(Math.round(sum).toLocaleString('de-DE')+' km',1170,383,50,color,'700')
  write('19 Auswärtsspiele · hin und zurück',1170,429,22,'#4e5551')
  write(road?'Straßenkilometer · OSRM':'Luftlinie',1170,460,20,'#4e5551')
  directions.forEach((name,i)=>{
    rect(1170,514+i*57,27,27,colors[i])
    write(name+' · 20 Teams',1213,528+i*57,25,color,'700')
  })
  write(manual?'Manuell angepasstes Szenario':'Berechnetes Szenario',1170,769,21,color,'700')
  write('Keine offiziellen Staffelgrenzen.',1170,805,20,'#4e5551')
  const gap=15,w=(1704-3*gap)/4
  rows.forEach((list,k)=>{
    const x=48+k*(w+gap), y=874
    rect(x,y,w,52,colors[k]);write(directions[k].toUpperCase(),x+15,y+26,26,'#fff','700')
    list.forEach((t,i)=>{
      const yy=y+52+i*33
      rect(x,yy,w,33,i%2===0?'#fff':'#efefeb')
      write(String(i+1).padStart(2,'0'),x+10,yy+16.5,18,colors[k],'700')
      write(t.name,x+45,yy+16.5,21,color,'600',w-57)
    })
  })
  rect(0,1625,1800,75,color)
  write('tandemhopper.de/regionalliga-kompass',48,1653,26,'#fff','700')
  write('Stadiondaten: Europlan'+(road?' · Straßen: OSRM / © OpenStreetMap-Mitwirkende (ODbL)':''),48,1680,17,'#d7dcda')
  const data=canvas.toDataURL('image/png')
  const bytes=Uint8Array.from(atob(data.slice(data.indexOf(',')+1)),c=>c.charCodeAt(0))
  return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
}
