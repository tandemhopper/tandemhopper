import {defineField,defineType,defineArrayMember} from 'sanity'

export const landingPageSettings=defineType({
  name:'landingPageSettings',
  title:'Landingpage – Hintergrundbilder',
  type:'document',
  fields:[
    defineField({
      name:'photos',title:'Hintergrundbilder',type:'array',
      description:'Eigene Fotos hochladen oder aus der Mediathek auswählen. Die Reihenfolge hier entspricht der Diashow; das erste Foto erscheint beim Öffnen. Empfehlenswert sind 3–6 Querformatfotos mit mindestens 1920 Pixel Breite. Ein einziges Bild bleibt dauerhaft stehen. Ohne eigene Auswahl werden die bisherigen Standardbilder verwendet.',
      of:[defineArrayMember({type:'image',options:{hotspot:true},validation:rule=>rule.required().assetRequired(),fields:[
        defineField({name:'label',title:'Interne Beschreibung (optional)',type:'string',description:'Nur zur Orientierung im Studio; auf der Landingpage nicht sichtbar.'})
      ],preview:{select:{title:'label',media:'asset'},prepare:({title,media})=>({title:title||'Hintergrundbild',media})}})],
      options:{layout:'grid'},
      validation:rule=>rule.max(10)
    })
  ],
  preview:{prepare:()=>({title:'Landingpage – Hintergrundbilder'})}
})
