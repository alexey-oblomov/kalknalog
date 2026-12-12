import { Calculator } from '../components/calculator/Calculator';
import { Layout } from '../components/Layout';
import { Seo } from '../components/Seo';
import { SEO_PAGE_BY_SLUG, type SeoPage } from '../content/seoPages';

type SeoPageViewProps = {
  page: SeoPage;
};

export function SeoPageView({ page }: SeoPageViewProps) {
  const related = page.related
    .map((slug) => SEO_PAGE_BY_SLUG[slug])
    .filter((item): item is SeoPage => Boolean(item));

  return (
    <>
      <Seo title={page.title} description={page.description} path={`${page.slug}/`} />
      <Layout>
        <nav aria-label="Хлебные крошки" className="mb-6 text-sm text-slate-500">
          <a href="/" className="hover:text-slate-300">
            Главная
          </a>
          <span className="px-2">/</span>
          <span>{page.h1}</span>
        </nav>

        <article>
          <h1 className="mb-4 text-3xl font-semibold leading-tight sm:text-4xl">{page.h1}</h1>
          <p className="mb-8 max-w-2xl text-lg text-slate-400">{page.lead}</p>

          <Calculator />

          {page.sections.map((section) => (
            <section key={section.heading} className="mt-10">
              <h2 className="mb-3 text-2xl font-semibold">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mb-3 text-slate-400">
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="mt-3 space-y-2 text-slate-400">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>• {bullet}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <section aria-labelledby="faq-title" className="mt-12">
            <h2 id="faq-title" className="mb-4 text-2xl font-semibold">
              Частые вопросы
            </h2>
            <div className="space-y-2">
              {page.faq.map((item) => (
                <details key={item.question} className="rounded-xl border border-slate-800 p-4">
                  <summary className="cursor-pointer font-semibold">{item.question}</summary>
                  <p className="mt-3 text-slate-400">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {related.length > 0 ? (
            <nav aria-labelledby="related-title" className="mt-12">
              <h2 id="related-title" className="mb-4 text-2xl font-semibold">
                Другие страницы
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {related.map((item) => (
                  <li key={item.slug}>
                    <a
                      href={`${item.slug}/`}
                      className="block rounded-xl border border-slate-800 p-4 text-slate-300 hover:border-slate-600"
                    >
                      {item.h1}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <p className="mt-10 text-xs text-slate-500">
            Сервис справочный и не является налоговой консультацией. Проверяйте ставки и лимиты
            по действующему законодательству.
          </p>
        </article>
      </Layout>
    </>
  );
}
