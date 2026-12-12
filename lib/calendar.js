import {sanityClient} from './sanity'
import {starterMatches} from './calendarStarter'
import {championsLeagueMatches} from './calendarChampionsLeague'
import {europaConferenceMatches} from './calendarEuropaConferenceTips'
import {radarMatches} from './calendarRadarTips'
import {selectedMatches} from './calendarUserSelections'
import {furtherMatches} from './calendarAdditionalDerbies'
import {lowerLeagueMatches} from './calendarLowerLeagues2026'
import {germanCupMatches} from './calendarGermanCup2026'
import {octoberMatchExtras} from './calendarOctoberExtras'
import {mayDerbyMatches} from './calendarNewMayDerbies'
import {womensDerbyMatches} from './calendarWomensDerby2026'
import {specialOctober29Matches} from './calendarOctober29Specials'
import {november2026Additions} from './calendarNovember2026Additions'
import {november02SelectedMatches} from './calendarNovember02Selections'
import {classicDerbiesNovember2026} from './calendarClassicDerbiesNovember2026'
import {dutchVillageDerbies2027} from './calendarDutchVillageDerbies2027'
import {dutchDerbyFindsDecember2026} from './calendarDutchDerbyFindsDecember2026'
import {specialStadiumMatches2027} from './calendarSpecialStadiums2027'
import {selectedCupDerbyMatches2027} from './calendarSelectedCupDerbies2027'
import {internationalDerbyMatchesDecember2026} from './calendarGlobalDerbyResearchDec2026'
import {furtherFansceneDerbies2027} from './calendarDerbyAdditionalDec09'

// Wettbewerbsphasen werden bewusst nicht mehr veröffentlicht.
// Stattdessen erscheinen ausschließlich redaktionell ausgewählte Spiele.
const matchProjection = `{
  _id,
  homeTeam,
  awayTeam,
  country,
  region,
  regions,
  internationalCompetition,
  city,
  stadium,
  sport,
  dateStatus,
  matchDate,
  kickoffTime,
  dateFrom,
  dateTo,
  categories,
  priority,
  shortDescription,
  background,
  confirmedInfo,
  editorialAssessment,
  awayFans,
  ticketSituation,
  tags,
  lastChecked,
  sources,
  sourceUrls,
  "article": article->{title, "slug": slug.current}
}`

const editorialArticleLinks = [
  {
    matchDate: '2026-10-27',
    homeTeam: 'koninklijkehfc',
    awayTeam: 'goaheadeagles',
    article: {
      title: 'KNVB-Pokal: Des Hoppers Liebling!',
      slug: 'knvb-pokal-des-hoppers-liebling-2026',
    },
  },
  {
    matchDate: '2026-10-27',
    homeTeam: 'rijnsburgseboys',
    awayTeam: 'fcdenbosch',
    article: {
      title: 'KNVB-Pokal: Des Hoppers Liebling!',
      slug: 'knvb-pokal-des-hoppers-liebling-2026',
    },
  },
  {
    matchDate: '2026-10-28',
    homeTeam: 'joswatergraafsmeer',
    awayTeam: 'nacbreda',
    article: {
      title: 'KNVB-Pokal: Des Hoppers Liebling!',
      slug: 'knvb-pokal-des-hoppers-liebling-2026',
    },
  },
  {
    matchDate: '2026-10-28',
    homeTeam: 'scgenemuiden',
    awayTeam: 'fcdordrecht',
    article: {
      title: 'KNVB-Pokal: Des Hoppers Liebling!',
      slug: 'knvb-pokal-des-hoppers-liebling-2026',
    },
  },
  {
    matchDate: '2026-10-29',
    homeTeam: 'kozakkenboys',
    awayTeam: 'fcutrecht',
    article: {
      title: 'KNVB-Pokal: Des Hoppers Liebling!',
      slug: 'knvb-pokal-des-hoppers-liebling-2026',
    },
  },
  {
    matchDate: '2026-10-17',
    homeTeam: 'redstar',
    awayTeam: 'saintetienne',
    article: {
      title: '20 Jahre Kampf um Bauer',
      slug: '20-jahre-kampf-um-bauer',
    },
  },
]

function matchKey(item) {
  return [item.homeTeam, item.awayTeam, item.matchDate || item.dateFrom].map(value => value || '').join('|').toLowerCase()
}

function normalizeTeamName(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase()
}

function attachEditorialArticle(match) {
  if (match.article?.slug) return match

  const homeTeam = normalizeTeamName(match.homeTeam)
  const awayTeam = normalizeTeamName(match.awayTeam)

  const link = editorialArticleLinks.find((item) => (
    item.matchDate === match.matchDate
    && homeTeam.includes(item.homeTeam)
    && awayTeam.includes(item.awayTeam)
  ))

  return link ? {...match, article: link.article} : match
}

