// Aperçu hors ligne : une page HTML autonome par langue, à ouvrir d'un double-clic. Usage : npm run apercu
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { rolldown } from 'rolldown';
const out = 'apercu'; mkdirSync(out, { recursive: true });
const b64 = (p, t) => `data:${t};base64,${readFileSync('dist' + p).toString('base64')}`;
const js = readdirSync('dist/_astro').find((f) => f.startsWith('index') && f.endsWith('.js')), cssF = readdirSync('dist/_astro').find((f) => f.endsWith('.css'));
const bundle = await rolldown({ input: `dist/_astro/${js}`, logLevel: 'silent' });
const code = (await bundle.generate({ format: 'iife', codeSplitting: false })).output[0].code.replace(/__vite__mapDeps\(\[[\d,\s]*\]\)/g, '[]').replace(/<\/script/gi, '<\\/script');
const css = readFileSync(`dist/_astro/${cssF}`, 'utf8').replace(/url\((\/_astro\/[^)]+\.woff2)\)/g, (_, p) => `url(${b64(p, 'font/woff2')})`);
const names = { '/': 'AJAA-fr.html', '/ar/': 'AJAA-ar.html', '/en/': 'AJAA-en.html' };
for (const [path, name] of Object.entries(names)) {
  let h = readFileSync(`dist${path}index.html`, 'utf8'); const imgs = {};
  h = h.replace(/\ssrcset="[^"]*"/g, '').replace(/src="(\/img\/[^"]+\.webp)"/g, (_, p) => { imgs[p] ??= b64(p, 'image/webp'); return `src="data:," data-src="${p}"`; });
  h = h.replace(/href="(\/img\/[^"]+\.webp)"/g, (_, p) => { imgs[p] ??= b64(p, 'image/webp'); return `href="data:," data-href="${p}"`; });
  h = h.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`).replace(/<link rel="modulepreload"[^>]*>/g, '').replace('href="/favicon.svg"', `href="${b64('/favicon.svg', 'image/svg+xml')}"`);
  for (const [p, n] of Object.entries(names)) h = h.replaceAll(`href="${p}"`, `href="${n}"`);
  const boot = `const I=${JSON.stringify(imgs)};const f=(r)=>{r.querySelectorAll('[data-src]').forEach(e=>e.setAttribute('src',I[e.dataset.src]));r.querySelectorAll('[data-href]').forEach(e=>e.setAttribute('href',I[e.dataset.href]));r.querySelectorAll('template').forEach(t=>f(t.content))};f(document);`;
  h = h.replace(/<script type="module" src="[^"]*"><\/script>/, '').replace('</body>', () => `<script>${boot}</script><script>${code}</script></body>`);
  writeFileSync(`${out}/${name}`, h); console.log(name, (h.length / 1e6).toFixed(1) + ' Mo');
}
