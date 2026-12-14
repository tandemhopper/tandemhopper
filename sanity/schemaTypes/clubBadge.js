import {defineField,defineType,defineArrayMember} from 'sanity'

export const clubBadge=defineType({
 name:'clubBadge',
 title:'Vereinswappen',
 type:'document',
 fields:[
  defineField({name:'name',title:'Vereinsname',description:'Name wie im Spielkalender. Ein Wappen pro Verein, nicht pro Spiel.',type:'string',validation:r=>r.required()}),
  defineField({name:'aliases',title:'Weitere Schreibweisen (optional)',description:'Nur eindeutige Schreibweisen desselben Vereins, z. B. DVS’33 Ermelo und DVS 33 Ermelo.',type:'array',of:[defineArrayMember({type:'string'})],options:{layout:'tags'}}),
  defineField({name:'badge',title:'Vereinswappen',description:'Möglichst transparentes PNG oder SVG aus einer verlässlichen Quelle.',type:'image',validation:r=>r.required().assetRequired()}),
  defineField({name:'source',title:'Quelle (offizielle Vereinsseite oder verlässlicher Nachweis)',type:'url',validation:r=>r.required()}),
 ],
 preview:{select:{title:'name',media:'badge'}},
 orderings:[{title:'Vereinsname A–Z',name:'nameAsc',by:[{field:'name',direction:'asc'}]}]
})
