import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const XML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

export function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

export function normalizeBase(url) {
  return String(url).replace(/\/+$/, '');
}

/** Дублируется в src/lib/url.ts — держать в синхроне. */
export function absoluteUrl(base, routePath) {
  const cleanBase = normalizeBase(base);
  const route = String(routePath ?? '').trim();

  if (!route || route === '/') return `${cleanBase}/`;

  return `${cleanBase}${route.startsWith('/') ? route : `/${route}`}`;
}

export function buildSitemap(site, today = new Date()) {
  const lastmod = today.toISOString().slice(0, 10);
  const routes = Array.isArray(site.routes) ? site.routes : [];

  const entries = routes.map((route) => {
    const loc = escapeXml(absoluteUrl(site.url, route.path));
    const priority = Number(route.priority ?? 0.5).toFixed(1);
    const changefreq = route.changefreq ?? 'weekly';
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n');
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

export function buildRobots(site) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl(site.url, '/sitemap.xml')}\n`;
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const publicDir = path.join(root, 'public');
  const site = JSON.parse(await readFile(path.join(root, 'src', 'site.json'), 'utf8'));

  if (process.env.VITE_SITE_URL) {
    site.url = process.env.VITE_SITE_URL;
  }

  await mkdir(publicDir, { recursive: true });
  await writeFile(path.join(publicDir, 'sitemap.xml'), buildSitemap(site), 'utf8');
  await writeFile(path.join(publicDir, 'robots.txt'), buildRobots(site), 'utf8');

  console.log(`sitemap: ${site.routes?.length ?? 0} маршрут(ов) для ${site.url}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
