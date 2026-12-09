import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '../analytics';

vi.mock('../analytics', () => ({ track: vi.fn() }));

type ErrorsModule = typeof import('./errors');

let errors: ErrorsModule;
let cleanup: (() => void) | null = null;

beforeEach(async () => {
  vi.resetModules();
  vi.mocked(track).mockClear();
  errors = await import('./errors');
});

afterEach(() => {
  cleanup?.();
  cleanup = null;
});

describe('reportError', () => {
  it('отправляет событие js_error в аналитику', () => {
    errors.reportError(new Error('boom'), 'test');

    expect(track).toHaveBeenCalledWith(
      'js_error',
      expect.objectContaining({ message: 'boom', source: 'test' }),
    );
  });

  it('дедуплицирует одинаковые сообщения', () => {
    errors.reportError(new Error('same'));
    errors.reportError(new Error('same'));

    expect(vi.mocked(track)).toHaveBeenCalledTimes(1);
  });

  it('ограничивает число отправок за загрузку страницы', () => {
    for (let index = 0; index < 15; index += 1) {
      errors.reportError(new Error(`e${index}`));
    }

    expect(vi.mocked(track)).toHaveBeenCalledTimes(10);
  });

  it('переживает не-Error значения', () => {
    errors.reportError('строка текстом');

    expect(track).toHaveBeenCalledWith(
      'js_error',
      expect.objectContaining({ message: 'строка текстом' }),
    );
  });

  it('обрезает слишком длинное сообщение', () => {
    errors.reportError(new Error('x'.repeat(500)));

    const payload = vi.mocked(track).mock.calls[0][1] as { message: string };
    expect(payload.message).toHaveLength(200);
  });
});

describe('installGlobalErrorHandlers', () => {
  it('ловит падение при отрисовке', () => {
    cleanup = errors.installGlobalErrorHandlers();

    window.dispatchEvent(new ErrorEvent('error', { message: 'упало', error: new Error('упало') }));

    expect(track).toHaveBeenCalledWith(
      'js_error',
      expect.objectContaining({ message: 'упало', source: 'window.error' }),
    );
  });

  it('ловит error без объекта ошибки', () => {
    cleanup = errors.installGlobalErrorHandlers();

    window.dispatchEvent(new ErrorEvent('error', { message: 'только текст' }));

    expect(track).toHaveBeenCalledWith(
      'js_error',
      expect.objectContaining({ message: 'только текст' }),
    );
  });

  it('ловит необработанный промис', () => {
    cleanup = errors.installGlobalErrorHandlers();

    const event = new Event('unhandledrejection') as Event & { reason?: unknown };
    event.reason = new Error('промис упал');
    window.dispatchEvent(event);

    expect(track).toHaveBeenCalledWith(
      'js_error',
      expect.objectContaining({ message: 'промис упал', source: 'unhandledrejection' }),
    );
  });

  it('снимает обработчики по возвращённой функции', () => {
    const stop = errors.installGlobalErrorHandlers();
    stop();

    window.dispatchEvent(new ErrorEvent('error', { message: 'после снятия' }));

    expect(track).not.toHaveBeenCalled();
  });
});

describe('isErrorTrackingEnabled', () => {
  it('без DSN выключен', () => {
    expect(errors.isErrorTrackingEnabled()).toBe(false);
  });
});