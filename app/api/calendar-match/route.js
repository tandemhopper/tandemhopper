import {getCalendarData} from '../../../lib/calendar'
import {calendarDetails} from '../../../lib/calendarPayload'

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id')
  if (!id || id.length > 256) {
    return Response.json({error: 'Ungültige Spiel-ID'}, {status: 400, headers: {'Cache-Control': 'no-store'}})
  }

  const {matches} = await getCalendarData({withBadges: false})
  const match = matches.find(item => item._id === id)
  if (!match) {
    return Response.json({error: 'Spiel nicht gefunden'}, {status: 404, headers: {'Cache-Control': 'no-store'}})
  }

  return Response.json(calendarDetails(match), {
    headers: {'Cache-Control': 'public, max-age=0, s-maxage=900, stale-while-revalidate=300'},
  })
}
