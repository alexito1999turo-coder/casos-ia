import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..');
const cases=JSON.parse(await fs.readFile(path.join(root,'src/data/casos.json'),'utf8'));
const plans=[
 {slug:'taberna-la-victoria-rincon-de-la-victoria-bluchia-reservas',source:'BluchIA · proveedor',format:'dato',scenes:[
 ['HOSTELERÍA · MÁLAGA','¿Cierras el restaurante?','Las reservas no tienen por qué parar.','5'],
 ['EL CASO','156','Reservas gestionadas con el local cerrado, según el proveedor.','5'],
 ['EL CONTEXTO','270 reservas','Gestionadas en unas 6 semanas, por teléfono y chat web.','5'],
 ['LO QUE NO SABEMOS','No son ventas nuevas demostradas.','Fuente: BluchIA (proveedor). Más casos en casosagentes.es','5']]},
 {slug:'als-sport-ada-claude-asistente-tienda-running',source:'Web del propio negocio',format:'proceso',scenes:[
 ['COMERCIO · GRANADA','¿Qué talla me compro?','Una tienda de running ha incorporado IA.','4'],
 ['EL CASO','Catálogo + IA','El asistente ayuda a comparar productos y resolver dudas de tallas y envíos.','5'],
 ['EL LÍMITE','Una persona decide.','El asistente no decide sobre pedidos, devoluciones ni reembolsos.','5'],
 ['TRANSPARENCIA','Sin cifras publicadas.','Fuente: web del propio negocio. Más casos en casosagentes.es','5']]},
 {slug:'hatillo-madrid-empleado-ia-facturas',source:'hsmart.dev · consultor',format:'antes-despues',scenes:[
 ['HOSTELERÍA · MADRID','¿Otra factura más?','Una hamburguesería usa IA para tareas administrativas.','4'],
 ['EL CASO','Facturas y pedidos','Archiva facturas y prepara pedidos, publicaciones y respuestas.','5'],
 ['SEGÚN EL CONSULTOR','6–8 h / semana','Estimación del conjunto de tareas, no solo de facturas.','5'],
 ['TRANSPARENCIA','Sin auditoría independiente.','Fuente: hsmart.dev (consultor). Más casos en casosagentes.es','5']]}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>createHash('sha256').update(s).digest('hex');
const out=path.join(here,'output');
function validate(plan,c){
 if(!c||!c.publicado||!c.fuenteUrl?.startsWith('https://')||!c.fuenteTipo) throw Error('Caso o fuente inválidos: '+plan.slug);
 if(plan.scenes.length!==4||plan.scenes.some(s=>s.length!==4||!s.slice(0,3).every(x=>typeof x==='string'&&x.trim())||!Number.isFinite(+s[3])||+s[3]<3))throw Error('Escenas inválidas');
 const duration=plan.scenes.reduce((n,s)=>n+Number(s[3]),0);
 if(duration<12||duration>25)throw Error('Duración fuera de rango');
 if(c.fuenteTipo==='proveedor'&&!/proveedor|consultor/i.test(plan.source))throw Error('Falta atribución');
 return duration;
}
const css='*{box-sizing:border-box}body{margin:0;background:#100b20;color:#fff;font-family:Arial,sans-serif}#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:#100b20}.clip{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:155px 110px 240px;background:radial-gradient(ellipse at 75% 35%,#322061,#100b20 66%);overflow:hidden}.grid{position:absolute;inset:0;opacity:.13;background-image:linear-gradient(#8e7ce733 2px,transparent 2px),linear-gradient(90deg,#8e7ce733 2px,transparent 2px);background-size:80px 80px;pointer-events:none}.brand{position:absolute;top:185px;left:110px;font-size:33px;letter-spacing:3px;font-weight:800}.brand b{color:#65f3e5}.tag{color:#65f3e5;font-size:30px;font-weight:800;letter-spacing:4px;margin-bottom:50px}.headline{font-weight:900;font-size:100px;line-height:1.04;letter-spacing:-4px;max-width:820px;overflow-wrap:break-word}.headline.metric{font-size:148px;color:#65f3e5;letter-spacing:-5px}.desc{font-size:44px;line-height:1.27;margin-top:55px;max-width:820px;color:#e3def6}.footer{position:absolute;left:110px;right:110px;bottom:250px;font-size:27px;color:#c9c0eb;line-height:1.25}.line{height:5px;background:#42345e;margin:20px 0}.line b{display:block;height:5px;background:#65f3e5}.num{float:right;color:#65f3e5}.label{position:absolute;right:110px;top:185px;color:#b5a3f2;font-size:28px}';
function html(plan,duration){
 let time=0;
 const scenes=plan.scenes.map(([tag,title,desc,sec],i)=>{
 const start=time;time+=Number(sec);
 return '<section class="clip" id="scene-'+i+'" data-start="'+start+'" data-duration="'+sec+'" data-track-index="1"><div class="grid"></div><div class="brand"><b>CA</b> / CASOSAGENTES</div><div class="label">CASO REAL</div><div class="tag">'+esc(tag)+'</div><div class="headline'+(/^\d/.test(title)?' metric':'')+'">'+esc(title)+'</div><div class="desc">'+esc(desc)+'</div><div class="footer"><div class="line"><b style="width:'+((i+1)*25)+'%"></b></div>'+esc(plan.source)+'<span class="num">0'+(i+1)+'/04</span></div></section>';
 }).join('');
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=1080,height=1920"><style>'+css+'</style></head><body><main id="root" data-composition-id="main" data-start="0" data-duration="'+duration+'" data-width="1080" data-height="1920" data-no-timeline>'+scenes+'</main><script>if(new URLSearchParams(location.search).has("t")){const t=Number(new URLSearchParams(location.search).get("t"));for(const s of document.querySelectorAll(".clip")){s.style.display=t>=+s.dataset.start&&t<+s.dataset.start+ +s.dataset.duration?"flex":"none"}}</script></body></html>';
}
for(const plan of plans){
 const c=cases.find(x=>x.slug===plan.slug),duration=validate(plan,c);
 const dir=path.join(out,plan.slug);
 await fs.mkdir(dir,{recursive:true});
 await fs.writeFile(path.join(dir,'index.html'),html(plan,duration));
 const manifest={schemaVersion:1,slug:c.slug,format:plan.format,duration,width:1080,height:1920,status:'draft',publish:false,source:{name:c.fuente,url:c.fuenteUrl,type:c.fuenteTipo,checkedAt:null,recordSha256:hash(JSON.stringify(c))},editorial:{result:c.resultado,note:c.resultadoNota,requiresHumanReview:true,claimsManuallyCurated:true},scenes:plan.scenes.map(([label,headline,text,seconds])=>({label,headline,text,seconds:+seconds}))};
 await fs.writeFile(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 await fs.writeFile(path.join(dir,'caption.txt'),plan.scenes.map(s=>s[1]+' '+s[2]).join('\n')+'\n\nFuente: '+c.fuente+'\n'+c.fuenteUrl+'\nFicha: https://casosagentes.es/casos/'+c.slug+'/\n#CasosAgentes #InteligenciaArtificial #Pymes\n');
 console.log('BORRADOR '+plan.slug+' · '+duration+' s');
}
