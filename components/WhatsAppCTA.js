const channelUrl='https://whatsapp.com/channel/0029Vb8tvGq29756PquCbC1F'

function WhatsAppIcon(){
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7Z"/><path d="M9.2 8.4c.3 2.7 2.2 4.7 4.9 5.2M9.2 8.4l1.1-.5.8 1.8-.8.7M14.1 13.6l.7-.9 1.8.8-.5 1.1"/></svg>
}

export default function WhatsAppCTA({variant='article'}){
  const footer=variant==='footer'
  const Tag=footer?'div':'aside'
  return <Tag className={footer?'footer-whatsapp':'article-whatsapp'}>
    <div><span className="whatsapp-kicker"><WhatsAppIcon/> WHATSAPP-KANAL · KOSTENLOS</span>
      <strong>DEIN KOSTENLOSER GROUNDHOPPING-NEWSSERVICE</strong>
      <p>Stadionwechsel, Fanaktionen, Terminierungen, besondere Spiele und neue Berichte – direkt aufs Handy.</p>
    </div>
    <a className="whatsapp-button" href={channelUrl} target="_blank" rel="noreferrer">KOSTENLOS FOLGEN <span aria-hidden="true">→</span></a>
  </Tag>
}
