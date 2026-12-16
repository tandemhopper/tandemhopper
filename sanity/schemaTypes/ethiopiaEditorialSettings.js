import {defineType,defineField,defineArrayMember} from 'sanity'
import {guideImageFields} from './guideImageFields'
import EthiopiaImageBatchInput from '../components/EthiopiaImageBatchInput'
import {defaultEthiopiaGuide as d} from '../../lib/ethiopiaGuideDefaults'
const f=(name,title,type,more={})=>defineField({name,title,type,...more})
const obj=(name,fields)=>defineArrayMember({name,type:'object',fields,preview:{select:{title:'title'}}})
const link=obj('ethiopiaLink',[f('label','Linktext','string'),f('url','Adresse','url')])
const block=obj('ethiopiaBlock',[f('title','Überschrift','string'),f('text','Text','text',{rows:6}),f('links','Links','array',{of:[link]}),f('collapsed','Als ausklappbares Detail anzeigen','boolean'),f('photoSlot','Bildposition direkt zu diesem Absatz','string')])
const section=obj('ethiopiaSection',[f('label','Navigation','string'),f('title','Überschrift','string'),f('lead','Einleitung','text'),f('blocks','Abschnitte','array',{of:[block]}),f('photos','Bildpositionen','array',{of:[{type:'string'}]}),f('video','Video anzeigen','boolean'),f('gallery','Weitere Fotos als Galerie','boolean')])
const photo=obj('ethiopiaImage',[f('slot','Bildposition','string',{readOnly:true}),f('title','Position','string',{readOnly:true}),...guideImageFields()])
const essential=obj('ethiopiaEssential',[f('label','Kategorie','string'),f('title','Kurzinfo','string'),f('text','Beschreibung','text'),f('target','Kapitel-ID','string')])
const storySlot=obj('ethiopiaStorySlot',[f('section','Kapitel-ID','string',{readOnly:true}),f('label','Rubrik','string'),f('title','Arbeitstitel bis zur Veröffentlichung','string'),f('teaser','Vorschau bis zur Veröffentlichung','text'),f('photoSlot','Ersatzbild-Position','string'),f('article','Geschichte auswählen','reference',{to:[{type:'article'}],weak:true,description:'Nach Veröffentlichung zeigt der Guide Titel, Bild und Link dieser Geschichte.'})])
export const ethiopiaEditorialSettings=defineType({name:'ethiopiaEditorialSettings',title:'Äthiopien bearbeiten',type:'document',fields:[
 f('title','Ländername','string'),f('deck','Motto','string'),f('teaser','Vorschau','text'),f('introTitle','Einstiegsüberschrift','string'),f('intro','Einleitung','text'),f('essentials','Auf einen Blick','array',{of:[essential]}),f('storySlots','Zwei verknüpfte Reiseberichte','array',{of:[storySlot]}),f('sections','Kapitel und Quellen','array',{of:[section]}),f('leagueSeason','Saisonkalender','leagueSeason'),f('images','Originalfotos / Bildtexte','array',{of:[photo],components:{input:EthiopiaImageBatchInput}}),f('video','Original oder Web-Video (MP4)','file',{options:{accept:'video/mp4'}}),f('videoCaption','Videobeschreibung','string'),f('lastReviewed','Redaktionell geprüft am','date')
 ],initialValue:()=>JSON.parse(JSON.stringify(d)),preview:{prepare:()=>({title:'Äthiopien · Länderkompass'})}})
