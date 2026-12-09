import fs from 'node:fs/promises';
import {gzipSync,gunzipSync} from 'node:zlib';

const sources = {
  ryanairRoutes:'https://services-api.ryanair.com/views/locate/3/routes',
  ryanairAirports:'https://www.ryanair.com/api/views/locate/3/airports/en/active',
  easyjet:'https://www.easyjet.com/en/routemap?rmo=MAN',
  airportCoordinates:'https://ourairports.com/data/airports.csv'
};
const names={DE:'Deutschland',AT:'Österreich',CH:'Schweiz',BE:'Belgien',LU:'Luxemburg',NL:'Niederlande'};
const permitted=['DE','AT','CH'];
const special=new Set(['EIN','AMS','MST','BRU','CRL','LUX','BSL']);
const manuallyKnown=['BER','BRE','CGN','DTM','DUS','NRN','FRA','HHN','HAM','HAJ','FKB','KSF','LEJ','LBC','FMM','MUC','FMO','NUE','PAD','SCN','FDH','STR','DRS','ERF','RLG','EIN','AMS','MST','CRL','BRU','LUX','VIE','SZG','INN','GRZ','LNZ','KLU','ZRH','BSL','GVA','BRN','ACH','LUG','SIR'];
function csvRows(data){
  const out=[];let field='',row=[],quote=false;
  for(let i=0;i<data.length;i++){
    const c=data[i];
    if(c==='"'){if(quote&&data[i+1]==='"'){field+='"';i++}else quote=!quote}
    else if(c===','&&!quote){row.push(field);field=''}
    else if((c==='\n'||c==='\r')&&!quote){if(c==='\r'&&data[i+1]==='\n')i++;row.push(field);if(row.length>1)out.push(row);row=[];field=''}
    else field+=c
  }
  if(field||row.length){row.push(field);out.push(row)}
  return out
}
async function get(url){
 const r=await fetch(url,{headers:{'User-Agent':'Tandemhopper/1.0 (informational route network)'},signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error('HTTP '+r.status+' '+url);
 return r.text()
}
const [ryanairText, ryanairAirportsText, easyjetHTML, airportCSV]=await Promise.all(Object.values(sources).map(get));
const ryanairRoutes=JSON.parse(ryanairText);
const ryanairAirports=JSON.parse(ryanairAirportsText);
const prefix='new RouteMap.RouteMap(';
const start=easyjetHTML.indexOf(prefix)+prefix.length;
const end=easyjetHTML.indexOf(');',start);
if(start<prefix.length||end<0)throw Error('easyJet map payload not found');
const easyjet=JSON.parse(easyjetHTML.slice(start,end));
if(ryanairRoutes.length<3000 || easyjet.airports.length<120 || easyjet.airports.reduce((n,a)=>n+a.dests.length,0)<1500)throw Error('Suspiciously short route network; refusing to publish');
const rows=csvRows(airportCSV),header=rows.shift();
const col=Object.fromEntries(header.map((k,i)=>[k,i]));
const byCode=new Map();
for(const row of rows){
 const iata=row[col.iata_code];
 if(!/^[A-Z]{3}$/.test(iata||''))continue;
 const lat=Number(row[col.latitude_deg]),lon=Number(row[col.longitude_deg]);
 if(!Number.isFinite(lat)||!Number.isFinite(lon))continue;
 const country=row[col.iso_country],type=row[col.type],service=row[col.scheduled_service];
 const priority=(type==='large_airport'?8:type==='medium_airport'?6:0)+(service==='yes'?4:0);
 if(!byCode.has(iata)||byCode.get(iata).priority<priority)byCode.set(iata,{code:iata,lat,lon,name:row[col.name],country,priority});
}
const ryAir=new Map(ryanairAirports.map(a=>[a.iataCode,a]));
const ejAir=new Map(easyjet.airports.map(a=>[a.code,a]));
const targets=new Set();
for(const a of ryanairAirports)if(permitted.includes(a.countryCode?.toUpperCase()))targets.add(a.iataCode);
for(const a of easyjet.airports)if(permitted.includes(byCode.get(a.code)?.country)||special.has(a.code))targets.add(a.code);
for(const x of special)targets.add(x);
for(const x of manuallyKnown)targets.add(x);
// Keep only airfields with relevant direct service or explicitly supported base codes.
const needed=new Set(targets);
const routes=[];
const seen=new Set();
const validatedAdditional=[];
const add=(from,to,airline,seasonal,startDate=null,endDate=null)=>{
 if(!targets.has(from)||!to||from===to||!byCode.has(from)&&!ryAir.has(from)&&!ejAir.has(from))return;
 const key=[from,to,airline].join(':');
 if(seen.has(key))return;
 seen.add(key);
 routes.push([from,to,airline,seasonal,startDate,endDate]);
 needed.add(to);
};
for(const r of ryanairRoutes)if(!r.connectingAirport&&['FR','RK'].includes(r.carrierCode)&&r.operator==='RYANAIR')add(r.airportFrom,r.airportTo,'Ryanair',r.seasonalRoute===true?1:0);
for(const a of easyjet.airports)for(const d of a.dests||[])add(a.code,d,'easyJet',null);
// Additional carriers only enter the published map through a reviewed source record.
const extra=JSON.parse(await fs.readFile('data/flugfinder-additional-routes.json','utf8'));
const SUPPORTED_EXTRA=new Set(['Transavia','Vueling','Volotea','Eurowings','Wizz Air','Pegasus','AJet']);
if(!Array.isArray(extra.routes))throw Error('Missing additional carrier routes array');
for(const row of extra.routes){
 const {from,to,airline,sourceUrl,additionalSourceUrl=null,verifiedAt,seasonal,startDate=null,endDate=null}=row;
 if(!SUPPORTED_EXTRA.has(airline)||!/^[A-Z]{3}$/.test(from||'')||!/^[A-Z]{3}$/.test(to||''))
   throw Error('Invalid additional airline route: '+JSON.stringify(row));
 if(!/^https:\/\//.test(sourceUrl||'')||!/^20\d\d-\d\d-\d\d$/.test(verifiedAt||''))
   throw Error('Source URL and verification date required: '+JSON.stringify(row));
 const age=(Date.now()-Date.parse(verifiedAt+'T00:00:00Z'))/86400000;
 if(!Number.isFinite(age)||age< -1||age>120)throw Error('Stale or future-dated route verification: '+JSON.stringify(row));
 if(seasonal!==true&&seasonal!==false&&seasonal!==null)
   throw Error('Seasonal status must be true, false or null');
 if(additionalSourceUrl!==null&&(!/^https:\/\//.test(additionalSourceUrl)||additionalSourceUrl===sourceUrl))
   throw Error('Additional source URL must be an independent https link');
 if((startDate===null)!==(endDate===null)||startDate!==null&&
   (!/^20\d\d-\d\d-\d\d$/.test(startDate)||!/^20\d\d-\d\d-\d\d$/.test(endDate)||startDate>endDate))
   throw Error('Invalid verified operating period: '+JSON.stringify(row));
 if(!targets.has(from))throw Error('Unsupported departure airport '+from);
 if(!byCode.has(to)&&!ryAir.has(to)&&!ejAir.has(to))throw Error('Destination airport not geocoded '+to);
 add(from,to,airline,seasonal===true?1:null,startDate,endDate);
 validatedAdditional.push({from,to,airline,sourceUrl,additionalSourceUrl,verifiedAt,seasonal,startDate,endDate});
}
// Read the audited Volotea-distributed direct-market snapshot. Eurowings coverage
// is explicitly partial; neither carrier's day-by-day flights are verified here.
const partnerSnapshotPath='data/flugfinder-partner-routes.json.gz.b64';
const partner=JSON.parse(gunzipSync(Buffer.from((await fs.readFile(partnerSnapshotPath,'utf8')).trim(),'base64')).toString('utf8'));
if(!/^20\d\d-\d\d-\d\d$/.test(partner.verifiedAt||'')||!Array.isArray(partner.routes))throw Error('Invalid partner routes snapshot');
const ageDays=(Date.now()-Date.parse(partner.verifiedAt+'T00:00:00Z'))/86400000;
if(!Number.isFinite(ageDays)||ageDays< -1||ageDays>45)throw Error('Partner flight routes snapshot must be reverified; source more than 45 days old');
const partnerSources={url:partner.source,verifiedAt:partner.verifiedAt,description:partner.sourceDescription};
for(const entry of partner.routes){
 const [from,to,airline,startDate,endDate]=entry;
 if(!['Volotea','Eurowings'].includes(airline)||!/^[A-Z]{3}$/.test(from||'')||!/^[A-Z]{3}$/.test(to||''))
   throw Error('Malformed partner market');
 if(!/^20\d\d-\d\d-\d\d$/.test(startDate||'')||!/^20\d\d-\d\d-\d\d$/.test(endDate||'')||startDate>endDate)
   throw Error('Invalid partner market dates '+from+'-'+to);
 if(!targets.has(from))throw Error('Invalid partner market origin '+from);
 if(endDate<new Date().toISOString().slice(0,10))continue;
 add(from,to,airline,null,startDate,endDate);
}
const airports={};
for(const code of Array.from(needed).sort()){
 const oa=byCode.get(code),ra=ryAir.get(code),ea=ejAir.get(code);
 if(!oa&&!ra&&!ea)continue;
 const lat=oa?.lat??ra?.coordinates?.latitude??ea?.lat,lon=oa?.lon??ra?.coordinates?.longitude??ea?.long;
 if(!Number.isFinite(lat)||!Number.isFinite(lon))continue;
 const name=ra?.name||ea?.name?.replace(/ \([A-Z]{3}\)$/,'')||oa.name;
 const country=special.has(code)?({EIN:'NL',AMS:'NL',MST:'NL',BRU:'BE',CRL:'BE',LUX:'LU',BSL:'CH'}[code]):(oa?.country||ra?.countryCode?.toUpperCase()||'');
 airports[code]=[Math.round(lat*100000)/100000,Math.round(lon*100000)/100000,name,country];
}
const cleaned=routes.filter(([from,to])=>airports[from]&&airports[to]).sort((a,b)=>a[0].localeCompare(b[0])||a[2].localeCompare(b[2])||a[1].localeCompare(b[1]));
const origins=Array.from(targets).filter(x=>airports[x]).sort((a,b)=>{
 const c=(airports[a][3]||'').localeCompare(airports[b][3]||'');
 return c||airports[a][2].localeCompare(airports[b][2])
});
const counts=Object.fromEntries(['Ryanair','easyJet','Transavia','Vueling','Volotea','Eurowings','Wizz Air','Pegasus','AJet'].map(a=>[a,cleaned.filter(r=>r[2]===a).length]));
const stats={origins:origins.length,airports:Object.keys(airports).length,missingCoordinates:routes.length-cleaned.length,byAirline:counts,originCountries:Object.fromEntries(Object.keys(names).map(c=>[c,origins.filter(x=>airports[x][3]===c).length]))};
const snapshot={
 schemaVersion:1,
 generatedAt:new Date().toISOString(),
 coverage:'Airline network plus partial distributor direct-route listing; date windows do not confirm bookability on a specific date',
 sources, stats, origins, airports, routes:cleaned, additionalSources:validatedAdditional, partnerSources
};
if(cleaned.length<500||counts.Ryanair<300||counts.easyJet<200||stats.missingCoordinates>30)throw Error('Bad output: '+JSON.stringify(stats));
try{
 const previous=JSON.parse(gunzipSync(Buffer.from((await fs.readFile('data/flugfinder-routes-current.json.gz.b64','utf8')).trim(),'base64')).toString('utf8'));
 if(previous?.routes?.length && cleaned.length < previous.routes.length * .85)
  throw new Error('More than 15% of published routes disappeared; manual review required');
}catch(e){
 if(e.code !== 'ENOENT')throw e;
}
await fs.mkdir('data',{recursive:true});
await fs.writeFile('data/flugfinder-routes-snapshot.json',JSON.stringify(snapshot));
await fs.writeFile('data/flugfinder-routes-current.json.gz.b64',gzipSync(Buffer.from(JSON.stringify(snapshot)),{level:9}).toString('base64'));
console.log(JSON.stringify({stats,bytes:JSON.stringify(snapshot).length,first:cleaned.slice(0,4)}));
