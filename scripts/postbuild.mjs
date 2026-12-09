import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

async function readIndex(distDir) {
  const source = path.join(distDir, 'index.html');

  try {
    return await readFile(source, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`Не найден ${source}: сначала собери сайт командой vite build`);
    }
    throw error;
  }
}

/**
 * GitHub Pages отдаёт 404.html на неизвестные пути и сам ставит код 404.
 * Делаем 404.html копией index.html, чтобы отработала своя логика NotFound.
 */
export async function copyIndexToNotFound(distDir) {
  const html = await readIndex(distDir);
  await writeFile(path.join(distDir, '404.html'), html, 'utf8');
}

/**
 * Каждый маршрут получает свой каталог с копией index.html: иначе Pages
 * отдаёт страницу с кодом 404, и поисковики считают её несуществующей.
 * Корень пропускаем — там уже лежит index.html.
 */
export async function copyIndexToRoutes(distDir, routes = []) {
  const html = await readIndex(distDir);
  const created = [];

  for (const route of routes) {
    // Маршрут может прийти строкой или объектом из site.json — принимаем оба вида.
    const raw = typeof route === 'string' ? route : String(route?.path ?? '');
    const clean = raw
      .replace(/^\/+/, '')
      .replace(/\/+$/, '');

    if (!clean) continue;

    const dir = path.join(distDir, clean);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), html, 'utf8');
    created.push(`/${clean}/`);
  }

  return created;
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dist = path.join(root, 'dist');
  const site = JSON.parse(await readFile(path.join(root, 'src', 'site.json'), 'utf8'));

  // Внутренние маршруты собираются как страницы, но в sitemap не попадают.
  const created = await copyIndexToRoutes(dist, [
    ...(site.routes ?? []),
    ...(site.internalRoutes ?? []),
  ]);
  await copyIndexToNotFound(dist);

  console.log(`404.html собран; каталогов под маршруты: ${created.length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}