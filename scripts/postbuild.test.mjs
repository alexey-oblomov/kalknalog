import { mkdtemp, readFile, rm, writeFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildJsonLd, copyIndexToNotFound, copyIndexToRoutes, injectMeta } from './postbuild.mjs';

const INDEX = `<!doctype html>
<html><head>
<title>Старый заголовок</title>
<meta name="description" content="Старое описание" />
<link rel="canonical" href="https://a.ru/" />
<meta property="og:title" content="Старый заголовок" />
<meta property="og:description" content="Старое описание" />
<meta property="og:url" content="https://a.ru/" />
</head><body><div id="root"></div></body></html>`;

async function withTempDir(run) {
  const dir = await mkdtemp(path.join(tmpdir(), 'app-template-'));
  try {
    await run(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const exists = async (target) => {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
};

describe('buildJsonLd', () => {
  it('собирает хлебные крошки и веб-приложение', () => {
    const jsonLd = buildJsonLd(
      { slug: '/x', title: 'Заголовок', description: 'Описание' },
      'https://a.ru/',
    );

    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(jsonLd['@graph'].map((item) => item['@type'])).toEqual([
      'BreadcrumbList',
      'WebApplication',
    ]);
    expect(jsonLd['@graph'][0].itemListElement[1]).toMatchObject({
      name: 'Заголовок',
      item: 'https://a.ru/x/',
    });
    expect(jsonLd['@graph'][1]).toMatchObject({
      url: 'https://a.ru/x/',
      offers: { price: '0', priceCurrency: 'RUB' },
    });
  });
});

describe('injectMeta', () => {
  it('подставляет title, description, canonical и OG', () => {
    const html = injectMeta(
      INDEX,
      { slug: '/x', title: 'Заголовок', description: 'Описание' },
      'https://a.ru/',
    );

    expect(html).toContain('<title>Заголовок</title>');
    expect(html).toContain('content="Описание"');
    expect(html).toContain('href="https://a.ru/x/"');
    expect(html).toContain('property="og:url" content="https://a.ru/x/"');
    expect(html).not.toContain('Старый заголовок');
  });

  it('добавляет JSON-LD и не дублирует его при повторной вставке', () => {
    const meta = { slug: '/x', title: 'Заголовок', description: 'Описание' };
    const once = injectMeta(INDEX, meta, 'https://a.ru');
    const twice = injectMeta(once, meta, 'https://a.ru');

    const scripts = twice.match(/data-seo-jsonld/g) ?? [];
    expect(scripts).toHaveLength(1);

    const match = twice.match(
      /<script type="application\/ld\+json" data-seo-jsonld>([\s\S]*?)<\/script>/,
    );
    expect(match).not.toBeNull();
    const parsed = JSON.parse(match[1]);
    expect(parsed['@graph'][1].url).toBe('https://a.ru/x/');
  });

  it('экранирует HTML в заголовке и описании', () => {
    const html = injectMeta(
      INDEX,
      { slug: '/x', title: 'A & B', description: 'Кавычки "тут" и <тег>' },
      'https://a.ru',
    );

    expect(html).toContain('<title>A &amp; B</title>');
    expect(html).toContain('content="Кавычки &quot;тут&quot; и &lt;тег&gt;"');
  });

  it('нормализует хвостовой слэш сайта', () => {
    const html = injectMeta(
      INDEX,
      { slug: '/x', title: 'T', description: 'D' },
      'https://a.ru///',
    );

    expect(html).toContain('href="https://a.ru/x/"');
  });

  it('добавляет теги, если их не было в шаблоне', () => {
    const html = injectMeta(
      '<html><head></head><body></body></html>',
      { slug: '/x', title: 'T', description: 'D' },
      'https://a.ru',
    );

    expect(html).toContain('<title>T</title>');
    expect(html).toContain('name="description" content="D"');
    expect(html).toContain('rel="canonical" href="https://a.ru/x/"');
  });
});

describe('copyIndexToNotFound', () => {
  it('копирует index.html в 404.html', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), '<html>app</html>', 'utf8');

      await copyIndexToNotFound(dir);

      expect(await readFile(path.join(dir, '404.html'), 'utf8')).toBe('<html>app</html>');
    });
  });

  it('падает с понятным сообщением, если сборки нет', async () => {
    await withTempDir(async (dir) => {
      await expect(copyIndexToNotFound(dir)).rejects.toThrow(/index\.html/);
    });
  });
});

describe('copyIndexToRoutes', () => {
  it('создаёт каталог с index.html для каждого маршрута', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), '<html>app</html>', 'utf8');

      const created = await copyIndexToRoutes(dir, [{ path: '/' }, { path: '/oferta/' }]);

      expect(created).toEqual(['/oferta/']);
      expect(await readFile(path.join(dir, 'oferta', 'index.html'), 'utf8')).toBe('<html>app</html>');
    });
  });

  it('пропускает корень, чтобы не перезаписать index.html', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), '<html>app</html>', 'utf8');

      await copyIndexToRoutes(dir, [{ path: '/' }]);

      expect(await readFile(path.join(dir, 'index.html'), 'utf8')).toBe('<html>app</html>');
    });
  });

  it('поддерживает вложенные маршруты', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), '<html>app</html>', 'utf8');

      await copyIndexToRoutes(dir, [{ path: '/blog/first-post/' }]);

      expect(await exists(path.join(dir, 'blog', 'first-post', 'index.html'))).toBe(true);
    });
  });

  it('принимает маршруты строкой, как в internalRoutes', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), '<html>app</html>', 'utf8');

      const created = await copyIndexToRoutes(dir, ['/', '/error-test/']);

      expect(created).toEqual(['/error-test/']);
      expect(await exists(path.join(dir, 'error-test', 'index.html'))).toBe(true);
    });
  });

  it('вставляет метаданные в маршрут, для которого они заданы', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), INDEX, 'utf8');

      await copyIndexToRoutes(dir, [{ path: '/x/' }, { path: '/y/' }], {
        metas: { x: { slug: '/x', title: 'Свой заголовок', description: 'Своё описание' } },
        siteUrl: 'https://a.ru',
      });

      const x = await readFile(path.join(dir, 'x', 'index.html'), 'utf8');
      const y = await readFile(path.join(dir, 'y', 'index.html'), 'utf8');

      expect(x).toContain('<title>Свой заголовок</title>');
      expect(x).toContain('href="https://a.ru/x/"');
      expect(y).toContain('<title>Старый заголовок</title>');
    });
  });

  it('переживает пустой список и маршруты без пути', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), '<html>app</html>', 'utf8');

      expect(await copyIndexToRoutes(dir, [])).toEqual([]);
      expect(await copyIndexToRoutes(dir, [{}, { path: '' }])).toEqual([]);
    });
  });
});