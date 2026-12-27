import { $, $$, UI, isCalm, root, say, store } from './util';
import { initCrowd } from './crowd';
import { initSpaces } from './spaces';
import { initSheet } from './sheet';
import { initActivities, initAdapt, initCensus, initCommunity, initForm, initGrow, initMix, initSupport, initTimeline } from './sections';

function initNav() {
  const nav = $('#nav'), burger = $('.burger'); const toggle = (o: boolean) => { nav.classList.toggle('open', o); root.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', String(o)); $('span', burger).textContent = o ? UI.close : burger.dataset.t!; };
  burger.dataset.t = $('span', burger).textContent!; burger.addEventListener('click', () => toggle(!nav.classList.contains('open'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); burger.focus(); } }); $$('.menu a[href^="#"]').forEach((a) => a.addEventListener('click', () => toggle(false)));
  let y = scrollY; addEventListener('scroll', () => { const n = scrollY; if (Math.abs(n - y) > 8) { nav.classList.toggle('up', n > y && n > 300 && !nav.classList.contains('open')); y = n; } }, { passive: true });
  // Changer de langue sans perdre sa place
  $$<HTMLAnchorElement>('[data-lang]').forEach((a) => a.addEventListener('click', () => { const h = document.body.dataset.place; const b = a.getAttribute('href')!; if (h && h !== 'home') a.href = b.split('#')[0] + '#' + h; }));
  const calm = $('.calm-btn'); const show = () => calm.setAttribute('aria-pressed', String(isCalm())); show();
  calm.addEventListener('click', () => { const o = !isCalm(), at = document.body.dataset.place; root.classList.toggle('calm', o); store.set('ajaa-calm', o ? '1' : '0'); show(); say(o ? UI.calmOn : UI.calmOff); if (at && at !== 'home') $('#' + at).scrollIntoView({ behavior: 'instant' as ScrollBehavior }); });
}
function initPlaces() {
  const els = $$('[data-room],[data-group]'); let last = ''; let ticking = false;
  const read = () => { ticking = false; const m = innerHeight * 0.5; let hit: HTMLElement | null = null; for (const e of els) { const b = e.getBoundingClientRect(); if (b.top <= m && b.bottom > m) hit = e; } if (!hit) return; const p = hit.dataset.group ?? hit.dataset.room!; if (p === last) return; last = p; document.body.dataset.tone = p; const sec = hit.closest<HTMLElement>('section,footer')!.id; document.body.dataset.place = sec; $$('.menu a[href^="#"]').forEach((a) => (a.getAttribute('href') === '#' + (sec === 'census' ? 'autism' : sec) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(read); } }, { passive: true }); read();
}
initNav(); initCrowd('#crowd', true); initCrowd('#crowd2', false); initTimeline(); initSheet(); initSpaces(); initActivities(); initCommunity(); initMix(); initAdapt(); initCensus(); initSupport(); initGrow(); initForm(); initPlaces();
document.fonts?.ready.then(() => { if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' as ScrollBehavior }); });
