import {getClubBadgeLookup,readClubBadges} from '../../../lib/clubBadges'

const REVALIDATE_SECONDS = 60 * 60 * 24 * 30

const TEAM_IDS = {
  'al ahly tripoli': '142451',
  'paris saint germain': '133714',
  'fenerbahce': '133807',
}

const TEAM_ALIASES = {
  'al ahly tripoli': 'Al Ahli Tripoli',
  'crvena zvezda': 'Red Star Belgrade',
  'aek athen': 'AEK Athens',
  'olympiakos piraus': 'Olympiacos',
  'panathinaikos athen': 'Panathinaikos',
  'gnk dinamo zagreb': 'Dinamo Zagreb',
  'hnk hajduk split': 'Hajduk Split',
  'fc bayern munchen': 'Bayern Munich',
  'ajax amsterdam': 'Ajax',
  'feyenoord rotterdam': 'Feyenoord',
  'glentoran fc': 'Glentoran',
  'linfield fc': 'Linfield',
  'calcio foggia 1920': 'Foggia',
  'rsc anderlecht': 'Anderlecht',
  'olympique marseille': 'Marseille',
  'slavia prag': 'Slavia Praha',
  'dinamo bucuresti': 'Dinamo Bucuresti',
  'fenerbahce': 'Fenerbahce',
  'vfb stuttgart': 'VfB Stuttgart',
  'slovan bratislava': 'Slovan Bratislava',
  'club brugge': 'Club Brugge',
  'psv eindhoven': 'PSV Eindhoven',
  'lille osc': 'Lille',
  'rc lens': 'Lens',
  'galatasaray': 'Galatasaray',
  'lask': 'LASK Linz',
  'fcsb': 'FCSB',
}

// Nur gezielte Korrekturen für nachweislich falsche/fehlende Vereinswappen.
// Alle anderen Vereine behalten die bisherige TheSportsDB-Suche unverändert.
const PINNED_BADGES = {
  // Current crests from the Eredivisie and Bohemian FC, targeted by exact team name.
  'sc cambuur': ['https://eredivisie.b-cdn.net/production/clubs/sc-cambuur/SCCambuur_Logo.png'],
  'sc heerenveen': ['https://eredivisie.b-cdn.net/production/clubs/sc-heerenveen/scHeerenveen_Logo.png'],
  'bohemian fc': ['https://www.bohemians.ie/wp-content/uploads/2025/01/bohemian-fc_crest-sm.png', 'https://img.sofascore.com/api/v1/team/3173/image'],
  // Exact club identities from TheSportsDB, HollandseVelden and Sofascore team profiles.
  'vv terneuzen': ['https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_terneuzen_uit_terneuzen.webp?v=20240204165148'],
  'fc s gravenzande': ['https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_gravenzande-fc-s_uit_s-gravenzande.webp?v=20161109180043'],
  'bon boys': ['https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_bon-boys_uit_haaksbergen.webp?v=20260722134407'],
  'croises saint andre bayonne': ['https://img.sofascore.com/api/v1/team/1251748/image','https://api.sofascore.com/api/v1/team/1251748/image'],
  'fc axel': ['https://img.sofascore.com/api/v1/team/1231215/image','https://api.sofascore.com/api/v1/team/1231215/image'],
  'virtus bozen': ['https://img.sofascore.com/api/v1/team/230683/image','https://api.sofascore.com/api/v1/team/230683/image'],
  // Identifizierte niederländische Amateurvereine (HollandseVelden, jeweilige Vereinsseite).
  'vv siddeburen': ['https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_siddeburen_uit_siddeburen.webp?v=20200320213913'],
  'vv znc': ['https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_znc_uit_zuidbroek.webp?v=20161111151025'],
  'dvs 33 ermelo': ['https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_dvs33-ermelo_uit_ermelo.webp?v=20161109165844'],
  'sv delden': ['https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_delden_uit_delden.webp?v=20161109164020'],
  'rood zwart delden': ['https://www.hollandsevelden.nl/images/icon64/club_logo_van_voetbalvereniging_rood-zwart_uit_delden.webp?v=20180103163126'],
  // Vereinswappen vom Stadtsportbund und offizieller BSC-Website, kein historisches Emblem.
  'bsc sud 05': [
    'https://www.ssb-brandenburg.de/verein/club/files/content/Vereine/Logos/neu%202025_BSC%20S%C3%BCd%2005.png',
    'https://www.ssb-brandenburg.de/files/content/Vereine/Logos/neu%202025_BSC%20S%C3%BCd%2005.png',
    'https://www.bsc-sued-05.de/File/WhatsApp%20Image%202024-01-26%20at%2010.28.27.jpeg',
  ],
  // Die aktuelle Wappenversion stammt direkt von der BSG und ist seit 2022 im Einsatz.
  'bsg stahl brandenburg': [
    'https://upload.wikimedia.org/wikipedia/commons/3/3f/BSG_Stahl_Brandenburg_Logo_2022.svg',
  ],
  // Niederländisches Vereinsverzeichnis mit eigener Vereinswappen-Datei (nicht HBS aus anderem Ort).
  'hbs': [
    'https://www.hollandsevelden.nl/images/icon/club_logo_van_voetbalvereniging_hbs_uit_den-haag.webp?v=20200928131742',
    'https://www.hollandsevelden.nl/images/club_logo_van_voetbalvereniging_hbs_uit_den-haag.png',
  ],
  'red star fc': [
    'https://upload.wikimedia.org/wikipedia/commons/a/ac/Logo_Red_Star_FC_2014.svg',
  ],
  'as saint etienne': [
    'https://www.asse.fr/img/mediakit/Logo_ASSE_Quadri_RVB.png',
  ],
  'raec mons': [
    'https://fanshop.raecmons44.be/cdn/shop/files/Mons-logo.png?v=1768412580',
  ],
  'ksk heist': [
    'https://cdn-img.zerozero.pt/img/logos/equipas/43577_imgbank_1687789932.png',
    'https://primary.jwwb.nl/public/u/p/j/temp-bpazrmsmlmyifrylaudz/k-sk_-heist-transparant-high.png?enable=upscale&enable-io=true&fit=bounds&width=1200',
  ],
  'apoel nikosia': [
    'https://upload.wikimedia.org/wikipedia/commons/9/93/APOEL_%28logo_with_stars%29.svg',
  ],
  'apoel nicosia': [
    'https://upload.wikimedia.org/wikipedia/commons/9/93/APOEL_%28logo_with_stars%29.svg',
  ],
  'omonia nikosia': [
    'https://www.footylogos.com/dls/logo/ac-omonia-nicosia.png',
    'https://sportsbouts.com/img/teams%2F133986%2Fbadge.png',
  ],
  'omonia nicosia': [
    'https://www.footylogos.com/dls/logo/ac-omonia-nicosia.png',
    'https://sportsbouts.com/img/teams%2F133986%2Fbadge.png',
  ],
  'als omonia 29m': [
    'https://www.footylogos.com/dls/logo/omonia-29m.png',
  ],
  'omonia 29m': [
    'https://www.footylogos.com/dls/logo/omonia-29m.png',
  ],
  'omonia 29is maiou': [
    'https://www.footylogos.com/dls/logo/omonia-29m.png',
  ],
}

