import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Analytics = typeof import('./analytics');

async function loadAnalytics(umamiId?: string): Promise<Analytics> {
  vi.resetModules();
  document.head.querySelectorAll('script').forEach((script) => script.remove());
  vi.stubEnv('VITE_UMAMI_ID', umamiId ?? '');
  return import('./analytics');
}

beforeEach(() => {
  vi.unstubAllEnvs();
});

afterEach(() => {
  vi.unstubAllEnvs();
  delete (window as { umami?: unknown }).umami;
});

describe('подключение Umami', () => {
  it('без идентификатора скрипт не грузится', async () => {
    await loadAnalytics();

    expect(document.querySelector('script[src*="umami"]')).toBeNull();
  });

  it('с идентификатором добавляет скрипт и website-id', async () => {
    await loadAnalytics('a1b2c3d4-0000-1111-2222-333344445555');

    const script = document.querySelector<HTMLScriptElement>('script[src*="umami"]');
    expect(script).not.toBeNull();
    expect(script?.getAttribute('data-website-id')).toBe('a1b2c3d4-0000-1111-2222-333344445555');
  });

  it('скрипт не блокирует отрисовку', async () => {
    await loadAnalytics('любой-id');

    const script = document.querySelector<HTMLScriptElement>('script[src*="umami"]');
    expect(script?.async).toBe(true);
  });
});

describe('track', () => {
  it('отдаёт событие в Umami, если он загружен', async () => {
    const { track } = await loadAnalytics('любой-id');
    const umamiTrack = vi.fn();
    (window as { umami?: { track: typeof umamiTrack } }).umami = { track: umamiTrack };

    track('cta_click', { place: 'test' });

    expect(umamiTrack).toHaveBeenCalledWith('cta_click', { place: 'test' });
  });

  it('не падает, если Umami не загрузился', async () => {
    const { track } = await loadAnalytics();

    expect(() => track('cta_click')).not.toThrow();
  });
});