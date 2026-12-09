import type { ComponentType } from 'react';
import { normalizePath } from '../lib/path';
import { ErrorTest } from './ErrorTest';
import { Home } from './Home';
import { NotFound } from './NotFound';
import { Oferta } from './Oferta';
import { Privacy } from './Privacy';

/**
 * Реестр страниц: один маршрут — один компонент. Новый продукт добавляет
 * страницы здесь и путь в src/site.json (из site.json собирается sitemap).
 * /error-test в sitemap не попадает и закрыт от индексации.
 */
export const PAGES: Record<string, ComponentType> = {
  '/': Home,
  '/oferta': Oferta,
  '/privacy': Privacy,
  '/error-test': ErrorTest,
};

export function resolvePage(pathname: string): ComponentType {
  return PAGES[normalizePath(pathname)] ?? NotFound;
}

export function isKnownPage(pathname: string): boolean {
  return normalizePath(pathname) in PAGES;
}