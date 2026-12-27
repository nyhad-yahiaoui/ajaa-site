import { $, $$, isCalm, json, press, remember, root, say } from './util';
const UI = json('ui'); const page = document.body.dataset.page!;

/* Barre de navigation : le tenon se place sous la page en cours et suit le pointeur. */
function initNav() {
  const menu = $('#menu'), ten = $('.tenon', menu) as unknown as SVGElement, cur = $('.menu [aria-current]') as HTMLElement | null, burger = $('.burger'), top = $('#top');
  const put = (a: HTMLElement | null) => { ten.classList.toggle('on', !!a); if (a) ten.style.setProperty('--x', `${a.offsetLeft + a.offsetWidth / 2}px`); };
  const home = () => put(cur); home(); document.fonts?.ready.then(() => { home(); setTimeout(() => { home(); requestAnimationFrame(() => ten.classList.add('go')); }, 300); }); addEventListener('resize', home);
  $$('.menu a').forEach((a) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') put(a); }); a.addEventListener('focus', () => put(a)); }); menu.addEventListener('pointerleave', home); menu.addEventListener('focusout', home);
  const open = (o: boolean) => { top.classList.toggle('open', o); root.classList.toggle('locked', o); burger.setAttribute('aria-expanded', String(o)); $('span', burger).textContent = o ? UI.close : UI.menu; $('#main').inert = o; };
  burger.addEventListener('click', () => open(!top.classList.contains('open'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('open')) { open(false); burger.focus(); } });
  matchMedia('(min-width: 1121px)').addEventListener('change', () => open(false)); $$('.menu a').forEach((a) => a.addEventListener('click', () => open(false)));
  const calm = $('.calm-btn'), show = () => calm.setAttribute('aria-pressed', String(isCalm())); show();
  calm.addEventListener('click', () => { const o = root.classList.toggle('calm'); root.classList.remove('intro'); remember('ajaa-calm', o ? '1' : '0'); show(); say(o ? UI.calmOn : UI.calmOff); document.dispatchEvent(new Event('ajaa:calm')); });
}
initNav();

const axo = document.querySelector<SVGSVGElement>('svg.axo');
if (axo) import('./house').then((m) => m.initHouse(axo));
if (page === 'home') {
  import('./tale').then((m) => m.initTale());
  const B = $$('[data-do]'), F = $$('[data-shot]'); const show = (b: HTMLElement) => { press(B, b); F.forEach((f) => f.classList.toggle('on', f.dataset.shot === b.dataset.do)); };
  B.forEach((b) => { b.addEventListener('click', () => show(b)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(b); }); });
}
if (page === 'maison') {
  import('./box').then((m) => { m.initBox(); $$('[data-open]').forEach((b) => b.addEventListener('click', () => m.openActivity(b.dataset.open!))); });
  const L = $$('[data-light]'); L.forEach((b) => b.addEventListener('click', () => { press(L, b); $('#light').classList.toggle('night', b.dataset.light === '1'); }));
  const F = $$('[data-filter]'); F.forEach((b) => b.addEventListener('click', () => { press(F, b); const f = b.dataset.filter!; $$('.mosaic > li').forEach((l) => { l.hidden = f !== 'all' && !l.dataset.programs!.split(' ').includes(f); }); }));
}
if (page === 'comprendre') import('./senses').then((m) => m.initSenses());
if (document.querySelector('#grow')) {
  const T = json('ui-grow'), B = $$('.calb'), go = $<HTMLButtonElement>('#grow-order'), out = $('.grow-state'); const chosen = () => B.filter((b) => b.getAttribute('aria-pressed') === 'true');
  const sync = () => { const n = chosen().length; go.disabled = !n; out.textContent = T[Math.min(n, 3)]; $('#grow').dataset.n = String(Math.min(n, 3)); }; sync(); B.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); sync(); }));
  go.addEventListener('click', () => { location.href = go.dataset.href + chosen().map((b) => b.dataset.id).join('+'); });
}
if (page === 'contact') import('./contact').then((m) => m.initContact());
