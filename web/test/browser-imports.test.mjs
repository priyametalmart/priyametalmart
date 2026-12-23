// Browser code ("use client" files) must not import the full catalogue: it would be shipped to every visitor.
// Browser code gets what it needs from src/data/browser.json or from props. See docs/architecture.md.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const files = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.jsx?$/.test(e.name) ? [join(dir, e.name)] : []));

test('browser code does not import the full catalogue', () => {
  const src = new URL('../src', import.meta.url).pathname;
  const bad = files(src).filter((f) => {
    const code = readFileSync(f, 'utf8');
    return /^['"]use client['"]/.test(code) && /from ['"]@\/(lib\/data|data\/shopify\.json)['"]/.test(code);
  });
  assert.deepEqual(bad.map((f) => f.slice(src.length + 1)), []);
});
