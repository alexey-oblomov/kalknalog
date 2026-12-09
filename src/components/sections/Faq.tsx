import { landing } from '../../content/landing';

/**
 * FAQ на <details>/<summary>: без JS, раскрывается с клавиатуры
 * (summary фокусируется и открывается по Enter), текст виден поисковикам.
 */
export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="mt-16">
      <h2 id="faq-title" className="mb-6 text-2xl font-semibold">
        {landing.faq.title}
      </h2>

      <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800">
        {landing.faq.items.map((item) => (
          <details key={item.question} className="group px-5 py-4">
            <summary className="cursor-pointer list-none font-medium marker:hidden">
              {item.question}
            </summary>
            <p className="mt-3 text-sm text-slate-400">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}