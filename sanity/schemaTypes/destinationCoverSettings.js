import {defineField,defineType} from 'sanity'

const pages=[['flight','Flugfinder'],['calendar','Spieltipps / Kalender'],['tournament','Turnierkompass'],['countries','Länderkompass'],['about','Über uns']]
export const destinationCoverSettings=defineType({
 name:'destinationCoverSettings',
 title:'Unterseiten – Hintergrundbilder',
 type:'document',
 fields:pages.map(([name,title])=>defineField({
  name,title,type:'object',
  description:name==='flight'?'Ohne eigenes Foto bleibt die animierte Routengrafik sichtbar.':'Ohne eigenes Foto bleibt das bisherige Standardmotiv sichtbar.',
  fields:[
   defineField({name:'image',title:'Hintergrundbild',type:'image',options:{hotspot:true},description:'Aus der Mediathek auswählen oder hochladen. Ideal: Querformat ab 1920 Pixel Breite. Ausschnitt und Fokuspunkt bestimmen, was vom Bild sichtbar bleibt.'}),
   defineField({name:'mobileImage',title:'Alternatives Smartphone-Bild (optional)',type:'image',options:{hotspot:true},description:'Optional ein Hochformat oder einen eigenen Bildausschnitt für Smartphones wählen. Ohne dieses Bild wird das normale Motiv verwendet.'})
  ]
 })),
 preview:{prepare:()=>({title:'Unterseiten – Hintergrundbilder'})}
})
