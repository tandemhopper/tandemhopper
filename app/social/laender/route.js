import {ImageResponse} from 'next/og';
export const dynamic = 'force-static';
export async function GET(){
 return new ImageResponse(
  <div style={{display:'flex',flexDirection:'column',justifyContent:'center',width:'100%',height:'100%',background:'#171a19',color:'#fff',padding:72,fontFamily:'sans-serif'}}>
   <div style={{display:'flex',fontSize:25,letterSpacing:5,color:'#b9d6a5'}}>TANDEMHOPPER / GROUNDHOPPING</div>
   <div style={{display:'flex',fontSize:92,fontWeight:800,marginTop:40}}>LÄNDERKOMPASS</div>
   <div style={{display:'flex',fontSize:43,color:'#b9d6a5',marginTop:12}}>FUSSBALL. WELTWEIT.</div>
   <div style={{display:'flex',fontSize:27,marginTop:42}}>Stadien · Tickets · Fanszenen · Reisetipps</div>
   <div style={{display:'flex',fontSize:22,marginTop:30}}>tandemhopper.de/laender</div>
  </div>,{width:1200,height:630}
 );
}
