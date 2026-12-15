export default function LoadingIndicator({compact=false,label='Wird geladen …'}){
 return <div className={'th-loading'+(compact?' th-loading--compact':'')} role="status" aria-live="polite">
   <div className="th-loading-brand" aria-hidden="true"><img src="/tandem-logo" alt="" width="76" height="58"/>{!compact&&<strong>TANDEMHOPPER</strong>}</div>
   <div className="th-loading-track" aria-hidden="true"><span/></div>
   <span className="th-loading-label">{label}</span>
 </div>
}
