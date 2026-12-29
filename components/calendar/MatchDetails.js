'use client'

import {useEffect, useRef} from 'react'
import Link from 'next/link'
import {categoryLabels} from '../../lib/calendarTaxonomy'

const awayFanLabels = {
  allowed: 'Gästefans zugelassen',
  banned: 'Gästefans ausgeschlossen',
  unclear: 'Gästefan-Regelung noch unklar',
}

const ticketLabels = {
  normal: 'Normale Ticketlage',
  tight: 'Angespannte Ticketlage',
  difficult: 'Schwierige Ticketlage',
}

function formatDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('de-DE', {day: '2-digit', month: '2-digit', year: 'numeric'}).format(new Date(`${value}T12:00:00`))
}

function formatSchedule(match) {
  if (match.dateStatus === 'unscheduled') return 'Termin steht noch nicht fest'
  if (match.dateStatus === 'window') {
    const from = formatDate(match.dateFrom)
    const to = formatDate(match.dateTo)
    return from && to ? `${from}–${to}` : 'Terminfenster'
  }

  return [formatDate(match.matchDate), match.kickoffTime].filter(Boolean).join(' · ')
}

export default function MatchDetails({match, onClose, archived=false, guide=null, detailsStatus='ready', onRetry}) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!match) return undefined

    const previousFocus = document.activeElement

    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
      if(event.key==='Tab'){
        const dialog=closeButtonRef.current?.closest('[role="dialog"]')
        const nodes=dialog?.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex="0"]')
        if(nodes?.length){const first=nodes[0],last=nodes[nodes.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
      }
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [match?._id, onClose])

  if (!match) return null

  const categories = (match.categories || []).map((key) => categoryLabels[key] || key.toUpperCase())
  const editorialAssessment = (match.editorialAssessment || '').replace(/Hopper-Empfehlung:\s*[\d,.]+\/10\.?/gi, '').trim()
  const sourceLinks = [...new Set([
    ...(match.sourceUrls || []),
    ...(match.sources || []).map((source) => source?.url).filter(Boolean),
  ])].filter((url) => /^https?:\/\//.test(url)).slice(0, 3)
  const usefulFacts = []

  if (match.awayFans && match.awayFans !== 'not_relevant' && awayFanLabels[match.awayFans]) usefulFacts.push(awayFanLabels[match.awayFans])
  if (match.ticketSituation && match.ticketSituation !== 'unknown' && ticketLabels[match.ticketSituation]) usefulFacts.push(ticketLabels[match.ticketSituation])
  if (match.confirmedInfo) usefulFacts.push(match.confirmedInfo)

  return (
    <div className="calendar-detail-layer" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <aside className="calendar-detail" role="dialog" aria-modal="true" aria-labelledby="calendar-detail-title">
        <div className="calendar-detail-handle" aria-hidden="true" />
        <button ref={closeButtonRef} className="calendar-detail-close" type="button" aria-label="Details schließen" onClick={onClose}>×</button>

        <div className="calendar-detail-head">
          {match.priority === 3 ? <p className="calendar-tip-label">TANDEMHOPPER-HIGHLIGHT</p> : null}
          {match.sport === 'speedway' ? <p className="calendar-other-sport-label">SPEEDWAY · KEIN FUSSBALL</p> : null}
          <h2 id="calendar-detail-title">{match.homeTeam} – {match.awayTeam}</h2>
          <p>{[match.city || match.country, match.stadium].filter(Boolean).join(' · ')}</p>
          <div className="calendar-detail-schedule">
            <strong>{formatSchedule(match)}</strong>
            <span className={`calendar-status calendar-status-${match.dateStatus}`}>{archived?'ARCHIV':match.dateStatus === 'confirmed' ? 'FIX' : match.dateStatus === 'unscheduled' ? 'TERMIN OFFEN' : 'TBC'}</span>
          </div>
        </div>

        {archived&&<p className="portal-calendar-note">Dieser Spieltipp stammt aus dem Archiv. Termin und Reiseinfos entsprechen dem damaligen Stand; ob das Spiel stattgefunden hat, ist damit nicht bestätigt.</p>}
        {categories.length ? <div className="calendar-tags calendar-detail-tags">{categories.map((category) => <span key={category}>{category}</span>)}</div> : null}

        {detailsStatus === 'loading' && <p className="calendar-detail-section" role="status">Spieldetails werden geladen …</p>}
        {detailsStatus === 'error' && <section className="calendar-detail-section" role="alert">
          <p>Die ausführlichen Spieldetails konnten gerade nicht geladen werden.</p>
          <p>{match.shortDescription}</p>
          <button type="button" onClick={onRetry}>Erneut versuchen</button>
        </section>}
        {detailsStatus === 'ready' && <>
        <section className="calendar-detail-section">
          <p className="eyebrow">WARUM INTERESSANT?</p>
          <p>{match.background || match.shortDescription}</p>
          {editorialAssessment ? <p>{editorialAssessment}</p> : null}
        </section>

        {usefulFacts.length ? (
          <section className="calendar-detail-section calendar-detail-facts">
            <p className="eyebrow">GUT ZU WISSEN</p>
            <ul>{usefulFacts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
          </section>
        ) : null}

        {sourceLinks.length ? (
          <section className="calendar-detail-section calendar-detail-sources">
            <p className="eyebrow">QUELLEN & WEITERLESEN</p>
            {sourceLinks.map((url, index) => <a href={url} key={url} target="_blank" rel="noreferrer">Quelle {index + 1} ↗</a>)}
          </section>
        ) : null}

        {match.lastChecked ? <p className="calendar-detail-check">Zuletzt überprüft: {formatDate(match.lastChecked)}</p> : null}
        </>}
        {guide&&<Link className="calendar-detail-link" href={'/laender/'+guide.slug}>{guide.title} · Länderkompass →</Link>}
        <Link className="calendar-detail-link" href="/flugfinder">Flugfinder →</Link>
        {match.article?.slug ? <Link className="calendar-detail-link" href={`/geschichten/${match.article.slug}`}>Zum Artikel →</Link> : null}
      </aside>
    </div>
  )
}

