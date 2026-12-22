import { SITE } from '../data/meta.js';
const AI_CRAWLERS = ['GPTBot','OAI-SearchBot','ChatGPT-User','PerplexityBot','Perplexity-User','ClaudeBot','Claude-User','Google-Extended','Applebot-Extended','CCBot','Meta-ExternalAgent','Amazonbot'];
export function GET(){
  const ai = AI_CRAWLERS.map(bot => `User-agent: ${bot}\nAllow: /`).join('\n\n');
  return new Response(`User-agent: *\nAllow: /\n\n# Crawlers de buscadores y asistentes de IA: acceso permitido para citación con fuente.\n${ai}\n\nSitemap: ${SITE.url}/sitemap-index.xml\n`,{headers:{'Content-Type':'text/plain'}});
}
