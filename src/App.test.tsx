import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { landing } from './content/landing';
import { App } from './App';

function visit(path: string): void {
  window.history.pushState({}, '', path);
}

afterEach(() => {
  window.history.pushState({}, '', '/');
  document.head.querySelectorAll('meta[name="robots"], link[rel="canonical"]').forEach((node) => {
    node.remove();
  });
});

describe('App', () => {
  it('на корне показывает главную страницу', () => {
    visit('/');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(landing.hero.title);
  });

  it('на неизвестном пути показывает 404 с закрытием от индексации', () => {
    visit('/net-takoy-stranicy');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Такой страницы нет');
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow',
    );
  });

  it('не считает 404 путь с query-строкой', () => {
    visit('/?utm_source=telegram');
    render(<App />);

    expect(screen.queryByText('Такой страницы нет')).not.toBeInTheDocument();
  });
});
