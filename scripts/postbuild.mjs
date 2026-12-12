import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

async function readIndex(distDir) {
  const source = path.join(distDir, 'index.html');

  try {
    return await readFile(source, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`Не найден ${source}: сначала собери сайт командой vite build`);
    }
    throw error;
  }
}

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

export function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, (char) => HTML_ESCAPES[char]);
}

/** Микроразметка страницы: хлебные крошки и бесплатное веб-приложение. */
export function buildJsonLd(meta, siteUrl) {
  const base = String(siteUrl).replace(/\/+$/, '');
  const url = `${base}${meta.slug}/`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Главная',
            item: `${base}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: meta.title,
            item: url,
          },
        ],
      },
      {
        '@type': 'WebApplication',
        name: 'Калкналог — калькулятор налогов',
        description: meta.description,
        url,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Any',
        inLanguage: 'ru-RU',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'RUB',
        },
      },
    ],
  };
}

/**
 * Подставляет статические title/description/canonical/OG в копию index.html
 * для конкретного маршрута. Без этого все SEO-страницы отдавали бы одинаковый
 * head, а поисковик без JS видел бы только заголовок главной.
 */
export function injectMeta(html, meta, siteUrl) {
  const base = String(siteUrl).replace(/\/+$/, '');
  const url = `${base}${meta.slug}/`;
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const canonical = escapeHtml(url);

  const replacements = [
    [/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`],
    [
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${description}" />`,
    ],
    [
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${canonical}" />`,
    ],
    [
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${title}" />`,
    ],
    [
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${description}" />`,
    ],
    [
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${canonical}" />`,
    ],
  ];

  let result = html;
  for (const [pattern, replacement] of replacements) {
    result = pattern.test(result)
      ? result.replace(pattern, replacement)
      : result.replace('</head>', `  ${replacement}\n</head>`);
  }

  const jsonLd = `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(
    buildJsonLd(meta, siteUrl),
  ).replace(/</g, '\\u003c')}</script>`;
  const jsonLdPattern = /<script type="application\/ld\+json" data-seo-jsonld>[\s\S]*?<\/script>/;
  result = jsonLdPattern.test(result)
    ? result.replace(jsonLdPattern, jsonLd)
    : result.replace('</head>', `  ${jsonLd}\n</head>`);

  return result;
}

/**
 * GitHub Pages отдаёт 404.html на неизвестные пути и сам ставит код 404.
 * Делаем 404.html копией index.html, чтобы отработала своя логика NotFound.
 */
export async function copyIndexToNotFound(distDir) {
  const html = await readIndex(distDir);
  await writeFile(path.join(distDir, '404.html'), html, 'utf8');
}

/**
 * Каждый маршрут получает свой каталог с копией index.html: иначе Pages
 * отдаёт страницу с кодом 404, и поисковики считают её несуществующей.
 * Корень пропускаем — там уже лежит index.html.
 */
export async function copyIndexToRoutes(distDir, routes = [], options = {}) {
  const html = await readIndex(distDir);
  const metas = options.metas ?? {};
  const siteUrl = options.siteUrl ?? '';
  const created = [];

  for (const route of routes) {
    // Маршрут может прийти строкой или объектом из site.json — принимаем оба вида.
    const raw = typeof route === 'string' ? route : String(route?.path ?? '');
    const clean = raw
      .replace(/^\/+/, '')
      .replace(/\/+$/, '');

    if (!clean) continue;

    const meta = metas[clean];
    const pageHtml = meta ? injectMeta(html, meta, siteUrl) : html;
    const dir = path.join(distDir, clean);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), pageHtml, 'utf8');
    created.push(`/${clean}/`);
  }

  return created;
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dist = path.join(root, 'dist');
  const site = JSON.parse(await readFile(path.join(root, 'src', 'site.json'), 'utf8'));
  const seoMeta = JSON.parse(
    await readFile(path.join(root, 'src', 'content', 'seoPages.meta.json'), 'utf8'),
  );
  const metas = Object.fromEntries(
    seoMeta.map((item) => [String(item.slug).replace(/^\/+|\/+$/g, ''), item]),
  );
  const siteUrl = process.env.VITE_SITE_URL || site.url;

  // Внутренние маршруты собираются как страницы, но в sitemap не попадают.
  const created = await copyIndexToRoutes(
    dist,
    [...(site.routes ?? []), ...(site.internalRoutes ?? [])],
    { metas, siteUrl },
  );
  await copyIndexToNotFound(dist);

  console.log(`404.html собран; каталогов под маршруты: ${created.length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}