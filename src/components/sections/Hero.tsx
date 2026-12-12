import { track } from '../../analytics';
import { landing } from '../../content/landing';
import { ButtonLink } from '../Button';

export function Hero() {
  return (
    <section>
      <p className="mb-3 text-xs uppercase tracking-[0.14em] text-slate-400">{landing.hero.eyebrow}</p>

      <h1 className="mb-4 text-4xl font-semibold leading-tight sm:text-5xl">{landing.hero.title}</h1>

      <p className="mb-8 max-w-2xl text-lg text-slate-400">{landing.hero.lead}</p>

      <div className="flex flex-wrap items-center gap-4">
        <ButtonLink
          href="#calculator"
          onClick={() => track('cta_click', { place: 'hero' })}
        >
          {landing.hero.cta}
        </ButtonLink>
        <span className="text-sm text-slate-400">{landing.hero.proof}</span>
      </div>
    </section>
  );
}