// Keep list and filter data in the initial page; load the longer editorial
// details only when a visitor opens a match.
export function calendarSummary(match) {
  const {
    _id, homeTeam, awayTeam, country, region, regions,
    internationalCompetition, city, stadium, sport, dateStatus, matchDate,
    kickoffTime, dateFrom, dateTo, categories, priority, shortDescription,
    article, homeBadge, awayBadge,
  } = match
  return {
    _id, homeTeam, awayTeam, country, region, regions,
    internationalCompetition, city, stadium, sport, dateStatus, matchDate,
    kickoffTime, dateFrom, dateTo, categories, priority, shortDescription,
    article, homeBadge, awayBadge,
  }
}

export function calendarDetails(match) {
  const {
    _id, background, editorialAssessment, confirmedInfo, awayFans,
    ticketSituation, sources, sourceUrls, lastChecked,
  } = match
  return {
    _id, background, editorialAssessment, confirmedInfo, awayFans,
    ticketSituation, sources, sourceUrls, lastChecked,
  }
}
