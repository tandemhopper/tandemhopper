import Header from '../../components/Header'
import Footer from '../../components/Footer'

export const metadata = {
  title: 'Impressum & Datenschutz',
  description: 'Betreiberangaben und Datenschutzhinweise für Tandemhopper.',
  alternates: { canonical: '/datenschutz' },
  robots: { index: false, follow: true },
}

export default function Datenschutz(){
  return <><Header/><main className="legal-page">
    <p className="eyebrow">RECHTLICHES</p>
    <h1>IMPRESSUM &amp; DATENSCHUTZ</h1>
    <p className="legal-intro">Hier erklären wir möglichst verständlich, welche technischen Daten beim Besuch von Tandemhopper anfallen und wofür sie genutzt werden. Stand: 26. Dezember 2026.</p>

    <section>
      <h2>1. Anbieter und Verantwortlicher</h2>
      <p><strong>Buitenspiel Media</strong><br/>Rappardstraat 30-8<br/>6822 CX Arnhem<br/>Niederlande</p>
      <p>E-Mail: <a href="mailto:kontakt@tandemhopper.de">kontakt@tandemhopper.de</a><br/>Datenschutzanfragen: <a href="mailto:datenschutz@tandemhopper.de">datenschutz@tandemhopper.de</a></p>
      <p>Rechtsform: Eenmanszaak (Einzelunternehmen)<br/>KVK-Nummer: 42255168</p>
      <p className="legal-note">Tandemhopper ist ein redaktionelles Angebot von Buitenspiel Media.</p>
    </section>

    <section>
      <h2>2. Hosting über Vercel</h2>
      <p>Diese Website wird über Vercel bereitgestellt. Beim Aufruf der Website verarbeitet Vercel technisch notwendige Verbindungs- und Nutzungsdaten. Dazu können insbesondere IP-Adresse, Zeitpunkt des Aufrufs, angeforderte Seite, Browser- und Geräteinformationen sowie technische Log- und Diagnosedaten gehören.</p>
      <p>Die Verarbeitung dient dem sicheren, stabilen und schnellen Betrieb der Website sowie der Fehler- und Missbrauchserkennung. Rechtsgrundlage ist unser berechtigtes Interesse an einem funktionsfähigen und sicheren Webangebot gemäß Art. 6 Abs. 1 lit. f DSGVO.</p>
      <p>Vercel verarbeitet Daten auch in den USA. Soweit dafür ein internationaler Datentransfer erforderlich ist, sieht Vercels Data Processing Addendum anwendbare Transfermechanismen nach den Datenschutzgesetzen vor, insbesondere anerkannte Rahmenwerke und Standardvertragsklauseln.</p>
      <p>Anbieter: Vercel Inc., USA. Weitere Informationen finden sich in der <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noreferrer">Datenschutzerklärung von Vercel</a> und im <a href="https://vercel.com/legal/dpa" target="_blank" rel="noreferrer">Data Processing Addendum</a>.</p>
    </section>

    <section>
      <h2>3. Vercel Web Analytics</h2>
      <p>Wir nutzen Vercel Web Analytics, um in zusammengefasster Form zu verstehen, wie häufig Tandemhopper besucht wird, welche Seiten aufgerufen werden und aus welchen Ländern, Geräten oder Verweisquellen die Zugriffe ungefähr kommen.</p>
      <p>Vercel Web Analytics verwendet nach Angaben von Vercel keine Cookies. Besucher werden über einen aus der eingehenden Anfrage erzeugten Hash unterschieden, der täglich zurückgesetzt wird. Die Analytics-Daten werden aggregiert ausgewertet und laut Vercel nicht mit einer einzelnen Person oder IP-Adresse verknüpft. Eine sitzungsübergreifende Verfolgung über verschiedene Websites hinweg findet damit nicht statt.</p>
      <p>Die Reichweitenmessung erfolgt auf Grundlage unseres berechtigten Interesses, die Nutzung der Website zu verstehen und Inhalte technisch wie redaktionell sinnvoll weiterzuentwickeln (Art. 6 Abs. 1 lit. f DSGVO).</p>
      <p>Weitere Informationen zur Funktionsweise finden sich in den <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer">Datenschutzhinweisen zu Vercel Web Analytics</a>.</p>
    </section>

    <section>
      <h2>3b. Reichweitenanalyse mit Umami Cloud</h2>
      <p>Wir verwenden zusätzlich Umami Cloud zur redaktionellen Reichweiten- und Nutzungsanalyse. Dabei werden Seitenaufrufe, Verweisquellen, Kampagnenparameter (UTM), ungefähre Geräte- und Standortinformationen, interne und externe Linkklicks, Scrolltiefe sowie das Merken, Entfernen und Öffnen von Spieltipps ausgewertet. Bei Spieltipps werden die öffentliche Spielkennung, Paarung und das Land übermittelt; bei externen Klicks erfassen wir als zusätzliche Ereignisdaten nur die Zieldomain.</p>
      <p>Umami arbeitet nach Angaben des Anbieters ohne Analyse-Cookies und ohne websiteübergreifendes Tracking. Technische Verbindungsdaten werden bei der Übermittlung verarbeitet. Unsere Umami-Messung berücksichtigt Do Not Track und Global Privacy Control. Die Auswertung dient der Verbesserung unseres redaktionellen Angebots. Als Rechtsgrundlage stützen wir uns auf unser berechtigtes Interesse gemäß Art. 6 Abs. 1 lit. f DSGVO, soweit keine Einwilligung erforderlich ist.</p>
      <p>Umami Cloud bietet Speicherregionen in der EU und den USA an; weitere Verarbeitung außerhalb der Speicherregion ist möglich. Im Hobby-Tarif werden Analysedaten regulär sechs Monate vorgehalten. Weitere Informationen: <a href="https://umami.is/privacy" target="_blank" rel="noreferrer">Datenschutzhinweise von Umami</a> und <a href="https://docs.umami.is/docs/cloud/faq" target="_blank" rel="noreferrer">Informationen zur Cloud-Datenverarbeitung</a>.</p>
    </section>

    <section>
      <h2>3a. Aufrufzähler für Spielberichte</h2>
      <p>Für die Rubrik „Meistgelesene Spielberichte“ zählen wir zusätzlich sichtbare Aufrufe einzelner Spielberichte. Bei der Zählung speichern wir ausschließlich die öffentliche Kennung des Berichts und einen zusammengefassten Aufrufzähler in Sanity. Es werden hierfür keine Cookies, Besucherkennungen oder IP-Adressen im Zähler gespeichert. Technische Verbindungsdaten können beim Hosting unabhängig davon anfallen (siehe Punkt 2). Die Zählung berücksichtigt die Browser-Signale Do Not Track und Global Privacy Control.</p>
      <p>Die Auswertung dient der redaktionellen Darstellung beliebter Berichte. Grundlage ist unser berechtigtes Interesse an dieser Reichweitenübersicht (Art. 6 Abs. 1 lit. f DSGVO). Die nicht personenbezogenen Summen werden fortlaufend gespeichert. Es handelt sich nicht um eine Zählung eindeutiger Personen.</p>
    </section>

    <section>
      <h2>4. Inhalte und Bilder über Sanity</h2>
      <p>Artikel, Bildinformationen und weitere redaktionelle Inhalte werden mit dem Content-Management-System Sanity verwaltet. Ein Teil der Inhaltsabfragen erfolgt serverseitig. Bilder und andere Medien werden über das Sanity Asset CDN ausgeliefert. Beim Abruf solcher Dateien stellt dein Browser eine Verbindung zu Sanity bzw. dessen CDN her.</p>
      <p>Dabei können technisch notwendige Daten wie IP-Adresse, Zeitpunkt des Abrufs, Browserinformationen und die angeforderte Datei verarbeitet werden. Sanity gibt an, Ursprungs-IP-Adressen unter anderem zur Missbrauchs- und Angriffserkennung zu protokollieren.</p>
      <p>Sanity kann Daten auch außerhalb des Europäischen Wirtschaftsraums verarbeiten. Das Data Processing Addendum von Sanity sieht hierfür – soweit erforderlich – Angemessenheitsbeschlüsse, anerkannte Zertifizierungs- oder Transfermechanismen sowie die EU-Standardvertragsklauseln vor.</p>
      <p>Anbieter: Sanity AS, Norwegen, und Sanity US Inc., USA. Weitere Informationen finden sich in der <a href="https://www.sanity.io/legal/privacy" target="_blank" rel="noreferrer">Datenschutzerklärung von Sanity</a> und im <a href="https://www.sanity.io/legal/dpa" target="_blank" rel="noreferrer">Data Processing Addendum</a>.</p>
    </section>


    <section>
      <h2>4a. Kommentare im Länderkompass</h2>
      <p>Wenn du im Länderkompass einen Kommentar einsendest, verarbeiten wir das angegebene Pseudonym bzw. den Namen, die gewählte Themenkategorie, den Kommentartext und den Zeitpunkt der Einsendung. Eine Registrierung oder E-Mail-Adresse ist dafür nicht erforderlich. Bitte veröffentliche keine privaten Kontaktdaten und keine personenbezogenen Informationen über unbeteiligte Dritte.</p>
      <p>Kommentare werden zunächst als nicht öffentliche Entwürfe im Sanity-Redaktionssystem gespeichert und vor der Veröffentlichung geprüft. Erst nach einer Freigabe sind dein Pseudonym, dein Kommentar, das Veröffentlichungsdatum und gegebenenfalls eine redaktionelle Antwort für andere Besucher sichtbar. Nicht veröffentlichte Entwürfe sind nur für die Redaktion zugänglich.</p>
      <p>Rechtsgrundlage für die freiwillige Veröffentlichung ist deine Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO. Du kannst eine Entfernung oder Korrektur des veröffentlichten Beitrags und die Löschung eines noch nicht freigegebenen Kommentars über <a href="mailto:datenschutz@tandemhopper.de">datenschutz@tandemhopper.de</a> anfragen; dabei sollte der Kommentar eindeutig zugeordnet werden können. Eine Einwilligung kannst du mit Wirkung für die Zukunft widerrufen.</p>
      <p>Zur Spam-Abwehr werden technische Angaben aus dem Seitenaufruf vorübergehend verarbeitet. IP-Adressen werden nicht in den Kommentar-Dokumenten gespeichert. Allgemeine Hosting- und Sicherheitsprotokolle des Dienstleisters können unabhängig davon anfallen, wie unter Punkt 2 erläutert. Kommentare bleiben gespeichert, bis sie gelöscht werden oder für den Community-Zweck nicht mehr benötigt werden.</p>
    </section>

    <section>
      <h2>4b. Lokale Spieltipps-Merkliste</h2>
      <p>Wenn du Spieltipps merkst, speichert dein Browser die Kennungen dieser Spiele lokal (Local Storage). Die Merkliste benötigt kein Konto und wird nicht als vollständige Liste an Tandemhopper übermittelt. Einzelne Merk- und Entfernungsaktionen werden für die Reichweitenanalyse wie unter Punkt 3b beschrieben erfasst. Sie bleibt bis zur Entfernung der Einträge oder Löschung der Website-Daten in diesem Browser gespeichert.</p>
    </section>

    <section>
      <h2>5. Kontakt per E-Mail</h2>
      <p>Wenn du uns per E-Mail kontaktierst, verarbeiten wir die von dir übermittelten Angaben – insbesondere deine E-Mail-Adresse, den Inhalt der Nachricht und gegebenenfalls deinen Namen sowie weitere von dir mitgeteilte Informationen – zur Bearbeitung deiner Anfrage.</p>
      <p>Die Adressen unter <strong>@tandemhopper.de</strong> werden über die E-Mail-Weiterleitung unseres Domainanbieters domainssaubillig.de (fXmedia) an das für Tandemhopper genutzte WEB.DE-Postfach weitergeleitet. Für die Bereitstellung des Postfachs wird WEB.DE, ein Dienst der 1&amp;1 Mail &amp; Media GmbH, genutzt.</p>
      <p>Rechtsgrundlage ist unser berechtigtes Interesse, eingehende Anfragen beantworten und die Kommunikation zu Tandemhopper führen zu können (Art. 6 Abs. 1 lit. f DSGVO). Nachrichten werden nur so lange gespeichert, wie dies für die Bearbeitung und eine gegebenenfalls erforderliche Dokumentation nötig ist.</p>
      <p>Weitere Informationen: <a href="https://www.domainssaubillig.de/unternehmen/datenschutz.html" target="_blank" rel="noreferrer">Datenschutz bei domainssaubillig.de</a> und <a href="https://agb-server.web.de/datenschutz/" target="_blank" rel="noreferrer">Datenschutz bei WEB.DE</a>.</p>
    </section>

    <section>
      <h2>6. Redaktionelle und journalistische Inhalte</h2>
      <p>Tandemhopper veröffentlicht redaktionelle Berichte, Fotos und Informationen über Fußball, Stadien und Fankultur. Soweit dabei personenbezogene Daten ausschließlich zu journalistischen Zwecken verarbeitet werden, können nach Art. 43 der niederländischen Uitvoeringswet AVG besondere Ausnahmen von einzelnen Vorschriften der DSGVO gelten. Sie dienen dem Ausgleich zwischen Datenschutz und Meinungs- und Informationsfreiheit.</p>
      <p>Diese journalistischen Ausnahmen gelten nicht automatisch für jede technische Verarbeitung auf der Website. Hosting-, Reichweiten- und Kontaktdaten behandeln wir deshalb gesondert in diesen Datenschutzhinweisen.</p>
    </section>

    <section>
      <h2>7. Schriftarten</h2>
      <p>Die auf Tandemhopper verwendeten Schriftarten werden über die Website selbst ausgeliefert. Beim normalen Seitenaufruf wird dafür keine Verbindung zu Google Fonts hergestellt.</p>
    </section>

    <section>
      <h2>8. Social Media</h2>
      <p>Auf Tandemhopper befinden sich Links zu unseren Profilen bzw. Kanälen bei Instagram, Facebook, YouTube und WhatsApp. Es sind derzeit keine eingebetteten Social-Media-Plugins oder Feeds eingebaut. Eine Verbindung zum jeweiligen Anbieter entsteht erst, wenn du einen solchen externen Link aufrufst. Für die anschließende Datenverarbeitung gelten die Datenschutzbestimmungen des jeweiligen Netzwerks.</p>
    </section>

    <section>
      <h2>9. Speicherdauer</h2>
      <p>Wir speichern personenbezogene Daten nur so lange, wie sie für den jeweiligen Zweck erforderlich sind oder gesetzliche Pflichten dies verlangen. Für technische Protokoll- und Servicedaten gelten zusätzlich die jeweiligen Aufbewahrungs- und Löschregeln der eingesetzten Dienstleister. Der von Vercel Web Analytics zur Besucherunterscheidung verwendete Hash wird nach Angaben von Vercel täglich zurückgesetzt.</p>
    </section>

    <section>
      <h2>10. Deine Rechte</h2>
      <p>Nach der DSGVO kannst du – soweit die jeweiligen Voraussetzungen vorliegen – Auskunft, Berichtigung, Löschung oder Einschränkung der Verarbeitung verlangen. Außerdem kannst du einer Verarbeitung auf Grundlage berechtigter Interessen widersprechen und dich bei einer zuständigen Datenschutzaufsichtsbehörde beschweren.</p>
      <p>Für ausschließlich journalistische Verarbeitungen können aufgrund von Art. 43 Uitvoeringswet AVG Einschränkungen dieser Rechte gelten.</p>
      <p>Da Tandemhopper aus den Niederlanden betrieben wird, kommt insbesondere die niederländische Datenschutzaufsicht Autoriteit Persoonsgegevens als zuständige Aufsichtsbehörde in Betracht. Datenschutzanfragen kannst du an <a href="mailto:datenschutz@tandemhopper.de">datenschutz@tandemhopper.de</a> richten.</p>
    </section>

    <section>
      <h2>11. Änderungen</h2>
      <p>Wenn sich die Website technisch oder organisatorisch verändert – zum Beispiel durch neue Analyse-, Werbe-, Kontakt-, Newsletter- oder Einbettungsdienste – passen wir diese Datenschutzhinweise entsprechend an.</p>
    </section>
  </main><Footer/></>
}
