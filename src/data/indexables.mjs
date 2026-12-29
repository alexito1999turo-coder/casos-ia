// Páginas que Google puede guardar. El resto sigue en la web, con noindex,follow y fuera del sitemap.
// Decisión de Alex del 29/12/2026: Google solo tenía 3 de 116 páginas y había rastreado y descartado la mayoría.
// Para deshacerlo: SOLO_ELEGIDAS = false. Para añadir una página: ponerla en la lista cuando tenga datos propios.
export const SOLO_ELEGIDAS = true;
export const CONFIANZA = ['/', '/metodologia/', '/sobre/', '/contacto/', '/newsletter/', '/patrocinar/', '/transparencia/', '/aviso-legal/', '/privacidad/'];
export const ELEGIDAS = [
  // El tema principal: restaurantes que pierden llamadas
  '/problemas/reservas-restaurante-telefono-ia/',
  '/casos/puerto-noble-madrid-agente-ia-telefono-whatsapp-reservas/',
  '/casos/grupo-ceviche-agente-voz-reservas-thefork/',
  '/casos/taberna-la-victoria-rincon-de-la-victoria-bluchia-reservas/',
  '/casos/froufrou-marbella-ia-reservas-telefono/',
  '/casos/bacai-valencia-ia-reservas-whatsapp-carta/',
  '/kits/restaurantes-reservas-fuera-de-horario/',
  '/problemas/citas-y-reservas-fuera-de-horario-con-ia/',
  // Otros problemas con casos que los sostienen
  '/problemas/recepcion-24-horas-hotel-pequeno-ia/',
  '/casos/beddy-hostels-madrid-nico-agente-ia-recepcion-24h/',
  '/problemas/reducir-no-shows-clinicas-whatsapp/',
  '/casos/fresneda-fisioterapia-ana-whatsapp/',
  '/casos/clinicas-mirave-confirmaciones-whatsapp/',
  '/guias/salud/',
  '/problemas/descripciones-de-producto-con-ia-tienda-online/',
  '/casos/moviltecno-chatgpt-fichas-producto-blog/',
  '/casos/adrihosan-claude-mcp-33000-productos/',
  '/guias/comercio/',
  // Ya estaban en Google: no se tocan
  '/casos/puyol-abogados-boadilla-claude-chatgpt-dictamenes/',
  '/casos/b1-b2-academy-granada-chatgpt-materiales-campanas/',
];
const lista = new Set([...CONFIANZA, ...ELEGIDAS]);
export const esIndexable = ruta => { if (!SOLO_ELEGIDAS) return true; const r = `/${String(ruta).replace(/^\/|\/$/g, '')}/`.replace('//', '/'); return lista.has(r); };
