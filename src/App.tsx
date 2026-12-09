import { stripBase } from './lib/path';
import { resolvePage } from './pages/registry';

/**
 * Маршрутизация без роутера: путь → компонент из реестра, всё остальное — 404.
 * stripBase обязателен: у проектного сайта GitHub Pages адрес выглядит как
 * /<repo>/, а маршруты описаны от корня.
 */
export function App() {
  const route = stripBase(window.location.pathname, import.meta.env.BASE_URL);
  const Page = resolvePage(route);

  return <Page />;
}