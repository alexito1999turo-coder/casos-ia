import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const INDEXNOW_KEY = '19b4a49f9f059dbfc364fde783df9f82';
export const SITE_ORIGIN = 'https://casosagentes.es';
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

export function extraerUrls(xml, origin = SITE_ORIGIN) {
  const host = new URL(origin).host;
  const urls = [...String(xml).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, loc]) => loc.trim())
    .filter((loc) => {
      try {
        return new URL(loc).host === host;
      } catch {
        return false;
      }
    });
  return [...new Set(urls)];
}

export function crearPayload(urlList, origin = SITE_ORIGIN, key = INDEXNOW_KEY) {
  const site = new URL(origin);
  return {
    host: site.host,
    key,
    keyLocation: `${site.origin}/${key}.txt`,
    urlList,
  };
}

export async function notificarIndexNow({
  sitemap = 'dist/sitemap-0.xml',
  dryRun = false,
  fetchImpl = fetch,
} = {}) {
  const xml = await readFile(sitemap, 'utf8');
  const urlList = extraerUrls(xml);
  if (!urlList.length) throw new Error(`No se encontraron URLs de ${SITE_ORIGIN} en ${sitemap}`);

  const payload = crearPayload(urlList);
  if (dryRun) return { status: 'dry-run', payload };

  const response = await fetchImpl(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (![200, 202].includes(response.status)) {
    const detail = (await response.text()).trim();
    throw new Error(`IndexNow respondió ${response.status}${detail ? `: ${detail}` : ''}`);
  }
  return { status: response.status, total: urlList.length };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const sitemapArg = process.argv.find((arg) => arg.startsWith('--sitemap='));
  const sitemap = sitemapArg ? sitemapArg.slice('--sitemap='.length) : 'dist/sitemap-0.xml';
  const resultado = await notificarIndexNow({ sitemap, dryRun });
  if (dryRun) {
    console.log(`[IndexNow] Simulación: ${resultado.payload.urlList.length} URLs válidas.`);
  } else {
    console.log(`[IndexNow] ${resultado.total} URLs notificadas (HTTP ${resultado.status}).`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`[IndexNow] ERROR: ${error.message}`);
    process.exitCode = 1;
  });
}
