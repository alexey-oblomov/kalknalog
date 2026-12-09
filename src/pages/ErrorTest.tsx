import { track } from '../analytics';
import { Button } from '../components/Button';
import { Layout } from '../components/Layout';
import { Seo } from '../components/Seo';
import { captureError, isErrorTrackingEnabled } from '../lib/errors';

/**
 * Служебная страница для проверки мониторинга: нажимаем кнопку — ошибка
 * уходит в Sentry (если задан DSN) и в консоль. Не индексируется.
 */
export function ErrorTest() {
  const enabled = isErrorTrackingEnabled();

  return (
    <>
      <Seo title="Проверка мониторинга ошибок" noindex />
      <Layout>
        <h1 className="mb-4 text-3xl font-semibold">Проверка мониторинга ошибок</h1>

        <p className="mb-6 text-slate-400">
          Нажмите кнопку — будет выброшена ошибка и отправлена в систему мониторинга. Страница
          служебная, в sitemap не попадает и закрыта от индексации.
        </p>

        <p className="mb-2 text-sm text-slate-400">
          Мониторинг: {enabled ? 'включён (Sentry)' : 'без Sentry — не задана переменная VITE_SENTRY_DSN'}
        </p>

        <p className="mb-6 text-sm text-slate-400">
          Ошибка в любом случае уходит в Метрику событием <code>js_error</code>: для подсчёта нужна
          цель с идентификатором <code>js_error</code> в настройках счётчика.
        </p>

        <Button
          onClick={() => {
            const error = new Error('Тестовая ошибка из /error-test');
            captureError(error);
            track('error_test', { source: 'error-test-page' });
          }}
        >
          Вызвать тестовую ошибку
        </Button>
      </Layout>
    </>
  );
}