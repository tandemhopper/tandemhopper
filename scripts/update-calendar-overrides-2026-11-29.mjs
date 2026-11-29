import {createClient} from 'next-sanity'

if (!process.env.SANITY_WRITE_TOKEN) {
  throw new Error('SANITY_WRITE_TOKEN fehlt; keine Veröffentlichung vornehmen.')
}

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || '90kx3kio',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2026-08-20',
  useCdn: false,
  token: process.env.SANITY_WRITE_TOKEN,
  perspective: 'raw',
})

const checkedAt = '2026-11-29'
const normalize = (value = '') => String(value)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]/gi, '')
  .toLowerCase()

const fixes = [
  {
    label: 'Odra Opole – Ruch Chorzów',
    home: ['odra opole'], away: ['ruch chorzow'],
    state: (d) => {
      if (d.dateStatus === 'confirmed' && d.matchDate === '2026-12-02' && d.kickoffTime === '18:00') return 'current'
      if (d.dateStatus === 'window' && d.dateFrom === '2026-12-01' && d.dateTo === '2026-12-03') return 'old'
      return 'conflict'
    },
    set: {dateStatus: 'confirmed', matchDate: '2026-12-02', kickoffTime: '18:00'},
    unset: ['dateFrom', 'dateTo'],
    marker: '[TH-2026-11-29-ODRA]',
    info: 'UPDATE 29.11.2026: TVP Sport führt das Pokal-Achtelfinale am Mittwoch, 02.12.2026 um 18:00 Uhr Ortszeit. Der zuvor eingetragene Zeitraum 01.–03.12. ist damit überholt. Die Spielstätte bleibt unverändert, solange keine zusätzliche offizielle Bestätigung vorliegt.',
    sources: [{key: 'src-th-20261129-odra-tvp', type: 'other', url: 'https://sport.tvp.pl/96214948/sts-puchar-polski-202627-kiedy-mecze-18-finalu-terminarz-i-plan-transmisji', note: 'TVP Sport, 25.11.2026: verbindliche Ansetzung 02.12.2026, 18:00 Uhr.'}],
  },
  {
    label: 'Avia Świdnik – Górnik Łęczna',
    home: ['avia swidnik'], away: ['gornik leczna'],
    state: (d) => {
      const stadium = normalize(d.stadium)
      const oldStadiums = ['stadionswidnik', 'stadionmiejskiewswidniku', 'stadionmiejskimczeslawakrygiera']
      const newStadium = stadium === normalize('Stadion Miejski im. Czesława Krygiera')
      if (d.matchDate === '2026-12-06' && d.kickoffTime === '12:00' && newStadium) return 'current'
      if ((d.matchDate === '2026-12-05' && d.kickoffTime === '17:00' || d.matchDate === '2026-12-06' && d.kickoffTime === '12:00') && oldStadiums.includes(stadium)) return 'old'
      return 'conflict'
    },
    set: {matchDate: '2026-12-06', kickoffTime: '12:00', stadium: 'Stadion Miejski im. Czesława Krygiera'},
    marker: '[TH-2026-11-29-AVIA-LECZNA]',
    info: 'UPDATE 29.11.2026: Avia bestätigt nach der witterungsbedingten Absage gegen Olimpia Grudziądz das Heimspiel gegen Górnik Łęczna am Sonntag, 06.12.2026, 12:00 Uhr im Stadion Miejski im. Czesława Krygiera.',
    sources: [{key: 'src-th-20261129-avia-leczna', type: 'official', url: 'https://avia-swidnik.pl/pilka-nozna/ogloszenia/mecz-z-olimpia-grudziadz-odwolany/', note: 'Avia Świdnik, 28.11.2026: Ersatztermin, Anstoß und Stadion.'}],
  },
  {
    label: 'MC Alger – Zamalek',
    home: ['mc alger', 'mouloudia alger', 'mca'], away: ['zamalek', 'zamalek sc'],
    state: (d) => {
      if (d.matchDate === '2026-12-04' && d.kickoffTime === '20:00') return 'current'
      if (d.matchDate === '2026-12-04' && d.kickoffTime === '21:00') return 'old'
      return 'conflict'
    },
    set: {kickoffTime: '20:00'},
    marker: '[TH-2026-11-29-MCA-ZAMALEK]',
    info: 'UPDATE 29.11.2026: APS nennt Freitag, 04.12.2026, 20:00 Uhr algerische Ortszeit am Stade Ali Ammar (Ali La Pointe) in Douera. 21:00 Uhr entspricht der Kairoer Zeit, nicht der Ortszeit in Algier.',
    sources: [{key: 'src-th-20261129-mca-aps', type: 'local_media', url: 'https://www.aps.dz/fr/sports/sport-collectif/mwyxfks7-le-mouloudia-pour-une-bonne-entree-en-jeu-a-zanzibar', note: 'Algérie Presse Service, 27.11.2026: MC Alger – Zamalek, 04.12., 20:00 Uhr.'}],
  },
  {
    label: 'Crvena Zvezda – Trabzonspor',
    home: ['crvena zvezda'], away: ['trabzonspor'],
    state: (d) => {
      if (d.matchDate === '2026-12-17' && d.kickoffTime === '20:00') return 'current'
      if (d.matchDate === '2026-12-17' && d.kickoffTime === '21:00') return 'old'
      return 'conflict'
    },
    set: {kickoffTime: '20:00'},
    marker: '[TH-2026-11-29-ZVEZDA-TRABZON]',
    info: 'UPDATE 29.11.2026: UEFA bestätigt Donnerstag, 17.12.2026, 20:00 Uhr Ortszeit (CET) im Stadion Rajko Mitić.',
    sources: [{key: 'src-th-20261129-zvezda-uefa', type: 'official', url: 'https://www.uefa.com/uefaconferenceleague/match/2050404--crvena-zvezda-vs-trabzonspor/', note: 'UEFA-Matchseite: 17.12.2026, 20:00 Uhr.'}],
  },
  {
    label: 'sc Heerenveen – SC Cambuur',
    home: ['sc heerenveen', 'heerenveen'], away: ['sc cambuur', 'cambuur'],
    state: (d) => {
      if (d.matchDate !== '2026-12-06' || d.kickoffTime !== '12:15') return 'conflict'
      if (d.ticketSituation === 'difficult') return 'current'
      if (d.ticketSituation === 'unknown') return 'old'
      return 'conflict'
    },
    set: {ticketSituation: 'difficult'},
    marker: '[TH-2026-11-29-HEERENVEEN-SOLDOUT]',
    info: 'UPDATE 29.11.2026: sc Heerenveen bezeichnet das Heimspiel am 06.12.2026 um 12:15 Uhr im Abe Lenstra Stadion als ausverkauft; zwei letzte Tickets werden nur noch über eine Partnerverlosung vergeben.',
    sources: [{key: 'src-th-20261129-heerenveen', type: 'official', url: 'https://www.sc-heerenveen.nl/d3r8y', note: 'sc Heerenveen, 26.11.2026: ausverkauft, nur noch zwei Tickets über Verlosung.'}],
  },
  {
    label: 'Excelsior ’31 – NEC',
    home: ['excelsior 31', 'excelsior31'], away: ['nec', 'nec nijmegen'],
    state: (d) => {
      if (d.matchDate !== '2026-12-17' || d.kickoffTime !== '18:45') return 'conflict'
      if (d.awayFans === 'allowed' && d.ticketSituation === 'difficult') return 'current'
      if (['unclear', 'allowed'].includes(d.awayFans) && ['unknown', 'difficult'].includes(d.ticketSituation)) return 'old'
      return 'conflict'
    },
    set: {awayFans: 'allowed', ticketSituation: 'difficult'},
    marker: '[TH-2026-11-29-EXCELSIOR-NEC-AWAY]',
    info: 'UPDATE 29.11.2026: NEC bestätigt 200 Gästekarten; Verkaufsstart 30.11.2026, 18:00 Uhr ausschließlich für Uitkaart++-Inhaber. Es gilt eine Buskombination, vorläufige Abfahrt 15:30 Uhr, Gesamtpreis 39,50 €. Excelsior meldet weiterhin keine Genehmigung für die geplante Kapazitätserweiterung; eine neue Entscheidung wird am 03.12.2026 erwartet.',
    sources: [
      {key: 'src-th-20261129-nec-away', type: 'official', url: 'https://nec.gxcloud.net/nieuws/nieuws/kaartverkoopinformatie-excelsior-31-n.e.c..htm', note: 'NEC: 200 Gästekarten, Uitkaart++-Vorverkauf und Buskombination.'},
      {key: 'src-th-20261129-excelsior-capacity', type: 'official', url: 'https://www.excelsior31.nl/10158/nieuws/nog-geen-groen-licht-voor-extra-capaciteit-bij-excelsior-31-nec-nijmegen', note: 'Excelsior ’31: Kapazitätserweiterung noch nicht genehmigt; neue Entscheidung erhofft am 03.12.'},
    ],
  },
  {
    label: 'GVVV – Feyenoord',
    home: ['gvvv'], away: ['feyenoord', 'feyenoord rotterdam'],
    state: (d) => {
      if (d.matchDate !== '2026-12-16' || d.kickoffTime !== '18:45') return 'conflict'
      if (d.ticketSituation === 'difficult') return 'current'
      if (d.ticketSituation === 'unknown') return 'old'
      return 'conflict'
    },
    set: {ticketSituation: 'difficult'},
    marker: '[TH-2026-11-29-GVVV-EXTRA-TICKETS]',
    info: 'UPDATE 29.11.2026: Ab 30.11.2026, 18:00 Uhr dürfen berechtigte Vereinsangehörige zwei weitere Tickets bestellen (insgesamt maximal vier). Ein freier Verkauf ist weiterhin nicht bestätigt.',
    sources: [{key: 'src-th-20261129-gvvv', type: 'official', url: 'https://www.gvvv.nl/nieuws/2026/11/goed-nieuws-extra-tickets-bestellen-voor-feyenoord-thuis-vanaf-maandag-mogelijk/', note: 'GVVV, 25.11.2026: zwei zusätzliche Karten ab 30.11., 18:00 Uhr.'}],
  },
  {
    label: 'Kickers Offenbach – SSV Ulm',
    home: ['kickers offenbach'], away: ['ssv ulm', 'ssv ulm 1846 fussball'],
    state: (d) => d.matchDate === '2026-12-05' && d.kickoffTime === '14:00'
      ? (String(d.confirmedInfo || '').includes('[TH-2026-11-29-KICKERS-TRAIN]') ? 'current' : 'append')
      : 'conflict',
    set: {},
    marker: '[TH-2026-11-29-KICKERS-TRAIN]',
    info: 'UPDATE 29.11.2026: SSV Ulm meldete am 25.11. mehr als 700 verkaufte Spatzenexpress-Fahrkarten; die ursprünglich erforderliche Mindestzahl von 600 ist überschritten. Eine ausdrückliche Bestätigung der Zugdurchführung fehlt weiterhin.',
    sources: [{key: 'src-th-20261129-ulm-train', type: 'official', url: 'https://www.ssvulm1846-fussball.de/profis/samstags-in-offenbach/', note: 'SSV Ulm, 25.11.2026: mehr als 700 verkaufte Sonderzugtickets.'}],
  },
  {
    label: 'Fidelis Andria – Bisceglie',
    home: ['fidelis andria'], away: ['bisceglie', 'as bisceglie'],
    state: (d) => {
      if (d.matchDate !== '2026-11-29' || d.kickoffTime !== '17:00') return 'conflict'
      if (d.awayFans === 'allowed') return 'current'
      if (d.awayFans === 'unclear') return 'old'
      return 'conflict'
    },
    set: {awayFans: 'allowed'},
    marker: '[TH-2026-11-29-ANDRIA-AWAY]',
    info: 'UPDATE 29.11.2026: Die Stadt Andria bestätigt, dass Bisceglie-Anhänger zugelassen sind und die Curva Sud nutzen dürfen. Rund um das Stadion gelten zusätzliche lokale Verkaufs- und Schließungsauflagen.',
    sources: [{key: 'src-th-20261129-andria', type: 'official', url: 'https://www.comune.andria.bt.it/it/news/fidelis-andria-bisceglie-campionato-serie-d-divieto-mescita-e-somministrazione-bevande-in-contenitori-vetro-e-plastica-e-chiusura-delle-attivita-nell-area-di-prefiltraggio', note: 'Città di Andria, 28.11.2026: Gästefans zugelassen, Curva Sud.'}],
  },
  {
    label: 'Avia Świdnik – Górnik Zabrze',
    home: ['avia swidnik'], away: ['gornik zabrze'],
    state: (d) => {
      if (d.matchDate !== '2026-12-01' || d.kickoffTime !== '12:00') return 'conflict'
      if (String(d.confirmedInfo || '').includes('[TH-2026-11-29-AVIA-ZABRZE-RISK]')) return 'current'
      return 'append'
    },
    set: {},
    marker: '[TH-2026-11-29-AVIA-ZABRZE-RISK]',
    info: 'UPDATE 29.11.2026: Avia hat den Platz mit Thermomatten abgedeckt. Die Entscheidung des PZPN über Austragung und Spielort steht weiterhin aus; Stadion Świdnik daher nur als geplant behandeln.',
    sources: [{key: 'src-th-20261129-avia-zabrze-risk', type: 'local_media', url: 'https://www.podkarpacielive.pl/pl/wydarzenia/65637,avia-swidnik-zabezpieczyla-murawe-przed-meczem-z-gornikiem-zabrze', note: 'PodkarpacieLive, 28.11.2026: Thermomatten; PZPN-Entscheidung noch offen.'}],
  },
]