async function fetchPinnedBadge(url) {
  const response = await fetch(url, {
    next: {revalidate: REVALIDATE_SECONDS},
    headers: url.includes('upload.wikimedia.org')
      ? {'User-Agent': 'Tandemhopper/1.0 (https://tandemhopper.de)'}
      : {},
  })
  if (!response.ok) return null

  const contentType = (response.headers.get('content-type') || '').split(';')[0].toLowerCase()
  if (!['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp'].includes(contentType)) return null

  const length = Number(response.headers.get('content-length') || 0)
  if (length > 5 * 1024 * 1024) return null
  const body = await response.arrayBuffer()
  if (!body.byteLength || body.byteLength > 5 * 1024 * 1024) return null
  return {body, contentType}
}

// External source files keep their long fetch cache. The public route is
// cached at the CDN for six hours; missing badges are retried after 30 minutes.
const SUCCESS_CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=3600',
  'CDN-Cache-Control': 'public, max-age=21600',
  'Vercel-CDN-Cache-Control': 'public, max-age=21600',
}

const FALLBACK_CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=1800',
  'CDN-Cache-Control': 'public, max-age=1800',
  'Vercel-CDN-Cache-Control': 'public, max-age=1800',
}

function normalize(value = '') {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .toLowerCase()
}

function searchName(team) {
  const normalized = normalize(team)
  return TEAM_ALIASES[normalized] || team
}

