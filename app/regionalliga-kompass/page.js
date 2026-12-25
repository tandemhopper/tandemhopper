import Header from '../../components/Header'
import Footer from '../../components/Footer'
import DestinationCover from '../../components/DestinationCover'
import {getArticleBySlug} from '../../lib/sanity'
import leagues from './data/leagues.json'
import {tableDate,tableSeason} from './field'
import Simulator from './Simulator'
import './kompass.css'

const title = 'Regionalliga-Kompass | Tandemhopper'
const description = 'Wie könnten die vier Regionalligen ab 2028/29 aussehen? Vergleiche mögliche Staffeln, Derbys und Auswärtsfahrten auf der Karte.'
const canonical = '/regionalliga-kompass'
const image = {
  url: 'https://cdn.sanity.io/images/90kx3kio/production/e2fc26348201e8cabc431939542538203f562ad5-1286x675.jpg',
  width: 1286,
  height: 675,
  alt: 'Regionalliga-Kompass mit Deutschlandkarte, Vereinswappen und dem Beispiel BSG Chemie Leipzig.'
}

export const metadata = {
  title: 'Regionalliga-Kompass · Das Kompassmodell simulieren',
  description,
  alternates: {canonical},
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    siteName: 'Tandemhopper',
    url: canonical,
    title,
    description,
    images: [image]
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [{url: image.url, alt: image.alt}]
  }
}
export const revalidate=300

