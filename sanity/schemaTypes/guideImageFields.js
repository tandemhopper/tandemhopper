import {defineField} from 'sanity'
// Reusable field definitions, retaining legacy field names and Sanity image values.
export const guideImageFields=()=>[
 defineField({name:'image',title:'Originalfoto',type:'image',options:{hotspot:true},description:'Beim Ticket nur eine bereits vollständig anonymisierte Kopie ohne QR-Code, Namen oder Nummern hochladen.'}),
 defineField({name:'format',title:'Bildformat',type:'string',options:{list:[{title:'Originalformat',value:'original'},{title:'Querformat (16:10)',value:'landscape'},{title:'Panorama (3:1)',value:'panorama'}],layout:'radio'}}),
 defineField({name:'width',title:'Inhaltsbreite',type:'string',options:{list:[{title:'Volle Breite',value:'full'},{title:'Halbe Breite neben Absatz',value:'half'},{title:'40 % Bild / 60 % Text',value:'medium'},{title:'Kompaktes Beispiel',value:'compact'}],layout:'radio'}}),
 defineField({name:'side',title:'Bild neben Text',type:'string',options:{list:[{title:'Links',value:'left'},{title:'Rechts',value:'right'}],layout:'radio'},hidden:({parent})=>!['half','medium','compact'].includes(parent?.width)}),
 defineField({name:'maxHeight',title:'Maximale Bildhöhe (px)',type:'number',validation:Rule=>Rule.min(80).max(1200)}),
 defineField({name:'align',title:'Vertikale Ausrichtung',type:'string',options:{list:[{title:'Oben',value:'top'},{title:'Mittig',value:'center'}]}}),
 defineField({name:'alt',title:'Alternativtext',type:'string'}),
 defineField({name:'caption',title:'Bildunterschrift',type:'string'}),
 defineField({name:'hidden',title:'Bild ausblenden',type:'boolean',initialValue:false})
]
