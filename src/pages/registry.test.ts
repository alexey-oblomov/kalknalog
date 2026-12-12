import { describe, expect, it } from 'vitest';
import { SEO_PAGES } from '../content/seoPages';
import { Home } from './Home';
import { NotFound } from './NotFound';
import { Oferta } from './Oferta';
import { Privacy } from './Privacy';
import { PAGES, isKnownPage, resolvePage } from './registry';

describe('resolvePage', () => {
  it('корень отдаёт главную', () => {
    expect(resolvePage('/')).toBe(Home);
  });

  it('пустой путь считается корнем', () => {
    expect(resolvePage('')).toBe(Home);
  });

  it('юридические страницы на месте', () => {
    expect(resolvePage('/oferta')).toBe(Oferta);
    expect(resolvePage('/privacy/')).toBe(Privacy);
  });

  it('все SEO-страницы на месте', () => {
    for (const page of SEO_PAGES) {
      expect(isKnownPage(`${page.slug}/`)).toBe(true);
      expect(resolvePage(`${page.slug}/`)).not.toBe(NotFound);
    }
  });

  it('неизвестный путь отдаёт 404', () => {
    expect(resolvePage('/net-takoy-stranicy')).toBe(NotFound);
  });

  it('не путает похожий путь с существующим', () => {
    expect(resolvePage('/oferta-2')).toBe(NotFound);
  });
});

describe('isKnownPage', () => {
  it('знает все страницы реестра', () => {
    for (const path of Object.keys(PAGES)) {
      expect(isKnownPage(path)).toBe(true);
    }
  });

  it('учитывает хвостовой слэш', () => {
    expect(isKnownPage('/oferta/')).toBe(true);
  });

  it('не пропускает неизвестный путь', () => {
    expect(isKnownPage('/error-tests')).toBe(false);
  });
});