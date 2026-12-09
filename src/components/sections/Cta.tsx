import { track } from '../../analytics';
import { landing } from '../../content/landing';
import { Button } from '../Button';

export function Cta() {
  return (
    <section aria-labelledby="cta-title" className="mt-16 rounded-2xl border border-slate-800 p-6">
      <h2 id="cta-title" className="mb-2 text-2xl font-semibold">
        {landing.cta.title}
      </h2>
      <p className="mb-6 text-slate-400">{landing.cta.text}</p>
      <Button onClick={() => track('cta_click', { place: 'bottom' })}>{landing.cta.button}</Button>
    </section>
  );
}