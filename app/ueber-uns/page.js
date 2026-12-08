import Link from 'next/link'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import styles from './about.module.css'

export const metadata={
  title:'Über Tandemhopper',
  description:'Tandemhopper ist ein privates Groundhopping-Projekt: Spieltipps, Fankultur, Länderkompass, Reiseplanung und aktuelle Informationen für Fußballreisende.',
  alternates:{canonical:'/ueber-uns'},
  openGraph:{
    type:'website',
    locale:'de_DE',
    url:'/ueber-uns',
    siteName:'Tandemhopper',
    title:'Über Tandemhopper',
    description:'Groundhopping, Fankultur und Fußballreisen – mit persönlichem Blick, lokaler Recherche und Interesse an den Geschichten neben dem Platz.',
    images:[{url:'/assets/grounds-oldschool.jpg',alt:'Zuschauer an einem alten Fußballplatz'}],
  },
  twitter:{
    card:'summary_large_image',
    title:'Über Tandemhopper',
    description:'Groundhopping, Fankultur und Fußballreisen – mit Blick auf die Geschichten neben dem Platz.',
    images:['/assets/grounds-oldschool.jpg'],
  },
}

export default function About(){
  return <>
    <Header/>
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>ÜBER TANDEMHOPPER</p>
          <h1>GEHT’S RAUS,<br/>SCHAUT’S FUSSBALL.</h1>
          <p className={styles.heroIntro}>Grounds sammeln. Geschichten erzählen. Und anderen dabei helfen, ihre nächste Fußballreise zu planen.</p>
        </div>
        <div className={styles.heroImage}>
          <img src="/assets/grounds-oldschool.jpg" alt="Zuschauer an einem alten Fußballplatz"/>
        </div>
      </section>

      <section className={styles.intro}>
        <p className={styles.lead}>Tandemhopper ist ein privates Hobbyprojekt rund um Groundhopping, Fankultur und Fußballreisen. Unsere Idee ist es, nach und nach ein Portal aufzubauen, das anderen Hoppern wirklich weiterhilft – von der ersten Reiseidee bis zur Eintrittskarte. Informationen, die man sich sonst mühsam aus verschiedenen Quellen zusammensuchen muss, möchten wir möglichst übersichtlich an einem Ort bündeln.</p>
        <div className={styles.split}>
          <div className={styles.copyBlock}>
            <p className={styles.eyebrow}>MEHR ALS EIN WEITERER GROUND</p>
            <h2>NICHT NUR ABHAKEN, WO WIR WAREN.</h2>
            <p>Wir sind bei großen Europapokalabenden genauso gerne unterwegs wie in Ligen, Regionen und Wettbewerben, die in der üblichen Fußballberichterstattung kaum auftauchen.</p>
            <p>Uns interessiert nicht nur, dass irgendwo gespielt wird, sondern warum ein Spiel, ein Stadion oder eine Fanszene gerade interessant ist. Deshalb darf ein Bericht hier auch mal deutlich tiefer gehen als Groundnummer, Bierpreis und ein kurzer Satz zur Stimmung.</p>
          </div>
          <div className={styles.copyBlock}>
            <p className={styles.eyebrow}>WENN AM ANFANG EINE FRAGE STEHT</p>
            <h2>MANCHMAL WIRD AUS EINEM SPIEL EINE RECHERCHE.</h2>
            <p>Bei manchen Themen haben wir bewusst einen journalistischen Anspruch. Dann steht am Anfang nicht unbedingt ein Spielplan, sondern eine Frage.</p>
            <p className={styles.question}>Was passiert dort gerade? Warum passiert es? Und was sagen die Menschen vor Ort dazu?</p>
            <p>Wenn es dafür sinnvoll ist, reisen wir hin, suchen lokale Quellen, sprechen mit Leuten und versuchen, ein Bild zu bekommen, das über die schnelle Mainstream-Meldung hinausgeht – und auch über den klassischen Groundhopping-Bericht.</p>
          </div>
        </div>
      </section>

      <section className={styles.photoGrid} aria-label="Tandemhopper unterwegs">
        <figure>
          <img src="/assets/fans-close.jpg" alt="Dicht gefüllte Fußballkurve" loading="lazy" decoding="async"/>
          <figcaption>GROSSE KURVEN. KLEINE DETAILS.</figcaption>
        </figure>
        <figure>
          <img src="/assets/fankultur-pyro.jpg" alt="Fanszene mit Pyrotechnik" loading="lazy" decoding="async"/>
          <figcaption>FANKULTUR AUS NÄCHSTER NÄHE.</figcaption>
        </figure>
        <figure>
          <img src="/assets/unterwegs.jpg" alt="Fußballreise abseits der großen Arenen" loading="lazy" decoding="async"/>
          <figcaption>FUSSBALL DORT, WO NICHT JEDER HINSCHAUT.</figcaption>
        </figure>
      </section>

      <section className={styles.storyBlock}>
        <div>
          <p className={styles.storyLabel}>WER STECKT DAHINTER?</p>
          <p className={styles.statement}>KEIN GROSSES MEDIUM. KEINE REDAKTION.</p>
        </div>
        <div className={styles.storyText}>
          <p>Wir sind selbst Groundhopper und betreiben Tandemhopper in unserer Freizeit. Wir sind weder ein professionelles Fußballmedium noch ein Reisebüro. Vieles lernen wir erst beim Ausprobieren. Die Idee dahinter ist ziemlich einfach: Wenn wir ohnehin Spielpläne durchforsten, nach Tickets suchen und Reisen planen, können wir das Wissen auch mit anderen teilen.</p>
          <p>Von den Niederlanden aus geht es regelmäßig zu Fußballspielen in den Benelux-Ländern, Deutschland, Europa und darüber hinaus. Dabei kennen wir auch die weniger unterhaltsame Seite des Hobbys: unauffindbare Spielpläne, unklare Ticketregeln und die Feststellung, dass sonntags natürlich kein Zug mehr zurückfährt.</p>
          <p><strong>Der rote Faden bleibt derselbe:</strong> hinfahren, genau hinschauen und hinterher möglichst etwas erzählen, das man nicht schon überall gelesen hat.</p>
        </div>
      </section>

      <section className={styles.worldStrip} aria-label="Unterschiedliche Fußballwelten">
        <figure>
          <img src="/assets/green-pyro.jpg" alt="Aktive Fanszene mit Rauch und Farben" loading="lazy" decoding="async"/>
          <figcaption>FANSZENEN, DIE AUSSERHALB IHRER REGION OFT KAUM JEMAND SIEHT.</figcaption>
        </figure>
        <figure>
          <img src="/assets/denbosch.jpg" alt="Fußball und Fankultur in den Niederlanden" loading="lazy" decoding="async"/>
          <figcaption>BENELUX VOR DER HAUSTÜR – UND TROTZDEM VOLLER EIGENER GESCHICHTEN.</figcaption>
        </figure>
        <figure>
          <img src="/assets/nec-choreo.jpg" alt="Choreografie in einer Fußballkurve" loading="lazy" decoding="async"/>
          <figcaption>VOM EUROPAPOKAL BIS ZUM SPIEL, DAS SONST KAUM AUFMERKSAMKEIT BEKOMMT.</figcaption>
        </figure>
      </section>

      <section className={styles.formats}>
        <div className={styles.formatsHead}>
          <div>
            <p className={styles.eyebrow}>WAS DU HIER FINDEST</p>
            <h2>EIN PORTAL FÜR GROUNDHOPPER.</h2>
          </div>
          <p>Wir möchten nicht nur von unseren eigenen Reisen erzählen, sondern euch auch bei euren helfen. Dafür entstehen verschiedene Angebote, die sich gegenseitig ergänzen. Manche laufen bereits, andere sind noch im Versuchsstadium.</p>
        </div>
        <div className={styles.formatGrid}>
          <article className={styles.formatCard}>
            <span className={styles.formatNo}>01</span>
            <h3>SPIELBERICHTE</h3>
            <p>Eigene Eindrücke aus Stadien und Kurven, Hintergründe zu Fanszenen und Geschichten aus Fußballregionen, über die sonst wenig berichtet wird.</p>
            <Link href="/geschichten?filter=spielbericht">BERICHTE LESEN →</Link>
          </article>
          <article className={styles.formatCard}>
            <span className={styles.formatNo}>02</span>
            <h3>KURZMELDUNGEN</h3>
            <p>Aktuelles aus der Fußballwelt, das für Hopper relevant ist: Terminierungen, Gästefanverbote, Boykotte, Stadionwechsel, neue Wettbewerbe und Entwicklungen in Fanszenen.</p>
            <Link href="/geschichten?filter=fankultur">KURZMELDUNGEN LESEN →</Link>
          </article>
          <article className={styles.formatCard}>
            <span className={styles.formatNo}>03</span>
            <h3>SPIELTIPPS</h3>
            <p>Unser Groundhopping-Kalender sammelt ausgewählte Derbys, besondere Stadien, interessante Fanszenen und seltene Begegnungen – mit Gründen, warum sich ein Besuch lohnen könnte.</p>
            <Link href="/kalender">SPIELTIPPS ENTDECKEN →</Link>
          </article>
          <article className={styles.formatCard}>
            <span className={styles.formatNo}>04</span>
            <h3>LÄNDERKOMPASS</h3>
            <p>Wo findet man verlässliche Spieltermine? Wie kommt man an Tickets? Welche Stadien und Fanszenen sind interessant? Mit Hongkong und Macau testen wir ein Format, das langfristig die wichtigsten Länderpunkte abdecken soll – inklusive praktischer Reise- und Insidertipps.</p>
            <Link href="/laender">LÄNDER ENTDECKEN →</Link>
          </article>
          <article className={styles.formatCard}>
            <span className={styles.formatNo}>05</span>
            <h3>FLUGFINDER</h3>
            <p>Neue Flugverbindungen und Möglichkeiten für Fußballreisen entdecken. Wir möchten den Flugfinder weiterentwickeln, damit er bei der Planung von Groundhopping-Touren noch nützlicher wird.</p>
            <Link href="/flugfinder">FLUGFINDER ÖFFNEN →</Link>
          </article>
          <article className={styles.formatCard}>
            <span className={styles.formatNo}>06</span>
            <h3>WHATSAPP-KANAL</h3>
            <p>Die nützlichsten Meldungen, Spieltipps und Reiseinfos regelmäßig direkt aufs Handy. Nicht jedes Ergebnis, sondern vor allem Dinge, die für die nächste Tour interessant sein könnten.</p>
            <a href="https://whatsapp.com/channel/0029Vb8tvGq29756PquCbC1F" target="_blank" rel="noreferrer">KANAL FOLGEN →</a>
          </article>
        </div>
      </section>

      <div className={styles.closingWrap}>
        <section className={styles.closing}>
          <div className={styles.closingGrid}>
            <div>
              <p className={styles.eyebrow}>NICHT FERTIG. SOLL ES AUCH NICHT SEIN.</p>
              <h2>TANDEMHOPPER<br/>SOLL SICH<br/>WEITERENTWICKELN.</h2>
              <p>Wir wissen noch nicht, welche Ideen langfristig funktionieren und welche weniger. Deshalb probieren wir vieles aus: weitere Länderguides, einen besseren Flugfinder und vielleicht irgendwann eine Plattform, auf der sich Hopper direkt austauschen und gegenseitig mit ihrem Wissen helfen können.</p>
            </div>
            <div className={styles.feedback}>
              <strong>FEEDBACK IST AUSDRÜCKLICH ERWÜNSCHT.</strong>
              <p>Was hilft euch bei der Planung? Was fehlt noch? Was ist überflüssig? Gerade weil wir keine Profis sind, sind wir auf eure Erfahrungen, Hinweise, Korrekturen und ehrliche Kritik angewiesen. Schreibt uns gerne – auch wenn ihr einfach eine Idee für Tandemhopper habt.</p>
              <p className={styles.smallNote}>Wir möchten gemeinsam mit euch etwas aufbauen, das für die Groundhopping-Szene tatsächlich nützlich ist.</p>
            </div>
          </div>
          <div className={styles.contact}>
            <h3>SO ERREICHT IHR UNS.</h3>
            <div className={styles.closingActions}>
              <a href="mailto:kontakt@tandemhopper.de">KONTAKT@TANDEMHOPPER.DE →</a>
              <a href="https://www.instagram.com/tandemhopper/" target="_blank" rel="noreferrer">INSTAGRAM →</a>
              <a href="https://www.facebook.com/dietandemhopper/" target="_blank" rel="noreferrer">FACEBOOK →</a>
              <a href="https://whatsapp.com/channel/0029Vb8tvGq29756PquCbC1F" target="_blank" rel="noreferrer">WHATSAPP-KANAL →</a>
            </div>
          </div>
          <p className={styles.lastLine}>GEHT’S RAUS, SCHAUT’S FUSSBALL.</p>
        </section>
      </div>
    </main>
    <Footer/>
  </>
}
