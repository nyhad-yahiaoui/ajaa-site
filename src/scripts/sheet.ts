import { $ } from './util';
const sheet = () => $<HTMLDialogElement>('#sheet');
/** Agrandit une photo dans une fenêtre. */
export function openPhoto(img: HTMLImageElement) { const s = sheet(), i = new Image(), p = document.createElement('p'); i.src = img.src; i.alt = img.alt; p.textContent = img.alt; $('.sheet-body', s).replaceChildren(i, p); s.setAttribute('aria-label', img.alt); s.showModal(); }
export function initSheet() { const s = sheet(); $('.sheet-close', s).addEventListener('click', () => s.close()); s.addEventListener('click', (e) => { if (e.target === s) s.close(); }); }
