// Shared, lightweight cover for the tools. No extra animation runtime.
export default function DestinationCover({variant,eyebrow,title,accent,description,photo,background,position='center',target,action,children}){
  const desktop=background?.desktop||background?.mobile
  const mobile=background?.mobile||desktop
  const hasPhoto=Boolean(desktop||photo)
  return <section className={'destination-cover destination-cover--'+variant+(hasPhoto?' destination-cover--has-photo':'')} aria-labelledby={variant+'-cover-title'}>
    {hasPhoto&&<picture className="destination-cover-picture">
      {background?.mobile&&<source media="(max-width: 760px)" srcSet={mobile.srcSet} sizes="100vw"/>}
      <img className="destination-cover-photo" src={desktop?.src||photo} srcSet={desktop?.srcSet} sizes={desktop?'100vw':undefined} alt="" style={{'--cover-position':desktop?.position||position,'--cover-mobile-position':mobile?.position||position}} fetchPriority="high" decoding="async"/>
    </picture>}
    {variant==='flight'&&!hasPhoto&&<svg className="destination-route-art" viewBox="0 0 760 640" fill="none" aria-hidden="true">
      <defs><pattern id="route-grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" stroke="#fff" strokeOpacity=".09"/></pattern></defs>
      <rect width="760" height="640" fill="url(#route-grid)"/>
      <g stroke="#c3c4bd" strokeOpacity=".23"><circle cx="360" cy="320" r="248"/><circle cx="360" cy="320" r="180"/><circle cx="360" cy="320" r="108"/><path d="M360 42v556M82 320h556M165 125l390 390M165 515l390-390"/></g>
      <g stroke="#e4b7a9" strokeWidth="2" strokeDasharray="5 9" className="destination-route-lines"><path d="M175 441Q245 112 590 95"/><path d="M175 441Q440 550 665 340"/><path d="M175 441Q270 232 495 262"/><path d="M175 441Q104 192 286 100"/></g>
      <g fill="#e2b2a7"><circle cx="590" cy="95" r="6"/><circle cx="665" cy="340" r="6"/><circle cx="495" cy="262" r="6"/><circle cx="286" cy="100" r="6"/></g>
      <circle cx="175" cy="441" r="25" stroke="#e66753" strokeOpacity=".55" strokeWidth="2"/><circle cx="175" cy="441" r="8" fill="#e66753"/>
      <g transform="translate(440 144) rotate(34)" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round"><path d="M0-29Q5-33 7-25L7-8 31 8 31 14 7 6 6 24 15 31 15 35 0 30-15 35-15 31-6 24-7 6-31 14-31 8-7-8-7-25Q-5-33 0-29Z" fill="#191d20"/></g>
    </svg>}
    <div className="destination-cover-shade" aria-hidden="true"/>
    <div className="destination-cover-inner">
      <div className="destination-cover-copy">
        <p className="destination-cover-eyebrow">{eyebrow}</p>
        <h1 id={variant+'-cover-title'}>{title}{accent&&<span>{accent}</span>}</h1>
        <p className="destination-cover-description">{description}</p>
        {children}
        {target&&action&&<a className="destination-cover-cta" href={'#'+target}>{action}<span aria-hidden="true">↓</span></a>}
      </div>
    </div>
  </section>
}
