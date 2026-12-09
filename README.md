# Калкналог

Калькулятор налогов и режимов для ИП и самозанятых: `https://kalknalog.ru`.

Собран из шаблона `app-template` (Vite + React + TypeScript + Tailwind + Vitest), поэтому структура и команды совпадают с ним.

## Что менять под продукт

| Файл | Что внутри |
|---|---|
| `src/site.json` | название, адрес, описание, маршруты (из `routes` собирается sitemap) |
| `src/content/landing.ts` | все тексты посадочной |
| `src/analytics.ts` | номер счётчика Метрики по умолчанию |
| `src/pages/registry.ts` | путь → компонент |

## Команды

```powershell
npm install
npm run dev        # локальная разработка
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm test           # vitest
npm run build      # typecheck + sitemap + vite build + 404 + каталоги маршрутов
```

## Деплой

Пуш в `main` → GitHub Actions → GitHub Pages. Домен `kalknalog.ru` привязан к этому репозиторию, `base` = `/`, `CNAME` лежит в `public/`.

Переменные репозитория (необязательные): `SITE_URL`, `SENTRY_DSN`, `YM_ID`.

## Служебные страницы

- `/error-test/` — проверка мониторинга ошибок (закрыта от индексации, в sitemap не входит).
- `/oferta/`, `/privacy/` — черновики юридических документов: реквизиты не заполнены.

## Мониторинг ошибок

Ошибки уходят в Метрику событием `js_error` (цель «Ошибка JS»), дедуплицируются и ограничены 10 событиями на загрузку. `sentry.io` из РФ недоступен по санкциям; когда появится VPS, туда ставится GlitchTip и подключается переменной `SENTRY_DSN` — код при этом не меняется.