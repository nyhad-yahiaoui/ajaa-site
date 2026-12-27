import { $, json } from './util';
export function initContact() {
  const UI = json('ui-form'), T = UI.form, form = $<HTMLFormElement>('#form'), msg = $('.form-msg'), sent = $('#sent'); const F = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  // Arrivée depuis « Nous soutenir » : sujet choisi, commande déjà écrite
  const q = new URLSearchParams(location.search), way = q.get('sujet'), opt = way && form.querySelector<HTMLOptionElement>(`option[data-k="${CSS.escape(way)}"]`);
  if (opt) { $<HTMLSelectElement>('#f-subject').value = opt.value; $('#con-hint').textContent = UI.topic; const picks = (q.get('choix') ?? '').split(' ').map((i) => UI.cals[i]).filter(Boolean); if (picks.length) { F('message').value = `${UI.msg}\n${picks.map((p: string) => '- ' + p).join('\n')}\n`; $('#con-hint').textContent = UI.order; } }
  const rules: [string, string, (v: string) => boolean][] = [['name', T.errName, (v) => v.trim().length > 1], ['email', T.errEmail, (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())], ['message', T.errMessage, (v) => v.trim().length >= 10]];
  const check = ([n, e, ok]: (typeof rules)[0]) => { const v = ok(F(n).value); F(n).setAttribute('aria-invalid', String(!v)); $(`#e-${n}`).textContent = v ? '' : e; return v; };
  rules.forEach((r) => F(r[0]).addEventListener('input', () => { if (F(r[0]).getAttribute('aria-invalid') === 'true') check(r); }));
  $('#again').addEventListener('click', () => { sent.hidden = true; form.hidden = false; F('name').focus(); });
  form.addEventListener('submit', async (e) => { e.preventDefault(); msg.textContent = ''; const bad = rules.filter((r) => !check(r)); if (bad.length) { F(bad[0][0]).focus(); return; }
    const b = $<HTMLButtonElement>('[type=submit]', form), l = $('.btn-a', b); b.disabled = true; b.classList.add('busy'); l.textContent = T.sending; const data = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
    try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data }); if (!r.ok) throw new Error(String(r.status)); form.reset(); $('#con-hint').textContent = ''; form.hidden = true; sent.hidden = false; sent.focus(); }
    catch { const p = document.createElement('p'), a = document.createElement('a'); p.textContent = T.fail; a.className = 'ln'; a.textContent = T.mail; a.href = `mailto:${UI.email}?subject=${encodeURIComponent(F('subject').value)}&body=${encodeURIComponent(`${F('message').value}\n\n${F('name').value}\n${F('email').value}\n${F('phone').value}`)}`; msg.replaceChildren(p, a); }
    b.disabled = false; b.classList.remove('busy'); l.textContent = T.send; });
}
