import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  crearPayload,
  extraerUrls,
  notificarIndexNow,
} from './notificar-indexnow.mjs';

test('extrae solo URLs del dominio, sin duplicados', () => {
  const xml = `
    <urlset>
      <url><loc>https://casosagentes.es/</loc></url>
      <url><loc>https://casosagentes.es/casos/uno/</loc></url>
      <url><loc>https://otro.example/</loc></url>
      <url><loc>https://casosagentes.es/casos/uno/</loc></url>
      <url><loc>no-es-una-url</loc></url>
    </urlset>`;
  assert.deepEqual(extraerUrls(xml), [
    'https://casosagentes.es/',
    'https://casosagentes.es/casos/uno/',
  ]);
});

test('construye el payload público de IndexNow', () => {
  assert.deepEqual(crearPayload(['https://casosagentes.es/']), {
    host: 'casosagentes.es',
    key: INDEXNOW_KEY,
    keyLocation: `https://casosagentes.es/${INDEXNOW_KEY}.txt`,
    urlList: ['https://casosagentes.es/'],
  });
});

test('envía el sitemap a IndexNow y acepta HTTP 202', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'casosagentes-indexnow-'));
  const sitemap = join(dir, 'sitemap.xml');
  await writeFile(sitemap, '<urlset><url><loc>https://casosagentes.es/</loc></url></urlset>');
  let llamada;
  const fetchImpl = async (url, options) => {
    llamada = { url, options };
    return { status: 202, text: async () => '' };
  };

  const resultado = await notificarIndexNow({ sitemap, fetchImpl });
  assert.deepEqual(resultado, { status: 202, total: 1 });
  assert.equal(llamada.url, INDEXNOW_ENDPOINT);
  assert.equal(llamada.options.method, 'POST');
  assert.deepEqual(JSON.parse(llamada.options.body).urlList, ['https://casosagentes.es/']);
});

test('falla con un mensaje claro si IndexNow rechaza el envío', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'casosagentes-indexnow-'));
  const sitemap = join(dir, 'sitemap.xml');
  await writeFile(sitemap, '<urlset><url><loc>https://casosagentes.es/</loc></url></urlset>');
  const fetchImpl = async () => ({ status: 403, text: async () => 'key not valid' });

  await assert.rejects(
    notificarIndexNow({ sitemap, fetchImpl }),
    /IndexNow respondió 403: key not valid/,
  );
});
