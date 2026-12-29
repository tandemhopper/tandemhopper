import {sanityClient} from './sanity'
import {getClubBadgeLookup} from './clubBadges'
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
  weeklyTipPreference,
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

export async function getCalendarData({withBadges = true} = {}) {
  const lookupPromise=withBadges ? getClubBadgeLookup() : null
  let cmsMatches = []
  try {
    cmsMatches = await sanityClient.fetch(
      `*[_type == "calendarMatch"] | order(matchDate asc, dateFrom asc, priority desc) ${matchProjection}`,
      {},
      {next: {revalidate: 900}},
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
      if (match._id !== 'caf-club-africain-mc-alger-20261218') return match
      if (!['2026-12-18', '2026-12-19', '2026-12-20'].includes(match.matchDate || match.dateFrom)) return match
      return {
        ...match,
        matchDate: '2026-12-19',
        dateFrom: null,
        dateTo: null,
        kickoffTime: '17:00',
        dateStatus: 'confirmed',
        background: match.background?.split(' WICHTIG FÜR REISENDE: Der aktuelle Spielplan der CAF zeigt Samstag, 19. Dezember 2026,')[0],
        shortDescription: 'Club Africain gegen Mouloudia aus Algier: Der Heimbereich ist ausverkauft. Für MC Alger wurden 1.500 Gästekarten bewilligt; die Vergabe ist noch nicht bestätigt.',
        confirmedInfo: 'Samstag, 19. Dezember 2026, 17:00 Uhr Ortszeit, im Stade Olympique Hammadi Agrebi in Radès. Club Africain meldet laut Mosaïque FM ausverkaufte Heimtickets. Die Behörden haben 1.500 Karten für Fans von MC Alger bewilligt; wie sie vergeben werden, ist noch nicht bestätigt.',
        lastChecked: '2026-12-15',
        sourceUrls: [...new Set([...(match.sourceUrls || []).filter((url) => !/decale-a-cette-date|le-match-decale-de-24-heures|nouvelle-date-pour-le-match-du-club-africain/.test(url)),
          'https://clubafricain.com/news/calendar',
          'https://www.mosaiquefm.net/fr/football/1540359/ligue-des-champions-31-500-spectateurs-pour-ca-mc-alger',
          'https://clubisti.com/fr/actualite/2026/12/15/ldc-caf-club-africain-mc-alger-a-guichets-fermes',
          'https://www.lapresse.tn/2026/12/13/ligue-des-champions-le-match-du-club-africain-face-au-mc-alger-officiellement-fixe/',
          'https://clubafricain.com/tickets/01a23147-ef87-715f-abde-193b495f24f2/stade',
          'https://www.tuniscope.com/article/446654/actualites/sport/le-club-africain-lance-la-vente-des-billets-pour-le-choc-face-au-mc-alger-142617',
        ])],
      }
    })
    .map(match => match._id === 'redaktion-speedway-stal-falubaz-2027' ? {...match,matchDate:'2027-05-30',dateStatus:'confirmed',confirmedInfo:'Offizieller Saisonspielplan: Sonntag, 30. Mai 2027. Startzeit noch offen.',lastChecked:'2026-12-16',sourceUrls:["https://www.stalgorzow.pl/index.php/2026/12/02/terminarz-pge-ekstraligi-2027/"]} : match)
    .flatMap(match => match._id === 'redaktion-speedway-stal-falubaz-2027' ? [match,{...match,_id:'redaktion-speedway-falubaz-stal-2027',homeTeam:'Falubaz Zielona Góra',awayTeam:'Stal Gorzów',city:'Zielona Góra',stadium:'Stadion przy Wrocławskiej 69',matchDate:'2027-08-22',confirmedInfo:'Offizieller Saisonspielplan: Sonntag, 22. August 2027. Startzeit noch offen.',shortDescription:'Rückderby des Lubuskie-Derbys auf der Speedwaybahn in Zielona Góra. Kein Fußball, aber eine intensive regionale Fanrivalität.'}] : [match])
    .map(attachEditorialArticle)
    .sort((a, b) => (a.matchDate || a.dateFrom || '').localeCompare(b.matchDate || b.dateFrom || ''))

  if (!withBadges) return {matches}
  const lookup=await lookupPromise
  return {matches:matches.map(match=>({...match,homeBadge:lookup(match.homeTeam),awayBadge:lookup(match.awayTeam)}))}
}

