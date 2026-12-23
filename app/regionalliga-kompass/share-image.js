import {colors,directions,trips} from './model.mjs'
import {staffelBoundaries} from './boundaries.mjs'
import {tableDate} from './field'
import germany from './data/germany-outline.json'

// Simplified public-domain outline from Natural Earth, 1:110m admin-0
// countries (Germany feature). https://www.naturalearthdata.com/
const PAPER='#fbfaf7',INK='#101314',RED='#b02a20',COND='"Barlow Condensed","Arial Narrow",Arial,sans-serif',BODY='Inter,Arial,sans-serif'
const WIDTH=1800,HEIGHT=2250

function loadImage(src,timeout=6500){
  return new Promise(resolve=>{
    const img=new Image()
    const done=value=>{clearTimeout(timer);img.onload=null;img.onerror=null;resolve(value)}
    const timer=setTimeout(()=>{done(null);img.src=''},timeout)
    img.onload=()=>done(img.naturalWidth&&img.naturalHeight?img:null)
    img.onerror=()=>done(null)
    img.src=src
  })
}

// Fetch only badges for the current exported scenario, with limited concurrency
// and a time budget; all successful badges are reused for map, card and list.
async function imageAssets(teams){
  const badges=new Map(),deadline=Date.now()+18000
  let next=0
  const queue=teams.slice()
  const workers=Array.from({length:Math.min(12,queue.length)},async()=>{
    while(next<queue.length&&Date.now()<deadline){
      const team=queue[next++]
      const img=await loadImage('/regionalliga-kompass/wappen?id='+team.id+'&v='+encodeURIComponent(team.crest),Math.min(6500,Math.max(100,deadline-Date.now())))
      if(img)badges.set(team.id,img)
    }
  })
  const fonts=document.fonts?Promise.race([
    Promise.allSettled([document.fonts.load('800 90px "Barlow Condensed"'),document.fonts.load('600 22px Inter')]),
    new Promise(resolve=>setTimeout(resolve,2000))
  ]):Promise.resolve()
  const [brand]=await Promise.all([loadImage('/tandem-logo'),fonts,...workers])
  return {brand,badges,missing:teams.length-badges.size}
}

