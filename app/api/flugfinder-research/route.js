import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
const MCP_URL='https://services-api.ryanair.com/mcp-server/mcp';
const H={'Accept':'application/json, text/event-stream','Content-Type':'application/json'};
const REQUEST={jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'Tandemhopper-route-research',version:'0.1.0'}}};
async function send(payload,sessionId){
  const ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),16000);
  try{
    const headers={...H};if(sessionId)headers['Mcp-Session-Id']=sessionId;
    const r=await fetch(MCP_URL,{method:'POST',headers,body:JSON.stringify(payload),signal:ctrl.signal,cache:'no-store'});
    const t=await r.text();
    return {status:r.status,session:r.headers.get('mcp-session-id'),contentType:r.headers.get('content-type'),body:t.slice(0,12000)};
  }catch(e){return {error:String(e)}}finally{clearTimeout(timeout)}
}
export async function GET(req){
 const u=new URL(req.url);const origin=u.searchParams.get('origin')||'NUE';
 if(!/^[A-Z]{3}$/.test(origin))return NextResponse.json({error:'Invalid IATA'}, {status:400});
 const init=await send(REQUEST);
 if(init.error||init.status>=400)return NextResponse.json({step:'init',init});
 const call=await send({jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'search-routes',arguments:{origin}}},init.session);
 return NextResponse.json({origin,init:{status:init.status,session:!!init.session,contentType:init.contentType,body:init.body.slice(0,400)},call});
}
