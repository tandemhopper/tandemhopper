'use client'

import {useId,useState} from 'react'
import {categoryOptions, regionOptions} from '../../lib/calendarTaxonomy'

export default function CalendarFilters({
  category,
  region,
  onlyHighlights,
  onCategoryChange,
  onRegionChange,
  onHighlightsChange,
  onReset,
  resultCount,
  children,
  extraActive=false,
}) {
  const [expanded,setExpanded]=useState(false)
  const filterId=useId()
  const filtersActive = Boolean(category || region || onlyHighlights || extraActive)

  return (
    <div className="spieltipps-toolbar portal-filter-panel" aria-label="Spieltipps filtern">
      <div className="calendar-filter-summary">
        <button type="button" className="calendar-filter-disclosure" aria-expanded={expanded} aria-controls={filterId} onClick={()=>setExpanded(v=>!v)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span>{expanded?'FILTER SCHLIESSEN':'FILTER'}{!expanded&&filtersActive?' · AKTIV':''}</span><span className="calendar-filter-chevron" aria-hidden="true">⌄</span></button>
        <span className="calendar-filter-count" aria-live="polite">{resultCount} {resultCount===1?'Tipp':'Tipps'}</span>
        {filtersActive&&<button type="button" className="calendar-filter-clear" onClick={onReset}>Zurücksetzen</button>}
      </div>
      <div id={filterId} className={'calendar-filter-fields'+(expanded?' is-expanded':'')}>
      {children}
      <label className="spieltipps-filter">
        <span>KATEGORIE</span>
        <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
          <option value="">Alle Kategorien</option>
          {categoryOptions.map(({value, label}) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="spieltipps-filter">
        <span>REGION</span>
        <select value={region} onChange={(event) => onRegionChange(event.target.value)}>
          <option value="">Alle Regionen</option>
          {regionOptions.map(({value, label}) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <div className="portal-filter-bottom">
      <label className="spieltipps-highlight-filter">
        <input type="checkbox" checked={onlyHighlights} onChange={(event) => onHighlightsChange(event.target.checked)} />
        <span>Nur Tandemhopper-Highlights</span>
      </label>
      <div className="spieltipps-toolbar-end">
        <span aria-live="polite">{resultCount} {resultCount === 1 ? 'Tipp' : 'Tipps'}</span>
        {filtersActive && <button type="button" onClick={onReset}>Zurücksetzen ×</button>}
      </div>
      </div>
      </div>
    </div>
  )
}
