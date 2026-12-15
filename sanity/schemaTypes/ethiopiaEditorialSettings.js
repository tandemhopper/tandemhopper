import {defineType,defineField,defineArrayMember} from 'sanity'
import {defaultEthiopiaGuide as d} from '../../lib/ethiopiaGuideDefaults'
const f=(name,title,type,more={})=>defineField({name,title,type,...more})
const obj=(name,fields)=>defineArrayMember({name,type:'object',fields,preview:{select:{title:'title'}}})
const link=obj('ethiopiaLink',[f('label','Linktext','string'),f('url','Adresse','url')])
const block=obj('ethiopiaBlock',[f('title','Überschrift','string'),f('text','Text','text',{rows:6}),f('links','Links','array',{of:[link]})])
const section=obj('ethiopiaSection',[f('label','Navigation','string'),f('title','Überschrift','string'),f('lead','Einleitung','text'),f('blocks','Abschnitte','array',{of:[block]}),f('photos','Bildpositionen','array',{of:[{type:'string'}]}),f('video','Video anzeigen','boolean')])
const photo=obj('ethiopiaImage',[f('slot','Bildposition','string',{readOnly:true}),f('title','Position','string',{readOnly:true}),f('image','Originalfoto','image',{options:{hotspot:true}}),f('alt','Alternativtext','string'),f('caption','Bildunterschrift','string')])
export const ethiopiaEditorialSettings=defineType({name:'ethiopiaEditorialSettings',title:'Äthiopien bearbeiten',type:'document',fields:[
 f('title','Ländername','string'),f('deck','Motto','string'),f('teaser','Vorschau','text'),f('introTitle','Einstiegsüberschrift','string'),f('intro','Einleitung','text'),f('sections','Kapitel und Quellen','array',{of:[section]}),f('leagueSeason','Saisonkalender','leagueSeason'),f('images','Originalfotos / Bildtexte','array',{of:[photo]}),f('video','Original oder Web-Video (MP4)','file',{options:{accept:'video/mp4'}}),f('videoCaption','Videobeschreibung','string'),f('lastReviewed','Redaktionell geprüft am','date')
 ],initialValue:()=>JSON.parse(JSON.stringify(d)),preview:{prepare:()=>({title:'Äthiopien · Länderkompass'})}})
