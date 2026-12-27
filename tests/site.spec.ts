import { expect, test, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
});
const NAME = 'Association des Jeunes et Adultes Autistes (AJAA)';

for (const [path, lang, dir] of [['/', 'fr', 'ltr'], ['/ar/', 'ar', 'rtl'], ['/en/', 'en', 'ltr']] as const) {
  test(`${lang} : langue, sens, nom officiel, images, liens`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang); await expect(page.locator('html')).toHaveAttribute('dir', dir);
    await expect(page.locator('.official')).toHaveText(NAME);
    expect(await page.content()).not.toContain('Adultes des Autistes');
    const r = await page.evaluate(async () => {
      const bad: string[] = [];
      for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) if (!document.getElementById(a.hash.slice(1))) bad.push('ancre ' + a.hash);
      for (const u of new Set([...document.images].map((i) => i.getAttribute('src')!))) if (!(await fetch(u)).ok) bad.push('image ' + u);
      for (const i of document.images) if (!i.hasAttribute('alt')) bad.push('alt ' + i.src);
      for (const b of document.querySelectorAll('button')) if (!(b.textContent!.trim() || b.getAttribute('aria-label'))) bad.push('bouton sans nom ' + b.className);
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); ids.forEach((x, i) => ids.indexOf(x) !== i && bad.push('id double ' + x));
      return bad;
    });
    expect(r).toEqual([]); expect(errors).toEqual([]);
  });
  test(`${lang} : aucun débordement sur mobile`, async ({ browser }) => {
    const c = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, baseURL: 'http://localhost:4321' }); const page = await c.newPage(); await page.goto(path); await page.waitForTimeout(500);
    expect(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])).toEqual([360, 360]); await c.close();
  });
}
test('ouverture : la foule, les personnes accompagnées, puis la maison et ses trois groupes', async ({ page }) => {
  await page.goto('/'); await expect(page.locator('.c0 h1')).toBeVisible(); await expect(page.locator('.c1')).toBeHidden();
  const to = (f: number) => page.evaluate((f) => { const o = document.querySelector<HTMLElement>('.opening')!; scrollTo({ top: (o.offsetHeight - innerHeight) * f, behavior: 'instant' }); }, f);
  await to(0.4); await expect(page.locator('.c1 h2')).toBeVisible(); await expect(page.locator('.c0')).toBeHidden();
  await to(1); await expect(page.locator('.c2 h2')).toBeVisible();
  for (const k of ['orange', 'green', 'blue']) { const b = page.locator(`.trio [data-piece=${k}]`); await b.click(); await expect(b).toHaveAttribute('aria-pressed', 'true'); await expect(page.locator(`.trio [data-g=${k}] p`)).toBeVisible(); }
  expect(errors).toEqual([]);
});
test('le site parle de la maison, pas d’architecture ni de mémoire', async ({ page }) => {
  for (const [p, re] of [['/', /architect|axonom|mémoire de|m²|relevé/i], ['/en/', /architect|axonom|thesis|m²|surveyed/i], ['/ar/', /العمارة والر|أكسونومتري|المذكّرة|م²/]] as const) { await page.goto(p); expect(await page.evaluate(() => document.body.textContent!.replace(/\{.*\}/gs, ''))).not.toMatch(re); }
});
test('aujourd’hui : une silhouette par personne, dans les trois langues', async ({ page }) => {
  for (const p of ['/', '/ar/', '/en/']) { await page.goto(p); const n = page.locator('.td-row'); for (const [i, c] of [28, 28, 37].entries()) await expect(n.nth(i).locator('.fg')).toHaveCount(c); await expect(page.locator('#today h2')).toContainText('56'); await expect(page.locator('#today .lead')).toContainText('15'); await expect(page.locator('#today .lead')).toContainText('37'); expect(await page.locator('main').textContent()).not.toMatch(/\{\w+\}/); }
});
test('changer de langue garde la place', async ({ page }) => {
  await page.goto('/#support'); await expect(page.locator('body')).toHaveAttribute('data-place', 'support');
  await page.mouse.wheel(0, -120); await page.locator('[data-lang=ar]').first().click(); await expect(page).toHaveURL(/\/ar\/#support/); await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
test('menu mobile', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, baseURL: 'http://localhost:4321' }); const page = await c.newPage(); await page.goto('/');
  const b = page.locator('.burger'); await b.tap(); await expect(b).toHaveAttribute('aria-expanded', 'true'); for (const l of ['fr', 'ar', 'en']) await expect(page.locator(`[data-lang=${l}]`)).toBeInViewport(); await page.locator('.menu a[href="#activities"]').tap(); await expect(b).toHaveAttribute('aria-expanded', 'false'); await expect(page.locator('body')).toHaveAttribute('data-place', 'activities'); await c.close();
});
test('maison : maquette, dessin, plan et chaque pièce', async ({ page }) => {
  await page.goto('/#spaces'); await expect(page.locator('.v-model')).toHaveClass(/ready/, { timeout: 15_000 });
  const picks = page.locator('[data-pick]'); const n = await picks.count(); expect(n).toBeGreaterThan(8);
  for (let i = 0; i < n; i++) { const id = await picks.nth(i).getAttribute('data-pick'); await picks.nth(i).click(); await expect(page.locator(`[data-panel=${id}]`)).toBeVisible(); await expect(page.locator('[data-panel]:visible')).toHaveCount(1); }
  for (const m of ['axo', 'plan']) { await page.locator(`.modes [data-mode=${m}]`).click(); await expect(page.locator('#expo')).toHaveAttribute('data-mode', m); const h = page.locator('.hot[data-room-id=sensory]:visible').first(); await h.focus(); await page.keyboard.press('Enter'); await expect(page.locator('[data-panel=sensory]')).toBeVisible(); await page.locator('[data-pick=kitchen]').click().catch(() => {}); }
  expect(errors).toEqual([]);
});
test('activités : filtres, lignes qui s’ouvrent, lien vers la pièce', async ({ page }) => {
  await page.goto('/#activities'); const rows = page.locator('.row:visible'); await expect(rows).toHaveCount(10);
  await page.locator('[data-filter]').nth(2).click(); await expect.poll(() => rows.count()).toBeLessThan(10); await page.locator('[data-filter]').first().click();
  for (const b of await page.locator('[data-open]').all()) { await b.click(); await expect(b).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('.row.on')).toHaveCount(1); }
  await page.locator('[data-open=cooking]').click(); await page.locator('#act-cooking [data-goto-room]').click(); await expect(page.locator('[data-panel=kitchen]')).toBeVisible(); await expect(page.locator('body')).toHaveAttribute('data-place', 'spaces');
});
test('photos des pièces : s’agrandissent et se referment', async ({ page }) => {
  await page.goto('/#spaces'); await page.locator('[data-panel=sensory] [data-photo]').first().click(); await expect(page.locator('#sheet')).toBeVisible(); await expect(page.locator('.sheet-body img')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#sheet')).toBeHidden();
});
test('deux lumières : au clavier', async ({ page }) => {
  await page.goto('/#spaces'); const r = page.locator('#lights input'); await r.focus(); await page.keyboard.press('Home'); await expect.poll(() => page.locator('#lights').evaluate((e) => parseFloat(e.style.getPropertyValue('--x')))).toBeLessThan(2);
});
test('autisme : profil sensoriel, pièce adaptable, recensement', async ({ page }) => {
  await page.goto('/#autism'); const f = page.locator('[data-f=sight]'); const h = () => f.evaluate((e) => e.style.getPropertyValue('--h')); const d = await h(); await page.locator('[data-sense=sight]').fill('5'); expect(await h()).not.toBe(d); await page.locator('#shuffle').click();
  for (const b of await page.locator('[data-fix]').all()) { await b.click(); await expect(b).toHaveAttribute('aria-checked', 'true'); } await expect(page.locator('#adapt')).toHaveAttribute('data-n', '4');
  await expect(page.locator('.cent .fg')).toHaveCount(100);
  await page.locator('[role=tab]').first().focus(); await page.keyboard.press('ArrowRight'); await expect(page.locator('[role=tab]').nth(1)).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('[role=tabpanel]').nth(1)).toBeVisible();
});
test('soutenir : chaque pièce prépare le sujet du message', async ({ page }) => {
  await page.goto('/#support');
  for (const w of await page.locator('[data-way]').all()) { await w.click(); await expect(page.locator('#f-subject')).toHaveValue((await w.getAttribute('data-subject'))!); } await expect(page.locator('#gap')).toHaveClass(/here/);
});
test('contact : erreurs, envoi, secours par e-mail', async ({ page }) => {
  await page.goto('/#contact'); const send = page.locator('#form [type=submit]'); await send.click(); await expect(page.locator('#e-name')).not.toBeEmpty(); await expect(page.locator('#f-name')).toBeFocused();
  const fill = async () => { await page.fill('#f-name', 'Personne Test'); await page.fill('#f-email', 'test@example.org'); await page.fill('#f-message', 'Bonjour, ceci est un essai.'); };
  let body = ''; let code = 200; await page.route('**/', (r) => { if (r.request().method() !== 'POST') return r.continue(); body = r.request().postData() ?? ''; return r.fulfill({ status: code, body: 'ok' }); });
  await fill(); await send.click(); await expect(page.locator('.form-msg')).not.toBeEmpty(); expect(body).toContain('form-name=contact'); await expect(page.locator('#f-name')).toHaveValue('');
  code = 500; await fill(); await send.click(); await expect(page.locator('.form-msg a')).toHaveAttribute('href', /^mailto:aja\.autiste\.bejaia@gmail\.com\?subject=/);
});
test('mode calme : mémorisé, sans animation', async ({ page }) => {
  await page.goto('/'); await page.locator('.calm-btn').click(); await expect(page.locator('html')).toHaveClass(/calm/); await page.reload(); await expect(page.locator('html')).toHaveClass(/calm/); await expect(page.locator('.still')).toBeVisible(); await expect(page.locator('.c1')).toBeHidden(); await page.locator('.calm-btn').click(); await expect(page.locator('html')).not.toHaveClass(/(^| )calm/); expect(errors).toEqual([]);
});
test('réglage système « moins d’animations » respecté', async ({ browser }) => {
  const c = await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:4321' }); const page = await c.newPage(); await page.goto('/'); await expect(page.locator('.c0 h1')).toBeVisible(); await expect(page.locator('.still')).toBeVisible(); await c.close();
});
test('calendriers : fermés au public, ou commande complète', async ({ page }) => {
  await page.goto('/#support'); const g = page.locator('#grow'); if (!process.env.BOUTIQUE) { await expect(g).toHaveCount(0); return; }
  const go = page.locator('#grow-order'); await expect(go).toBeDisabled(); const b = page.locator('.calb'); await b.nth(0).click(); await b.nth(2).click(); await expect(g).toHaveAttribute('data-n', '2'); await go.click();
  await expect(page.locator('#f-subject')).toHaveValue('Calendrier 2027'); await expect(page.locator('#f-message')).toHaveValue(/- Calendrier mural A4\n- Calendrier de bureau A5/); await expect(page.locator('#f-name')).toBeFocused();
  await b.nth(0).click(); await go.click(); await expect(page.locator('#f-message')).not.toHaveValue(/mural A4/);
});
