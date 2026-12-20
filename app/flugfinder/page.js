import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import FlugfinderClient from './FlugfinderClient';
import {getDestinationCover} from '../../lib/destinationCovers';

export const revalidate=3600;

let snapshotPromise;
async function loadSnapshot(){
 let network=null;
 try{
  const file=path.join(process.cwd(),'data','flugfinder-routes-current.json.gz.b64');
  const raw=(await readFile(file,'utf8')).trim();
  network=JSON.parse(gunzipSync(Buffer.from(raw,'base64')).toString('utf8'));
  if(!Array.isArray(network.routes)||network.routes.length<500||!network.origins?.length)network=null;
 }catch(error){console.error('Flight route snapshot could not be loaded',error);}
 return network;
}
export default async function Flugfinder(){
 const backgroundPromise=getDestinationCover('flight');
 snapshotPromise??=loadSnapshot().then(value=>{if(!value)snapshotPromise=undefined;return value;},error=>{snapshotPromise=undefined;throw error;});
 return <FlugfinderClient network={await snapshotPromise} background={await backgroundPromise}/>;
}