export async function createScenarioImage(teams,result){
  const {groups,fan,km,road,manual}=result
  const rows=groups.map(g=>g.map(id=>teams[id]).sort((a,b)=>a.name.localeCompare(b.name,'de')))
  const all=rows.flat()
  const {brand,badges,missing}=await imageAssets(all.slice().sort((a,b)=>Number(b.id===fan)-Number(a.id===fan)))
  const canvas=document.createElement('canvas')
  canvas.width=WIDTH;canvas.height=HEIGHT
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error('Grafik')

  function rect(x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
  function write(text,x,y,size=22,fill=INK,weight=500,max=Infinity,family=BODY){
    ctx.fillStyle=fill;ctx.textBaseline='middle'
    ctx.font=weight+' '+size+'px '+family
    while(ctx.measureText(text).width>max&&size>12){size--;ctx.font=weight+' '+size+'px '+family}
    ctx.fillText(text,x,y)
    return ctx.measureText(text).width
  }
  function line(a,b,stroke,width=1,dash=[]){
    ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=stroke;ctx.lineWidth=width
    ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.setLineDash([])
  }
  function contain(img,x,y,w,h){
    if(!img)return
    const ratio=Math.min(w/img.naturalWidth,h/img.naturalHeight)
    const iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio
    ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih)
  }
  function fallbackName(team){
    return team.name.replace(/[^\p{Lu}\p{N}]/gu,'').slice(0,3)||'FC'
  }
  function centered(text,x,y,size,fill,weight=700,max=Infinity,family=COND){
    ctx.textAlign='center';write(text,x,y,size,fill,weight,max,family);ctx.textAlign='left'
  }
  function badge(team,x,y,size,fill=INK){
    const img=badges.get(team.id)
    if(img)contain(img,x,y,size,size)
    else centered(fallbackName(team),x+size/2,y+size/2,Math.max(12,Math.round(size*.45)),fill,800,size-2)
  }

  // Masthead: original Tandemhopper signet, brand type and two-tone headline.
  rect(0,0,WIDTH,HEIGHT,PAPER)
  rect(0,0,WIDTH,14,RED)
  if(brand)contain(brand,47,30,96,96)
  const bx=brand?160:48
  write('TANDEMHOPPER',bx,60,55,INK,800,540,COND)
  write('FUSSBALL. FANKULTUR. FERNWEH.',bx+2,100,21,RED,700,535,COND)
  ctx.textAlign='right'
  write('SIMULATION · SAISON 2028/29',1752,58,27,INK,800,525,COND)
  write('Tabellenstand '+tableDate,1752,95,21,'#626262',500,600)
  ctx.textAlign='left'
  line([48,135],[1752,135],'#dad7d1',2)
  const heading=write('REGIONALLIGA',48,188,86,INK,800,1000,COND)
  write('KOMPASS',48+heading+19,188,86,RED,800,WIDTH-96-heading-19,COND)
  write('Vier Staffeln · 80 Vereine · Dein Szenario',50,247,26,'#565956',500,1100)

  // Map layout with genuine simplified country outline; never repeat a
  // proprietary base map in the export or rely on cross-origin map tiles.
  const mx=48,my=290,mw=1100,mh=858
  rect(mx,my,mw,mh,'#e7ecea')
  write('STADIONSTANDORTE',mx+24,my+28,25,INK,800,450,COND)
  ctx.textAlign='right';write('N ↑',mx+mw-24,my+28,23,INK,700,90,COND);ctx.textAlign='left'
  const cos=Math.cos(51*Math.PI/180)
  const outline=germany.coordinates
  const outlinePoints=outline.flat()
  const xs=[...all.map(t=>t.lon*cos),...outlinePoints.map(p=>p[0]*cos)]
  const ys=[...all.map(t=>t.lat),...outlinePoints.map(p=>p[1])]
  const minX=Math.min(...xs)-.24,maxX=Math.max(...xs)+.24,minY=Math.min(...ys)-.18,maxY=Math.max(...ys)+.18
  const scale=Math.min((mw-92)/(maxX-minX),(mh-110)/(maxY-minY))
  const centerX=mx+mw/2,centerY=my+mh/2+2
  const project=(lat,lon)=>[centerX+(lon*cos-(minX+maxX)/2)*scale,centerY-(lat-(minY+maxY)/2)*scale]
  function countryPath(){
    ctx.beginPath()
    for(const ring of outline){
      ring.forEach(([lon,lat],i)=>{const [x,y]=project(lat,lon);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)})
      ctx.closePath()
    }
  }
  ctx.save()
  ctx.beginPath();ctx.rect(mx+1,my+50,mw-2,mh-102);ctx.clip()
  for(let lon=6;lon<=15;lon+=2)line(project(minY,lon),project(maxY,lon),'#d0d9d5',1,[4,7])
  for(let lat=48;lat<=55;lat+=2)line(project(lat,minX/cos),project(lat,maxX/cos),'#d0d9d5',1,[4,7])
  countryPath();ctx.fillStyle='#fcfcf8';ctx.fill();ctx.strokeStyle='#a5afaa';ctx.lineWidth=2.5;ctx.stroke()
  ctx.save();countryPath();ctx.clip()
  for(const [a,b] of staffelBoundaries(groups,teams))line(project(...a),project(...b),'#7a8883',2,[9,8])
  ctx.restore()
  const pins=rows.flatMap((list,k)=>list.map(t=>{const original=project(t.lat,t.lon);return {t,k,original,p:[...original]}}))
  const diameter=43
  // Move colliding pins slightly and connect them back to their stadiums.
  for(let step=0;step<140;step++){
    let moved=false
    for(let i=0;i<pins.length;i++)for(let j=0;j<i;j++){
      const a=pins[i].p,b=pins[j].p
      let dx=a[0]-b[0],dy=a[1]-b[1],d=Math.hypot(dx,dy)
      if(d>=diameter)continue
      if(d<.001){dx=1;dy=0;d=1}
      const force=(diameter-d)/2
      a[0]+=dx/d*force;a[1]+=dy/d*force;b[0]-=dx/d*force;b[1]-=dy/d*force
      moved=true
    }
    if(!moved)break
    for(const {p} of pins){
      p[0]=Math.max(mx+25,Math.min(mx+mw-25,p[0]))
      p[1]=Math.max(my+73,Math.min(my+mh-73,p[1]))
    }
  }
  for(const {original,p} of pins)if(Math.hypot(p[0]-original[0],p[1]-original[1])>5)line(original,p,'#8e9996',1.25)
  for(const {t,k,p} of pins.sort((a,b)=>Number(a.t.id===fan)-Number(b.t.id===fan))){
    ctx.beginPath();ctx.arc(...p,19.5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill()
    ctx.strokeStyle=colors[k];ctx.lineWidth=4;ctx.stroke()
    badge(t,p[0]-14,p[1]-14,28,colors[k])
    if(t.id===fan){ctx.beginPath();ctx.arc(...p,24,0,Math.PI*2);ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.stroke()}
  }
  ctx.restore()
  write('Vereinsembleme · Staffelgrenzen zur Orientierung',mx+24,my+mh-24,20,'#5d655f',600,1020)

  // Dark fan card in the same editorial palette as the website.
  const sx=1170,sw=582,sy=my,sh=mh
  const k=groups.findIndex(g=>g.includes(fan)),team=teams[fan]
  rect(sx,sy,sw,sh,'#161b1f');rect(sx,sy,sw,8,colors[k])
  write('DEIN VEREIN',sx+28,sy+40,25,'#d7dcda',700,510,COND)
  rect(sx+28,sy+68,108,108,'#fff')
  badge(team,sx+40,sy+80,84,colors[k])
  write(team.name,sx+28,sy+221,51,'#fff',800,sw-56,COND)
  rect(sx+28,sy+254,7,36,colors[k])
  write('Staffel '+directions[k],sx+47,sy+272,31,'#fff',700,sw-76,COND)
  line([sx+28,sy+315],[sx+sw-28,sy+315],'#41494b',1.5)
  const sum=trips(groups[k],fan,km).reduce((n,t)=>n+t.total,0)
  write(Math.round(sum).toLocaleString('de-DE')+' km',sx+28,sy+382,86,'#fff',800,sw-56,COND)
  write('19 Auswärtsspiele · hin und zurück',sx+28,sy+442,23,'#d8dcda',500,sw-56)
  write(road?'Straßenkilometer · OSRM':'Luftlinie',sx+28,sy+474,21,'#bfc6c3',500)
  line([sx+28,sy+508],[sx+sw-28,sy+508],'#41494b',1.5)
  directions.forEach((name,i)=>{
    const y=sy+548+i*54
    rect(sx+28,y-15,28,28,colors[i]);write(name+' · 20 Teams',sx+72,y,29,'#fff',700,sw-102,COND)
  })
  write(manual?'Manuell angepasstes Szenario':'Berechnetes Szenario',sx+28,sy+790,24,'#fff',700,sw-56,COND)
  write('Keine offiziellen Staffelgrenzen.',sx+28,sy+820,20,'#bfc6c3',500,sw-56)

  // List cards: crests and names, no ranks implied by the alphabetical order.
  const gap=16,w=(1704-3*gap)/4,y=1174,rowHeight=45,headHeight=63
  rows.forEach((list,k)=>{
    const x=48+k*(w+gap)
    rect(x,y,w,headHeight,colors[k])
    write(directions[k].toUpperCase(),x+17,y+headHeight/2,41,'#fff',800,240,COND)
    ctx.textAlign='right';write('20 TEAMS',x+w-15,y+headHeight/2+2,23,'#fff',700,135,COND);ctx.textAlign='left'
    list.forEach((t,i)=>{
      const yy=y+headHeight+i*rowHeight
      rect(x,yy,w,rowHeight,i%2===0?'#fff':'#f0efeb')
      if(t.id===fan)rect(x,yy,5,rowHeight,colors[k])
      badge(t,x+12,yy+7,31,colors[k])
      write(t.name,x+54,yy+rowHeight/2,22,INK,t.id===fan?700:600,w-65)
    })
  })
  rect(0,2170,WIDTH,80,'#161b1f')
  write('TANDEMHOPPER.DE/REGIONALLIGA-KOMPASS',48,2195,29,'#fff',800,1100,COND)
  write('Wappen & Stadiondaten: Europlan · Länderumriss: Natural Earth'+(road?' · Straßen: OSRM / © OpenStreetMap-Mitwirkende (ODbL)':''),48,2229,17,'#d7dcda',500,1704)
  if(missing){
    ctx.textAlign='right';write(missing+' Wappen nicht verfügbar',1752,2195,19,'#d7dcda',500,450);ctx.textAlign='left'
  }
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!blob)throw Error('Grafik')
  return {url:URL.createObjectURL(blob),missing}
}
