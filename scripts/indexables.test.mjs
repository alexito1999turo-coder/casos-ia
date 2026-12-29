// Después de compilar: node --test scripts/indexables.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CONFIANZA, ELEGIDAS, SOLO_ELEGIDAS, esIndexable } from '../src/data/indexables.mjs';
const robots = r => readFileSync(`dist${r}index.html`, 'utf8').match(/<meta name="robots" content="([^"]+)"/)?.[1];
const mapa = () => [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/casosagentes\.es(.*?)<\/loc>/g)].map(m => m[1]);
test('las páginas elegidas existen y se ofrecen a Google', () => {
  assert.equal(new Set(ELEGIDAS).size, ELEGIDAS.length);
  for (const r of [...CONFIANZA, ...ELEGIDAS]) { assert.ok(existsSync(`dist${r}index.html`), `no existe ${r}`); assert.equal(robots(r), 'index,follow', r); }
});
test('el sitemap lleva solo esas páginas', { skip: !SOLO_ELEGIDAS }, () => assert.deepEqual(mapa().sort(), [...CONFIANZA, ...ELEGIDAS].sort()));
test('el resto sigue en la web, sin ofrecerse', { skip: !SOLO_ELEGIDAS }, () => {
  for (const r of ['/nuevos/', '/categorias/', '/casos/konestilochic-tauste-ia-colorimetria-probador-virtual/']) { assert.equal(esIndexable(r), false); assert.equal(robots(r), 'noindex,follow', r); }
});
