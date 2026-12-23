// Fecha de última modificación (<lastmod>) de cada URL del sitemap, solo cuando la conocemos por los datos.
// Fichas: «revisado» o, si falta, «publicado». Listados: la más reciente de sus casos. Guías: «actualizado».
// El resto de páginas va sin fecha: poner la del build diría a los buscadores que todo cambia en cada despliegue.
import casos from './casos.json' with { type: 'json' };
import { ciudadSlug } from './facets.mjs';
export function fechasSitemap(guias = [], lista = casos) {
  const m = new Map();
  const max = (ruta, fecha) => { if (!m.has(ruta) || m.get(ruta) < fecha) m.set(ruta, fecha); };
  for (const c of lista) {
    const fecha = c.revisado && c.revisado > c.publicado ? c.revisado : c.publicado;
    const ciudad = ciudadSlug(c);
    const rutas = ['/', '/nuevos/', `/casos/${c.slug}/`, `/sector/${c.sector}/`, `/tarea/${c.tarea}/`, ...c.herramientas.map(h => `/herramientas/${h}/`)];
    if (ciudad) rutas.push(`/ciudad/${ciudad}/`);
    rutas.forEach(r => max(r, fecha));
  }
  for (const g of guias.filter(g => !g.borrador)) max(`/guias/${g.sector}/`, g.actualizado);
  return m;
}