function initials(team) {
  const parts = String(team || '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (!parts.length) return 'TH'
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase()
  return parts.slice(0, 3).map((part) => part[0]).join('').toUpperCase()
}

function fallbackSvg(team) {
  const label = initials(team).replace(/[<>&"']/g, '')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img"><rect x="4" y="4" width="88" height="88" rx="6" fill="#eeece8" stroke="#e0ddd7" stroke-width="2"/><text x="48" y="55" text-anchor="middle" dominant-baseline="middle" font-family="Arial,Helvetica,sans-serif" font-size="28" font-weight="600" fill="#686764">${label}</text></svg>`
}

async function fetchTeamData(team) {
  const normalized = normalize(team)
  const teamId = TEAM_IDS[normalized]

  if (teamId) {
    const response = await fetch(`https://www.thesportsdb.com/api/v1/json/123/lookupteam.php?id=${teamId}`, {
      next: {revalidate: REVALIDATE_SECONDS},
    })
    if (response.ok) {
      const data = await response.json()
      const teams = Array.isArray(data?.teams) ? data.teams : []
      if (teams.length) return teams
    }
  }

  const query = searchName(team)
  const response = await fetch(`https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(query)}`, {
    next: {revalidate: REVALIDATE_SECONDS},
  })
  if (!response.ok) return []

  const data = await response.json()
  return Array.isArray(data?.teams) ? data.teams : []
}

async function fetchBadge(team) {
  const pinned = PINNED_BADGES[normalize(team)]
  if (pinned) {
    // Bei diesen Vereinen keinesfalls das erste ähnlich benannte API-Ergebnis
    // anzeigen (Red Star FC wurde sonst fälschlich SK Beveren zugeordnet).
    for (const url of pinned) {
      try {
        const badge = await fetchPinnedBadge(url)
        if (badge) return badge
      } catch (error) {
        console.warn('Pinned badge unavailable:', team, error)
      }
    }
    return null
  }

  const query = searchName(team)
  const teams = await fetchTeamData(team)
  if (!teams.length) return null

  const wanted = normalize(query)
  const soccerTeams = teams.filter((item) => item?.strSport === 'Soccer' || item?.strSport === 'Football')
  const exact = soccerTeams.filter(item=>normalize(item?.strTeam)===wanted||normalize(item?.strTeamShort)===wanted||String(item?.strTeamAlternate||'').split(/[;,]/).some(name=>normalize(name)===wanted))
  const uniqueExact=[...new Map(exact.map(item=>[item.idTeam,item])).values()]
  const candidate = TEAM_IDS[normalize(team)] ? soccerTeams.find(item=>String(item.idTeam)===TEAM_IDS[normalize(team)]) : uniqueExact.length===1 ? uniqueExact[0] : null

  if (!candidate?.strBadge || /(?:default|placeholder|no[-_]?badge)/i.test(candidate.strBadge)) return null

  const badgeResponse = await fetch(candidate.strBadge, {next: {revalidate: REVALIDATE_SECONDS}})
  if (!badgeResponse.ok) return null

  const contentType = (badgeResponse.headers.get('content-type') || '').split(';')[0].toLowerCase()
  if (!['image/svg+xml', 'image/png', 'image/jpeg', 'image/webp'].includes(contentType)) return null
  const length = Number(badgeResponse.headers.get('content-length') || 0)
  if (length > 5 * 1024 * 1024) return null
  const body = await badgeResponse.arrayBuffer()
  if (!body.byteLength || body.byteLength > 5 * 1024 * 1024) return null
  return {body, contentType}
}

export async function GET(request) {
  const {searchParams} = new URL(request.url)
  const team = (searchParams.get('team') || '').trim().slice(0, 120)
  if(process.env.VERCEL_ENV==='preview'&&searchParams.get('registry')==='1'){
    const rows=await readClubBadges()
    return Response.json(rows,{headers:{'Cache-Control':'no-store'}})
  }

  if (!team) {
    return new Response(fallbackSvg('TH'), {
      headers: {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        ...FALLBACK_CACHE_HEADERS,
      },
    })
  }

  try {
    const lookup=await getClubBadgeLookup()
    const override=lookup(team)
    if(override)return new Response(null,{status:307,headers:{Location:override,...SUCCESS_CACHE_HEADERS,'X-Club-Mark-Status':'editorial'}})
    const badge = await fetchBadge(team)
    if (badge) {
      return new Response(badge.body, {
        headers: {
          'Content-Type': badge.contentType,
          'X-Club-Mark-Status': 'badge',
          ...SUCCESS_CACHE_HEADERS,
        },
      })
    }
  } catch (error) {
    console.error('Club badge lookup failed:', team, error)
  }

  return new Response(fallbackSvg(team), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'X-Club-Mark-Status': 'missing',
      ...FALLBACK_CACHE_HEADERS,
    },
  })
}
