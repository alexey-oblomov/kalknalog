# Калкналог

Калькулятор налогов и режимов для ИП и самозанятых: `https://kalknalog.ru`.

Собран из шаблона `app-template` (Vite + React + TypeScript + Tailwind + Vitest), поэтому структура и команды совпадают с ним.

Пакетный менеджер — **pnpm 11**. В репозитории только `pnpm-lock.yaml`; `package-lock.json` не коммитим.

## Что менять под продукт

| Файл | Что внутри |
|---|---|
| `src/site.json` | название, адрес, описание, маршруты (из `routes` собирается sitemap) |
| `src/content/landing.ts` | все тексты посадочной |
| `src/analytics.ts` | номер счётчика Метрики по умолчанию |
| `src/pages/registry.ts` | путь → компонент |

## Калькулятор

| Файл | Что внутри |
|---|---|
| `src/domain/tax/rates2026.ts` | ставки, лимиты и взносы 2026 года, ссылки на источники ФНС/СФР |
| `src/domain/tax/calculate.ts` | чистый движок: НПД, УСН 6%, УСН 15%, патент; допущения и предупреждения |
| `src/components/calculator/Calculator.tsx` | форма, карточки результата, источники |
| `src/components/calculator/format.ts` | форматирование рублей и процентов |

Расчёт справочный: без НДС, без взносов за сотрудников и без региональных особенностей, кроме тех, что можно ввести руками (ставки и потенциальный доход по патенту). Числа 2026 года сверены с публикациями ФНС и СФР; при смене года `rates2026.ts` пересобирается целиком.

## SEO-страницы

| Файл | Что внутри |
|---|---|
| `src/content/seoPages.ts` | восемь страниц: НПД или УСН, калькулятор ИП, калькулятор самозанятого, УСН 6/15, патент, лимит НПД, взносы, выбор режима |
| `src/content/seoPages.meta.json` | title и description для статического head; тест сверяет его с `seoPages.ts` |
| `src/pages/SeoPageView.tsx` | общий шаблон: хлебные крошки, калькулятор, разделы, FAQ, связанные ссылки |
| `src/components/SeoLinks.tsx` | блок внутренних ссылок на главной |
| `src/site.json` | маршруты и приоритеты; из них собирается sitemap |

Каждая страница — самостоятельный ответ на запрос, а не копия главной. Внутренние ссылки связывают кластер; в sitemap попадают все восемь маршрутов. `scripts/postbuild.mjs` подставляет статические `title`, `description`, `canonical`, OG и JSON-LD (`BreadcrumbList` + `WebApplication`) в каждую копию `index.html`, чтобы поисковик видел правильный head без выполнения JS.

## UI-конвенции

- Фавиконка: `public/favicon.svg`, PNG 32/180/512 и `favicon.ico`; ссылки в `index.html` через `%BASE_URL%`.
- `src/index.css`: все интерактивные элементы получают `cursor: pointer`; disabled — `not-allowed`. Тест — `src/ui-conventions.test.ts`.

## Команды

```powershell
pnpm install
pnpm run dev        # локальная разработка
pnpm run typecheck  # tsc --noEmit
pnpm run lint       # eslint
pnpm test           # vitest
pnpm run build      # typecheck + sitemap + vite build + 404 + каталоги маршрутов
```

## Деплой

Пуш в `main` → GitHub Actions → GitHub Pages. Домен `kalknalog.ru` привязан к этому репозиторию, `base` = `/`, `CNAME` лежит в `public/`.

Переменные репозитория (необязательные): `SITE_URL`, `SENTRY_DSN`, `YM_ID`.

## Служебные страницы

- `/error-test/` — проверка мониторинга ошибок (закрыта от индексации, в sitemap не входит).
- `/oferta/`, `/privacy/` — черновики юридических документов: реквизиты не заполнены.

## Мониторинг ошибок

Ошибки уходят в Метрику событием `js_error` (цель «Ошибка JS»), дедуплицируются и ограничены 10 событиями на загрузку. `sentry.io` из РФ недоступен по санкциям; когда появится VPS, туда ставится GlitchTip и подключается переменной `SENTRY_DSN` — код при этом не меняется.