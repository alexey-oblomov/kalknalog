import { describe, expect, it } from 'vitest';
import { absoluteUrl, buildRobots, buildSitemap, escapeXml, normalizeBase } from './make-sitemap.mjs';

const DAY = new Date('2026-12-01T10:00:00Z');

describe('escapeXml', () => {
  it('экранирует служебные символы XML', () => {
    expect(escapeXml('a&b<c>d"e\'f')).toBe('a&amp;b&lt;c&gt;d&quot;e&apos;f');
  });

  it('оставляет безопасный текст как есть', () => {
    expect(escapeXml('https://a.ru/nalog')).toBe('https://a.ru/nalog');
  });
});

describe('normalizeBase', () => {
  it('срезает хвостовые слэши', () => {
    expect(normalizeBase('https://a.ru//')).toBe('https://a.ru');
  });
});

describe('buildSitemap', () => {
  it('собирает один URL для корня', () => {
    const xml = buildSitemap({ url: 'https://a.ru', routes: [{ path: '/', priority: 1 }] }, DAY);

    expect(xml).toContain('<loc>https://a.ru/</loc>');
    expect(xml).toContain('<lastmod>2026-12-01</lastmod>');
    expect(xml).toContain('<changefreq>weekly</changefreq>');
    expect(xml).toContain('<priority>1.0</priority>');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  });

  it('подставляет priority по умолчанию и приводит формат', () => {
    const xml = buildSitemap({ url: 'https://a.ru', routes: [{ path: '/x' }, { path: '/y', priority: 0.7 }] }, DAY);

    expect(xml).toContain('<priority>0.5</priority>');
    expect(xml).toContain('<priority>0.7</priority>');
  });

  it('экранирует query-параметры в адресе', () => {
    const xml = buildSitemap({ url: 'https://a.ru', routes: [{ path: '/x?a=1&b=2' }] }, DAY);

    expect(xml).toContain('<loc>https://a.ru/x?a=1&amp;b=2</loc>');
  });

  it('переживает отсутствие маршрутов', () => {
    const xml = buildSitemap({ url: 'https://a.ru' }, DAY);

    expect(xml).toContain('<urlset');
    expect(xml).not.toContain('<url>');
  });
});

describe('buildRobots', () => {
  it('разрешает обход и указывает sitemap', () => {
    const text = buildRobots({ url: 'https://a.ru/' });

    expect(text).toContain('User-agent: *');
    expect(text).toContain('Allow: /');
    expect(text).toContain('Sitemap: https://a.ru/sitemap.xml');
  });
});

describe('absoluteUrl', () => {
  it('корень и вложенный путь', () => {
    expect(absoluteUrl('https://a.ru/', '/')).toBe('https://a.ru/');
    expect(absoluteUrl('https://a.ru', 'nalog')).toBe('https://a.ru/nalog');
  });
});
