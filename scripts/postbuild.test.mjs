import { mkdtemp, readFile, rm, writeFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { copyIndexToNotFound, copyIndexToRoutes } from './postbuild.mjs';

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

  it('переживает пустой список и маршруты без пути', async () => {
    await withTempDir(async (dir) => {
      await writeFile(path.join(dir, 'index.html'), '<html>app</html>', 'utf8');

      expect(await copyIndexToRoutes(dir, [])).toEqual([]);
      expect(await copyIndexToRoutes(dir, [{}, { path: '' }])).toEqual([]);
    });
  });
});