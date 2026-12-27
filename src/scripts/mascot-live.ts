/** Fait vivre chaque Dari de la page : une seule scène 3D, recopiée dans un petit canevas par apparition. Rien ne tourne hors écran ni en mode calme. */
import { POSES, createStudio, type Mood } from './mascot';
import { isCalm } from './util';
interface One { el: HTMLElement; cv: HTMLCanvasElement; cx: CanvasRenderingContext2D; st: Parameters<ReturnType<typeof createStudio>['rig']['apply']>[1]; seen: boolean; gx: number; gy: number; wave: number; blink: number; next: number; off: number; ready: boolean }
export function bringToLife(els: HTMLElement[]) {
  const studio = createStudio(), { rig } = studio, arm = () => [-0.05, 0.2, -0.3, -0.05]; let px = innerWidth / 2, py = innerHeight / 2, moved = false, last = 0;
  const all: One[] = els.map((el, i) => { const cv = document.createElement('canvas'); el.append(cv); const o: One = { el, cv, cx: cv.getContext('2d')!, st: { l: arm(), r: arm(), tilt: 0, yaw: 0, nod: 0, brow: 0, browTilt: 0 }, seen: false, gx: 0, gy: 0, wave: 0, blink: 0, next: 1.5 + i, off: i * 1.7, ready: false }; el.addEventListener('wave', (e) => { o.wave = (e as CustomEvent<number>).detail; }); return o; });
  const io = new IntersectionObserver((es) => es.forEach((e) => { all.find((o) => o.el === e.target)!.seen = e.isIntersecting; })); els.forEach((e) => io.observe(e));
  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; moved = true; }, { passive: true });
  const frame = (now: number) => {
    requestAnimationFrame(frame); if (isCalm() || document.hidden || now - last < 30) return; const dt = Math.min(0.08, (now - last) / 1000), t = now / 1000; last = now; const k = 1 - Math.exp(-dt * 11);
    for (const o of all) {
      if (!o.seen) continue; const b = o.el.getBoundingClientRect(); if (!b.width || getComputedStyle(o.el).visibility === 'hidden') continue;
      const w = Math.round(b.width * Math.min(devicePixelRatio, 2)), h = Math.round((w * 232) / 200); if (Math.abs(o.cv.width - w) > 3) { o.cv.width = w; o.cv.height = h; } // les sauts étirent un peu l'élément : on ne redimensionne pas pour si peu
      const dx = px - (b.left + b.width / 2), dy = py - (b.top + b.height * 0.32), l = Math.hypot(dx, dy) || 1, m = moved ? Math.min(1, l / 320) : 0; o.gx += ((dx / l) * m - o.gx) * k * 0.55; o.gy += ((-dy / l) * m - o.gy) * k * 0.55;
      if (o.wave > 0) o.wave = Math.max(0, o.wave - dt); if (t > o.next) { o.next = t + (Math.random() < 0.2 ? 0.28 : 2.4 + Math.random() * 3.4); o.blink = 1; } const bl = o.blink > 0 ? Math.sin(o.blink * Math.PI) : 0; o.blink = Math.max(0, o.blink - dt * 6.5);
      const mood = o.el.dataset.mood as Mood; rig.accent.color.set(o.el.style.getPropertyValue('--knob') || '#FFD88F'); rig.apply(POSES[mood], o.st, o.ready ? k : 1, { gx: o.gx, gy: o.gy, blink: bl, t: t + o.off, wave: o.wave, breathe: mood === 'quiet' ? 0.6 : 1 });
      studio.render(o.cv.width, o.cv.height); o.cx.clearRect(0, 0, o.cv.width, o.cv.height); o.cx.drawImage(studio.el, 0, 0); if (!o.ready) { o.ready = true; o.el.classList.add('live'); }
    }
  }; requestAnimationFrame(frame);
}
