// Единая точка отправки событий: одно место, куда потом добавляется Метрика и Umami.
// На этапе 0 счётчик ещё не создан, поэтому трекер молча ничего не делает.

type Props = Record<string, unknown>;

declare global {
  interface Window {
    ym?: (counterId: number, action: string, goal: string, params?: Props) => void;
    umami?: { track: (event: string, props?: Props) => void };
  }
}

const YM_ID = Number(import.meta.env.VITE_YM_ID ?? 0);

export function track(event: string, props?: Props): void {
  if (Number.isFinite(YM_ID) && YM_ID > 0) {
    window.ym?.(YM_ID, 'reachGoal', event, props);
  }
  window.umami?.track(event, props);

  if (import.meta.env.DEV) {
    console.debug('[track]', event, props ?? {});
  }
}
