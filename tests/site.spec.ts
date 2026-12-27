import { expect, test, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
});
const quiet = (p: Page) => p.addInitScript(() => sessionStorage.setItem('ajaa-intro', '1'));
const NAME = 'Association des Jeunes et Adultes Autistes (AJAA)';

for (const [path, lang, dir] of [['/', 'fr', 'ltr'], ['/ar/', 'ar', 'rtl'], ['/en/', 'en', 'ltr']] as const) {
  test(`${lang} : langue, sens, nom officiel, images, liens`, async ({ page }) => {
    await quiet(page); await page.goto(path);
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
    const c = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, baseURL: 'http://localhost:4321' }); const page = await c.newPage(); await quiet(page); await page.goto(path); await page.waitForTimeout(500);
    expect(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])).toEqual([360, 360]); await c.close();
  });
}
test('ouverture : jouée une fois, puis passée', async ({ page }) => {
  await page.goto('/'); await expect(page.locator('html')).toHaveClass(/intro/);
  await expect(page.locator('html')).not.toHaveClass(/intro/, { timeout: 12_000 }); await expect(page.locator('.hero-text')).toBeVisible();
  await page.waitForFunction(() => sessionStorage.getItem('ajaa-intro') === '1', undefined, { timeout: 12_000 });
  await page.reload(); await expect(page.locator('html')).not.toHaveClass(/intro/); expect(errors).toEqual([]);
});
test('ouverture : bouton passer et bouton revoir', async ({ page }) => {
  await page.goto('/'); await page.locator('.skip-intro').click(); await expect(page.locator('.key-blue')).toBeVisible();
  await page.locator('.replay').click(); await expect(page.locator('.skip-intro')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('.skip-intro')).toBeHidden();
});
test('les trois pièces et la maison livrent leur sens', async ({ page }) => {
  await quiet(page); await page.goto('/');
  for (const k of ['blue', 'orange', 'green', 'house']) { await page.locator(`.key-${k}`).click(); await expect(page.locator(`.key-${k}`)).toHaveAttribute('aria-pressed', 'true'); }
});
test('le site parle de la maison, sans architecture', async ({ page }) => {
  for (const [p, re] of [['/', /architect|axonom|mémoire de|m²|relevé|dari/i], ['/en/', /architect|axonom|thesis|m²|surveyed|dari/i], ['/ar/', /العمارة والر|أكسونومتري|المذكّرة|م²/]] as const) { await page.goto(p); expect(await page.evaluate(() => document.body.innerText)).not.toMatch(re); }
});
test('aujourd’hui : une pièce par personne, dans les trois langues', async ({ page }) => {
  for (const p of ['/', '/ar/', '/en/']) { await page.goto(p); const n = page.locator('.td-board'); for (const [i, c] of [28, 28, 37].entries()) await expect(n.nth(i).locator('path')).toHaveCount(c); await expect(page.locator('#today h2')).toContainText('56'); for (const x of ['15', '37']) await expect(page.locator('#today .lead')).toContainText(x); expect(await page.locator('main').textContent()).not.toMatch(/\{\w+\}/); }
});
test('la barre du haut revient, même si l’on descend pendant l’ouverture', async ({ page }) => {
  await page.goto('/'); for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(80); } await expect(page.locator('.calm-btn')).not.toBeInViewport(); await page.waitForTimeout(6000);
  await page.mouse.wheel(0, -120); await expect(page.locator('.calm-btn')).toBeInViewport({ ratio: 1 }); await expect(page.locator('.nav')).toHaveCSS('opacity', '1');
});
for (const [m, tol] of [['axo', 60], ['plan', 40]] as const) test(`la mascotte marche jusqu’à la pièce choisie (${m})`, async ({ page }) => {
  await page.goto('/'); expect(await page.evaluate(() => document.body.innerText)).not.toMatch(/\bAja\b/); await page.locator('#expo').scrollIntoViewIfNeeded();
  await page.locator(`.modes [data-mode=${m}]`).click(); const w = page.locator(`.v-${m} .walker`); await expect(w).toBeVisible(); const h = (await w.boundingBox())!.height; expect(h).toBeGreaterThan(14); expect(h).toBeLessThan(70);
  for (const r of ['kitchen', 'fine']) { await page.locator(`[data-pick=${r}]`).click(); await expect.poll(() => page.evaluate(([m, r]) => { const c = (e: Element) => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }; const a = c(document.querySelector(`.v-${m} .walker ellipse`)!), b = c(document.querySelector(`.v-${m} [data-room-id=${r}]`)!); return Math.hypot(a[0] - b[0], a[1] - b[1]); }, [m, r]), { timeout: 9000 }).toBeLessThan(tol); }
  await expect(async () => { await page.mouse.wheel(0, -60); await expect(page.locator('.nav')).not.toHaveClass(/\bup\b/, { timeout: 400 }); await page.waitForTimeout(400); await expect(page.locator('.calm-btn')).toBeInViewport({ timeout: 400 }); }).toPass({ timeout: 6000 }); // la barre du haut revient quand on remonte
  await page.locator('.calm-btn').click(); const t = await w.getAttribute('transform'); await page.waitForTimeout(2500); expect(await w.getAttribute('transform')).toBe(t);
});
test('avant / après règle toute la pièce', async ({ page }) => {
  await page.goto('/'); await page.locator('[data-all="1"]').click(); await expect(page.locator('#adapt')).toHaveAttribute('data-n', '4'); await expect(page.locator('[data-all="1"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-all="0"]').click(); await expect(page.locator('#adapt')).toHaveAttribute('data-n', '0');
});
test('changer de langue garde la place', async ({ page }) => {
  await quiet(page); await page.goto('/#support'); await expect(page.locator('body')).toHaveAttribute('data-place', 'support');
  await page.mouse.wheel(0, -60); await page.locator('[data-lang=ar]').first().click(); await expect(page).toHaveURL(/\/ar\/#support/); await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
test('menu mobile', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, baseURL: 'http://localhost:4321' }); const page = await c.newPage(); await quiet(page); await page.goto('/');
  const b = page.locator('.burger'); await b.tap(); await expect(b).toHaveAttribute('aria-expanded', 'true'); await page.locator('.menu a[href="#activities"]').tap(); await expect(b).toHaveAttribute('aria-expanded', 'false'); await expect(page.locator('body')).toHaveAttribute('data-place', 'activities'); await c.close();
});
test('maison : maquette, dessin, plan et chaque pièce', async ({ page }) => {
  await quiet(page); await page.goto('/#spaces'); await expect(page.locator('.v-model')).toHaveClass(/ready/, { timeout: 15_000 });
  const picks = page.locator('[data-pick]'); const n = await picks.count(); expect(n).toBeGreaterThan(8);
  for (let i = 0; i < n; i++) { const id = await picks.nth(i).getAttribute('data-pick'); await picks.nth(i).click(); await expect(page.locator(`[data-panel=${id}]`)).toBeVisible(); await expect(page.locator('[data-panel]:visible')).toHaveCount(1); }
  for (const m of ['axo', 'plan']) { await page.locator(`.modes [data-mode=${m}]`).click(); await expect(page.locator('#expo')).toHaveAttribute('data-mode', m); const h = page.locator('.hot[data-room-id=sensory]:visible').first(); await h.focus(); await page.keyboard.press('Enter'); await expect(page.locator('[data-panel=sensory]')).toBeVisible(); await page.locator('[data-pick=kitchen]').click().catch(() => {}); }
  expect(errors).toEqual([]);
});
test('activités : filtres et fiches', async ({ page }) => {
  await quiet(page); await page.goto('/#activities'); const all = await page.locator('[data-open]:visible').count(); expect(all).toBe(10);
  await page.locator('[data-filter]').nth(2).click(); await expect.poll(() => page.locator('[data-open]:visible').count()).toBeLessThan(all); await page.locator('[data-filter]').first().click();
  for (let i = 0; i < all; i++) { await page.locator('[data-open]').nth(i).click(); await expect(page.locator('#sheet')).toBeVisible(); await expect(page.locator('.sheet-body')).not.toBeEmpty(); await page.keyboard.press('Escape'); await expect(page.locator('#sheet')).toBeHidden(); }
});
test('autisme : profil sensoriel, pièce adaptable, recensement', async ({ page }) => {
  await quiet(page); await page.goto('/#autism'); const s = page.locator('[data-sense]').first(); const d = await page.locator('#blob').getAttribute('d'); await s.fill('5'); await expect.poll(() => page.locator('#blob').getAttribute('d')).not.toBe(d); await page.locator('#shuffle').click();
  for (const b of await page.locator('[data-fix]').all()) { await b.click(); await expect(b).toHaveAttribute('aria-checked', 'true'); }
  await expect(page.locator('#adapt')).toHaveAttribute('data-n', '4'); await expect(page.locator('.person .p-joy')).toHaveCSS('opacity', '1');
  await page.locator('[role=tab]').first().focus(); await page.keyboard.press('ArrowRight'); await expect(page.locator('[role=tab]').nth(1)).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('[role=tabpanel]').nth(1)).toBeVisible();
});
test('soutenir : chaque pièce prépare le sujet du message', async ({ page }) => {
  await quiet(page); await page.goto('/#support');
  for (const w of await page.locator('[data-way]').all()) { await w.click(); await expect(page.locator('#f-subject')).toHaveValue((await w.getAttribute('data-subject'))!); }
});
test('contact : erreurs, envoi, secours par e-mail', async ({ page }) => {
  await quiet(page); await page.goto('/#contact'); const send = page.locator('#form [type=submit]'); await send.click(); await expect(page.locator('#e-name')).not.toBeEmpty(); await expect(page.locator('#f-name')).toBeFocused();
  const fill = async () => { await page.fill('#f-name', 'Personne Test'); await page.fill('#f-email', 'test@example.org'); await page.fill('#f-message', 'Bonjour, ceci est un essai.'); };
  let body = ''; let code = 200; await page.route('**/', (r) => { if (r.request().method() !== 'POST') return r.continue(); body = r.request().postData() ?? ''; return r.fulfill({ status: code, body: 'ok' }); });
  await fill(); await send.click(); await expect(page.locator('.form-msg')).not.toBeEmpty(); expect(body).toContain('form-name=contact'); await expect(page.locator('#f-name')).toHaveValue('');
  code = 500; await fill(); await send.click(); await expect(page.locator('.form-msg a')).toHaveAttribute('href', /^mailto:ajaabejaia\.contact@gmail\.com\?subject=/);
});
test('mode calme : mémorisé, sans animation', async ({ page }) => {
  await quiet(page); await page.goto('/'); await page.locator('.calm-btn').click(); await expect(page.locator('html')).toHaveClass(/calm/); await page.reload(); await expect(page.locator('html')).toHaveClass(/calm/); await expect(page.locator('#tl')).toHaveClass(/stack/); await page.locator('.calm-btn').click(); await expect(page.locator('html')).not.toHaveClass(/(^| )calm/); expect(errors).toEqual([]);
});
test('réglage système « moins d’animations » respecté', async ({ browser }) => {
  const c = await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:4321' }); const page = await c.newPage(); await page.goto('/'); await expect(page.locator('.hero-text')).toBeVisible(); await expect(page.locator('html')).not.toHaveClass(/intro/); await c.close();
});
test('calendriers : fermés au public, ou commande complète', async ({ page }) => {
  await quiet(page); await page.goto('/#support'); const g = page.locator('#grow'); if (!process.env.BOUTIQUE) { await expect(g).toHaveCount(0); return; } await expect(page.locator('.calb img')).toHaveCount(3);
  const go = page.locator('#grow-order'); await expect(go).toBeDisabled(); const b = page.locator('.calb'); await b.nth(0).click(); await b.nth(2).click(); await expect(g).toHaveAttribute('data-n', '2'); await go.click();
  await expect(page.locator('#f-subject')).toHaveValue('Calendrier 2027'); await expect(page.locator('#f-message')).toHaveValue(/- Calendrier mural A4\n- Calendrier de bureau A5/); await expect(page.locator('#f-name')).toBeFocused();
  await b.nth(0).click(); await go.click(); await expect(page.locator('#f-message')).not.toHaveValue(/mural A4/);
});