const docs = await client.fetch(
  '*[_type == "calendarMatch" && !(_id in path("drafts.**"))]{_id,_rev,homeTeam,awayTeam,dateStatus,matchDate,kickoffTime,dateFrom,dateTo,stadium,confirmedInfo,awayFans,ticketSituation,sources,sourceUrls,lastChecked}'
)

let changed = 0
let skipped = 0

for (const fix of fixes) {
  const home = fix.home.map(normalize)
  const away = fix.away.map(normalize)
  const matches = docs.filter((doc) => home.includes(normalize(doc.homeTeam)) && away.includes(normalize(doc.awayTeam)))

  if (matches.length !== 1) {
    console.log('↷ ' + fix.label + ': ' + (matches.length === 0 ? 'kein vorhandener CMS-Eintrag' : 'mehrere CMS-Einträge') + '; kein Schreibvorgang.')
    skipped++
    continue
  }

  const doc = matches[0]
  const state = fix.state(doc)
  if (state === 'conflict') {
    console.log('↷ ' + fix.label + ': aktueller CMS-Stand weicht von den erwarteten Alt-/Neuwerten ab; möglicher manueller Eingriff, daher nicht überschrieben.')
    skipped++
    continue
  }

  const set = {}
  if (state === 'old' || state === 'partial') Object.assign(set, fix.set || {})

  const currentInfo = String(doc.confirmedInfo || '')
  if (fix.info && !currentInfo.includes(fix.marker)) {
    set.confirmedInfo = [currentInfo.trim(), fix.marker + ' ' + fix.info].filter(Boolean).join('\n\n')
  }

  const sourceUrls = new Set([
    ...(doc.sources || []).map((source) => source.url).filter(Boolean),
    ...(doc.sourceUrls || []),
  ])
  const sources = [...(doc.sources || [])]
  let sourceAdded = false
  for (const source of fix.sources || []) {
    if (!sourceUrls.has(source.url)) {
      sources.push({_type: 'object', _key: source.key, type: source.type, url: source.url, note: source.note})
      sourceUrls.add(source.url)
      sourceAdded = true
    }
  }
  if (sourceAdded) set.sources = sources
  if (doc.lastChecked !== checkedAt) set.lastChecked = checkedAt

  const hasChanges = Object.keys(set).length > 0 || ((state === 'old' || state === 'partial') && (fix.unset || []).length > 0)
  if (!hasChanges) {
    console.log('✓ ' + fix.label + ': bereits aktuell.')
    continue
  }

  let patch = client.patch(doc._id).ifRevisionId(doc._rev).set(set)
  if ((state === 'old' || state === 'partial') && (fix.unset || []).length > 0) patch = patch.unset(fix.unset)

  try {
    await patch.commit()
    changed++
    console.log('✓ ' + fix.label + ': sichere CMS-Korrektur veröffentlicht; redaktionelle Felder unverändert.')
  } catch (error) {
    skipped++
    console.log('↷ ' + fix.label + ': Revisionskonflikt oder Schreibfehler; kein Überschreiben: ' + String(error.message || error))
  }
}

console.log('Sanity-Abgleich beendet. Geändert: ' + changed + '; übersprungen: ' + skipped + '. Keine neuen Dokumente angelegt.')
