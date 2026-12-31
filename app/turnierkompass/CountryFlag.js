import {flagPosition,FLAG_COLUMNS,FLAG_ROWS} from '../../lib/tournamentFlags.mjs'
export default function CountryFlag({host}){
  const pos=flagPosition(host)
  return pos?<span className="tc-flag" aria-hidden="true" style={{backgroundSize:`${FLAG_COLUMNS*100}% ${FLAG_ROWS*100}%`,backgroundPosition:`${pos.x}% ${pos.y}%`}}/>:null
}
