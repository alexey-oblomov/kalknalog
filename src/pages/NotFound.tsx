import { Layout } from '../components/Layout';
import { Seo } from '../components/Seo';

export function NotFound() {
  return (
    <>
      <Seo title="Страница не найдена — 404" noindex />
      <Layout>
        <p className="mb-3 text-xs uppercase tracking-[0.14em] text-slate-400">404</p>
        <h1 className="mb-4 text-4xl font-semibold leading-tight">Такой страницы нет</h1>
        <p className="mb-8 text-lg text-slate-400">
          Адрес мог измениться или в ссылке опечатка.
        </p>
        <a
          href="/"
          className="inline-flex items-center justify-center rounded-xl bg-teal-300 px-5 py-3 font-semibold text-teal-950 hover:bg-teal-200"
        >
          На главную
        </a>
      </Layout>
    </>
  );
}
