'use client'

import {defineConfig, useFormValue} from 'sanity'
import {useState} from 'react'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './sanity/schemaTypes'

const channels = [
  ['WhatsApp-Kanal', 'whatsapp', 'channel'],
  ['Facebook-Post', 'facebook', 'post'],
  ['Facebook-Kommentar', 'facebook', 'comment'],
  ['Facebook-Gruppe', 'facebook', 'group'],
  ['Instagram-Story', 'instagram', 'story'],
  ['Instagram-Bio', 'instagram', 'bio'],
  ['Normaler Link', '', ''],
]

function ShareLinksInput(props) {
  const slug = useFormValue(['slug', 'current'])
  const type = useFormValue(['_type'])
  const [copied, setCopied] = useState('')
  const fixed = {macauEditorialSettings:'macau', hongkongEditorialSettings:'hongkong', ethiopiaEditorialSettings:'aethiopien'}
  const key = fixed[type] || slug
  const supported = type === 'article' || type === 'countryGuide' || Boolean(fixed[type])
  if (!supported || !key) return props.renderDefault(props)
  const path = (type === 'article' ? '/geschichten/' : '/laender/') + encodeURIComponent(key)
  function link(source, medium) {
    const url = new URL(path, 'https://tandemhopper.de')
    if (source) {
      url.searchParams.set('utm_source', source)
      url.searchParams.set('utm_medium', medium)
      url.searchParams.set('utm_campaign', key)
    }
    return url.href
  }
  async function copy(label, source, medium) {
    const url = link(source, medium)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(label + ' kopiert!')
    } catch {
      window.prompt('Link kopieren:', url)
    }
  }
  return <>{props.renderDefault(props)}<section style={{border:'1px solid currentColor',borderRadius:8,padding:16,marginTop:16}}>
    <h3 style={{marginTop:0}}>Teilen & Tracking</h3>
    <p>Passenden Link für veröffentlichte Inhalte kopieren. Änderungen am Slug erst veröffentlichen.</p>
    <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
      {channels.map(([label,source,medium]) => <button key={label} type="button" onClick={()=>copy(label,source,medium)} style={{padding:'8px 12px',cursor:'pointer',borderRadius:5}}>{label}</button>)}
    </div><p role="status">{copied}</p>
  </section></>
}

function RootInput(props) {
  return props.id === 'root' ? <ShareLinksInput {...props}/> : props.renderDefault(props)
}

export default defineConfig({
  name: 'tandemhopper',
  title: 'Tandemhopper Redaktion',
  basePath: '/studio',
  projectId: '90kx3kio',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Tandemhopper Redaktion')
          .items([
            S.documentTypeListItem('article').title('Geschichten'),
            S.listItem().title('🖼️ Landingpage – Hintergrundbilder').child(S.document().schemaType('landingPageSettings').documentId('landingPageSettings')),
            S.listItem().title('🖼️ Unterseiten – Hintergrundbilder').child(S.document().schemaType('destinationCoverSettings').documentId('destinationCoverSettings')),
            S.listItem().title('✈️ Flugrouten – Titelbild').child(S.document().schemaType('flightRoutesSettings').documentId('flightRoutesSettings')),
            S.divider(),
            S.listItem().title('Länderkompass').child(S.list().title('Länderkompass').items([
              S.listItem().title('🇲🇴 Macau bearbeiten').child(S.document().schemaType('macauEditorialSettings').documentId('macauEditorialSettings')),
              S.listItem().title('🇭🇰 Hongkong bearbeiten').child(S.document().schemaType('hongkongEditorialSettings').documentId('hongkongEditorialSettings')),
              S.listItem().title('🇪🇹 Äthiopien bearbeiten').child(S.document().schemaType('ethiopiaEditorialSettings').documentId('ethiopiaEditorialSettings')),
              S.documentTypeListItem('countryGuide').title('Weitere Länder'),
              S.documentTypeListItem('countryComment').title('Community · Kommentare & Antworten'),
            ])),
            S.divider(),
            S.listItem()
              .title('Kalender')
              .child(
                S.list()
                  .title('Kalender')
                  .items([
                    S.documentTypeListItem('calendarMatch').title('Spieltipps'),
                    S.documentTypeListItem('clubBadge').title('Vereinswappen'),
                    S.documentTypeListItem('calendarCompetition').title('Wettbewerbsphasen'),
                  ]),
              ),
          ]),
    }),
  ],
  form: {components: {input: RootInput}},
  schema: {types: schemaTypes},
})
