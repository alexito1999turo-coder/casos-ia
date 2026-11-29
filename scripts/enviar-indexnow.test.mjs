import test from 'node:test';
import assert from 'node:assert/strict';
import { crearPayload, esIndice, extraerLocs, HOST, KEY, KEY_LOCATION } from './enviar-indexnow.mjs';

test('extrae y decodifica URLs de un sitemap', () => {
  const xml = '<urlset><url><loc>https://casosagentes.es/</loc></url><url><loc>https://casosagentes.es/?a=1&amp;b=2</loc></url></urlset>';
  assert.deepEqual(extraerLocs(xml), ['https://casosagentes.es/', 'https://casosagentes.es/?a=1&b=2']);
  assert.equal(esIndice(xml), false);
});

test('reconoce un índice de sitemaps', () => {
  assert.equal(esIndice('<sitemapindex><sitemap><loc>https://casosagentes.es/sitemap-0.xml</loc></sitemap></sitemapindex>'), true);
});

test('crea un envío limitado al dominio y sin duplicados', () => {
  assert.deepEqual(crearPayload([
    'https://casosagentes.es/',
    'https://casosagentes.es/',
    'https://otro.example/',
  ]), {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: ['https://casosagentes.es/'],
  });
});
