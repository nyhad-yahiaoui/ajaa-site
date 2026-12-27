// Aperçu hors ligne : les 21 pages du site dans un seul fichier, à ouvrir d'un double-clic. Usage : npm run apercu
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { rolldown } from 'rolldown';
const b64 = (p, t) => `data:${t};base64,${readFileSync('dist' + p).toString('base64')}`; const safe = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const pages = {}, imgs = {}; let entry = '';
for (const l of ['/', '/ar/', '/en/']) for (const p of ['', 'association/', 'maison/', 'communaute/', 'comprendre/', 'soutenir/', 'contact/']) {
  let h = readFileSync(`dist${l}${p}index.html`, 'utf8'); entry ||= h.match(/<script type="module" src="([^"]+)"/)[1];
  h = h.replace(/\ssrcset="[^"]*"/g, '').replace(/<link rel="(stylesheet|modulepreload|icon|canonical|alternate)"[^>]*>/g, '').replace(/<script type="module" src="[^"]*"><\/script>/, '').replace(/location\.hash/g, '__h');
  for (const m of h.matchAll(/src="(\/img\/[^"]+\.webp)"/g)) imgs[m[1]] ??= b64(m[1], 'image/webp'); pages[l + p] = h;
}
const css = readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => readFileSync(`dist/_astro/${f}`, 'utf8')).join('\n').replace(/@view-transition\{[^}]*\}/g, '').replace(/url\((\/_astro\/[^)]+\.woff2)\)(\s*format\("woff2"\))?,?\s*(url\([^)]+\.woff\)(\s*format\("woff"\))?)?/g, (_, p) => `url(${b64(p, 'font/woff2')})`);
const bundle = await rolldown({ input: 'dist' + entry, logLevel: 'silent' });
const js = (await bundle.generate({ format: 'iife', codeSplitting: false })).output[0].code.replace(/__vite__mapDeps(?:\$\d+)?\(\[[\d,\s]*\]\)/g, '[]').replace(/location\.hash/g, '__h').replace(/location\.search/g, '__q').replace(/history\.replaceState\([^)]*\)/g, 'void 0').replace(/location\.href\s*=/g, '__go.to=');
const inside = `document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented)return;var h=a.getAttribute('href');if(h[0]==='/'){e.preventDefault();__go.to=h}else if(h[0]==='#'&&h.length>1){e.preventDefault();var t=document.getElementById(h.slice(1));t&&t.scrollIntoView({behavior:'smooth'})}})`;
const shell = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AJAA, aperçu du nouveau site</title><style>html,body{margin:0;height:100%;background:#F9F6EF;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style><iframe title="Aperçu" id="f"></iframe><script>
var P=${safe(pages)},I=${safe(imgs)},C=${safe(css)},J=${safe(js)},N=${safe(inside)},first=true;
function go(u){var m=u.match(/^([^?#]*)(\\?[^#]*)?(#.*)?$/),h=P[m[1]]||P['/'];h=h.replace(/src="(\\/img\\/[^"]+)"/g,function(_,p){return 'src="'+I[p]+'"'});
var pre='<script>window.__h='+JSON.stringify(m[3]||'')+';window.__q='+JSON.stringify(m[2]||'')+';window.__go={set to(u){parent.postMessage({go:u},"*")}};'+(first?'':'try{sessionStorage.setItem("ajaa-intro","1")}catch(e){}window.__seen=1;')+'<\\/script><style>'+C+'</style>';first=false;
h=h.replace('<head>',function(){return '<head>'+pre}).replace('</body>',function(){return '<script>'+N+';'+J.replace(/<\\/script/gi,'<\\\\/script')+';(function(){var t=__h.length>1&&document.getElementById(__h.slice(1));t&&setTimeout(function(){t.scrollIntoView()},120)})()<\\/script></body>'}).replace('var seen = false','var seen = !!window.__seen');document.getElementById('f').srcdoc=h}
addEventListener('message',function(e){if(e.data&&e.data.go)go(e.data.go)});go('/');
</script></html>`;
mkdirSync('apercu', { recursive: true }); writeFileSync('apercu/AJAA-apercu.html', shell); console.log('apercu/AJAA-apercu.html', (shell.length / 1e6).toFixed(1) + ' Mo');
