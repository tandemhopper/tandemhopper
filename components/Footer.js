import Link from 'next/link'
import WhatsAppCTA from './WhatsAppCTA'

export default function Footer({hideWhatsApp=false}){
 const year=new Date().getFullYear()
 return <footer className="site-footer simple-footer">
  {!hideWhatsApp&&<WhatsAppCTA variant="footer"/>}
  <nav className="portal-footer-nav" aria-label="Tandemhopper Angebote"><Link href="/startseite">Berichte</Link><Link href="/geschichten#suche">Berichte suchen</Link><Link href="/kalender">Spieltipps</Link><Link href="/kalender?ansicht=archiv">Spielarchiv</Link><Link href="/laender">Länderkompass</Link><Link href="/flugfinder">Flugfinder</Link><Link href="/regionalliga-kompass" prefetch={false}>Regionalliga-Kompass</Link><Link href="/ueber-uns">Über uns</Link><a href="mailto:kontakt@tandemhopper.de">Kontakt</a></nav>
  <div className="footer-meta"><span>© {year} TANDEMHOPPER</span><div><Link href="/datenschutz">Impressum &amp; Datenschutz</Link><a href="mailto:kontakt@tandemhopper.de">kontakt@tandemhopper.de</a><a href="https://www.instagram.com/tandemhopper/" target="_blank" rel="noreferrer">Instagram</a><a href="https://www.facebook.com/dietandemhopper/" target="_blank" rel="noreferrer">Facebook</a><a href="https://www.youtube.com/@tandemhopper" target="_blank" rel="noreferrer">YouTube</a><a href="https://whatsapp.com/channel/0029Vb8tvGq29756PquCbC1F" target="_blank" rel="noreferrer">WhatsApp</a></div></div>
 </footer>
}
