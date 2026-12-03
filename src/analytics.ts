// Единая точка отправки событий: Яндекс.Метрика + Umami (когда появится).
//
// Номер счётчика Метрики публичен — он в любом случае виден в исходниках
// страницы, поэтому хранится здесь как значение по умолчанию. При переезде
// или смене счётчика достаточно поменять одну строку, а для отдельного
// стенда номер можно переопределить переменной окружения VITE_YM_ID.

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

const DEFAULT_YM_ID = 114845830;
const YM_ID = Number(import.meta.env.VITE_YM_ID ?? DEFAULT_YM_ID);

// Очередь вызовов: tag.js забирает её при загрузке, поэтому события,
// отправленные до готовности счётчика, не теряются.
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
