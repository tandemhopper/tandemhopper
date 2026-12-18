// Temporary preview check of the public season maps used for venue matching.
export const dynamic = 'force-dynamic';
const leagueIds = [21,23,654,24,640,2900,35,641,642,27,4863,34,56,55,2901,30,31,33,3010,5381];
export async function GET(request) {
  if (process.env.VERCEL_ENV !== 'preview') return new Response(null, {status:404});
  const league = Number(new URL(request.url).searchParams.get('league'));
  if (!Number.isInteger(league) || !leagueIds[league]) return new Response(null,{status:400});
  const url = 'https://www.europlan-online.de/index.php?id=' + leagueIds[league] + '&s=liga';
  try {
    const response = await fetch(url, {next:{revalidate:86400}, signal:AbortSignal.timeout(14000)});
    const html = await response.text();
    const rows = html.split(/\r?\n/).filter(line => /\b(?:4[7-9]|5[0-5])\.\d{3,}|Image: Wappen|alt="Wappen|LatLng|marker|stadionname/i.test(line));
    return Response.json({status:response.status, title:html.match(/<title>([^<]+)/i)?.[1], length:html.length,rows:rows.map(line=>line.trim().slice(0,600)).slice(0,100)});
  } catch (error) {
    return Response.json({error:error.message});
  }
}
