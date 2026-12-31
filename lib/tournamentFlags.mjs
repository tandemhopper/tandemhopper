// Country codes support the world map and flat flag-icons v7.10.0 (MIT).
export const FLAG_CODES=["AC","AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CP","CR","CU","CV","CW","CX","CY","CZ","DE","DG","DJ","DK","DM","DO","DZ","EA","EC","EE","EG","EH","ER","ES","ET","EU","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","IC","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TA","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","UN","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW","GB-ENG","GB-SCT","GB-WLS"]

const names=new Intl.DisplayNames(['de'],{type:'region'})
const specialNames={
  'England':'GB-ENG','Schottland':'GB-SCT','Wales':'GB-WLS','Nordirland':'GB-NIR',
  'Färöer':'FO','Französisch-Polynesien':'PF','Cookinseln':'CK','Salomonen':'SB','Kosovo':'XK',
  'USA':'US','Türkei':'TR','Südkorea':'KR','Nordkorea':'KP','Vatikanstadt':'VA','Tschechien':'CZ'
}
const flagIndices=new Map(FLAG_CODES.map((code,i)=>[code,i]))
const byName=new Map(FLAG_CODES.filter(code=>code.length===2).map(code=>[names.of(code).toLocaleLowerCase('de'),code]))
export function hostCode(host){
  if(!host)return ''
  if(specialNames[host.country])return specialNames[host.country]
  const code=host.countryCode?.trim().toUpperCase()
  if(flagIndices.has(code)||code==='GB-NIR')return code
  return byName.get(host.country?.trim().toLocaleLowerCase('de'))||''
}
// flag-icons uses subdivision identifiers for Ascension and Tristan da Cunha.
// Northern Ireland keeps the UK flag rather than implying an official individual flag.
export function flagIconCode(host){
  const code=hostCode(host)
  if(code==='GB-NIR')return 'gb'
  if(code==='AC')return 'sh-ac'
  if(code==='TA')return 'sh-ta'
  if(code==='EA'||!flagIndices.has(code))return null
  return code.toLowerCase()
}