function Notes(){
  return <article className="kc-panel kc-notes">
    <div>
      <div className="kc-label">DFB-Bundestag · 18. Dezember 2026</div>
      <h2>Was ist beschlossen?</h2>
      <p>2027/28 ist die Qualifikationssaison. 2028/29 starten vier Staffeln mit jeweils 20 Mannschaften. Eine neue Gesellschaft der bisherigen Träger teilt das Feld jährlich nach Reisewegen ein. Die vier Meister steigen direkt in die 3. Liga auf.</p>
      <h3>Wer kommt rein?</h3>
      <p>Vier Absteiger der 3. Liga treffen auf 76 Teilnehmer aus fünf Gebieten. Der Südwesten stellt 17, der Westen 16, der Norden 15, Bayern und Nordost jeweils 14 Teams. Bis zum 1. Juli 2027 sollen die Träger festlegen, wie sich die Plätze auf Regionalligisten und mögliche Aufsteiger verteilen.</p>
      <p>Im Übergang gilt für den Aufstieg in die 3. Liga noch die bisherige Regel. Bei fehlender Zulassung soll zunächst ein Nachrücker aus derselben Spielklasse oder Aufstiegsrunde einspringen, möglichst aus demselben Gebiet. Fehlt diese Möglichkeit, entscheidet das DFB-Präsidium.</p>
      <h3>Und danach?</h3>
      <p>Ab 2028/29 steigen je Staffel die letzten vier in die fünfte Spielklasse ab. Von dort kommen je vier Teams aus West und Südwest, drei aus Nord und je zwei aus Bayern und Nordost. Den 16. Platz spielen Bayern und Nordost aus. Ohne Einigung bis 30. Juni 2027 sind Hin- und Rückspiel zwischen Vertretern aus dem Kreis ihrer Oberliga-Zweiten vorgesehen.</p>
      <h3>Welche Ausnahmen gibt es?</h3>
      <p>Mehr als sieben Zweitvertretungen in einer Staffel können Anlass für eine Korrektur sein. Vereine eines Oberligagebiets sollen nach Möglichkeit in höchstens zwei Staffeln spielen. Bei regionalen Härtefällen können auch Derbys zählen. Eine Garantie für bestimmte Paarungen gibt es damit nicht.</p>
      <p>Für die Qualifikation der Zweiten ist die Spielklasse der Ersten 2028/29 entscheidend. Nur die Bundesliga und die 2. Bundesliga zählen als Lizenzligen. Die Anforderungen an die Zulassung sollen bis Ende 2027 feststehen.</p>
      <details><summary>Stadien und Übergangsfristen</summary>
        <p>Vorgesehen sind mindestens 2.500 Plätze, darunter 100 Sitzplätze, und 200 Lux Flutlicht mit 400 Lux als Ziel. Für Kapazität und Licht gilt eine Übergangszeit bis 2030/31. Dazu kommen mindestens drei Presseplätze. Zertifizierter Kunstrasen und Ausweichstadien sind möglich. Eine Zulassungsprüfung simulieren wir nicht.</p>
      </details>
      <p><a href="https://www.dfb.de/news/faq-das-bedeutet-das-kompassmodell/">DFB zum Beschluss ↗</a> · <a href="https://assets.dfb.de/uploads/000/342/010/original_2026-12-04_Antragspaket_AO_DFB-Bundestag_18.12.2026.pdf#page=20">Antragspaket mit Übergangsregeln (PDF) ↗</a></p>
    </div>
    <div>
      <div className="kc-label">Tandemhopper · Modellannahmen</div>
      <h2>Wie rechnen wir?</h2>
      <p>Unsere Momentaufnahme nutzt die Tabellen {tableSeason}. Die Plätze 17 bis 20 der 3. Liga und die Regionalligisten ab Rang 1 bis zum jeweiligen Kontingent sind ausgewählt. Die Spitzenreiter bleiben bewusst im Feld. Das ist ein Gedankenspiel, keine Qualifikationsprognose. Das Modell prüft die Kontingente und erlaubt dir auch freie Szenarien.</p>
      <p>Den heutigen Status der Ersten schreiben wir zunächst fort. Für einzelne Reserven kannst du eine künftige Lizenzliga-Zugehörigkeit annehmen. Im Namen von Jeddeloh II steht die römische Zahl für den Ort. Dritte Mannschaften haben wir aus der Auswahl ausgeschlossen.</p>
      <p>Bei mehreren Spielorten verwenden wir den ermittelten Regelspielort oder, wenn die Reihenfolge unklar ist, den ersten Saison-Eintrag bei Europlan. Für Havelse setzen wir im Regionalliga-Szenario das Wilhelm-Langrehr-Stadion in Garbsen an. Du kannst Spielorte wechseln. Standorte sind Näherungswerte am Ground, keine Eingänge zum Gästeblock.</p>
      <p>Die Straßendaten stammen aus dem Autoprofil von OSRM auf Basis von OpenStreetMap. Die Startauswahl nutzt die gespeicherte Straßenberechnung, sofern sie zum aktuellen Feld passt; andernfalls rechnen wir zunächst mit Luftlinie. Unter „Regeln testen“ kannst du auch die Luftlinie wählen. Für geänderte Felder oder Spielorte fragt unser Server die Stadionkoordinaten neu ab. Wenn das scheitert, rechnen wir durchgehend mit Luftlinie. Bei eng benachbarten Stadien verschieben wir die Wappen zur besseren Lesbarkeit.</p>
      <p>Für die Saison addieren wir 19 Hin- und Rückfahrten ab dem eigenen Stadion. Ein geteilter Ground kostet null Kilometer. Den Vergleich mit der heutigen Liga rechnen wir wegen der unterschiedlichen Staffelgrößen immer pro Auswärtsspiel und als Luftlinie.</p>
      <details><summary>Optimierung und Gewichtung</summary>
        <p>Wir testen zwölf geografische Startaufteilungen und tauschen jeweils das Paar mit der größten Verbesserung, bis kein Tausch mehr hilft oder 100 Schritte erreicht sind. Pro Gegnerpaar zählt der Mittelwert beider Richtungen. Diese Suche garantiert kein globales Minimum.</p>
        <p>Eigene Zuschläge in der Zielfunktion sind 850 je getrenntem Derby, 6.000 je Zweiter über sieben und 4.000 je zusätzlicher Staffel eines Oberligagebiets über zwei. Sie ändern ausschließlich die Einteilung. Du kannst sie abschalten. Die Himmelsrichtungen sind unsere Bezeichnungen.</p>
        <p>Unsere Derbyliste ist eine redaktionelle Auswahl. Gebiete der höherklassigen Teams sind nach Verband und regionaler Zuordnung angenähert. Besonders in Bayern und im Nordosten können sich Grenzen verschieben. Die offizielle Berechnungsformel steht uns nicht zur Verfügung.</p>
      </details>
      <details><summary>Alle Tabellen, Spielorte und Wappen</summary>
        <p>Tabellendaten werden ab Februar 2027 montags überprüft und bei bestätigten Änderungen aktualisiert. Der jeweils letzte bestätigte Stand steht bei jeder Liga; dies ist keine Live-Tabelle. Wappen und Stadionseiten werden von Europlan geladen. Alle Rechte an den Vereinszeichen liegen bei den jeweiligen Rechteinhabern.</p>
        <ul>{leagues.map(l=><li key={l.name}><b>{l.name}</b> · <a href={l.table}>Tabelle</a> · <a href={l.venues}>Spielorte</a> · {l.checked}</li>)}</ul>
      </details>
    </div>
  </article>
}

export default async function Page(){
  const story=await getArticleBySlug('regionalliga-kompassmodell-auswaertsfahrten')
  return <><Header/><main className="destination-shell kc-page">
    <DestinationCover variant="compass" eyebrow="SIMULATOR · SAISON 2028/29"
      title="REGIONALLIGA" accent="KOMPASS" description={<><span className="kc-description-full">Stell vier Staffeln zusammen und finde heraus, wohin dein Verein auswärts fährt.</span><span className="kc-description-short">Vier Staffeln. Wo spielt dein Verein?</span></>}
      photo="https://cdn.sanity.io/images/90kx3kio/production/18b963f819e1bd364d77fd3354930ba572326182-3072x2557.jpg?w=1800&auto=format&q=82"
      position="center 48%" target="simulator" action="ZUM SIMULATOR"/>
    <div className="kc-strip"><span>4 Staffeln mit je 20 Teams</span><span>Tabellenstand {tableDate} · Simulation</span></div>
    <Simulator><Notes/></Simulator>
    {story&&<div className="kc-read"><a href={'/geschichten/'+story.slug}>{story.title} →</a></div>}
  </main><Footer/></>
}

