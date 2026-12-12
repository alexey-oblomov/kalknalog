import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as {
  packageManager?: string;
  scripts?: Record<string, string>;
};
const workflow = readFileSync(path.join(root, '.github', 'workflows', 'deploy.yml'), 'utf8');
const workspace = readFileSync(path.join(root, 'pnpm-workspace.yaml'), 'utf8');

describe('пакетный менеджер', () => {
  it('закреплён pnpm, а не npm', () => {
    expect(packageJson.packageManager).toMatch(/^pnpm@\d+\./);
    expect(existsSync(path.join(root, 'pnpm-lock.yaml'))).toBe(true);
    expect(existsSync(path.join(root, 'package-lock.json'))).toBe(false);
  });

  it('сборочные скрипты вызывают pnpm', () => {
    expect(packageJson.scripts?.build).toContain('pnpm run');
    expect(packageJson.scripts?.deploy).toContain('pnpm run');
    expect(packageJson.scripts?.build).not.toMatch(/\bnpm run/);
    expect(packageJson.scripts?.deploy).not.toMatch(/\bnpm run/);
  });

  it('CI ставит pnpm и не использует npm ci', () => {
    expect(workflow).toContain('pnpm/action-setup@v4');
    expect(workflow).toContain('cache: pnpm');
    expect(workflow).toContain('pnpm install --frozen-lockfile');
    expect(workflow).not.toContain('npm ci');
  });

  it('esbuild разрешён к сборке', () => {
    expect(workspace).toContain('allowBuilds:');
    expect(workspace).toContain('esbuild: true');
  });
});
