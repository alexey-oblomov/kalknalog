import { track } from '../analytics';

/**
 * Мониторинг ошибок в три слоя, по убыванию доступности:
 *
 * 1. Sentry/GlitchTip — если задан VITE_SENTRY_DSN (SDK грузится динамически).
 * 2. Метрика — событие `js_error` уходит в уже подключённый счётчик. Это работает
 *    из РФ без сторонних сервисов и без сервера: sentry.io блокирует российские IP.
 * 3. Консоль — всегда, чтобы ошибка была видна при отладке.
 *
 * Дубли режутся, число отправок за загрузку страницы ограничено: иначе одна
 * сломанная кнопка зальёт отчёт тысячей одинаковых событий.
 */
type ErrorClient = {
  captureException: (error: unknown) => void;
};

const DSN = import.meta.env.VITE_SENTRY_DSN as string | undefined;
const MAX_REPORTS_PER_PAGE = 10;
const MAX_MESSAGE_LENGTH = 200;

let client: ErrorClient | null = null;
const seen = new Set<string>();
let sent = 0;

export function isErrorTrackingEnabled(): boolean {
  return Boolean(DSN);
}

export async function initErrorTracking(): Promise<void> {
  if (!DSN) return;

  try {
    const Sentry = await import('@sentry/react');
    Sentry.init({
      dsn: DSN,
      environment: import.meta.env.MODE,
      tracesSampleRate: 0,
    });
    client = Sentry;
  } catch (error) {
    console.error('[errors] SDK мониторинга не загрузился', error);
  }
}

function describe(error: unknown): string {
  if (error instanceof Error) return error.message || error.name;
  if (typeof error === 'string') return error;
  return 'Неизвестная ошибка';
}

export function reportError(error: unknown, source = 'app'): void {
  const message = describe(error).slice(0, MAX_MESSAGE_LENGTH);

  console.error(`[error:${source}]`, error);

  if (seen.has(message) || sent >= MAX_REPORTS_PER_PAGE) return;

  seen.add(message);
  sent += 1;
  track('js_error', { message, source });
}

export function captureError(error: unknown): void {
  if (client) client.captureException(error);
  reportError(error, 'capture');
}

/**
 * Глобальные перехватчики: падения при отрисовке и необработанные промисы.
 * Возвращает функцию снятия — нужна тестам и горячей перезагрузке.
 */
export function installGlobalErrorHandlers(): () => void {
  const onError = (event: ErrorEvent) => {
    reportError(event.error ?? event.message, 'window.error');
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    reportError(event.reason, 'unhandledrejection');
  };

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);

  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}