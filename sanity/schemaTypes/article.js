import {defineArrayMember, defineField, defineType} from 'sanity'

// Treat existing documents with no new field as enabled, in both the UI and the site.
function DefaultOnHomepageInput(props) {
  return props.renderDefault({...props, value: props.value ?? true})
}

export const article = defineType({
  name: 'article',
  title: 'Geschichte',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Titel',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL / Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Kategorie',
      type: 'string',
      options: {
        list: [
          {title: 'Spielbericht', value: 'spielbericht'},
          {title: 'Fankultur / Kurzmeldung', value: 'fankultur'},
          {title: 'Ground', value: 'grounds'},
          {title: 'Reise', value: 'reisen'},
          {title: 'Verein', value: 'verein'},
          {title: 'Derby', value: 'derby'},
          {title: 'Spieler', value: 'spieler'},
        ],
        layout: 'dropdown',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tag',
      title: 'Kleine Kategoriezeile',
      description: 'Zum Beispiel „Regionalliga Südwest“, „Fankultur“ oder „Fußballreisen“.',
      type: 'string',
    }),
    defineField({
      name: 'teaser',
      title: 'Teaser',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(260),
    }),
    defineField({
      name: 'homepageTeaser',
      title: 'Aufmacher-Text (optional)',
      description: 'Etwas ausführlichere Vorschau für die Magazin-Startseite. Wenn leer, verwendet die Webseite den vorhandenen Teaser und bei Bedarf einen kurzen Auszug aus dem Artikel.',
      type: 'text',
      rows: 4,
      validation: rule=>rule.max(300),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Veröffentlichungsdatum',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'showOnHomepage',
      title: 'Auf der Startseite anzeigen',
      description: 'Standardmäßig an. Die fünf neuesten Beiträge (auch Kurzmeldungen) werden automatisch nach Veröffentlichungsdatum angezeigt. Ausschalten, um diesen Beitrag nur aus dem großen Aufmacherbereich auszublenden.',
      type: 'boolean',
      initialValue: true,
      components: {input: DefaultOnHomepageInput},
    }),
    // Legacy values are retained in Sanity but no longer influence the order.
    defineField({name: 'featured', type: 'boolean', hidden: true}),
    defineField({name: 'featuredOrder', type: 'number', hidden: true}),
    defineField({
      name: 'heroImage',
      title: 'Titelbild – eigenes Foto',
      description: 'Hier ein eigenes Foto hochladen. Das ersetzt automatisch das bisherige externe Titelbild mitsamt dessen Bildunterschrift und Lizenzangaben.',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alternativtext', type: 'string'}),
        defineField({name: 'caption', title: 'Bildunterschrift', type: 'string'}),
      ],
      validation: (rule) => rule.custom((value, context) => {
        if (context.document?.category === 'fankultur') return true
        return value ? true : 'Titelbild ist erforderlich.'
      }),
    }),
    defineField({
      name: 'heroExternal',
      title: 'Externes Titelbild (mit Lizenznachweis)',
      type: 'object',
      description: 'Für korrekt lizenzierte Presse- oder Commons-Bilder. Eigenes Foto bevorzugt über Titelbild hochladen.',
      options: {collapsible: true, collapsed: true},
      fields: [
        defineField({name:'url',title:'Bild-URL',type:'url'}),
        defineField({name:'alt',title:'Alternativtext',type:'string'}),
        defineField({name:'caption',title:'Bildunterschrift',type:'string'}),
        defineField({name:'creditUrl',title:'Bildquelle (URL)',type:'url'}),
        defineField({name:'licenseUrl',title:'Lizenz (URL)',type:'url'}),
        defineField({name:'licenseLabel',title:'Lizenzbezeichnung',type:'string'}),
      ],
    }),
    defineField({
      name: 'match',
      title: 'Spielinformationen',
      type: 'object',
      hidden: ({document}) => document?.category !== 'spielbericht',
      fields: [
        defineField({name: 'homeTeam', title: 'Heimteam', type: 'string'}),
        defineField({name: 'awayTeam', title: 'Auswärtsteam', type: 'string'}),
        defineField({name: 'competition', title: 'Wettbewerb / Liga', type: 'string'}),
        defineField({name: 'matchday', title: 'Spieltag / Runde', type: 'string'}),
        defineField({name: 'matchDate', title: 'Spieldatum', type: 'date'}),
        defineField({name: 'stadium', title: 'Stadionname', type: 'string'}),
        defineField({name: 'attendance', title: 'Zuschauer', type: 'string'}),
        defineField({name: 'result', title: 'Ergebnis', type: 'string'}),
      ],
    }),
    defineField({
      name: 'place',
      title: 'Ort & Land',
      type: 'object',
      fields: [
        defineField({name: 'city', title: 'Ort', type: 'string'}),
        defineField({name: 'country', title: 'Land', type: 'string'}),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Artikel',
      description: 'Text und Fotobausteine können frei gemischt werden.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Zwischenüberschrift', value: 'h2'},
            {title: 'Kleine Zwischenüberschrift', value: 'h3'},
            {title: 'Zitat', value: 'blockquote'},
          ],
          lists: [
            {title: 'Aufzählung', value: 'bullet'},
            {title: 'Nummeriert', value: 'number'},
          ],
          marks: {
            decorators: [
              {title: 'Fett', value: 'strong'},
              {title: 'Kursiv', value: 'em'},
              {title: 'Unterstrichen', value: 'underline'},
              {title: 'Durchgestrichen', value: 'strike-through'},
              {title: 'Code', value: 'code'},
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'Ziel',
                    description: 'Interne Seite als /pfad oder vollständige https://-Adresse.',
                    type: 'string',
                    validation: (rule) => rule.required().custom((value) => {
                      if (!value) return true
                      if (value.startsWith('/') && !value.startsWith('//')) return true
                      try {
                        const url = new URL(value)
                        if (url.protocol === 'http:' || url.protocol === 'https:') return true
                      } catch {}
                      return 'Bitte /pfad oder eine vollständige http(s)-Adresse eingeben.'
                    }),
                  }),
                  defineField({
                    name: 'openInNewTab',
                    title: 'In neuem Tab öffnen',
                    type: 'boolean',
                    initialValue: false,
                  }),
                ],
              },
            ],
          },
        }),
        defineArrayMember({
          type: 'image',
          title: 'Großes Einzelbild',
          options: {hotspot: true},
          fields: [
            defineField({name: 'alt', title: 'Alternativtext', type: 'string'}),
            defineField({name: 'caption', title: 'Bildunterschrift', type: 'string'}),
            defineField({
              name: 'width',
              title: 'Darstellung',
              type: 'string',
              initialValue: 'wide',
              options: {
                list: [
                  {title: 'Breit', value: 'wide'},
                  {title: 'Im Text', value: 'text'},
                ],
                layout: 'radio',
              },
            }),
          ],
        }),
        defineArrayMember({
          type: 'object',
          name: 'socialEmbed',
          title: 'Social-Media-Beitrag',
          fields: [
            defineField({
              name: 'url',
              title: 'Beitrags-URL (Instagram, Facebook oder YouTube)',
              description: 'Öffentlichen Beitrag verlinken – das Bild oder Video wird auf der Website erst nach Zustimmung geladen. YouTube-Zeitstempel wie &t=854s werden übernommen.',
              type: 'url',
              validation: (rule) => rule.required().uri({scheme:['https']}).custom(value => {
                if (!value) return true
                try {
                  const parsed = new URL(value)
                  const host = parsed.hostname.replace(/^www\./, '').replace(/^m\./, '').toLowerCase()
                  if (['instagram.com','facebook.com','fb.watch','youtube.com','youtu.be'].includes(host)) return true
                } catch {}
                return 'Bitte eine Instagram-, Facebook- oder YouTube-URL eintragen.'
              }),
            }),
            defineField({name:'title',title:'Kurzer Titel / Hinweis für Leser',type:'string',description:'Wird vor der Zustimmung angezeigt.',validation:(rule)=>rule.max(150)}),
          ],
          preview: {
            select: {title:'title',subtitle:'url'},
            prepare({title,subtitle}) {return {title:title || 'Social-Media-Beitrag',subtitle:subtitle || 'Noch keine URL'}}
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'linkTeaser',
          title: 'Link-Kasten / Weiterlesen',
          fields: [
            defineField({
              name: 'eyebrow',
              title: 'Kleine Zeile oben',
              description: 'Zum Beispiel „SPIELBERICHT · 04.10.2026“ oder „GROUNDHOPPING-KALENDER“.',
              type: 'string',
              initialValue: 'WEITERLESEN',
            }),
            defineField({
              name: 'title',
              title: 'Große Überschrift',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Ziel',
              description: 'Interne Seite als /pfad oder vollständige https://-Adresse.',
              type: 'string',
              validation: (rule) => rule.required().custom((value) => {
                if (!value) return true
                if (value.startsWith('/') && !value.startsWith('//')) return true
                try {
                  const url = new URL(value)
                  if (url.protocol === 'http:' || url.protocol === 'https:') return true
                } catch {}
                return 'Bitte /pfad oder eine vollständige http(s)-Adresse eingeben.'
              }),
            }),
            defineField({
              name: 'cta',
              title: 'Text rechts',
              type: 'string',
              initialValue: 'WEITERLESEN ↗',
            }),
            defineField({
              name: 'openInNewTab',
              title: 'In neuem Tab öffnen',
              type: 'boolean',
              initialValue: false,
            }),
          ],
          preview: {
            select: {title: 'title', subtitle: 'url'},
            prepare({title, subtitle}) {
              return {title: title || 'Link-Kasten', subtitle: subtitle || 'Noch kein Ziel'}
            },
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'imagePair',
          title: 'Zwei Bilder nebeneinander',
          fields: [
            defineField({name: 'left', title: 'Bild links', type: 'image', options: {hotspot: true}}),
            defineField({name: 'right', title: 'Bild rechts', type: 'image', options: {hotspot: true}}),
            defineField({name: 'caption', title: 'Gemeinsame Bildunterschrift', type: 'string'}),
          ],
        }),
        defineArrayMember({
          type: 'object',
          name: 'gallery',
          title: 'Galerie / Fotostrecke',
          fields: [
            defineField({name: 'title', title: 'Galerie-Titel', type: 'string', initialValue: 'Fotostrecke'}),
            defineField({
              name: 'images',
              title: 'Bilder',
              type: 'array',
              options: {layout: 'grid'},
              of: [
                defineArrayMember({
                  type: 'image',
                  options: {hotspot: true},
                  fields: [
                    defineField({name: 'alt', title: 'Alternativtext', type: 'string'}),
                    defineField({name: 'caption', title: 'Bildunterschrift', type: 'string'}),
                  ],
                }),
              ],
              validation: (rule) => rule.min(2),
            }),
          ],
        }),
        defineArrayMember({
          type:'object',
          name:'fixtureList',
          title:'Auslosung / Paarungsliste',
          fields:[
            defineField({
              name:'matches',
              title:'Spiele in Auslosungsreihenfolge',
              type:'array',
              of:[defineArrayMember({type:'string'})],
            }),
          ],
        }),
        defineArrayMember({
          type: 'object',
          name: 'factBox',
          title: 'Faktenkasten',
          fields: [
            defineField({name: 'title', title: 'Überschrift', type: 'string'}),
            defineField({
              name: 'items',
              title: 'Fakten',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  fields: [
                    defineField({name: 'label', title: 'Begriff', type: 'string'}),
                    defineField({name: 'value', title: 'Wert', type: 'string'}),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tags',
      title: 'Schlagwörter',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO-Beschreibung',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(160),
    }),
  ],
  orderings: [
    {
      title: 'Neueste zuerst',
      name: 'publishedAtDesc',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      category: 'category',
      date: 'publishedAt',
      media: 'heroImage',
    },
    prepare({title, category, date, media}) {
      const d = date ? new Date(date).toLocaleDateString('de-DE') : ''
      return {
        title,
        subtitle: [category, d].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
