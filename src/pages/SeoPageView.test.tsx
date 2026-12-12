import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import site from '../site.json';
import { SEO_PAGES, SEO_PAGE_BY_SLUG } from '../content/seoPages';
import { SeoLinks } from '../components/SeoLinks';
import { SeoPageView } from './SeoPageView';

vi.mock('../analytics', () => ({ track: vi.fn() }));

afterEach(() => {
  document.head
    .querySelectorAll('meta[name="description"], meta[name="robots"], link[rel="canonical"]')
    .forEach((node) => node.remove());
});

describe('SeoPageView', () => {
  const page = SEO_PAGES[0];

  it('показывает заголовок, лид и хлебные крошки', () => {
    render(<SeoPageView page={page} />);

    expect(screen.getByRole('heading', { level: 1, name: page.h1 })).toBeInTheDocument();
    expect(screen.getByText(page.lead)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Главная' })).toHaveAttribute('href', '/');
  });

  it('вставляет калькулятор и разделы', () => {
    render(<SeoPageView page={page} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Калькулятор налогов' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Годовой доход, ₽')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: page.sections[0].heading })).toBeInTheDocument();
    expect(screen.getByText(page.sections[0].paragraphs[0])).toBeInTheDocument();
  });

  it('показывает вопросы и связанные страницы', () => {
    render(<SeoPageView page={page} />);

    expect(screen.getByText(page.faq[0].question)).toBeInTheDocument();

    for (const slug of page.related) {
      const related = SEO_PAGE_BY_SLUG[slug];
      const link = screen.getByRole('link', { name: related.h1 });
      expect(link).toHaveAttribute('href', `${slug}/`);
    }
  });

  it('ставит title, description и canonical', () => {
    render(<SeoPageView page={page} />);

    expect(document.title).toBe(page.title);
    expect(
      document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content,
    ).toBe(page.description);
    expect(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe(
      `${site.url}${page.slug}/`,
    );
  });

  it('рендерит каждую страницу без падения', () => {
    for (const item of SEO_PAGES) {
      const view = render(<SeoPageView page={item} />);

      expect(screen.getByRole('heading', { level: 1, name: item.h1 })).toBeInTheDocument();
      view.unmount();
    }
  });
});

describe('SeoLinks', () => {
  it('ссылается на все SEO-страницы', () => {
    render(<SeoLinks />);

    for (const page of SEO_PAGES) {
      expect(screen.getByRole('link', { name: page.h1 })).toHaveAttribute(
        'href',
        `${page.slug}/`,
      );
    }
  });

  it('не дублирует ссылки', () => {
    render(<SeoLinks />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(SEO_PAGES.length);
  });
});
