import test from 'node:test';
import assert from 'node:assert/strict';
import { fechasSitemap } from '../src/data/fechas-sitemap.mjs';
const caso = (slug, publicado, extra = {}) => ({ slug, publicado, sector: 'salud', tarea: 'admin', herramientas: ['claude'], ciudad: 'Vigo', ...extra });
test('la ficha usa «revisado» y, si falta, «publicado»', () => {
  const m = fechasSitemap([], [caso('a', '2026-10-01', { revisado: '2026-12-01' }), caso('b', '2026-11-01')]);
  assert.equal(m.get('/casos/a/'), '2026-12-01');
  assert.equal(m.get('/casos/b/'), '2026-11-01');
});
test('los listados toman la fecha más reciente de sus casos', () => {
  const m = fechasSitemap([], [caso('a', '2026-10-01', { revisado: '2026-12-01' }), caso('b', '2026-11-01')]);
  for (const r of ['/', '/nuevos/', '/sector/salud/', '/tarea/admin/', '/herramientas/claude/', '/ciudad/vigo/']) assert.equal(m.get(r), '2026-12-01', r);
});
test('guías publicadas con fecha; borradores y páginas fijas, sin fecha', () => {
  const m = fechasSitemap([{ sector: 'salud', actualizado: '2026-12-13', borrador: false }, { sector: 'hosteleria', actualizado: '2026-10-28', borrador: true }], []);
  assert.equal(m.get('/guias/salud/'), '2026-12-13');
  assert.equal(m.has('/guias/hosteleria/'), false);
  assert.equal(m.has('/metodologia/'), false);
});
