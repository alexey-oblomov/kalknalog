import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const css = readFileSync(path.join(root, 'src', 'index.css'), 'utf8');
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const publicFile = (name: string): string => path.join(root, 'public', name);

const POINTER_SELECTORS = [
  'a[href]',
  'button:not(:disabled)',
  'select:not(:disabled)',
  'summary',
  "input[type='checkbox']:not(:disabled)",
  "input[type='radio']:not(:disabled)",
  "input[type='file']:not(:disabled)",
  "input[type='range']:not(:disabled)",
  "input[type='color']:not(:disabled)",
  'label[for]',
  "[role='button']:not([aria-disabled='true'])",
];

describe('UI conventions', () => {
  it('все интерактивные элементы получают cursor: pointer', () => {
    expect(css).toMatch(/cursor:\s*pointer/);

    for (const selector of POINTER_SELECTORS) {
      expect(css).toContain(selector);
    }
  });

  it('disabled-элементы не притворяются кликабельными', () => {
    expect(css).toMatch(/cursor:\s*not-allowed/);
    expect(css).toContain('button:disabled');
    expect(css).toContain('select:disabled');
  });

  it('фавиконка подключена и файлы на месте', () => {
    expect(html).toContain('rel="icon"');
    expect(html).toContain('type="image/svg+xml"');
    expect(html).toContain('%BASE_URL%favicon.svg');

    for (const file of [
      'favicon.svg',
      'favicon-32.png',
      'favicon-180.png',
      'favicon-512.png',
      'favicon.ico',
    ]) {
      expect(existsSync(publicFile(file))).toBe(true);
    }
  });
});
