import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import FlugfinderClient from './FlugfinderClient';

export const revalidate=86400;

export default async function Flugfinder(){
 let network=null;
 try{
  const file=path.join(process.cwd(),'data','flugfinder-routes-2026-12-08.json.gz.b64');
  const raw=(await readFile(file,'utf8')).trim();
  network=JSON.parse(gunzipSync(Buffer.from(raw,'base64')).toString('utf8'));
  if(!Array.isArray(network.routes)||network.routes.length<500||!network.origins?.length)network=null;
 }catch(error){console.error('Flight route snapshot could not be loaded',error);}
 return <FlugfinderClient network={network}/>;
}
