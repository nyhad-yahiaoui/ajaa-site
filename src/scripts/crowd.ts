/** La foule : des silhouettes simples, toutes différentes. Au fil du défilement, 23 d'entre elles se rassemblent, puis deviennent les trois pièces du logo. */
import { LOGO_COLORS, LOGO_PATHS } from '../data/logo';
import { $, $$, clamp, isCalm, mix, smooth, whileVisible } from './util';
type Piece = keyof typeof LOGO_PATHS;
const COLORS = ['#8B86CC', '#EE6FAE', '#86D3A8', '#9A86CB', '#97D66F', '#F37D66', '#7ACFB8', '#F6B13F', '#DD72BA', '#F29D6B', '#74B8E8'];
const PIECES: Piece[] = ['green', 'orange', 'blue'], DIR: Record<Piece, [number, number]> = { blue: [0, -1], orange: [1, 0.35], green: [-1, 0.35] };
const PEOPLE = 23, LW = 830, LH = 613;
const rnd = (n: number) => { const x = Math.sin(n * 91.7 + 3) * 43758.5453; return x - Math.floor(x); };
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a: string, b: string, t: number) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], t)))})`; };

let mouseX = -999;
addEventListener('pointermove', (e) => { mouseX = e.clientX; }, { passive: true });
document.addEventListener('pointerleave', () => { mouseX = -999; });

/** Une silhouette : tête ronde, corps arrondi. sep → 0 : la tête rentre dans le corps, qui devient une bande. */
function figure(g: CanvasRenderingContext2D, x: number, base: number, w: number, h: number, color: string, sep: number) {
  const r = w / 2, hr = r * 1.02 * sep, top = base - h, body = sep < 0.02 ? top : Math.min(base, top + hr * 2 + w * 0.16 * sep);
  g.fillStyle = color; g.beginPath(); g.roundRect(x - r, body, w, base - body + 2, [r * sep, r * sep, 0, 0]); g.fill();
  if (sep > 0.02) { g.beginPath(); g.arc(x, top + hr, hr, 0, 7); g.fill(); }
}

export function initCrowd(sel: string, story: boolean) {
  const cv = $<HTMLCanvasElement>(sel), g = cv.getContext('2d')!; const paths = Object.fromEntries(PIECES.map((k) => [k, new Path2D(LOGO_PATHS[k])])) as Record<Piece, Path2D>;
  let W = 0, H = 0, N = 0, first = 0, p = 0; let F: { h: number; c: string; near: number; ph: number }[] = [];
  const caps = story ? ['.c0', '.c1', '.c2', '.trio'].map((s) => $(s)) : [];
  let room = { hero: 1e4, people: 1e4, logoTop: 0, logoBottom: 1e4 }; // la place laissée libre par les textes
  const size = () => {
    const d = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    if (story) { const b = (e: HTMLElement) => e.offsetTop + e.offsetHeight; room = { hero: H - b(caps[0]) - 14, people: H * 0.88 - b(caps[1]) - 14, logoTop: b(caps[2]) + 22, logoBottom: caps[3].offsetTop - 18 }; }
    const n = Math.max(PEOPLE, Math.round(W / 38)); if (n !== N) { N = n; first = Math.floor((N - PEOPLE) / 2); F = Array.from({ length: N }, (_, i) => ({ h: 0.38 + 0.62 * rnd(i), c: COLORS[(i * 4 + Math.floor(rnd(i + 50) * 3)) % COLORS.length], near: 0, ph: rnd(i + 9) * 6 })); }
  };
  new ResizeObserver(size).observe(cv); size(); document.fonts?.ready.then(size);
  const lift: Record<Piece, number> = { blue: 0, orange: 0, green: 0 }; let hover: Piece | null = null;
  if (story) $$<HTMLButtonElement>('.trio button').forEach((b) => {
    const k = b.dataset.piece as Piece, sel = () => { $('.trio').dataset.on = k; $$('.trio button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
    b.addEventListener('pointerenter', () => { hover = k; }); b.addEventListener('focus', () => { hover = k; }); b.addEventListener('click', () => { hover = k; sel(); });
    for (const e of ['pointerleave', 'blur']) b.addEventListener(e, () => { hover = null; });
  });
  const cap = (el: HTMLElement, v: number, y: number) => { el.style.opacity = String(v); el.style.transform = `translateY(${y}px)`; el.style.visibility = v < 0.02 ? 'hidden' : 'visible'; };
  const sec = cv.closest('section'); let t0 = 0;
  whileVisible(cv, (now) => {
    t0 ||= now; const calm = isCalm(), T = calm ? 0 : (now - t0) / 1000; let target = 0;
    if (story && !calm) { const b = sec!.getBoundingClientRect(); target = clamp(-b.top / (b.height - innerHeight)) * 3; }
    p = calm || Math.abs(target - p) < 0.0005 ? target : p + (target - p) * 0.13;
    g.clearRect(0, 0, W, H);
    const gather = smooth((p - 0.25) / 0.75), build = smooth((p - 1.35) / 0.8), small = W < 760, slot = W / N;
    const ly = Math.max(H * (small ? 0.3 : 0.33), room.logoTop), lw = Math.min(W * (small ? 0.8 : 0.42), (Math.min(H * (small ? 0.34 : 0.4), room.logoBottom - ly) * LW) / LH), lh = (lw * LH) / LW, lx = (W - lw) / 2, tall = Math.min(H * (story ? (small ? 0.32 : 0.37) : small ? 0.26 : 0.32), mix(room.hero, room.people / 1.12, gather)), s23 = Math.min(slot * 1.35, (W - 40) / PEOPLE);
    if (story) {
      if (calm) caps.forEach((c) => { c.style.cssText = ''; });
      else { cap(caps[0], 1 - smooth(p / 0.35), -p * 120); cap(caps[1], smooth((p - 0.75) / 0.25) * (1 - smooth((p - 1.35) / 0.25)), mix(40, -40, clamp((p - 0.75) / 0.85))); const a = smooth((p - 1.95) / 0.3), b = smooth((p - 2.35) / 0.3); cap(caps[2], a, 40 - 40 * a); cap(caps[3], b, 20 - 20 * b); }
    }
    const intro = calm ? 1.5 : T / 1.6, left = cv.getBoundingClientRect().left;
    const draw = (i: number, color: string | null, sep: number) => {
      const f = F[i], inside = i >= first && i < first + PEOPLE, j = i - first, x0 = slot * (i + 0.5);
      const near = p < 1.6 && !calm ? Math.exp(-(((mouseX - left - x0) / (slot * 3.2)) ** 2)) : 0; f.near += (near - f.near) * 0.09;
      const rise = story ? smooth(intro * 1.5 - Math.abs(i / N - 0.5)) : 1;
      let h = tall * f.h * (1 + f.near * 0.32) * (1 + 0.022 * Math.sin(T * 1.1 + f.ph)) * rise, x = x0, w = slot * 0.72, base = H;
      if (inside) {
        x = mix(x0, W / 2 + (j - 11) * s23, gather); w = mix(w, s23 * 0.7, gather); h *= 1 + 0.12 * gather; base = mix(H, H * 0.88, gather);
        const cw = lw / PEOPLE; x = mix(x, lx + cw * (j + 0.5), build); w = mix(w, cw + 1, build); base = mix(base, ly + lh, build); h = mix(h, lh, build);
      } else h *= 1 - gather;
      if (h > 1) figure(g, x, base, w, h, color ?? f.c, sep);
    };
    if (build < 1) {
      const u = 1 - smooth((build - 0.25) / 0.5);
      if (u > 0) { g.globalAlpha = u; for (let i = 0; i < N; i++) draw(i, null, 1 - build); g.globalAlpha = 1; }
      if (build > 0.2) for (const k of PIECES) {
        g.save(); g.translate(lx, ly); g.scale(lw / LW, lh / LH); g.clip(paths[k]); g.scale(LW / lw, LH / lh); g.translate(-lx, -ly); g.globalAlpha = smooth((build - 0.2) / 0.3);
        const t = smooth((build - 0.55) / 0.42); for (let i = first; i < first + PEOPLE; i++) draw(i, blend(F[i].c, LOGO_COLORS[k], t), 1 - build); g.restore();
      }
    } else {
      const most = Math.max(...PIECES.map((k) => lift[k]));
      for (const k of PIECES) {
        lift[k] += ((hover === k ? 1 : 0) - lift[k]) * 0.12; const q = lift[k] * 24 + smooth((p - 2.2) / 0.5) * (1 - smooth((p - 2.55) / 0.4)) * 30;
        g.save(); g.globalAlpha = hover && hover !== k ? 1 - 0.6 * most : 1; g.translate(lx + DIR[k][0] * q, ly + DIR[k][1] * q); g.scale(lw / LW, lh / LH); g.fillStyle = LOGO_COLORS[k]; g.fill(paths[k]); g.restore();
      }
    }
  });
}