export async function getCalendarData() {
  let cmsMatches = []
  try {
    cmsMatches = await sanityClient.fetch(
      `*[_type == "calendarMatch"] | order(matchDate asc, dateFrom asc, priority desc) ${matchProjection}`,
      {},
      {next: {revalidate: 300}},
    )
  } catch (error) {
    console.error('Sanity Spieltipps unavailable:', error)
  }

  const baseMatches = [
    ...starterMatches,
    ...radarMatches,
    ...selectedMatches,
    ...furtherMatches,
    ...lowerLeagueMatches,
    ...germanCupMatches,
    ...octoberMatchExtras,
    ...mayDerbyMatches,
    ...womensDerbyMatches,
    ...specialOctober29Matches,
    ...november2026Additions,
    ...november02SelectedMatches,
    ...classicDerbiesNovember2026,
    ...dutchVillageDerbies2027,
    ...dutchDerbyFindsDecember2026,
    ...specialStadiumMatches2027,
    ...selectedCupDerbyMatches2027,
    ...internationalDerbyMatchesDecember2026,
    ...furtherFansceneDerbies2027,
    ...championsLeagueMatches.map((match) => ({...match, internationalCompetition: true})),
    ...europaConferenceMatches.map((match) => ({...match, internationalCompetition: true})),
  ]
  // Diese beiden bisherigen Starter-Partien stammen ebenfalls aus UEFA-Wettbewerben.
  const internationalStarterIds = new Set([
    'starter-match-sporting-galatasaray-2026-09-09',
    'starter-match-juventus-nec-2026-09-17',
  ])
  const baseByKey = new Map(baseMatches.map((match) => [
    matchKey(match),
    {...match, internationalCompetition: match.internationalCompetition || internationalStarterIds.has(match._id)},
  ]))

  for (const match of cmsMatches || []) {
    const key = matchKey(match)
    const existing = baseByKey.get(key)
    // CMS-Overrides erhalten die von den Quellen-Dateien bekannte Wettbewerbszuordnung,
    // solange der Redakteur das Feld nicht ausdrücklich anders setzt.
    baseByKey.set(key, {
      ...existing,
      ...match,
      internationalCompetition: typeof match.internationalCompetition === 'boolean'
        ? match.internationalCompetition
        : Boolean(existing?.internationalCompetition),
    })
  }

  const matches = [...baseByKey.values()]
    .map((match) => {
      // Redaktionelle Terminkorrektur vom 09.12.2026 für einen älteren CMS-Eintrag.
      // Nur anwenden, solange dort noch der überholte Termin hinterlegt ist.
      if (
        match._id === 'caf-club-africain-mc-alger-20261218'
        && (match.matchDate === '2026-12-19' || match.matchDate === '2026-12-18'
          || (!match.matchDate && match.dateFrom === '2026-12-18'))
      ) {
        return {
          ...match,
          matchDate: '2026-12-20',
          dateFrom: null,
          dateTo: null,
          kickoffTime: '17:00',
          dateStatus: 'confirmed',
          confirmedInfo: 'CAF Champions League, 3. Gruppenspieltag: Sonntag, 20. Dezember 2026, 17:00 Uhr Ortszeit, Stade Olympique Hammadi Agrebi in Radès. Die ursprünglich für Samstag geplante Partie wurde laut übereinstimmenden tunesischen und algerischen Medienberichten um 24 Stunden verschoben. Gästefanregelungen bleiben offen.',
          lastChecked: '2026-12-09',
          sourceUrls: [...new Set([...(match.sourceUrls || []),
            'https://www.lapresse.tn/2026/12/07/ligue-des-champions-le-rendez-vous-entre-le-club-africain-et-le-mc-alger-decale-a-cette-date/',
            'https://competition.dz/chrono/club-africain-mca-le-match-decale-de-24-heures.html',
            'https://lebuteur.tn/fr/articles/nouvelle-date-pour-le-match-du-club-africain-face-au-mc-alger',
          ])],
        }
      }
      return match
    })
    .map((match) => {
      if (match._id !== 'caf-club-africain-mc-alger-20261218') return match
      return {
        ...match,
        confirmedInfo: 'Laut Tuniscope startet der freie Online-Vorverkauf am Montag, 14. Dezember 2026, um 10:00 Uhr tunesischer Ortszeit, maximal zwei Karten pro Person. Bis dahin läuft nur der Sponsor-Vorverkauf. Der Ticketshop nennt den 19. Dezember als Spieltag, mehrere lokale Medien melden den 20. Dezember. Bitte vor einer festen Buchung den Spieltermin offiziell abgleichen.',
        lastChecked: '2026-12-12',
        sourceUrls: [...new Set([...(match.sourceUrls || []),
          'https://clubafricain.com/tickets',
          'https://www.tuniscope.com/article/446654/actualites/sport/le-club-africain-lance-la-vente-des-billets-pour-le-choc-face-au-mc-alger-142617',
        ])],
      }
    })
    .map(attachEditorialArticle)
    .sort((a, b) => (a.matchDate || a.dateFrom || '').localeCompare(b.matchDate || b.dateFrom || ''))

  return {matches}
}
