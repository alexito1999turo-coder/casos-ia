import { pathToFileURL } from 'node:url';

export const HOST = 'casosagentes.es';
export const KEY = '47fe7de4c841ca49b49f4730732f234e';
export const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
export const SITEMAP = `https://${HOST}/sitemap-index.xml`;

const decodeXml = valor => valor
  .replaceAll('&amp;', '&')
  .replaceAll('&lt;', '<')
  .replaceAll('&gt;', '>')
  .replaceAll('&quot;', '"')
  .replaceAll('&apos;', "'");

export const extraerLocs = xml => [...String(xml).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)]
  .map(([, loc]) => decodeXml(loc.trim()));

export const esIndice = xml => /<sitemapindex\b/i.test(String(xml));

export const crearPayload = urls => ({
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: [...new Set(urls)].filter(url => url.startsWith(`https://${HOST}/`)),
});

const descargarTexto = async (url, fetchImpl = fetch) => {
  const respuesta = await fetchImpl(url, { headers: { 'user-agent': 'CasosAgentes-IndexNow/1.0' } });
  if (!respuesta.ok) throw new Error(`No se pudo descargar ${url}: HTTP ${respuesta.status}`);
  return respuesta.text();
};

export const leerUrlsDelSitemap = async (fetchImpl = fetch) => {
  const principal = await descargarTexto(SITEMAP, fetchImpl);
  if (!esIndice(principal)) return extraerLocs(principal);

  const mapas = extraerLocs(principal);
  const documentos = await Promise.all(mapas.map(url => descargarTexto(url, fetchImpl)));
  return documentos.flatMap(extraerLocs);
};

const esperarClavePublicada = async (fetchImpl = fetch) => {
  for (let intento = 1; intento <= 8; intento += 1) {
    try {
      const respuesta = await fetchImpl(KEY_LOCATION, { cache: 'no-store' });
      if (respuesta.ok && (await respuesta.text()).trim() === KEY) return;
    } catch {
      // GitHub Pages puede tardar unos segundos en servir el despliegue recién terminado.
    }
    if (intento < 8) await new Promise(resolve => setTimeout(resolve, 10_000));
  }
  throw new Error(`La clave de IndexNow todavía no está publicada en ${KEY_LOCATION}`);
};

export const enviarIndexNow = async (fetchImpl = fetch) => {
  if (process.env.INDEXNOW_DRY_RUN !== '1') await esperarClavePublicada(fetchImpl);
  const urls = await leerUrlsDelSitemap(fetchImpl);
  const payload = crearPayload(urls);
  if (!payload.urlList.length) throw new Error('El sitemap no contiene URLs válidas de casosagentes.es');

  if (process.env.INDEXNOW_DRY_RUN === '1') return { status: 'dry-run', urls: payload.urlList.length };

  const respuesta = await fetchImpl('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (![200, 202].includes(respuesta.status)) {
    throw new Error(`IndexNow rechazó el envío: HTTP ${respuesta.status} ${(await respuesta.text()).trim()}`);
  }
  return { status: respuesta.status, urls: payload.urlList.length };
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const resultado = await enviarIndexNow();
  console.log(`IndexNow: ${resultado.urls} URLs enviadas (${resultado.status}).`);
}
