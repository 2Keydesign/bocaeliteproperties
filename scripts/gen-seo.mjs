/** Emits robots.txt and sitemap.xml into public/ from the real page + listing set. */
import { writeFileSync, mkdirSync } from 'node:fs';
import { PROPERTIES } from '../src/data/properties.js';
import { SITE } from '../src/data/site.js';

mkdirSync('public', { recursive: true });

const staticPages = [
  ['', '1.0', 'weekly'],
  ['listings.html', '0.9', 'weekly'],
  ['projects.html', '0.7', 'weekly'],
  ['neighborhoods.html', '0.6', 'monthly'],
  ['about.html', '0.5', 'yearly'],
  ['contact.html', '0.5', 'yearly'],
  ['legal.html', '0.2', 'yearly'],
];

const today = new Date().toISOString().slice(0, 10);

const urls = [
  ...staticPages.map(([p, pri, freq]) => ({ loc: `${SITE.url}/${p}`, pri, freq })),
  // Sold listings are intentionally excluded from the sitemap.
  ...PROPERTIES.filter((p) => p.status !== 'sold').map((p) => ({
    loc: `${SITE.url}/property-${p.id}.html`,
    pri: p.status === 'available' ? '0.9' : '0.4',
    freq: 'weekly',
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /404.html

Sitemap: ${SITE.url}/sitemap.xml
`;

writeFileSync('public/sitemap.xml', sitemap, 'utf8');
writeFileSync('public/robots.txt', robots, 'utf8');
console.log(`[gen-seo] sitemap: ${urls.length} urls`);
if (SITE.url.includes('example.com')) {
  console.warn('[gen-seo] ⚠ SITE.url is still a placeholder — sitemap/canonical URLs are not production-ready.');
}
