import {flagIconCode} from '../../lib/tournamentFlags.mjs'
export default function CountryFlag({host}){
  const code=flagIconCode(host)
  return code?<span className={'tc-flag fi fi-'+code} aria-hidden="true"/>:null
}
