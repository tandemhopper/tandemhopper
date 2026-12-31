'use client'

import {defineConfig, useFormValue, useClient} from 'sanity'
import {useState, useEffect} from 'react'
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

function StatisticsPane() {
  const client = useClient({apiVersion:'2025-01-01'})
  const [rows,setRows] = useState(null)
  const [error,setError] = useState(false)
  const [refresh,setRefresh] = useState(0)
  useEffect(()=>{
    let active=true
    setError(false);setRows(null)
    client.withConfig({useCdn:false,perspective:'published'}).fetch('*[_type == "reportViewTotal"] | order(views desc) {slug,views,"title": *[_type == "article" && slug.current == ^.slug][0].title}').then(data=>{if(active)setRows(data)}).catch(()=>{if(active)setError(true)})
    return ()=>{active=false}
  },[client,refresh])
  const card={border:'1px solid currentColor',borderRadius:8,padding:20,marginBottom:20}
  return <main style={{padding:24,maxWidth:1000,margin:'0 auto'}}>
    <p style={{fontSize:12,letterSpacing:2}}>TANDEMHOPPER / REDAKTION</p>
    <h1>Statistiken</h1>
    <section style={card}><h2>Website &amp; Nutzerverhalten</h2>
      <p>Live-Auswertungen in Umami: Besucherquellen, UTM-Kampagnen, Nutzerpfade, Scrolltiefe, Banner und Kalenderaktionen.</p>
      <a href="https://cloud.umami.is/" target="_blank" rel="noopener noreferrer">Umami-Dashboard öffnen ↗</a>
      <p>Kalender: calendar-save, calendar-unsave, calendar-details. Banner: internal-link mit placement.</p>
      <small>Umami-Daten werden hier nicht direkt geladen. Anmeldung bei Umami erforderlich.</small>
    </section>
    <section style={card}><h2>Meistgelesene Spielberichte</h2>
      <button type="button" onClick={()=>setRefresh(n=>n+1)}>Aktualisieren</button>
      {error?<p role="alert">Aufrufzähler konnten nicht geladen werden.</p>:rows===null?<p role="status">Lade Aufrufzähler …</p>:<>
        <p><strong>{rows.reduce((sum,row)=>sum+(Number(row.views)||0),0).toLocaleString('de-DE')}</strong> gezählte Aufrufe insgesamt · {rows.length} Berichte mit Zähler</p>
        {rows.length===0?<p>Noch keine Aufrufzähler vorhanden.</p>:<table style={{width:'100%',textAlign:'left',borderCollapse:'collapse'}}><thead><tr><th>Spielbericht</th><th style={{textAlign:'right'}}>Aufrufe</th></tr></thead><tbody>{rows.slice(0,30).map(row=><tr key={row.slug}><td style={{padding:'10px 0'}}><a href={'/geschichten/'+encodeURIComponent(row.slug)} target="_blank" rel="noopener noreferrer">{row.title||row.slug}</a></td><td style={{textAlign:'right'}}>{Number(row.views||0).toLocaleString('de-DE')}</td></tr>)}</tbody></table>}
        <small>Fortlaufende Aufrufzähler seit Einführung, keine eindeutigen Besucher. Bis zu 30 Berichte angezeigt.</small>
      </>}
    </section>
  </main>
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
            S.listItem().id('statistics').title('📊 Statistiken').child(S.component(StatisticsPane).id('statistics-pane').title('Statistiken')),
            S.listItem().title('🖼️ Landingpage – Hintergrundbilder').child(S.document().schemaType('landingPageSettings').documentId('landingPageSettings')),
            S.listItem().title('🖼️ Unterseiten – Hintergrundbilder').child(S.document().schemaType('destinationCoverSettings').documentId('destinationCoverSettings')),
            S.listItem().title('✈️ Flugrouten – Titelbild').child(S.document().schemaType('flightRoutesSettings').documentId('flightRoutesSettings')),
            S.divider(),
            S.listItem().title('Länderkompass').child(S.list().title('Länderkompass').items([
              S.listItem().title('🖼️ Vorschaubilder – Länderübersicht').child(S.document().schemaType('countryPreviewSettings').documentId('countryPreviewSettings')),
              S.listItem().title('🇲🇴 Macau bearbeiten').child(S.document().schemaType('macauEditorialSettings').documentId('macauEditorialSettings')),
              S.listItem().title('🇭🇰 Hongkong bearbeiten').child(S.document().schemaType('hongkongEditorialSettings').documentId('hongkongEditorialSettings')),
              S.listItem().title('🇪🇹 Äthiopien bearbeiten').child(S.document().schemaType('ethiopiaEditorialSettings').documentId('ethiopiaEditorialSettings')),
              S.listItem().title('Curaçao bearbeiten').child(S.document().schemaType('curacaoEditorialSettings').documentId('curacaoEditorialSettings')),
              S.listItem().title('Bonaire bearbeiten').child(S.document().schemaType('bonaireEditorialSettings').documentId('bonaireEditorialSettings')),
              S.listItem().title('Tansania bearbeiten').child(S.document().schemaType('tanzaniaEditorialSettings').documentId('tanzaniaEditorialSettings')),
              S.documentTypeListItem('countryGuide').title('Weitere Länder'),
              S.documentTypeListItem('countryComment').title('Community · Kommentare & Antworten'),
            ])),
            S.divider(),
            S.documentTypeListItem('tournamentEvent').title('Turnierkompass · Turniere & Endspiele'),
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

