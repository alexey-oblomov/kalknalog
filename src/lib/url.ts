export function normalizeBase(url: string): string {
  return String(url).replace(/\/+$/, '');
}

/**
 * Склеивает базовый адрес сайта и путь страницы.
 * Дублируется в scripts/make-sitemap.mjs — держать в синхроне.
 */
export function absoluteUrl(base: string, routePath: string): string {
  const cleanBase = normalizeBase(base);
  const path = routePath.trim();

  if (!path || path === '/') return `${cleanBase}/`;

  return `${cleanBase}${path.startsWith('/') ? path : `/${path}`}`;
}
