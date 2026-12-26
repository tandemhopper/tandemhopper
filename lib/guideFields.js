// Only expose editorial values, never IDs, block kinds or layout controls.
export function guideFields(guide){
  const entries=[]
  function visit(value,path){
    const key=path.at(-1)
    if(typeof value==='string'){
      if(!value.trim())return
      if(['id','kind','photo','image','anchor','n','afterPhoto'].includes(key))return
      if(path[0]==='highlights' && !['1','2','3'].includes(key))return
      entries.push({path:path.join('.'),value,group:path[0]==='sections'?guide.sections[path[1]].label:
        ({deck:'Einstieg',intro:'Einstieg',highlights:'Kurzinfos',sources:'Quellen',relatedStory:'Spielbericht'})[path[0]]})
    }else if(value && typeof value==='object' && !['photos','leagueSeason'].includes(key)){
      for(const [k,v] of Object.entries(value))visit(v,[...path,k])
    }
  }
  visit(guide,[])
  return entries
}

export function mergeGuide(base,doc){
  if(!doc)return base
  const guide=structuredClone(base)
  const fields=new Map(guideFields(base).map(row=>[row.path,row]))
  for(const entry of doc.copy||[]){
    if(!fields.has(entry.path)||typeof entry.value!=='string')continue
    const keys=entry.path.split('.')
    const last=keys.pop()
    if(['href','url'].includes(last)&&! /^(https?:\/\/|\/(?!\/)|#)/i.test(entry.value))continue
    keys.reduce((obj,k)=>obj[k],guide)[last]=entry.value
  }
  for(const item of doc.photos||[]){
    if(!Object.hasOwn(guide.photos,item.slot))continue
    const photo=guide.photos[item.slot]
    if(item.url&&!photo.credit){
      photo.url=item.url
      photo.width=item.dimensions?.width
      photo.height=item.dimensions?.height
    }
    photo.alt=item.alt??photo.alt
    photo.caption=item.caption??photo.caption
  }
  if(doc.leagueSeason)guide.leagueSeason=doc.leagueSeason
  return guide
}
