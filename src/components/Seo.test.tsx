import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import site from '../site.json';
import { Seo } from './Seo';

const canonical = (): string | undefined =>
  document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;

const meta = (name: string): string | undefined | null =>
  document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)?.content;

const og = (property: string): string | undefined | null =>
  document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)?.content;

describe('Seo', () => {
  it('ставит заголовок и описание', () => {
    render(<Seo title="Тестовая страница" description="Короткое описание" />);

    expect(document.title).toBe('Тестовая страница');
    expect(meta('description')).toBe('Короткое описание');
  });

  it('canonical строится от адреса сайта из site.json', () => {
    render(<Seo title="Тест" path="/" />);

    expect(canonical()).toBe(`${site.url}/`);
  });

  it('canonical учитывает путь страницы', () => {
    render(<Seo title="Тест" path="/oferta/" />);

    expect(canonical()).toBe(`${site.url}/oferta/`);
  });

  it('по умолчанию страница индексируется', () => {
    render(<Seo title="Тест" />);

    expect(meta('robots')).toBe('index, follow');
  });

  it('noindex закрывает страницу от индексации', () => {
    render(<Seo title="404" noindex />);

    expect(meta('robots')).toBe('noindex, nofollow');
  });

  it('og:url совпадает с canonical', () => {
    render(<Seo title="Тест" path="/x/" />);

    expect(og('og:url')).toBe(canonical());
  });

  it('не добавляет ничего в разметку страницы', () => {
    const { container } = render(<Seo title="Тест" />);

    expect(container).toBeEmptyDOMElement();
  });
});
