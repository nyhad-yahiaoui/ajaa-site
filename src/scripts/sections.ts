import { $, $$, UI, emit, isCalm, nudge, rtl, whileVisible } from './util';

/** L'histoire : l'étape au milieu de l'écran s'allume, et les silhouettes changent avec elle. */
export function initTimeline() {
  const tl = $('#tl'), li = $$('.tl-list li'), F = $$('.tl-stage .fg'), H = F.map((f) => f.dataset.h!.split(',')); let cur = 0;
  whileVisible(tl, () => {
    const m = innerHeight * (innerWidth < 900 ? 0.68 : 0.5); let n = 0; li.forEach((l, i) => { if (l.getBoundingClientRect().top < m) n = i; }); if (n === cur) return; cur = n;
    tl.dataset.n = String(n); li.forEach((l, i) => l.classList.toggle('on', i === n)); F.forEach((f, i) => f.style.setProperty('--h', H[i][n]));
  });
}
export function initActivities() {
  const R = $$('.row'); const open = (r: HTMLElement | null) => R.forEach((x) => { x.classList.toggle('on', x === r); $('button', x).setAttribute('aria-expanded', String(x === r)); });
  R.forEach((r) => $('button', r).addEventListener('click', () => open(r.classList.contains('on') ? null : r)));
  $$('[data-goto-room]').forEach((b) => b.addEventListener('click', () => emit('goto', b.dataset.gotoRoom)));
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => { const f = b.dataset.filter!; $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); open(null); R.forEach((r) => { const was = r.hidden; r.hidden = f !== 'all' && !r.dataset.programs!.split(' ').includes(f); if (was && !r.hidden) nudge(r, [{ opacity: 0 }, { opacity: 1 }]); }); }));
}
export function initCommunity() { const q = $$('#voices blockquote'); let i = 0; $('[data-voice]').addEventListener('click', () => { q[i].classList.remove('on'); i = (i + 1) % q.length; q[i].classList.add('on'); $('#live').textContent = q[i].textContent; }); }
/** Le profil sensoriel : six silhouettes, chacune à la hauteur de ce qui est ressenti. */
export function initMix() {
  const S = $$<HTMLInputElement>('[data-sense]');
  const show = (s: HTMLInputElement) => { const v = +s.value, o = UI.senses[s.dataset.sense!], t = v < 34 ? o.low : v > 66 ? o.high : o.mid; $(`#d-${s.dataset.sense}`).textContent = t; s.setAttribute('aria-valuetext', t); s.style.setProperty('--v', v + '%'); $(`[data-f=${s.dataset.sense}]`).style.setProperty('--h', (1.7 + v * 0.055).toFixed(2)); };
  S.forEach((s) => { show(s); s.addEventListener('input', () => show(s)); });
  $('#shuffle').addEventListener('click', () => S.forEach((s) => { s.value = String(Math.round(Math.random() * 100)); show(s); }));
}
export function initAdapt() {
  const a = $('#adapt'), B = $$('[data-fix]');
  B.forEach((b) => b.addEventListener('click', () => { const o = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(o)); a.classList.toggle('has-' + b.dataset.fix, o); const n = B.filter((x) => x.getAttribute('aria-checked') === 'true').length; a.dataset.n = String(n); $('.adapt-state').textContent = UI.roomStates[n]; }));
}
export function initCensus() {
  const w = $('#waffle'); $$('.legend li', w).forEach((l) => { const f = (o: boolean) => { w.classList.toggle('focus', o); $$('.w', w).forEach((p) => p.classList.toggle('hi', o && p.dataset.k === l.dataset.k)); }; l.addEventListener('pointerenter', () => f(true)); l.addEventListener('pointerleave', () => f(false)); });
  const T = $$('[role=tab]'); const sel = (i: number, focus = false) => T.forEach((t, j) => { const o = i === j; t.setAttribute('aria-selected', String(o)); t.tabIndex = o ? 0 : -1; const p = $('#' + t.getAttribute('aria-controls')); p.hidden = !o; if (o) { if (focus) t.focus(); $$('.bar', p).forEach((b) => nudge(b, [{ width: '0' }, {}], 800)); } });
  T.forEach((t, i) => { t.addEventListener('click', () => sel(i)); t.addEventListener('keydown', (e) => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); sel((i + (rtl ? -k : k) + T.length) % T.length, true); } }); });
}
/** Il manque quelqu'un : choisir une façon d'aider remplit la place vide et prépare le sujet du message. */
export function initSupport() {
  const gap = $('#gap'), W = $$('[data-way]');
  W.forEach((b) => b.addEventListener('click', () => { W.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); gap.style.setProperty('--c', b.style.getPropertyValue('--c')); gap.classList.add('here'); $('.sup-state').textContent = UI.placed; $<HTMLSelectElement>('#f-subject').value = b.dataset.subject!; $('.cal').hidden = b.dataset.way !== 'calendar'; }));
}
export function initForm() {
  const form = $<HTMLFormElement>('#form'), msg = $('.form-msg'), T = UI.form; const F = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  const rules: [string, string, (v: string) => boolean][] = [['name', T.errName, (v) => v.trim().length > 1], ['email', T.errEmail, (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())], ['message', T.errMessage, (v) => v.trim().length >= 10]];
  const check = ([n, e, ok]: (typeof rules)[0]) => { const v = ok(F(n).value); F(n).setAttribute('aria-invalid', String(!v)); $(`#e-${n}`).textContent = v ? '' : e; return v; };
  rules.forEach((r) => F(r[0]).addEventListener('input', () => { if (F(r[0]).getAttribute('aria-invalid') === 'true') check(r); }));
  form.addEventListener('submit', async (e) => { e.preventDefault(); msg.textContent = ''; const bad = rules.filter((r) => !check(r)); if (bad.length) { F(bad[0][0]).focus(); return; }
    const b = $<HTMLButtonElement>('[type=submit]', form); b.disabled = true; b.textContent = T.sending; const data = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
    try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data }); if (!r.ok) throw new Error(String(r.status)); msg.textContent = T.ok; form.reset(); }
    catch { const p = document.createElement('p'), a = document.createElement('a'); p.textContent = T.fail; a.className = 'btn'; a.textContent = T.mail; a.href = `mailto:${UI.email}?subject=${encodeURIComponent(F('subject').value)}&body=${encodeURIComponent(`${F('message').value}\n\n${F('name').value}\n${F('email').value}\n${F('phone').value}`)}`; msg.replaceChildren(p, a); }
    b.disabled = false; b.textContent = T.send; });
}
export function initGrow() {
  const g = document.querySelector<HTMLElement>('#grow'); if (!g) return; // section absente tant que la vente n'est pas ouverte
  const B = $$('.calb', g), go = $<HTMLButtonElement>('#grow-order'), out = $('.grow-state', g), G = UI.grow;
  B.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); const n = B.filter((x) => x.getAttribute('aria-pressed') === 'true').length; g.dataset.n = String(n); go.disabled = !n; out.textContent = [G.none, G.one, G.two, G.three][Math.min(n, 3)]; }));
  go.addEventListener('click', () => { const pick = B.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => '- ' + x.dataset.cal).join('\n'); const m = $<HTMLTextAreaElement>('#f-message'); $<HTMLSelectElement>('#f-subject').value = g.dataset.subject!; const kept = m.dataset.order && m.value.startsWith(m.dataset.order) ? m.value.slice(m.dataset.order.length) : m.value ? '\n\n' + m.value : '\n'; const order = `${g.dataset.msg}\n${pick}`; m.value = order + kept; m.dataset.order = order; $('#form').scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' }); $('#f-name').focus({ preventScroll: true }); });
}
