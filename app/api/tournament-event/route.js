import {getTournamentDetails} from '../../../lib/tournamentData'

export async function GET(request) {
  const id=new URL(request.url).searchParams.get('id')
  if(!id||!/^[-a-zA-Z0-9_.]{1,128}$/.test(id)||id.startsWith('drafts.')||id.startsWith('versions.'))return Response.json({error:'Ungültige Veranstaltung'},{status:400})
  try{
    const data=await getTournamentDetails(id)
    if(!data)return Response.json({error:'Veranstaltung nicht gefunden'},{status:404})
    return Response.json(data,{headers:{'Cache-Control':'public, s-maxage=900, stale-while-revalidate=1800'}})
  }catch(error){
    console.error('Turnierkompass: Detailabruf fehlgeschlagen',error)
    return Response.json({error:'Details momentan nicht verfügbar'},{status:503})
  }
}
