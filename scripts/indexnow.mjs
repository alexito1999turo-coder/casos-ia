// Envía solo URLs públicas presentes en el sitemap compilado. Sin red por defecto.
import { readFileSync, readdirSync } from 'node:fs';
const host = 'casosagentes.es';
const keyFile = readdirSync('public').find(f => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('Falta el archivo de verificación IndexNow');
const key = readFileSync(`public/${keyFile}`, 'utf8').trim();
const sitemaps = readdirSync('dist').filter(f => /^sitemap-\d+\.xml$/.test(f));
const urls = [...new Set(sitemaps.flatMap(f => [...readFileSync(`dist/${f}`, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])))];
const requested = process.argv.filter(a => a.startsWith('https://'));
const urlList = requested.length ? requested : urls;
if (!urlList.length || urlList.length > 10000 || urlList.some(u => new URL(u).host !== host || !urls.includes(u))) throw new Error('URLs vacías, fuera del sitio o ausentes del sitemap');
if (!process.argv.includes('--submit')) {
 console.log(JSON.stringify({mode:'dry-run', host, count:urlList.length, urlList}, null, 2));
} else {
 const keyLocation = `https://${host}/${keyFile}`;
 const check = await fetch(keyLocation);
 if (!check.ok || (await check.text()).trim() !== key) throw new Error('La clave aún no está publicada; no se envía nada');
 const r = await fetch('https://api.indexnow.org/indexnow', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({host,key,keyLocation,urlList})});
 console.log(JSON.stringify({status:r.status, count:urlList.length, message:'Recepción de URLs; no demuestra indexación.'}));
 if (![200,202].includes(r.status)) { console.error(await r.text()); process.exitCode=1; }
}
