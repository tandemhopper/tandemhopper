import {NextResponse} from 'next/server';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';

export const runtime='nodejs';
export const dynamic='force-dynamic';

const allowedMonths=12;
let cached=null;
async function getRoutes(){
 if(cached)return cached;
 const file=path.join(process.cwd(),'data','flugfinder-routes-current.json.gz.b64');
 const raw=(await readFile(file,'utf8')).trim();
 const snapshot=JSON.parse(gunzipSync(Buffer.from(raw,'base64')).toString('utf8'));
 cached=new Set(snapshot.routes.filter(r=>r[2]==='Ryanair').map(r=>r[0]+'-'+r[1]));
 return cached;
}
function monthValid(month){
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(month||''))return false;
 const now=new Date(),start=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1));
 const selected=new Date(month+'-01T00:00:00Z');
 return selected>=start&&selected<new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+allowedMonths,1));
}
function error(msg,status){return NextResponse.json({error:msg},{status});}
export async function GET(req){
 try{
  const {searchParams}=new URL(req.url);
  const from=searchParams.get('from')||'',to=searchParams.get('to')||'',month=searchParams.get('month')||'';
  if(!/^[A-Z]{3}$/.test(from)||!/^[A-Z]{3}$/.test(to)||!monthValid(month))return error('Ungültiger Flughafen oder Monat',400);
  const routes=await getRoutes();
  if(!routes.has(from+'-'+to))return error('Verbindung nicht im Ryanair-Streckennetz',404);
  const [year,mon]=month.split('-').map(Number);
  const url='https://services-api.ryanair.com/timtbl/3/schedules/'+from+'/'+to+'/years/'+year+'/months/'+mon;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
  let response;
  try{response=await fetch(url,{headers:{Accept:'application/json'},next:{revalidate:21600},signal:controller.signal})}finally{clearTimeout(timeout)}
  if(!response.ok)return error('Flugplan derzeit nicht verfügbar',503);
  const data=await response.json();
  if(!Array.isArray(data.days))return error('Flugplanformat nicht erkannt',502);
  const today=new Date();
  const days=data.days.filter(d=>Number.isInteger(d.day)&&d.day>=1&&d.day<=31&&Array.isArray(d.flights)&&d.flights.length>0 &&
   (year>today.getUTCFullYear()||year===today.getUTCFullYear()&&mon-1>today.getUTCMonth()||year===today.getUTCFullYear()&&mon-1===today.getUTCMonth()&&d.day>=today.getUTCDate()))
   .map(d=>({day:d.day,flightCount:d.flights.length,weekday:(new Date(Date.UTC(year,mon-1,d.day)).getUTCDay()+6)%7}));
  return NextResponse.json({from,to,month,days,source:'Ryanair Monatsflugplan',checkedAt:new Date().toISOString(),note:'Flugzeiten und Verfügbarkeit vor der Buchung bei der Airline kontrollieren.'},{headers:{'Cache-Control':'public, s-maxage=21600, stale-while-revalidate=86400'}});
 }catch(e){console.error('Ryanair timetable lookup failed',String(e));return error('Flugplan konnte nicht geprüft werden',503)}
}
