import { landing } from '../../content/landing';

export function Advantages() {
  return (
    <section aria-labelledby="advantages-title" className="mt-14">
      <h2 id="advantages-title" className="sr-only">
        Преимущества
      </h2>

      <div className="grid gap-6 sm:grid-cols-3">
        {landing.advantages.map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-800 p-5">
            <h3 className="mb-2 text-base font-semibold">{item.title}</h3>
            <p className="text-sm text-slate-400">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}