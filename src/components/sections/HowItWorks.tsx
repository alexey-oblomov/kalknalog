import { landing } from '../../content/landing';

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="mt-16">
      <h2 id="how-title" className="mb-6 text-2xl font-semibold">
        {landing.howItWorks.title}
      </h2>

      <ol className="grid gap-6 sm:grid-cols-3">
        {landing.howItWorks.steps.map((step, index) => (
          <li key={step.title} className="rounded-2xl border border-slate-800 p-5">
            <p className="mb-2 text-sm font-semibold text-teal-300">{index + 1}</p>
            <h3 className="mb-2 text-base font-semibold">{step.title}</h3>
            <p className="text-sm text-slate-400">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}