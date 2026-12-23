import {createClient} from 'next-sanity'
import {cache} from 'react'
import {articles as fallbackArticles} from './articles'

export const sanityClient = createClient({
  projectId: '90kx3kio',
  dataset: 'production',
  apiVersion: '2026-08-20',
  useCdn: false,
})

const articleProjection = `{
  _id,
  title,
  "slug": slug.current,
  category,
  tag,
  teaser,
  homepageTeaser,
  publishedAt,
  featured,
  featuredOrder,
  showOnHomepage,
  "hero": heroImage.asset->url,
  heroExternal,
  "heroAlt": heroImage.alt,
  "heroCaption": heroImage.caption,
  match,
  place,
  tags,
  seoDescription,
  body[]{
    ...,
    _type == "image" => {
      ...,
      "src": asset->url
    },
    _type == "imagePair" => {
      ...,
      "left": left{..., "src": asset->url},
      "right": right{..., "src": asset->url}
    },
    _type == "gallery" => {
      ...,
      images[]{..., "src": asset->url}
    }
  }
}`

// List pages and related-story cards need metadata, never full Portable Text bodies.
// Keep the full projection for individual article pages only.
const articleListProjection = `{
  _id,
  title,
  "slug": slug.current,
  category,
  tag,
  teaser,
  homepageTeaser,
  publishedAt,
  featured,
  featuredOrder,
  showOnHomepage,
  "hero": heroImage.asset->url,
  heroExternal,
  "heroAlt": heroImage.alt,
  "heroCaption": heroImage.caption,
  match,
  place,
  tags,
  seoDescription,
  "openingParagraphs": body[_type == "block" && (style == "normal" || !defined(style)) && !defined(listItem)][0...2]{"text": array::join(children[_type == "span"].text, "")}
}`

const categoryLabels = {
  spielbericht: 'Spielbericht',
  fankultur: 'Kurzmeldungen',
  grounds: 'Grounds',
  reisen: 'Reisen',
  verein: 'Verein',
  derby: 'Derby',
  spieler: 'Spieler',
}

function formatDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

function normalizeSanityArticle(article) {
  const match = article.match || {}
  const shortTitle = match.homeTeam && match.awayTeam
    ? `${match.homeTeam} – ${match.awayTeam}`
    : article.title
  const publishedDateDisplay = formatDate(article.publishedAt)
  const matchDateDisplay = formatDate(match.matchDate)

  return {
    ...article,
    source: 'sanity',
    shortTitle,
    categoryKey: article.category,
    category: categoryLabels[article.category] || article.category || 'Geschichte',
    tag: article.tag || categoryLabels[article.category] || 'Tandemhopper',
    date: article.publishedAt,
    dateDisplay: publishedDateDisplay,
    matchDateDisplay,
    displayDate: matchDateDisplay || publishedDateDisplay,
    competition: match.competition || '',
    matchday: match.matchday || '',
    matchDate: match.matchDate || '',
    stadium: match.stadium || '',
    attendance: match.attendance || '',
    result: match.result || '',
    hero: article.hero || article.heroExternal?.url || '',
    heroAlt: article.hero ? (article.heroAlt || article.title) : (article.heroExternal?.alt || article.title),
    heroCaption: article.hero ? (article.heroCaption || '') : (article.heroExternal?.caption || ''),
    heroCredit: !article.hero && article.heroExternal?.creditUrl ? {
      sourceUrl: article.heroExternal.creditUrl,
      licenseUrl: article.heroExternal.licenseUrl || '',
      licenseLabel: article.heroExternal.licenseLabel || '',
    } : null,
    body: article.body || [],
  }
}

function normalizeFallback(article) {
  return {
    ...article,
    source: 'fallback',
    displayDate: article.dateDisplay || '',
    matchDateDisplay: article.dateDisplay || '',
    categoryKey: article.category.toLowerCase() === 'spielbericht'
      ? 'spielbericht'
      : article.category.toLowerCase() === 'fankultur'
        ? 'fankultur'
        : article.category.toLowerCase(),
  }
}

function sortArticles(items) {
  return [...items].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
}

async function fetchFromSanity(query, params = {}, options = {next: {revalidate: 300}}) {
  let lastError
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await sanityClient.fetch(query, params, options)
    } catch (error) {
      lastError = error
      if (attempt < 2) {
        await new Promise(resolve => setTimeout(resolve, 250 * (attempt + 1)))
      }
    }
  }
  throw lastError
}

// Deduplicate metadata/page callers within the same render.
export const getArticles = cache(async function getArticles(revalidate = 300) {
  const fallback = fallbackArticles.map(normalizeFallback)
  try {
    const data = await fetchFromSanity(
      `*[_type == "article" && defined(slug.current)] | order(publishedAt desc) ${articleListProjection}`,
      {}, {next: {revalidate}}
    )
    if (data?.length) {
      const sanityArticles = data.map(normalizeSanityArticle)
      const sanitySlugs = new Set(sanityArticles.map(article => article.slug))
      return sortArticles([
        ...sanityArticles,
        ...fallback.filter(article => !sanitySlugs.has(article.slug)),
      ])
    }
  } catch (error) {
    console.error('Sanity articles unavailable after retries:', error)
  }
  return sortArticles(fallback)
})

export const getArticleBySlug = cache(async function getArticleBySlug(slug) {
  try {
    const data = await fetchFromSanity(
      `*[_type == "article" && slug.current == $slug && defined(title)][0] ${articleProjection}`,
      {slug},
      {next: {revalidate: 300}}
    )
    if (data) return normalizeSanityArticle(data)
  } catch (error) {
    console.error('Sanity article unavailable after retries:', error)
  }
  const fallback = fallbackArticles.find((article) => article.slug === slug)
  return fallback ? normalizeFallback(fallback) : null
})
