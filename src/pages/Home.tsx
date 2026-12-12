import { Layout } from '../components/Layout';
import { SeoLinks } from '../components/SeoLinks';
import { Calculator } from '../components/calculator/Calculator';
import { Advantages } from '../components/sections/Advantages';
import { Cta } from '../components/sections/Cta';
import { Faq } from '../components/sections/Faq';
import { Hero } from '../components/sections/Hero';
import { HowItWorks } from '../components/sections/HowItWorks';
import { Seo } from '../components/Seo';
import { landing } from '../content/landing';
import site from '../site.json';

/**
 * Порядок секций меняется перестановкой строк — каждая секция самодостаточна
 * и берёт тексты из src/content/landing.ts.
 */
export function Home() {
  return (
    <>
      <Seo title={`${site.name} — ${landing.hero.title}`} />
      <Layout>
        <Hero />
        <Calculator />
        <Advantages />
        <HowItWorks />
        <Faq />
        <SeoLinks />
        <Cta />
      </Layout>
    </>
  );
}