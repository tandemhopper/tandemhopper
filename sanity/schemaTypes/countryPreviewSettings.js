import {defineType,defineField,defineArrayMember} from 'sanity'

const imageField=(name,title,description)=>defineField({name,title,type:'image',options:{hotspot:true},description})

export const countryPreviewSettings=defineType({
 name:'countryPreviewSettings', title:'Länderkompass – Vorschaubilder', type:'document',
 fields:[defineField({
  name:'previews',title:'Vorschaubilder pro Land',type:'array',
  description:'Hier Bilder für die Länderübersicht austauschen. Alle Karten bleiben im Format 16:9. Mit dem Bildausschnitt und Fokuspunkt legst du fest, was zu sehen ist. Ohne eigenes Bild bleibt das bisherige erhalten.',
  initialValue:['aethiopien','bonaire','curacao','hongkong','macau','sansibar','tansania'].map(slug=>({_type:'countryPreview',_key:slug,slug})),
  of:[defineArrayMember({name:'countryPreview',type:'object',fields:[
   defineField({name:'slug',title:'Land (URL-Kürzel)',type:'string',description:'Wie in /laender/aethiopien, z. B. aethiopien, sansibar oder hongkong.',validation:Rule=>Rule.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)}),
   imageField('image','Vorschaubild','Am besten Querformat (16:9). Bildausschnitt und Fokuspunkt bearbeiten, damit wichtige Motive sichtbar bleiben.'),
   imageField('mobileImage','Alternatives Bild für Handys (optional)','Wenn leer, wird dasselbe Bild wie am Desktop angezeigt.'),
   defineField({name:'alt',title:'Bildbeschreibung',type:'string',description:'Kurze Beschreibung des Motivs.'}),
   defineField({name:'fit',title:'Darstellung',type:'string',options:{list:[{title:'Flächig (mit Bildausschnitt)',value:'cover'},{title:'Ganzes Bild (mit Rand, falls nötig)',value:'contain'}],layout:'radio'},initialValue:'cover'})
  ],preview:{select:{title:'slug',media:'image'}}})],
  validation:Rule=>Rule.custom(items=>{const slugs=(items||[]).map(item=>item.slug).filter(Boolean);return new Set(slugs).size===slugs.length||'Pro Land bitte nur einen Eintrag anlegen.'})
 })],
 preview:{prepare:()=>({title:'Länderkompass – Vorschaubilder'})}
})
