import {defineArrayMember, defineField, defineType} from 'sanity'

export const calendarMatch = defineType({
  name: 'calendarMatch',
  title: 'Spieltipp',
  type: 'document',
  fields: [
    defineField({
      name: 'homeTeam',
      title: 'Heimteam',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'awayTeam',
      title: 'Auswärtsteam',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'country',
      title: 'Land',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'region',
      title: 'Alte Weltregion (Bestandsdaten)',
      type: 'string',
      description: 'Nur für alte Kalendereinträge, für neue Tipps bitte die Regionen darunter benutzen.',
      hidden: true,
    }),
    defineField({
      name: 'regions',
      title: 'Zusätzliche Regionen',
      description: 'Optional. Geografische Regionen werden bereits automatisch aus dem Land abgeleitet.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {
        list: [
          {title: 'Deutschland', value: 'deutschland'},
          {title: 'BeNeLux', value: 'benelux'},
          {title: 'Polen', value: 'polen'},
          {title: 'Balkan', value: 'balkan'},
          {title: 'Nordafrika', value: 'nordafrika'},
          {title: 'International', value: 'international'},
          {title: 'Italien', value: 'italien'},
          {title: 'Weitere Länder', value: 'weitere'},
        ],
      },
    }),
    defineField({
      name: 'internationalCompetition',
      title: 'Internationaler Wettbewerb',
      description: 'Zum Beispiel Champions League, Europa League, Conference League oder CAF-Wettbewerbe. Zusätzlich zur geografischen Region filterbar.',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({name: 'city', title: 'Stadt / Ort', type: 'string'}),
    defineField({name: 'stadium', title: 'Stadion', type: 'string'}),
    defineField({
      name: 'sport',
      title: 'Sportart',
      type: 'string',
      initialValue: 'football',
      options: {list: [
        {title: 'Fußball', value: 'football'},
        {title: 'Speedway (kein Fußball)', value: 'speedway'},
      ]},
    }),
    defineField({
      name: 'dateStatus',
      title: 'Terminstatus',
      type: 'string',
      initialValue: 'confirmed',
      options: {
        list: [
          {title: 'Fix terminiert', value: 'confirmed'},
          {title: 'Datum / Uhrzeit noch TBC', value: 'tbc'},
          {title: 'Nur Zeitraum bekannt', value: 'window'},
          {title: 'Nur vormerken, noch kein Datum', value: 'unscheduled'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'matchDate',
      title: 'Spieldatum',
      type: 'date',
      hidden: ({document}) => ['window', 'unscheduled'].includes(document?.dateStatus),
      validation: (rule) => rule.custom((value, context) => {
        if (!['window', 'unscheduled'].includes(context.document?.dateStatus) && !value) return 'Bitte ein Datum eintragen.'
        return true
      }),
    }),
    defineField({
      name: 'kickoffTime',
      title: 'Anstoßzeit',
      description: 'Format zum Beispiel 20:45. Leer lassen, wenn noch nicht bekannt.',
      type: 'string',
      hidden: ({document}) => ['window', 'unscheduled'].includes(document?.dateStatus),
      validation: (rule) => rule.regex(/^([01]\d|2[0-3]):[0-5]\d$/, {name: 'Uhrzeit', invert: false}).warning('Bitte möglichst im Format HH:MM eintragen.'),
    }),
    defineField({
      name: 'dateFrom',
      title: 'Zeitraum von',
      type: 'date',
      hidden: ({document}) => document?.dateStatus !== 'window',
      validation: (rule) => rule.custom((value, context) => {
        if (context.document?.dateStatus === 'window' && !value) return 'Bitte den Beginn des Zeitraums eintragen.'
        return true
      }),
    }),
    defineField({
      name: 'dateTo',
      title: 'Zeitraum bis',
      type: 'date',
      hidden: ({document}) => document?.dateStatus !== 'window',
      validation: (rule) => rule.custom((value, context) => {
        if (context.document?.dateStatus === 'window' && !value) return 'Bitte das Ende des Zeitraums eintragen.'
        return true
      }),
    }),
    defineField({
      name: 'categories',
      title: 'Warum ist das Spiel interessant?',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {
        list: [
          {title: 'Ultras / Fanszene', value: 'fanszene'},
          {title: 'Krawallspiel', value: 'krawallspiel'},
          {title: 'Derby / Rivalität', value: 'rivalitaet'},
          {title: 'Besonderes Stadion', value: 'besonderes_stadion'},
          {title: 'Seltenes Spiel', value: 'seltenes_spiel'},
          {title: 'Abschiedsspiel', value: 'abschiedsspiel'},
          {title: 'Dorfderby', value: 'dorfderby'},
          {title: 'Andere Sportart', value: 'andere_sportart'},
          {title: 'Große Auswärtsfahrt', value: 'auswaertsfahrt'},
          {title: 'Besonderer Anlass (Altbestand)', value: 'anlass'},
          {title: 'Unter dem Radar (Altbestand)', value: 'unter_dem_radar'},
        ],
      },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'priority',
      title: 'Priorität',
      description: '3 = Tandemhopper-Highlight. Normale Tipps können Priorität 1 oder 2 behalten.',
      type: 'number',
      initialValue: 2,
      options: {
        list: [
          {title: '1 – interessant', value: 1},
          {title: '2 – klare Empfehlung', value: 2},
          {title: '3 – Tandemhopper-Highlight', value: 3},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required().integer().min(1).max(3),
    }),
    defineField({
      name: 'weeklyTipPreference',
      title: 'Tipp der Woche (optional)',
      description: 'Normalerweise automatisch. Bevorzugen oder ausschließen wirkt nur in der Woche des Spiels; danach musst du nichts zurücksetzen.',
      type: 'string',
      options:{list:[{title:'Automatisch',value:'auto'},{title:'Bevorzugen',value:'prefer'},{title:'Nicht als Wochentipp verwenden',value:'exclude'}],layout:'radio'},
      initialValue:'auto'
    }),
    defineField({
      name: 'shortDescription',
      title: 'Kurzbegründung',
      description: 'Warum gehört genau dieses Spiel in den Kalender? Maximal 300 Zeichen.',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'background',
      title: 'Hintergrund',
      description: 'Optional: etwas ausführlicher erklären, warum die Partie interessant ist.',
      type: 'text',
      rows: 6,
    }),
    defineField({
      name: 'confirmedInfo',
      title: 'Bestätigte Informationen',
      description: 'Belegte Fakten, zum Beispiel Gästekontingent, Fanmarsch oder Verkaufsstatus.',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'editorialAssessment',
      title: 'Unsere Einschätzung',
      description: 'Redaktionelle Einschätzung klar getrennt von bestätigten Fakten.',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'awayFans',
      title: 'Gästefans',
      type: 'string',
      options: {
        list: [
          {title: 'Zugelassen', value: 'allowed'},
          {title: 'Ausgeschlossen', value: 'banned'},
          {title: 'Unklar', value: 'unclear'},
          {title: 'Nicht relevant', value: 'not_relevant'},
        ],
        layout: 'dropdown',
      },
    }),
    defineField({
      name: 'ticketSituation',
      title: 'Ticketlage',
      type: 'string',
      options: {
        list: [
          {title: 'Normal', value: 'normal'},
          {title: 'Angespannt', value: 'tight'},
          {title: 'Schwierig', value: 'difficult'},
          {title: 'Unbekannt', value: 'unknown'},
        ],
        layout: 'dropdown',
      },
    }),
    defineField({
      name: 'tags',
      title: 'Interne / zusätzliche Tags',
      description: 'Zum Beispiel Dorfderby, Amateur, Finale, Stadionabschied oder Pyro.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'sources',
      title: 'Quellen',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'type',
              title: 'Quellentyp',
              type: 'string',
              options: {
                list: [
                  {title: 'Verein / Verband', value: 'official'},
                  {title: 'Lokales Medium', value: 'local_media'},
                  {title: 'Fanmedium', value: 'fan_media'},
                  {title: 'Social Media', value: 'social_media'},
                  {title: 'Forum', value: 'forum'},
                  {title: 'Sonstiges', value: 'other'},
                ],
                layout: 'dropdown',
              },
            }),
            defineField({name: 'url', title: 'Link', type: 'url'}),
            defineField({name: 'note', title: 'Notiz', type: 'string'}),
          ],
          preview: {
            select: {title: 'note', subtitle: 'type'},
            prepare({title, subtitle}) {
              return {title: title || 'Quelle', subtitle}
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'lastChecked',
      title: 'Zuletzt geprüft',
      type: 'date',
    }),
    defineField({
      name: 'article',
      title: 'Passender Tandemhopper-Artikel',
      type: 'reference',
      to: [{type: 'article'}],
    }),
  ],
  orderings: [
    {
      title: 'Nächste zuerst',
      name: 'matchDateAsc',
      by: [{field: 'matchDate', direction: 'asc'}],
    },
    {
      title: 'Highlights zuerst',
      name: 'priorityDesc',
      by: [{field: 'priority', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      homeTeam: 'homeTeam',
      awayTeam: 'awayTeam',
      country: 'country',
      matchDate: 'matchDate',
      dateFrom: 'dateFrom',
      dateStatus: 'dateStatus',
      priority: 'priority',
    },
    prepare({homeTeam, awayTeam, country, matchDate, dateFrom, dateStatus, priority}) {
      const dateValue = matchDate || dateFrom
      const date = dateValue ? new Date(`${dateValue}T12:00:00`).toLocaleDateString('de-DE') : 'Termin offen'
      const status = dateStatus === 'confirmed' ? 'fix' : dateStatus === 'window' ? 'Zeitraum' : dateStatus === 'unscheduled' ? 'Vormerker' : 'TBC'

      return {
        title: `${homeTeam || '?'} – ${awayTeam || '?'}`,
        subtitle: [date, country, `Prio ${priority || '–'}`, status].filter(Boolean).join(' · '),
      }
    },
  },
})
