import { SEO_PAGES } from '../content/seoPages';

export function SeoLinks() {
  return (
    <section aria-labelledby="seo-links-title" className="mt-16">
      <h2 id="seo-links-title" className="mb-4 text-2xl font-semibold">
        Полезное о налогах
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {SEO_PAGES.map((page) => (
          <a
            key={page.slug}
            href={`${page.slug}/`}
            className="rounded-xl border border-slate-800 p-4 text-sm text-slate-300 hover:border-slate-600"
          >
            {page.h1}
          </a>
        ))}
      </div>
    </section>
  );
}
