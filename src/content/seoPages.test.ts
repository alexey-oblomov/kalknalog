import { describe, expect, it } from 'vitest';
import site from '../site.json';
import meta from './seoPages.meta.json';
import { SEO_PAGES, SEO_PAGE_BY_SLUG } from './seoPages';

const SLUG = /^\/[a-z0-9-]+$/;

describe('SEO_PAGES', () => {
  it('содержит восемь страниц', () => {
    expect(SEO_PAGES).toHaveLength(8);
  });

  it('все slug уникальны и в нижнем регистре', () => {
    const slugs = SEO_PAGES.map((page) => page.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const slug of slugs) {
      expect(slug).toMatch(SLUG);
      expect(slug.endsWith('/')).toBe(false);
    }
  });

  it('у каждой страницы есть title и description разумной длины', () => {
    for (const page of SEO_PAGES) {
      expect(page.title.length).toBeGreaterThanOrEqual(20);
      expect(page.title.length).toBeLessThanOrEqual(70);
      expect(page.description.length).toBeGreaterThanOrEqual(80);
      expect(page.description.length).toBeLessThanOrEqual(180);
    }
  });

  it('h1 и lead не пустые и не дублируются', () => {
    const h1 = SEO_PAGES.map((page) => page.h1);
    expect(new Set(h1).size).toBe(h1.length);

    for (const page of SEO_PAGES) {
      expect(page.h1.trim().length).toBeGreaterThan(5);
      expect(page.lead.trim().length).toBeGreaterThan(40);
    }
  });

  it('у каждой страницы минимум три содержательных раздела', () => {
    for (const page of SEO_PAGES) {
      expect(page.sections.length).toBeGreaterThanOrEqual(3);

      for (const section of page.sections) {
        expect(section.heading.trim().length).toBeGreaterThan(3);
        const hasText = section.paragraphs.some((text) => text.trim().length > 20);
        const hasBullets = (section.bullets ?? []).length > 0;
        expect(hasText || hasBullets).toBe(true);
      }
    }
  });

  it('у каждой страницы минимум два вопроса', () => {
    for (const page of SEO_PAGES) {
      expect(page.faq.length).toBeGreaterThanOrEqual(2);

      for (const item of page.faq) {
        expect(item.question.trim().length).toBeGreaterThan(10);
        expect(item.answer.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('related ссылается на существующие страницы и не на себя', () => {
    for (const page of SEO_PAGES) {
      expect(page.related.length).toBeGreaterThanOrEqual(2);

      for (const slug of page.related) {
        expect(slug).not.toBe(page.slug);
        expect(SEO_PAGE_BY_SLUG[slug]).toBeDefined();
      }
    }
  });

  it('карта по slug совпадает с массивом', () => {
    expect(Object.keys(SEO_PAGE_BY_SLUG)).toHaveLength(SEO_PAGES.length);

    for (const page of SEO_PAGES) {
      expect(SEO_PAGE_BY_SLUG[page.slug]).toBe(page);
    }
  });

  it('JSON для build-скрипта совпадает с SEO_PAGES', () => {
    expect(meta).toHaveLength(SEO_PAGES.length);
    const bySlug = new Map(meta.map((item) => [item.slug, item]));

    for (const page of SEO_PAGES) {
      const item = bySlug.get(page.slug);
      expect(item).toBeDefined();
      expect(item?.title).toBe(page.title);
      expect(item?.description).toBe(page.description);
    }
  });

  it('все страницы есть в site.routes с хвостовым слэшем', () => {
    const routes = site.routes.map((route) => route.path);

    for (const page of SEO_PAGES) {
      expect(routes).toContain(`${page.slug}/`);
    }
  });

  it('в site.routes нет дублей', () => {
    const routes = site.routes.map((route) => route.path);
    expect(new Set(routes).size).toBe(routes.length);
  });
});
