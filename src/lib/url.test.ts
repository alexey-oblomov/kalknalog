import { describe, expect, it } from 'vitest';
import { absoluteUrl, normalizeBase } from './url';

describe('normalizeBase', () => {
  it('убирает хвостовые слэши', () => {
    expect(normalizeBase('https://a.ru/')).toBe('https://a.ru');
    expect(normalizeBase('https://a.ru///')).toBe('https://a.ru');
  });

  it('оставляет адрес без хвостовых слэшей как есть', () => {
    expect(normalizeBase('https://a.ru/path')).toBe('https://a.ru/path');
  });
});

describe('absoluteUrl', () => {
  it('для корня отдаёт базовый адрес со слэшем', () => {
    expect(absoluteUrl('https://a.ru', '/')).toBe('https://a.ru/');
  });

  it('пустой путь тоже даёт корень', () => {
    expect(absoluteUrl('https://a.ru', '')).toBe('https://a.ru/');
  });

  it('добавляет слэш к пути без него', () => {
    expect(absoluteUrl('https://a.ru', 'nalog')).toBe('https://a.ru/nalog');
  });

  it('не дублирует слэш на стыке базы и пути', () => {
    expect(absoluteUrl('https://a.ru/', '/nalog/')).toBe('https://a.ru/nalog/');
  });

  it('сохраняет вложенный путь и query-строку', () => {
    expect(absoluteUrl('https://a.ru', '/a/b?c=1')).toBe('https://a.ru/a/b?c=1');
  });

  it('обрезает пробелы вокруг пути', () => {
    expect(absoluteUrl('https://a.ru', '  /x  ')).toBe('https://a.ru/x');
  });
});
