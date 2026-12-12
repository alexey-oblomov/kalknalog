import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '../../analytics';
import { landing } from '../../content/landing';
import { Advantages } from './Advantages';
import { Cta } from './Cta';
import { Faq } from './Faq';
import { Hero } from './Hero';
import { HowItWorks } from './HowItWorks';

vi.mock('../../analytics', () => ({ track: vi.fn() }));

beforeEach(() => {
  vi.mocked(track).mockClear();
});

describe('Hero', () => {
  it('показывает заголовок-обещание и лид', () => {
    render(<Hero />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(landing.hero.title);
    expect(screen.getByText(landing.hero.lead)).toBeInTheDocument();
  });

  it('по клику отправляет цель cta_click с местом hero', async () => {
    render(<Hero />);

    const link = screen.getByRole('link', { name: landing.hero.cta });
    expect(link).toHaveAttribute('href', '#calculator');
    await userEvent.click(link);

    expect(track).toHaveBeenCalledWith('cta_click', { place: 'hero' });
  });
});

describe('Advantages', () => {
  it('рендерит по карточке на каждое преимущество', () => {
    render(<Advantages />);

    for (const item of landing.advantages) {
      expect(screen.getByRole('heading', { level: 3, name: item.title })).toBeInTheDocument();
      expect(screen.getByText(item.text)).toBeInTheDocument();
    }
  });
});

describe('HowItWorks', () => {
  it('рендерит нумерованный список шагов', () => {
    render(<HowItWorks />);

    expect(
      screen.getByRole('heading', { level: 2, name: landing.howItWorks.title }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(landing.howItWorks.steps.length);
  });

  it('нумерует шаги по порядку', () => {
    render(<HowItWorks />);

    for (const [index] of landing.howItWorks.steps.entries()) {
      expect(screen.getByText(String(index + 1))).toBeInTheDocument();
    }
  });
});

describe('Faq', () => {
  it('каждый вопрос — отдельный details с ответом', () => {
    const { container } = render(<Faq />);

    expect(container.querySelectorAll('details')).toHaveLength(landing.faq.items.length);

    for (const item of landing.faq.items) {
      expect(screen.getByText(item.question)).toBeInTheDocument();
      expect(screen.getByText(item.answer)).toBeInTheDocument();
    }
  });

  it('все вопросы закрыты по умолчанию', () => {
    const { container } = render(<Faq />);

    for (const details of container.querySelectorAll('details')) {
      expect(details.hasAttribute('open')).toBe(false);
    }
  });
});

describe('Cta', () => {
  it('ведёт к калькулятору и отправляет цель с местом bottom', async () => {
    render(<Cta />);

    const link = screen.getByRole('link', { name: landing.cta.button });
    expect(link).toHaveAttribute('href', '#calculator');
    await userEvent.click(link);

    expect(track).toHaveBeenCalledWith('cta_click', { place: 'bottom' });
  });
});