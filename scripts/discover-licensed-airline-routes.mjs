/**
 * Optional, license-gated route discovery from Aviation Edge.
 *
 * The provider's Routes API is a static network catalog. These records are
 * candidates, NOT proof that a flight is nonstop, on sale, or operates on a
 * particular day. It MUST NOT update the public Flugfinder snapshot.
 *
 * Usage (only after approving the relevant contract):
 * AVIATION_EDGE_API_KEY=... AVIATION_EDGE_DATA_USE_APPROVED=true \
 *   node scripts/discover-licensed-airline-routes.mjs
 *
 * --self-test runs with synthetic responses and never calls the provider.
 */
import fs from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';

const API='https://aviation-edge.com/v2/public/routes';
const CARRIERS=Object.freeze({
  'Wizz Air':['W6','W4','W9'],
  Eurowings:['EW'],
  Vueling:['VY'],
  Transavia:['HV','TO']
});
const IATA=/^[A-Z]{3}$/;
const LIMIT=1000;
const MAX_PAGES=12;
const OUT='data/flugfinder-licensed-candidates.json';

function normalizedCode(value){
 return typeof value==='string'?value.trim().toUpperCase():'';
}
function normalizeFlight(record,expectedCode,originCodes){
 if(!record || typeof record!=='object')return null;
 const from=normalizedCode(record.departureIata);
 const to=normalizedCode(record.arrivalIata);
 const code=normalizedCode(record.airlineIata);
 if(!IATA.test(from)||!IATA.test(to)||from===to||!originCodes.has(from))return null;
 if(code!==expectedCode)return null; // cross-carrier results must not leak
 return {from,to,airlineCode:code};
}
function parsePage(json){
 if(Array.isArray(json))return json;
 // Do not interpret an error message or a malformed payload as an empty network.
 throw new Error('Provider response is not a route array; aborting import');
}
function existingNetwork(snapshot){
 const origins=new Set(snapshot.origins||[]);
 if(!origins.size)throw new Error('Current Flugfinder origin list is empty');
 const existing=new Set((snapshot.routes||[]).map(r=>[r[0],r[1],r[2]].join('|')));
 return {origins,existing};
}
function collect(catalog,originCodes,existing){
 const dedup=new Map();
 for(const [airline,codes] of Object.entries(CARRIERS)){
  for(const code of codes){
   for(const record of catalog[code]||[]){
    const route=normalizeFlight(record,code,originCodes);
    if(!route)continue;
    const id=[route.from,route.to,airline].join('|');
    const previouslyKnown=existing.has(id);
    const previous=dedup.get(id);
    if(!previous)dedup.set(id,{
     from:route.from,to:route.to,airline,operatorCodes:[code],
     alreadyInFlugfinder:previouslyKnown,
     status:'needs-manual-review',
     nonstopVerified:false,
     saleDatesVerified:false,
     flightDaysVerified:false
    });
    else if(!previous.operatorCodes.includes(code))previous.operatorCodes.push(code);
   }
  }
 }
 return [...dedup.values()].sort((a,b)=>a.airline.localeCompare(b.airline)||a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
}
async function getRoutesForCode(code,key){
 let rows=[];
 for(let page=0;page<MAX_PAGES;page++){
  const url=new URL(API);
  // Never log url, since the provider uses a query-string API key.
  url.searchParams.set('key',key);
  url.searchParams.set('airlineIata',code);
  url.searchParams.set('limit',String(LIMIT));
  url.searchParams.set('offset',String(page*LIMIT));
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),25000);
  let response;
  try{response=await fetch(url,{headers:{Accept:'application/json'},signal:controller.signal})}
  finally{clearTimeout(timeout)}
  if(!response.ok)throw new Error('Aviation Edge request failed: HTTP '+response.status+' for airline '+code);
  let json;
  try{json=await response.json()}catch{throw new Error('Invalid JSON response for airline '+code)}
  const data=parsePage(json);
  rows=rows.concat(data);
  if(data.length<LIMIT)return rows;
 }
 throw new Error('Reached provider pagination limit for '+code+'; refusing partial results');
}
async function main(){
 const synthetic=process.argv.includes('--self-test');
 if(synthetic){
  const origins=new Set(['DTM','AMS','BER']);
  const c={W6:[{departureIata:'DTM',arrivalIata:'TIA',airlineIata:'W6'},{departureIata:'DTM',arrivalIata:'TIA',airlineIata:'W6'},{departureIata:'PRN',arrivalIata:'DTM',airlineIata:'W6'}],
   W4:[{departureIata:'BER',arrivalIata:'OTP',airlineIata:'W4'}],W9:[],EW:[],VY:[],HV:[],TO:[]};
  const items=collect(c,origins,new Set(['DTM|TIA|Wizz Air']));
  if(items.length!==2||items[0].nonstopVerified!==false||items.filter(x=>x.alreadyInFlugfinder).length!==1)
   throw new Error('Self-test failed: '+JSON.stringify(items));
  try{parsePage({error:'quota exceeded'});throw new Error('Malformed response not rejected')}
  catch(e){if(e.message==='Malformed response not rejected')throw e}
  if(normalizeFlight({departureIata:'DTM',arrivalIata:'TIA',airlineIata:'VY'},'W6',origins)!==null)
   throw new Error('Cross-carrier record was not rejected');
  console.log('PASS: carrier isolation, route deduplication, origin whitelist, provider failure handling');
  return;
 }
 if(process.env.AVIATION_EDGE_DATA_USE_APPROVED!=='true')
  throw new Error('AVIATION_EDGE_DATA_USE_APPROVED must be true after confirming written data rights');
 const key=process.env.AVIATION_EDGE_API_KEY;
 if(!key)throw new Error('AVIATION_EDGE_API_KEY is missing; no requests were sent');
 const bytes=(await fs.readFile('data/flugfinder-routes-current.json.gz.b64','utf8')).trim();
 const snapshot=JSON.parse(gunzipSync(Buffer.from(bytes,'base64')).toString('utf8'));
 const {origins,existing}=existingNetwork(snapshot);
 const catalog={};
 for(const codes of Object.values(CARRIERS))for(const code of codes){
  catalog[code]=await getRoutesForCode(code,key);
  console.log('Airline code '+code+': received '+catalog[code].length+' provider records');
 }
 const candidates=collect(catalog,origins,existing);
 // Refuse to silently write a nearly empty dataset after a provider change.
 if(candidates.length<30)throw new Error('Suspiciously short licensed route catalog: '+candidates.length);
 const summary=Object.fromEntries(Object.keys(CARRIERS).map(a=>[a,{
  all:candidates.filter(x=>x.airline===a).length,
  new:candidates.filter(x=>x.airline===a&&!x.alreadyInFlugfinder).length
 }]));
 const result={
  schemaVersion:1,provider:'Aviation Edge',providerDocs:'https://aviation-edge.com/flight-data/',
  generatedAt:new Date().toISOString(),
  licenseStatus:'operator-confirmed-before-run',
  classification:'CANDIDATES_ONLY_NOT_APPROVED_FOR_PUBLICATION',
  warnings:['Static Routes API does not prove a nonstop flight, date range, weekdays, or ticket availability.',
   'Codeshare/marketing carrier versus operating carrier must be verified.',
   'Confirm redistribution and public display rights separately from read access.',
   'Only routes from current Tandemhopper origin airports were collected.'],
  origins:[...origins],summary,candidates
 };
 await fs.mkdir('data',{recursive:true});
 await fs.writeFile(OUT,JSON.stringify(result,null,2)+'\n');
 console.log('Saved '+candidates.length+' candidates to '+OUT+' for human review; no live routes updated');
}
await main();
