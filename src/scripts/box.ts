import { $ } from './util';
/** Fenêtre qui s'ouvre sur les photos d'une activité ou sur une photo agrandie. */
const box = () => $<HTMLDialogElement>('#box');
function open(node: Node, label: string) { const b = box(); $('.box-in', b).replaceChildren(node); b.setAttribute('aria-label', label); b.showModal(); b.scrollTop = 0; }
export const closeBox = () => { if (box().open) box().close(); };
export function openPhoto(img: HTMLImageElement) { const f = document.createElement('figure'), i = new Image(), c = document.createElement('figcaption'); f.className = 'shot'; i.src = img.getAttribute('src')!; i.alt = ''; c.textContent = img.alt; f.append(i, c); open(f, img.alt); }
export function openActivity(id: string) { const a = $(`#a-${id}`).cloneNode(true) as HTMLElement; a.removeAttribute('id'); open(a, $('h3', a).textContent!); }
export function initBox() { const b = box(); $('.box-x', b).addEventListener('click', closeBox); b.addEventListener('click', (e) => { if (e.target === b) closeBox(); }); }
