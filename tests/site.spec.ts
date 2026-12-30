import { test, expect, type Page } from '@playwright/test';
const LANGS = { fr: '/', ar: '/ar/', en: '/en/' } as const; const PAGES = ['', 'association/', 'maison/', 'communaute/', 'comprendre/', 'soutenir/', 'contact/'];
const ALL = Object.values(LANGS).flatMap((l) => PAGES.map((p) => l + p));
/** Toute erreur de console, toute ressource manquante fait échouer le test. */
function watch(page: Page) { const bad: string[] = []; page.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()); }); page.on('pageerror', (e) => bad.push(e.message)); page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); }); return bad; }
const over = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [lang, base] of Object.entries(LANGS)) test(`${lang} : les sept pages sont complètes et sans erreur`, async ({ page }) => {
  const bad = watch(page); const titles = new Set<string>();
  for (const p of PAGES) {
    await page.goto(base + p); await expect(page.locator('html')).toHaveAttribute('lang', lang); await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr'); await expect(page.locator('h1')).toHaveCount(1); titles.add(await page.title());
    await expect(page.locator('link[rel=alternate]')).toHaveCount(4); await expect(page.locator('.menu a')).toHaveCount(6); if (p) await expect(page.locator('.menu [aria-current=page]')).toHaveAttribute('href', base + p);
    for (const l of Object.keys(LANGS)) await expect(page.locator(`.langs a[hreflang=${l}]`)).toHaveAttribute('href', LANGS[l as 'fr'] + p);
    const text = await page.locator('body').innerText(); expect(text).not.toMatch(/undefined|\[object|\{n\}|\{staff\}|\{date\}|NaN/); expect(text).not.toMatch(/axonom|mémoire de fin|m²|Association des Autistes/i);
    const broken = await page.evaluate(async () => { const I = [...document.images]; I.forEach((i) => (i.loading = 'eager')); await Promise.all(I.map((i) => i.decode().catch(() => 0))); return I.filter((i) => !i.naturalWidth).map((i) => i.src); }); expect(broken).toEqual([]);
    const noAlt = await page.locator('img:not([alt])').count(); expect(noAlt).toBe(0);
  }
  expect(titles.size).toBe(7); expect(bad).toEqual([]);
});
test('Tous les liens internes mènent quelque part', async ({ page, request }) => {
  const links = new Set<string>(); for (const u of ALL) { await page.goto(u); for (const h of await page.locator('a[href^="/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')!))) links.add(h); }
  const cache = new Map<string, string>(); for (const l of links) { const u = new URL(l, 'http://x'); if (!cache.has(u.pathname)) { const r = await request.get(u.pathname); expect(r.status(), l).toBe(200); cache.set(u.pathname, await r.text()); } if (u.hash.length > 1) expect(cache.get(u.pathname), l).toMatch(new RegExp(`id="(r-)?${u.hash.slice(1)}"`)); }
  expect(links.size).toBeGreaterThan(50);
});
for (const [w, h] of [[1440, 900], [1280, 640], [820, 1180], [390, 844], [320, 640]]) test(`Aucun débordement latéral à ${w} × ${h}`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: w, height: h }); for (const u of ALL.filter((x) => !x.startsWith('/en'))) { await page.goto(u); expect(await over(page), u).toBeLessThanOrEqual(0); }
});
test('L’accueil dit d’abord qui nous sommes', async ({ page }) => { for (const [u, n] of [['/', 'Association Jeunes et Adultes Autistes'], ['/en/', 'Association for Autistic Young People and Adults'], ['/ar/', 'جمعية شباب وكبار التوحديين']]) { await page.goto(u); await expect(page.getByRole('heading', { level: 1, name: n })).toBeVisible(); await expect(page.locator('.hero-l p')).toHaveCount(2); } });
test('Le site parle de Béjaïa, pas de l’Algérie entière', async ({ page }) => { for (const l of Object.values(LANGS)) for (const p of PAGES) { await page.goto(l + p); expect(await page.locator('body').innerText(), l + p).not.toMatch(/alg[ée]ri|الجزائر/i); expect(await page.content(), l + p).not.toContain('Association des Jeunes'); } });
test('Ouverture : une seule fois, sans bloquer la page', async ({ page }) => {
  await page.goto('/'); await expect(page.locator('html')).toHaveClass(/intro/); await expect(page.locator('.hero .btn')).toBeEnabled(); await page.waitForTimeout(2300); await expect(page.locator('h1')).toBeInViewport();
  const m = await page.locator('.in-blue').evaluate((e) => getComputedStyle(e).transform); expect(m === 'none' || m === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true); await page.reload(); await expect(page.locator('html')).not.toHaveClass(/intro/);
});
for (const base of ['/', '/ar/']) for (const [w, h] of [[1440, 900], [1280, 640], [390, 844]]) test(`Le récit des trois pièces : texte et pièce ne se recouvrent jamais (${base} ${w} × ${h})`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h }); await page.goto(base); await page.waitForTimeout(500); await expect(page.locator('.tale')).toHaveClass(/live/);
  const total = await page.evaluate(() => document.querySelector<HTMLElement>('#tale')!.offsetHeight - innerHeight);
  for (const [k, f] of [['blue', 0.21], ['orange', 0.45], ['green', 0.69], ['all', 1]] as const) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), total * f + 1); await page.waitForTimeout(1100);
    const r = await page.evaluate((k) => { const T = document.querySelector(`.b-${k}>div`)!.getBoundingClientRect(), P = (k === 'all' ? ['blue', 'orange', 'green'] : [k]).map((q) => document.querySelector(`.mv[data-k=${q}] path`)!.getBoundingClientRect()); const hit = P.some((p) => p.left < T.right - 2 && p.right > T.left + 2 && p.top < T.bottom - 2 && p.bottom > T.top + 2); return { hit, op: +getComputedStyle(document.querySelector(`.b-${k}`)!).opacity > 0.95, inside: P.every((p) => p.left >= -2 && p.right <= innerWidth + 2 && p.top >= 60 && p.bottom <= innerHeight) }; }, k);
    expect(r, k).toEqual({ hit: false, op: true, inside: true });
  }
});
test('Le titre et la maison ne se touchent pas, même sur un écran court', async ({ page }) => {
  for (const b of ['/', '/ar/', '/en/']) for (const [w, h] of [[1440, 900], [1280, 640], [1024, 700], [390, 667]]) { await page.setViewportSize({ width: w, height: h }); await page.goto(b); await page.waitForTimeout(1900); const g = await page.evaluate(() => { const A = document.querySelector('h1')!.getBoundingClientRect(), B = document.querySelector('.house')!.getBoundingClientRect(), L = document.querySelector('.hero-l')!.getBoundingClientRect(); return { y: B.top - A.bottom, side: innerWidth < 861 || L.right <= B.left || L.left >= B.right }; }); expect(g.y, `${b} ${w}`).toBeGreaterThan(0); expect(g.side, `${b} ${w}`).toBe(true); }
});
test('Mode calme : tout reste lisible, le choix est gardé', async ({ page }) => {
  await page.goto('/'); await page.locator('.calm-btn').click(); await expect(page.locator('html')).toHaveClass(/calm/); for (const k of ['blue', 'orange', 'green', 'all']) await expect(page.locator(`.b-${k}`)).toBeVisible(); expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.goto('/maison/'); await expect(page.locator('html')).toHaveClass(/calm/); await expect(page.locator('.calm-btn')).toHaveAttribute('aria-pressed', 'true'); await page.locator('.calm-btn').click(); await expect(page.locator('html')).not.toHaveClass(/calm/);
});
test('Sans JavaScript, tout le contenu est là', async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL }); const page = await c.newPage(); await page.goto('/'); for (const k of ['blue', 'orange', 'green', 'all']) await expect(page.locator(`.b-${k}`)).toBeVisible(); await expect(page.locator('.menu a').first()).toBeVisible(); await c.close(); });
test('Mobile : menu plein écran, clavier compris', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); for (const b of ['/', '/ar/']) { await page.goto(b); await expect(page.locator('.menu')).toBeHidden(); await page.locator('.burger').click(); await expect(page.locator('.menu a')).toHaveCount(6); await expect(page.locator('.menu a').last()).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('.menu')).toBeHidden(); await expect(page.locator('.burger')).toBeFocused(); }
  await page.locator('.burger').click(); await page.locator('.menu a').nth(1).click(); await expect(page).toHaveURL(/\/ar\/maison\//);
});
test('Le tenon suit le lien survolé puis revient', async ({ page }) => {
  await page.goto('/communaute/'); await page.waitForTimeout(900); const gap = (s: string) => page.evaluate((s) => { const a = document.querySelector(s)!.getBoundingClientRect(), t = document.querySelector('.tenon')!.getBoundingClientRect(); return Math.abs(a.left + a.width / 2 - t.left - t.width / 2); }, s);
  expect(await gap('.menu [aria-current]')).toBeLessThan(2); await page.locator('.menu a').last().hover(); await page.waitForTimeout(700); expect(await gap('.menu li:last-child a')).toBeLessThan(2); await page.mouse.move(400, 500); await page.waitForTimeout(700); expect(await gap('.menu [aria-current]')).toBeLessThan(2);
});
test('La maison : dessin, liste, flèches, adresse directe', async ({ page }) => {
  await page.goto('/maison/'); await expect(page.locator('[data-sheet].on')).toHaveCount(1);
  for (const id of ['kitchen', 'crisis', 'pottery', 'computer', 'fine', 'comm', 'admin', 'circ', 'out', 'sensory']) { await page.locator(`[data-pick=${id}]`).click(); await expect(page.locator(`#r-${id}`)).toBeVisible(); await expect(page.locator('[data-sheet].on')).toHaveCount(1); await expect(page).toHaveURL(new RegExp(`#${id}$`)); }
  await page.locator('[data-step="1"]').click(); await expect(page.locator('#r-sensory')).toBeHidden(); await page.locator('[data-mode=axo]').click(); await page.locator('.v-axo [data-room=kitchen]').focus(); await page.keyboard.press('Space'); await expect(page.locator('#r-kitchen')).toBeVisible();
  await page.goto('/'); await page.locator('.axo [data-room=pottery]').focus(); await page.keyboard.press('Enter'); await expect(page).toHaveURL(/maison\/#pottery/); await expect(page.locator('#r-pottery')).toBeVisible();
});
test('Le guide marche jusqu’à la pièce choisie', async ({ page }) => {
  await page.goto('/maison/'); await page.waitForTimeout(400); const pos = () => page.locator('.v-axo .walker').getAttribute('transform'); const a = await pos(); await page.locator('[data-pick=kitchen]').click(); await page.waitForTimeout(700); expect(await pos()).not.toBe(a); await expect.poll(async () => { const p = await pos(); await page.waitForTimeout(300); return p === (await pos()); }, { timeout: 9000 }).toBe(true);
});
test('Mobile : le dessin glisse et se centre sur la pièce', async ({ page }) => { await page.setViewportSize({ width: 390, height: 844 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/ar/maison/'); await page.locator('[data-mode=axo]').click(); const x = () => page.locator('.axo-scroll').evaluate((e) => e.scrollLeft); await page.locator('[data-pick=kitchen]').click(); const a = await x(); await page.locator('[data-pick=fine]').click(); expect(await x()).toBeGreaterThan(a + 200); });
test('Les trois vues de la maison et les photos agrandies', async ({ page }) => {
  await page.goto('/maison/'); await expect(page.locator('#expo')).toHaveAttribute('data-view', 'axo'); await page.locator('[data-mode=model]').click(); await expect(page.locator('#expo')).toHaveClass(/ready/, { timeout: 20000 }); await expect(page.locator('#model canvas')).toBeVisible();
  const tag = page.locator('.tag3'); await page.locator('[data-pick=kitchen]').click(); await expect(tag).toHaveText('Cuisine et salle à manger'); await page.locator('[data-z=in]').click(); await page.locator('[data-z=reset]').click();
  await page.locator('[data-mode=plan]').click(); await expect(page.locator('#model canvas')).toBeHidden(); await page.locator('.v-plan [data-room=crisis]').click(); await expect(page.locator('#r-crisis')).toBeVisible(); await page.locator('.v-plan [data-room=comm]').focus(); await page.keyboard.press('Space'); await expect(page.locator('#r-comm')).toBeVisible();
  await page.locator('[data-mode=model]').click(); await expect(tag).toHaveText('Communication et mémorisation'); await page.locator('#r-comm [data-photo]').click(); await expect(page.locator('#box .shot img')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#box')).toBeHidden();
});
test('Sans WebGL, la maison reste explorable', async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, k: string, ...a: unknown[]) { return k.startsWith('webgl') ? null : (g as Function).call(this, k, ...a); } as never; });
  await page.goto('/maison/'); await page.locator('[data-mode=model]').click(); await expect(page.locator('.v-msg')).toContainText('ne peut pas', { timeout: 20000 }); await page.locator('[data-mode=axo]').click(); await page.locator('.v-axo [data-room=kitchen]').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#r-kitchen')).toBeVisible();
});
test('Chaque activité s’ouvre sur ses propres photos', async ({ page }) => {
  await page.goto('/maison/'); for (const b of await page.locator('[data-open]').all()) { const id = await b.getAttribute('data-open'); await b.click(); await expect(page.locator('#box h3')).toBeVisible(); const n = await page.locator('#box img').evaluateAll(async (l) => { for (const i of l as HTMLImageElement[]) { i.loading = 'eager'; await i.decode(); } return l.length; }); if (id !== 'care') expect(n, id!).toBeGreaterThan(0); await page.locator('.box-x').click(); await expect(page.locator('#box')).toBeHidden(); }
});
test('Les scènes du guide jouent à l’écran et s’arrêtent en mode calme', async ({ page }) => {
  for (const [p, n] of [['', 1], ['association/', 2], ['maison/', 1], ['communaute/', 1], ['comprendre/', 4], ['soutenir/', 4]] as const) { await page.goto('/' + p); await expect(page.locator('[data-skit]'), p).toHaveCount(n); }
  await page.goto('/soutenir/'); const k = page.locator('[data-skit=volunteer]'); await k.scrollIntoViewIfNeeded(); await expect(k).toHaveAttribute('data-state', 'play'); await page.waitForTimeout(900); await expect(k.locator('.can')).toHaveAttribute('transform', /./);
  await page.locator('.calm-btn').click(); await expect(k).toHaveAttribute('data-state', 'still'); expect(await k.locator('.world').evaluate((e) => getComputedStyle(e).opacity)).toBe('1'); expect(['', 'matrix(1,0,0,1,0,0)']).toContain((await k.locator('.grow-p').getAttribute('transform')) ?? '');
});
test('Aucune photo d’activité hors de sa catégorie', async ({ page }) => {
  const inside = await (async () => { await page.goto('/maison/'); return page.locator('.act-all img').evaluateAll((l) => l.map((i) => i.getAttribute('src')!)); })(); expect(inside.length).toBeGreaterThan(20);
  const rooms = ['poterie', 'ordi', 'sens-jour', 'sens-lumieres'].map((n) => `/img/${n}.webp`); // photos de pièces, montrées aussi dans leur pièce
  for (const p of PAGES) { await page.goto('/' + p); const loose = await page.locator('main img').evaluateAll((l) => l.filter((i) => !i.closest('.act-all')).map((i) => i.getAttribute('src')!)); expect(loose.filter((s) => inside.includes(s) && !rooms.includes(s)), p).toEqual([]); }
});
test('Lumières et activités', async ({ page }) => {
  await page.goto('/maison/'); await page.locator('[data-light="1"]').click(); await expect(page.locator('#light')).toHaveClass(/night/); const n = await page.locator('.mosaic > li:visible').count(); for (const b of await page.locator('[data-filter]:not([data-filter=all])').all()) { await b.click(); const k = await page.locator('.mosaic > li:visible').count(); expect(k).toBeGreaterThan(0); expect(k).toBeLessThan(n); }
  await page.locator('[data-filter=all]').click(); await expect(page.locator('.mosaic > li:visible')).toHaveCount(n); await page.locator('[data-open=painting]').click(); await page.locator('#box [data-goto=pottery]').click(); await expect(page.locator('#box')).toBeHidden(); await expect(page.locator('#r-pottery')).toBeVisible();
  await page.goto('/'); await page.locator('[data-open=garden]').click(); await expect(page.locator('#box img')).toHaveCount(3); await page.locator('.box-x').click(); await page.locator('[data-open=painting]').click(); await page.locator('#box [data-goto=pottery]').click(); await expect(page).toHaveURL(/maison\/#pottery/); await expect(page.locator('#r-pottery')).toBeVisible();
});
test('Comprendre : profil sensoriel, pièce à régler, chiffres', async ({ page }) => {
  await page.goto('/ar/comprendre/'); const d = () => page.locator('#blob').getAttribute('d'); await expect.poll(d).not.toBeNull(); const a = await d(); await page.locator('#s-sight').focus(); await page.keyboard.press('Home'); expect(await d()).not.toBe(a); await page.locator('#shuffle').click(); await page.waitForTimeout(800);
  await page.locator('[data-fix=light]').click(); await expect(page.locator('[data-fix=light]')).toHaveAttribute('aria-checked', 'true'); await page.locator('[data-all="1"]').click(); await expect(page.locator('#adapt')).toHaveAttribute('data-n', '4'); await page.locator('[data-all="0"]').click(); await expect(page.locator('#adapt')).toHaveAttribute('data-n', '0');
  await page.locator('#tab-age').focus(); await page.keyboard.press('ArrowLeft'); await expect(page.locator('#ch-level')).toBeVisible(); await expect(page.locator('#ch-age')).toBeHidden(); await page.locator('summary').click(); await expect(page.locator('table').first()).toBeVisible();
});
test('Soutenir : chaque façon ouvre le bon sujet, la commande est déjà écrite', async ({ page }) => {
  for (const k of ['volunteer', 'join', 'donate', 'partner']) { await page.goto('/soutenir/'); await page.locator(`#${k} .btn`).click(); await expect(page).toHaveURL(new RegExp(`sujet=${k}`)); await expect(page.locator('#form')).toHaveAttribute('data-ready', ''); expect(await page.locator('#f-subject option:checked').getAttribute('data-k')).toBe(k); }
  await page.goto('/en/soutenir/'); await expect(page.locator('#grow-order')).toBeDisabled(); const c = page.locator('.calb'); await expect(page.locator('#grow')).toHaveAttribute('data-n', '0'); await c.nth(0).click(); await expect(page.locator('#grow')).toHaveAttribute('data-n', '1'); await c.nth(2).click(); await expect(page.locator('#grow')).toHaveAttribute('data-n', '2'); await page.locator('#grow-order').click(); await expect(page).toHaveURL(/en\/contact/); await expect(page.locator('#form')).toHaveAttribute('data-ready', ''); const v = await page.locator('#f-message').inputValue(); expect(v.split('\n- ')).toHaveLength(3); await expect(page.locator('#con-hint')).not.toBeEmpty();
});
test('Formulaire : erreurs, succès, secours par e-mail', async ({ page }) => {
  await page.goto('/contact/'); const go = page.locator('#form [type=submit]'); await go.click(); await expect(page.locator('#e-name')).not.toBeEmpty(); await expect(page.locator('#f-name')).toBeFocused(); await page.fill('#f-name', 'Test'); await expect(page.locator('#e-name')).toBeEmpty(); await page.fill('#f-email', 'pas-un-mail'); await page.fill('#f-message', 'Bonjour, ceci est un essai.'); await go.click(); await expect(page.locator('#e-email')).not.toBeEmpty(); await page.fill('#f-email', 'essai@example.org');
  await page.route('**/', (r) => (r.request().method() === 'POST' ? r.fulfill({ status: 500 }) : r.continue())); await go.click(); await expect(page.locator('.form-msg a')).toHaveAttribute('href', /^mailto:ajaabejaia\.contact@gmail\.com/); await page.unroute('**/');
  let body = ''; await page.route('**/', (r) => { if (r.request().method() !== 'POST') return r.continue(); body = r.request().postData()!; return r.fulfill({ status: 200 }); }); await go.click(); await expect(page.locator('#sent')).toBeVisible(); expect(body).toContain('form-name=contact'); await page.locator('#again').click(); await expect(page.locator('#form')).toBeVisible();
});
test('Page introuvable et anciennes adresses', async ({ page }) => { await page.goto('/404.html'); await expect(page.locator('h1')).toBeVisible(); await expect(page.locator('.guide')).toBeVisible(); await page.goto('/#contact'); await expect(page).toHaveURL(/\/contact\/$/); await page.goto('/ar/#grow'); await expect(page).toHaveURL(/\/ar\/soutenir\/#calendriers$/); });
test('Clavier : lien d’évitement et contour visible', async ({ page }) => { await page.goto('/association/'); await page.keyboard.press('Tab'); await expect(page.locator('.skip')).toBeFocused(); await page.keyboard.press('Enter'); await expect(page.locator('main')).toBeFocused(); await page.locator('.brand').focus(); await page.keyboard.press('Tab'); expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).toBe('solid'); });
test('Le logo garde ses tracés et ses proportions', async ({ page }) => { await page.goto('/'); const r = await page.locator('.brand svg, .house').evaluateAll((s) => s.map((x) => { const b = x.getBoundingClientRect(); return b.width / b.height; })); for (const q of r) expect(q).toBeCloseTo(830 / 613, 1); });
for (const [w, h] of [[390, 664], [820, 1180], [1440, 800]]) test(`En défilant, aucun dessin ne passe sur un texte (${w} × ${h})`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  for (const u of ['/', '/ar/', '/association/', '/ar/association/', '/comprendre/', '/ar/comprendre/', '/maison/', '/communaute/', '/soutenir/', '/ar/soutenir/']) {
    await page.goto(u);
    const hits = await page.evaluate(async () => {
      const art = [...document.querySelectorAll('[data-skit], .grow-art')], txt = [...document.querySelectorAll('main :is(h1,h2,h3,p,li,a,button)')], out = new Set<string>();
      for (const s of art) { const top = s.getBoundingClientRect().top + scrollY; for (let d = -innerHeight; d <= innerHeight; d += 150) { scrollTo({ top: Math.max(0, top + d), behavior: 'instant' }); await new Promise(requestAnimationFrame); const a = s.getBoundingClientRect();
        for (const e of txt) { if (s.contains(e) || e.contains(s)) continue; const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); if (b.width && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) out.add(`${s.getAttribute('data-skit') ?? 'plante'} / ${e.textContent!.trim().slice(0, 40)}`); } } }
      return [...out];
    });
    expect(hits, u).toEqual([]);
  }
});
test('Le merci suit la demande : commande, don ou message', async ({ page }) => {
  await page.route('**/', (r) => (r.request().method() === 'POST' ? r.fulfill({ status: 200 }) : r.continue()));
  const send = async (msg?: string) => { await expect(page.locator('#form')).toHaveAttribute('data-ready', ''); await page.locator('#f-name').fill('Test'); await page.locator('#f-email').fill('test@example.com'); if (msg) await page.locator('#f-message').fill(msg); await page.locator('#form [type=submit]').click(); await expect(page.locator('#sent')).toBeVisible(); };
  for (const [b, order, don, plain] of [['/', 'Merci pour votre commande !', 'Merci pour votre soutien !', 'Merci, votre message est parti.'], ['/en/', 'Thank you for your order!', 'Thank you for your support!', 'Thank you, your message is on its way.'], ['/ar/', 'شكرًا على طلبكم!', 'شكرًا على دعمكم!', 'شكرًا، لقد أُرسلت رسالتكم.']]) {
    await page.goto(b + 'soutenir/'); const C = page.locator('.calb'); await C.nth(0).click(); await C.nth(2).click(); const names = await C.evaluateAll((l) => [l[0], l[2]].map((x) => (x as HTMLElement).dataset.cal!)); await page.locator('#grow-order').click(); await page.waitForURL('**/contact/**'); await expect(page.locator('#f-message')).toHaveValue(new RegExp(names[1]));
    const h = page.locator('#sent h2').filter({ visible: true }); await send(); await expect(h).toHaveText(order); await expect(page.locator('#sent-cals li')).toHaveText(names); await expect(page.locator('#sent .pousse')).toHaveAttribute('data-n', '2');
    await page.locator('#again').click(); await send('Bonjour, une question.'); await expect(h).toHaveText(plain);
    await page.goto(b + 'contact/?sujet=donate'); await send('Je souhaite faire un don.'); await expect(h).toHaveText(don);
  }
});
test('Le siège figure parmi les adresses', async ({ page }) => { for (const [u, a] of [['/contact/', 'Stade scolaire Naceria'], ['/en/contact/', 'Stade scolaire Naceria'], ['/ar/contact/', 'الناصرية']]) { await page.goto(u); await expect(page.locator('#siege')).toContainText(a); await expect(page.locator('#siege a')).toHaveAttribute('href', /Naceria/); } });
test('Comprendre l’autisme : quatre blocs alignés', async ({ page }) => { for (const w of [1440, 1100]) for (const u of ['/comprendre/', '/ar/comprendre/', '/en/comprendre/']) { await page.setViewportSize({ width: w, height: 900 }); await page.goto(u); const b = await page.locator('.facets dl > div').evaluateAll((d) => d.map((x) => { const r = x.getBoundingClientRect(), t = x.querySelector('dd')!.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width), Math.round(t.top)]; })); expect(b).toHaveLength(4); for (const x of b) expect(x, u).toEqual(b[0]); } });
