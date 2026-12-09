type Props = Record<string, unknown>;

type YmFn = ((counterId: number, action: string, ...args: unknown[]) => void) & {
  a?: unknown[][];
  l?: number;
};

declare global {
  interface Window {
    ym?: YmFn;
    umami?: { track: (event: string, props?: Props) => void };
  }
}

// Счётчик «Калкналог». Номер публичен, но подставляется через переменную
// окружения, если она задана: так отдельный стенд не пишет в рабочий счётчик.
const DEFAULT_YM_ID = 114845830;
const YM_ID = Number(import.meta.env.VITE_YM_ID) || DEFAULT_YM_ID;
const UMAMI_ID = import.meta.env.VITE_UMAMI_ID as string | undefined;

function ymQueue(): YmFn {
  if (window.ym) return window.ym;

  const queued = function (...args: unknown[]) {
    (queued.a ??= []).push(args);
  } as YmFn;
  queued.a = [];
  window.ym = queued;
  return queued;
}

function initMetrika(counterId: number): void {
  const ym = ymQueue();
  ym.l = Date.now();
  ym(counterId, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.append(script);
}

// Umami — вторая, независимая от Метрики система. Скрипт грузится только при
// заданном VITE_UMAMI_ID: без идентификатора ничего лишнего не скачивается.
function initUmami(websiteId: string): void {
  const script = document.createElement('script');
  script.async = true;
  script.defer = true;
  script.src = 'https://cloud.umami.is/script.js';
  script.setAttribute('data-website-id', websiteId);
  document.head.append(script);
}
export function track(event: string, props?: Props): void {
  if (Number.isFinite(YM_ID) && YM_ID > 0) {
    window.ym?.(YM_ID, 'reachGoal', event, props);
  }
  window.umami?.track(event, props);

  if (import.meta.env.DEV) {
    console.debug('[track]', event, props ?? {});
  }
}

if (Number.isFinite(YM_ID) && YM_ID > 0) {
  initMetrika(YM_ID);
}
if (UMAMI_ID) {
  initUmami(UMAMI_ID);
}