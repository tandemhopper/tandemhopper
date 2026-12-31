import {defineType,defineField,defineArrayMember} from 'sanity'
import {REGIONS,EVENT_TYPES,COMPETITIONS,GENDERS,AGES,STATUSES,LEAGUE_STATUSES,MONTHS} from '../../lib/tournamentModel.mjs'

const options=(items)=>items.map(([value,title])=>({title,value}))
const radio=items=>({list:options(items),layout:'radio'})
const dropdown=items=>({list:options(items)})
const text=(name,title,description,rows=3)=>defineField({name,title,description,type:'text',rows})
const url=(name,title)=>defineField({name,title,type:'url',validation:rule=>rule.uri({scheme:['http','https']})})
export const tournamentEvent=defineType({
  name:'tournamentEvent',
  title:'Turniere & Endspiele',
  type:'document',
  groups:[{name:'event',title:'Veranstaltung',default:true},{name:'date',title:'Termin & Gastgeber'},{name:'travel',title:'Reiseinfos & Quellen'}],
  fields:[
    defineField({name:'title',title:'Name der Veranstaltung',type:'string',group:'event',validation:rule=>rule.required().max(160)}),
    defineField({name:'logo',title:'Turnierlogo (optional)',type:'image',group:'event',description:'Logo als Bild hochladen. Bitte nur mit entsprechender Nutzungserlaubnis. Wird klein und unverzerrt in der Übersicht dargestellt.'}),
    defineField({name:'category',title:'Veranstaltungsart',type:'string',group:'event',options:dropdown(EVENT_TYPES),validation:rule=>rule.required()}),
    defineField({name:'competition',title:'Teilnehmer',type:'string',group:'event',options:radio(COMPETITIONS),validation:rule=>rule.required()}),
    defineField({name:'gender',title:'Geschlecht',type:'string',group:'event',options:radio(GENDERS),initialValue:'men',validation:rule=>rule.required()}),
    defineField({name:'ageGroup',title:'Altersklasse',type:'string',group:'event',options:radio(AGES),initialValue:'senior',validation:rule=>rule.required()}),
    defineField({name:'ageLabel',title:'Altersklasse im Detail (z. B. U20)',type:'string',group:'event'}),
    defineField({name:'year',title:'Austragungsjahr',type:'number',group:'date',validation:rule=>rule.required().integer().min(2026).max(2200)}),
    defineField({name:'dateStatus',title:'Terminstatus',type:'string',group:'date',options:radio(STATUSES),initialValue:'open',validation:rule=>rule.required()}),
    defineField({name:'startDate',title:'Beginn / Tag des Endspiels',type:'date',group:'date',description:'Nur eintragen, wenn ein konkreter bestätigter oder vorläufiger Termin bzw. Zeitraum vorliegt.',hidden:({document})=>document?.dateStatus==='open',validation:rule=>rule.custom((value,context)=>context.document?.dateStatus==='confirmed'&&!value?'Für einen bestätigten Termin ist ein Startdatum erforderlich.':true)}),
    defineField({name:'endDate',title:'Ende',type:'date',group:'date',description:'Bei einem eintägigen Endspiel leer lassen.',hidden:({document})=>document?.dateStatus==='open',validation:rule=>rule.custom((value,context)=>context.document?.dateStatus!=='open'&&value&&(!context.document?.startDate||value<context.document.startDate)?'Das Ende darf nicht vor dem Beginn liegen.':true)}),
    defineField({name:'plannedMonth',title:'Voraussichtlicher Monat (falls noch keine Daten bekannt)',type:'number',group:'date',options:{list:MONTHS.map((title,i)=>({title,value:i+1}))},hidden:({document})=>document?.dateStatus!=='open'&&Boolean(document?.startDate),validation:rule=>rule.integer().min(1).max(12)}),
    defineField({name:'hosts',title:'Gastgeberländer',type:'array',group:'date',description:'Mehrere Länder möglich; bei unbekanntem Gastgeber leer lassen.',of:[defineArrayMember({type:'object',name:'tournamentHost',fields:[
      defineField({name:'country',title:'Land / Gebiet (deutscher Name)',type:'string',validation:rule=>rule.required()}),
      defineField({name:'region',title:'Kontinent / Region des Gastgebers',type:'string',options:dropdown(REGIONS),validation:rule=>rule.required()}),
      defineField({name:'countryCode',title:'Länderkürzel (z. B. GH, GB-ENG)',type:'string',validation:rule=>rule.regex(/^(?:[A-Z]{2}|GB-(?:ENG|SCT|WLS))$/).error('Bitte zwei Großbuchstaben oder GB-ENG, GB-SCT, GB-WLS verwenden.')}),
      defineField({name:'guideSlug',title:'Länderkompass-Slug (falls vorhanden)',type:'string',description:'Nur den Slug hinter /laender/ eintragen, z. B. aethiopien.',validation:rule=>rule.regex(/^[a-z0-9-]+$/).error('Bitte nur Kleinbuchstaben, Zahlen und Bindestriche verwenden.')})
    ],preview:{select:{title:'country',subtitle:'region'}}})]}),
    defineField({name:'city',title:'Stadt / Städte',type:'string',group:'date'}),
    defineField({...text('venues','Stadien & Austragungsorte','Bekannte Grounds, Spielorte und gegebenenfalls Entfernungen.'),group:'travel'}),
    defineField({...text('description','Warum lohnt sich die Reise?','Kurze, konkrete Einschätzung für Groundhopper.'),group:'travel'}),
    defineField({name:'leagueStatus',title:'Paralleler Ligaspielbetrieb',type:'string',group:'travel',initialValue:'unknown',options:radio(LEAGUE_STATUSES)}),
    defineField({...text('leagueNotes','Hinweise zum Ligaspielbetrieb','Verifizierte Spiele oder gewöhnliche Saisonzeiten. Keine Vermutungen als bestätigt kennzeichnen.'),group:'travel'}),
    defineField({...text('combinationNotes','Kombinationsmöglichkeiten','Weitere Länder, Turniere oder andere passende Fußballziele.',3),group:'travel'}),
    defineField({...text('ticketNotes','Ticketinformationen','Nur gesicherte Angaben oder ausdrücklich noch offene Fragen.',2),group:'travel'}),
    defineField({...url('officialUrl','Offizielle Veranstaltungsseite'),group:'travel'}),
    defineField({...url('scheduleUrl','Spielplan'),group:'travel'}),
    defineField({...url('ticketUrl','Ticketverkauf'),group:'travel'}),
    defineField({...url('leagueSourceUrl','Quelle zum Ligaspielbetrieb'),group:'travel'}),
    defineField({name:'sources',title:'Weitere Quellen',type:'array',group:'travel',of:[defineArrayMember({type:'object',name:'tournamentSource',fields:[defineField({name:'label',title:'Quelle',type:'string',validation:rule=>rule.required()}),url('url','URL')],preview:{select:{title:'label',subtitle:'url'}}})]}),
    defineField({name:'lastChecked',title:'Zuletzt geprüft am',type:'date',group:'travel',description:'Datum der redaktionellen Überprüfung.'})
  ],
  orderings:[{title:'Austragungsjahr & Datum',name:'eventDate',by:[{field:'year',direction:'asc'},{field:'startDate',direction:'asc'},{field:'title',direction:'asc'}]}],
  preview:{select:{title:'title',year:'year',date:'startDate',status:'dateStatus',country:'hosts.0.country',media:'logo'},prepare({title,year,date,status,country,media}){return {title,media,subtitle:[country,date||year, status==='open'?'Termin offen':status==='preliminary'?'Vorläufig':null].filter(Boolean).join(' · ')}}}
})
