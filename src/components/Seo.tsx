import { useEffect } from 'react';
import { absoluteUrl } from '../lib/url';
import site from '../site.json';

type SeoProps = {
  title: string;
  description?: string;
  path?: string;
  noindex?: boolean;
};

function setMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.append(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = href;
}

/**
 * SEO без внешних зависимостей: правит head документа при монтировании.
 * Одна страница — один вызов. canonical и og:url строятся из src/site.json,
 * поэтому домен меняется в одном месте.
 */
export function Seo({ title, description = site.description, path = '/', noindex = false }: SeoProps) {
  useEffect(() => {
    const url = absoluteUrl(site.url, path);

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setCanonical(url);
  }, [title, description, path, noindex]);

  return null;
}
