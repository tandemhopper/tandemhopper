import {leagueSeason} from './leagueSeason'
import {guideFields} from '../../lib/guideFields'
import curacao from '../../lib/curacaoContent.json'
import bonaire from '../../lib/bonaireContent.json'
import tanzania from '../../lib/tanzaniaContent.json'

// Cross-year seasons such as 2026/27 must keep their full label.
const fields=leagueSeason.fields.map(field=>field.name!=='history'?field:{
  ...field,of:field.of.map(member=>({...member,fields:member.fields.map(f=>f.name!=='year'?f:
    {name:'year',type:'string',title:'Saison (z. B. 2026/27)',validation:r=>r.required()})}))
})
function editorialGuide(name,title,base){
  const fixed={sortable:false,disableActions:['add','remove','duplicate','copy']}
  const groups=[...new Set(guideFields(base).map(row=>row.group))]
  const chapterFields=groups.map((label,i)=>({name:'chapter'+i,title:label}))
  return {name,title,type:'document',preview:{prepare:()=>({title})},
    initialValue:()=>({
      leagueSeason:{...base.leagueSeason,_type:'object',history:base.leagueSeason.history.map((h,i)=>({
        ...h,_type:'leagueSeasonYear',_key:'year'+i,year:String(h.year)
      }))},
      ...Object.fromEntries(groups.map((label,i)=>['chapter'+i,guideFields(base).filter(row=>row.group===label).map((row,j)=>({...row,_key:'text'+j,_type:'guideText'}))])),
      photos:Object.entries(base.photos).map(([slot,p])=>({_key:'p'+slot,_type:'guidePhoto',slot,alt:p.alt,caption:p.caption,locked:!!p.credit}))
    }),
    fields:[
      {name:'leagueSeason',type:'object',title:'Saisonkalender',fields},
      ...chapterFields.map(field=>({...field,type:'array',options:fixed,of:[{
        name:'guideText',type:'object',fields:[
          {name:'group',title:'Kapitel',type:'string',readOnly:true},
          {name:'path',title:'Position',type:'string',readOnly:true,hidden:true},
          {name:'value',title:'Inhalt',type:'text',rows:5,validation:r=>r.required().custom((v,c)=>
            /\.(url|href)$/.test(c.parent?.path||'')&&!/^(https?:\/\/|\/(?!\/)|#)/i.test(v||'')?'Bitte einen gültigen Link eintragen.':true)}
        ],preview:{select:{title:'value',subtitle:'group'}}
      }]})),
      {name:'photos',type:'array',title:'Bilder',description:'Ohne neues Foto bleibt das bisherige Bild erhalten. Bilder mit festem Lizenznachweis sind vom Austausch ausgenommen.',options:fixed,of:[{
        name:'guidePhoto',type:'object',fields:[
          {name:'slot',type:'string',title:'Position',readOnly:true},
          {name:'locked',type:'boolean',hidden:true,readOnly:true},
          {name:'image',type:'image',title:'Neues Foto',hidden:({parent})=>!!parent?.locked},
          {name:'alt',type:'string',title:'Bildbeschreibung'},
          {name:'caption',type:'text',rows:2,title:'Bildunterschrift'}
        ],preview:{select:{title:'alt',subtitle:'slot',media:'image'}}
      }]}
    ]}
}
export const editorialGuides=[
  editorialGuide('curacaoEditorialSettings','Curaçao',curacao),
  editorialGuide('bonaireEditorialSettings','Bonaire',bonaire),
  editorialGuide('tanzaniaEditorialSettings','Tansania',tanzania)
]
