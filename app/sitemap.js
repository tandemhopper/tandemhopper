import {getArticles} from '../lib/sanity';
import {getCountryGuides} from '../lib/countryGuides';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tandemhopper.de').replace(/\/$/, '');

export default async function sitemap() {
  const [articles,countries] = await Promise.all([getArticles(),getCountryGuides({summaryOnly:true})]);

  const staticPages = [
    {url: `${siteUrl}/`, changeFrequency: 'weekly', priority: 1},
    {url: `${siteUrl}/startseite`, changeFrequency: 'daily', priority: 0.95},
    {url: `${siteUrl}/geschichten`, changeFrequency: 'daily', priority: 0.9},
    ...['spielbericht','fankultur','reisen'].map(filter=>({url:`${siteUrl}/geschichten?filter=${filter}`,changeFrequency:'daily',priority:0.8})),
    {url:`${siteUrl}/flugfinder`,changeFrequency:'weekly',priority:0.85},
    {url:`${siteUrl}/regionalliga-kompass`,changeFrequency:'weekly',priority:0.85},
    {url:`${siteUrl}/flugrouten`,changeFrequency:'monthly',priority:0.6},
    {url: `${siteUrl}/turnierkompass`, changeFrequency:'daily',priority:0.85},
    {url: `${siteUrl}/kalender`, changeFrequency: 'daily', priority: 0.8},
    {url: `${siteUrl}/laender`, changeFrequency: 'monthly', priority: 0.85},
    {url: `${siteUrl}/ueber-uns`, changeFrequency: 'monthly', priority: 0.5},
  ];

  const articlePages = articles.map((article) => ({
    url: `${siteUrl}/geschichten/${article.slug}`,
    lastModified: article.date ? new Date(article.date) : new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const countryPages = countries.filter(country=>!country.placeholder).map(country=>({url:`${siteUrl}/laender/${country.slug}`,changeFrequency:'monthly',priority:0.8}));
  if(!countries.some(country=>country.slug==='hongkong'))countryPages.push({url:`${siteUrl}/laender/hongkong`,changeFrequency:'monthly',priority:0.8});
  if(!countryPages.some(page=>page.url===`${siteUrl}/laender/aethiopien`))countryPages.push({url:`${siteUrl}/laender/aethiopien`,changeFrequency:'monthly',priority:0.8});
  return [...staticPages, ...countryPages, ...articlePages];
}

