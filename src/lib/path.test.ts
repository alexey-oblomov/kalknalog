import { describe, expect, it } from 'vitest';
import { normalizePath, stripBase } from './path';

describe('normalizePath', () => {
  it('корень остаётся корнем', () => {
    expect(normalizePath('/')).toBe('/');
  });

  it('пустая строка считается корнем', () => {
    expect(normalizePath('')).toBe('/');
  });

  it('убирает хвостовой слэш', () => {
    expect(normalizePath('/oferta/')).toBe('/oferta');
  });

  it('убирает несколько хвостовых слэшей', () => {
    expect(normalizePath('/oferta//')).toBe('/oferta');
  });
});

describe('stripBase', () => {
  it('без базового пути ничего не меняет', () => {
    expect(stripBase('/', '/')).toBe('/');
    expect(stripBase('/oferta/', '/')).toBe('/oferta/');
    expect(stripBase('/oferta/', '')).toBe('/oferta/');
  });

  it('корень проектного сайта превращает в слэш', () => {
    expect(stripBase('/test-tips/', '/test-tips/')).toBe('/');
    expect(stripBase('/test-tips', '/test-tips/')).toBe('/');
  });

  it('срезает префикс у вложенного пути', () => {
    expect(stripBase('/test-tips/oferta/', '/test-tips/')).toBe('/oferta/');
  });

  it('не трогает путь, который только похож на префикс', () => {
    expect(stripBase('/test-tips-other/', '/test-tips/')).toBe('/test-tips-other/');
  });

  it('работает с базой без хвостового слэша', () => {
    expect(stripBase('/repo/', '/repo')).toBe('/');
    expect(stripBase('/repo/x', '/repo')).toBe('/x');
  });
});