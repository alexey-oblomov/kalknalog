import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { captureError } from '../lib/errors';
import { ErrorTest } from './ErrorTest';
import { Oferta } from './Oferta';
import { Privacy } from './Privacy';

vi.mock('../lib/errors', () => ({
  captureError: vi.fn(),
  isErrorTrackingEnabled: vi.fn(() => false),
}));

beforeEach(() => {
  vi.mocked(captureError).mockClear();
});

describe('Oferta', () => {
  it('показывает заголовок и пометку, что это черновик', () => {
    render(<Oferta />);

    expect(screen.getByRole('heading', { level: 1, name: 'Публичная оферта' })).toBeInTheDocument();
    expect(screen.getByText(/Черновик/)).toBeInTheDocument();
  });

  it('прямо говорит, что сервис не является консультацией', () => {
    render(<Oferta />);

    expect(
      screen.getByText(/не является юридической, налоговой или бухгалтерской консультацией/),
    ).toBeInTheDocument();
  });

  it('оставляет видимые места под реквизиты', () => {
    render(<Oferta />);

    expect(screen.getAllByText(/\[Исполнитель/).length).toBeGreaterThan(0);
  });
});

describe('Privacy', () => {
  it('перечисляет cookies и аналитику', () => {
    render(<Privacy />);

    expect(screen.getByText(/файлы cookie и счётчик Яндекс.Метрики/)).toBeInTheDocument();
  });

  it('даёт контакт для отзыва согласия', () => {
    render(<Privacy />);

    expect(screen.getByText(/отозвать согласие/)).toBeInTheDocument();
  });
});

describe('ErrorTest', () => {
  it('по кнопке отправляет ошибку в мониторинг', async () => {
    render(<ErrorTest />);

    await userEvent.click(screen.getByRole('button', { name: /Вызвать тестовую ошибку/ }));

    expect(captureError).toHaveBeenCalledOnce();
    expect(vi.mocked(captureError).mock.calls[0][0]).toBeInstanceOf(Error);
  });

  it('сообщает, что мониторинг выключен без DSN', () => {
    render(<ErrorTest />);

    expect(screen.getByText(/Мониторинг: без Sentry/)).toBeInTheDocument();
  });

  it('закрыта от индексации', () => {
    render(<ErrorTest />);

    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow',
    );
  });
});