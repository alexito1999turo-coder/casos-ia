# CasosAgentes Studio · MVP 0.1

Herramienta aislada de la web Astro. Genera tres composiciones verticales HTML compatibles con el contrato estático de HyperFrames, más manifiesto editorial y caption. No publica, no necesita claves API y no modifica los casos. **Son borradores**: no se ha verificado nuevamente la fuente original; el manifiesto conserva la fuente del directorio y exige revisión humana.

## Uso
Desde la raíz del repo:

```sh
node studio/generate.mjs
cd studio/output/taberna-la-victoria-rincon-de-la-victoria-bluchia-reservas
npx hyperframes lint
npx hyperframes preview
npx hyperframes render -o reel.mp4
```

HyperFrames requiere Node >=22.19 y FFmpeg. Instalar según https://github.com/heygen-com/hyperframes; fijar la versión tras la primera prueba satisfactoria. El generador no instala nada ni usa red. Para inspección HTML sin HyperFrames, abrir index.html?t=2, t=7, t=12, t=17. La duración de cada escena figura en manifest.json. El render de HyperFrames todavía requiere prueba real de lint/check/render. Versión inicial: cortes de escena, tipografía editorial, sin narración ni mascota oficial; no se presenta como editor completo ni multiagente operativo.

## Flujo y guardarraíles
1. Elegir un caso ya publicado y comprobar fuente original, fecha, alcance de las cifras y si la fuente ha cambiado.
2. Redactar cuatro escenas, máximo 25 segundos. No nombres de negocios en el vídeo; sí ficha y fuente en caption. Dato de proveedor atribuido en pantalla; no equiparar gestiones con ventas. Sin cifras de impacto cuando no existen.
3. Ejecutar el generador y revisar el manifiesto y el caption. Si cambia el registro, volver a revisar claims: el SHA256 es trazabilidad, no verificación semántica.
4. Previsualizar, validar dimensiones, márgenes y duración; revisar audio y legibilidad en móvil cuando se incorporen.
5. Exportar a MP4. Distribución manual bajo las reglas vigentes; nada se sube automáticamente.
6. Registrar métricas de retención, alcance, compartidos, clics y seguidores por reel cuando existan datos.

Siguientes hitos: comprobar CLI, añadir motion seekable y audio autorizado, incorporar la mascota a partir del asset oficial, automatizar QA de fuentes y conectar métricas reales. Ningún gasto ni despliegue autorizado por este prototipo.
