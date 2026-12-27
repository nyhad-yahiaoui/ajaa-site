import { animate } from 'motion';
import { $, emit, isCalm } from './util';
const sheet = () => $<HTMLDialogElement>('#sheet');
function open(node: Node, label: string) { const s = sheet(); $('.sheet-body', s).replaceChildren(node); s.setAttribute('aria-label', label); s.showModal(); s.scrollTop = 0; if (!isCalm()) animate(s, { opacity: [0, 1], scale: [0.9, 1], y: [40, 0] }, { type: 'spring', stiffness: 300, damping: 26 }); }
export function openPhoto(img: HTMLImageElement) { const d = document.createElement('div'); d.className = 'shot'; const i = new Image(); i.src = img.src; i.alt = img.alt; const p = document.createElement('p'); p.textContent = img.alt; d.append(i, p); open(d, img.alt); }
export function openActivity(id: string, label: string) { open(($(`template[data-sheet=${id}]`) as HTMLTemplateElement).content.cloneNode(true), label); }
export function initSheet() {
  const s = sheet(); $('.sheet-close', s).addEventListener('click', () => s.close());
  s.addEventListener('click', (e) => { if (e.target === s) s.close(); });
  document.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-goto-room]'); if (b) { if (s.open) s.close(); emit('goto', b.dataset.gotoRoom); } });
}
