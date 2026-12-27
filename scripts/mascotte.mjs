// Portraits fixes de Dari (mode calme, navigateur sans 3D) : public/img/dari-<humeur>.webp. Usage : npm run mascotte
import { writeFileSync } from 'node:fs';
import { rolldown } from 'rolldown';
import { chromium } from 'playwright';
const b = await rolldown({ input: 'src/scripts/mascot.ts', logLevel: 'silent' }); const { output } = await b.generate({ format: 'iife', name: 'DARI' });
const br = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}); const p = await br.newPage(); p.on('pageerror', (e) => console.error(e.message)); await p.setContent('<body></body>'); await p.addScriptTag({ content: output[0].code });
const shots = await p.evaluate(() => { const s = DARI.createStudio(), out = {}; for (const m of Object.keys(DARI.POSES)) { s.rig.apply(DARI.POSES[m]); s.render(480, 557); out[m] = s.el.toDataURL('image/webp', 0.86); } return out; });
for (const [m, d] of Object.entries(shots)) { const f = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(`public/img/dari-${m}.webp`, f); console.log(m, Math.round(f.length / 1024) + ' Ko'); }
await br.close();
