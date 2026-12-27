/** Dari en 3D : un corps humain, une tête en pièce de puzzle, tout en bleu doux. Une seule scène sert à toutes les apparitions de la page. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export type Mood = 'calm' | 'happy' | 'joy' | 'oh' | 'curious' | 'quiet' | 'phones' | 'stress';
type Arm = [rx: number, rz: number, ex: number, ez: number]; // épaule (avant, côté), coude (avant, côté)
interface Pose { l: Arm; r: Arm; tilt: number; yaw: number; nod: number; brow: number; browTilt: number; eyes: 'open' | 'shut' | 'joy'; mouth: string; phones: boolean }
const REST: Arm = [-0.05, 0.2, -0.3, -0.05];
const base: Pose = { l: REST, r: REST, tilt: 0, yaw: 0, nod: 0, brow: 0, browTilt: 0, eyes: 'open', mouth: 'smile', phones: false };
export const POSES: Record<Mood, Pose> = {
  calm: base,
  happy: { ...base, l: [0, 0.42, -0.35, 0.25], r: [0, 0.42, -0.35, 0.25], tilt: 0.05, brow: 0.02, mouth: 'open' },
  joy: { ...base, l: [-0.45, 2.0, -0.1, 0.45], r: [-0.45, 2.0, -0.1, 0.45], nod: -0.08, brow: 0.05, eyes: 'joy', mouth: 'open' },
  oh: { ...base, l: [-0.5, 0.35, -1.75, -0.35], r: [-0.5, 0.35, -1.75, -0.35], brow: 0.07, mouth: 'oh' },
  curious: { ...base, l: [-0.95, 0.05, -1.75, -0.35], r: REST, tilt: -0.15, yaw: 0.12, brow: 0.04, browTilt: 0.12, mouth: 'side' },
  quiet: { ...base, l: [-0.4, 0.14, -1.0, -0.8], r: [-0.4, 0.14, -1.0, -0.8], nod: 0.07, eyes: 'shut' },
  phones: { ...base, tilt: 0.06, phones: true },
  stress: { ...base, l: [-0.3, 1.8, -0.2, 0.75], r: [-0.3, 1.8, -0.2, 0.75], nod: 0.09, brow: 0.01, browTilt: 0.24, mouth: 'flat', phones: true },
};
export const SKIN = '#97C0F6';

/** Contour d'une pièce de puzzle : chaque côté porte une languette (1), un creux (-1) ou rien (0). */
type Knob = [neck: number, radius: number, offset: number];
function piece(a: number, r: number, sides: number[], out: Knob, inn: Knob = out) {
  const pts: THREE.Vector2[] = [];
  sides.forEach((s, i) => {
    const e: [number, number][] = [], mir: [number, number][] = [];
    for (let j = 1; j <= 8; j++) { const t = Math.PI - (j / 8) * (Math.PI / 2); e.push([-a + r + Math.cos(t) * r, a - r + Math.sin(t) * r]); }
    if (s) { const [n, R, c] = s > 0 ? out : inn, t0 = Math.PI + Math.acos(n / R), y3 = c + R * Math.sin(t0);
      for (let j = 0; j <= 8; j++) { const t = j / 8, u = 1 - t; mir.push([-(u ** 3 * n * 2.3 + 3 * u * u * t * n * 1.3 + 3 * u * t * t * n * 0.95 + t ** 3 * n), a + s * (3 * u * t * t * y3 * 0.45 + t ** 3 * y3)]); }
      e.push(...mir); for (let j = 1; j < 28; j++) { const t = t0 - (j / 28) * (2 * t0 - Math.PI); e.push([R * Math.cos(t), a + s * (c + R * Math.sin(t))]); } e.push(...mir.reverse().map(([x, y]): [number, number] => [-x, y])); }
    const w = (-i * Math.PI) / 2, C = Math.cos(w), S = Math.sin(w); for (const [x, y] of e) pts.push(new THREE.Vector2(x * C - y * S, x * S + y * C));
  });
  return new THREE.Shape(pts.reverse());
}
/** Extrusion aux bords très ronds, normales lissées : un galet plutôt qu'un carton découpé. */
function soft(s: THREE.Shape, depth: number, bevel: number, thick = bevel) {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: thick, bevelSegments: 14, curveSegments: 24 });
  g.translate(0, 0, -depth / 2); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = mergeVertices(g, 1e-4); m.computeVertexNormals(); return m;
}

export function buildMascot() {
  const M = (c: string, rough = 0.6, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, ...o });
  const skin = M(SKIN, 0.42, { clearcoat: 0.35, clearcoatRoughness: 0.45 }), cloth = M('#6E97DD', 0.9, { sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color('#CFE0FF') }), rib = M('#5F88CF', 0.95), pants = M('#F4EDE2', 0.95), shoe = M('#FFFFFF', 0.6), dark = M('#26355F', 0.12, { clearcoat: 1 }), line = M('#33446F', 0.5), white = M('#FFFFFF', 0.3, { emissive: '#ffffff', emissiveIntensity: 0.4 }), pink = M('#FFB4BF', 0.8, { transparent: true, opacity: 0.8 }), brow = M('#6C93D3', 0.7), cup = M('#FFFFFF', 0.45), pad = M('#8A78CF', 0.7), accent = M('#FFD88F', 0.55), tongue = M('#FF9FAE', 0.6);
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: THREE.Object3D, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = m !== pink; o.receiveShadow = m !== dark && m !== white; p.add(o); return o; };
  const ball = (r: number) => new THREE.SphereGeometry(r, 40, 28); const pill = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 12, 28);
  const group = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const root = new THREE.Group(), body = group(root);

  // Jambes et baskets
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(0.175, 0.15, 0.62, 32), pants, root, s * 0.182, 0.48, 0); mesh(new THREE.TorusGeometry(0.137, 0.034, 12, 32), pants, root, s * 0.182, 0.19, 0).rotation.x = Math.PI / 2;
    const f = group(root, s * 0.2, 0, 0.06); f.rotation.y = s * 0.16; const t = mesh(ball(0.17), shoe, f, 0, 0.12, 0.03); t.scale.set(0.98, 0.72, 1.4); const sole = mesh(ball(0.17), accent, f, 0, 0.055, 0.035); sole.scale.set(1.06, 0.34, 1.5);
  }
  
  // Sweat à capuche
  const torso = new THREE.LatheGeometry([[0, 0.68], [0.33, 0.68], [0.375, 0.72], [0.39, 0.8], [0.4, 0.95], [0.395, 1.1], [0.38, 1.25], [0.355, 1.38], [0.31, 1.49], [0.23, 1.58], [0.12, 1.63], [0, 1.64]].map(([x, y]) => new THREE.Vector2(x, y)), 48);
  mesh(torso, cloth, body).scale.z = 0.82; const hem = mesh(new THREE.TorusGeometry(0.35, 0.05, 14, 48), rib, body, 0, 0.73, 0); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.83;
  const hood = mesh(new THREE.TorusGeometry(0.235, 0.09, 18, 48), cloth, body, 0, 1.555, -0.02); hood.rotation.x = Math.PI / 2 + 0.16; hood.scale.y = 0.95;
  for (const s of [-1, 1]) mesh(pill(0.014, 0.15), white, body, s * 0.08, 1.35, 0.305).rotation.x = -0.12;
  const pocket = new THREE.Shape(); pocket.moveTo(-0.17, 0); pocket.lineTo(0.17, 0); pocket.lineTo(0.17, 0.07); pocket.lineTo(0.1, 0.17); pocket.lineTo(-0.1, 0.17); pocket.lineTo(-0.17, 0.07); mesh(soft(pocket, 0.02, 0.018), rib, body, 0, 0.86, 0.318);
  const badge = mesh(soft(piece(0.052, 0.012, [1, 1, 0, 0], [0.012, 0.022, 0.03]), 0.012, 0.01), accent, body, 0.2, 1.27, 0.283); badge.rotation.set(-0.12, 0.5, 0.1);

  // Bras : épaule, coude, main
  const arm = (s: number) => { const sh = group(body, s * 0.325, 1.44, 0); mesh(ball(0.138), cloth, sh); mesh(pill(0.122, 0.22), cloth, sh, 0, -0.16, 0); const el = group(sh, 0, -0.33, 0); mesh(ball(0.12), cloth, el); mesh(pill(0.112, 0.15), cloth, el, 0, -0.12, 0); mesh(new THREE.TorusGeometry(0.09, 0.036, 12, 32), rib, el, 0, -0.26, 0).rotation.x = Math.PI / 2;
    const h = group(el, 0, -0.365, 0); mesh(ball(0.128), skin, h).scale.set(0.82, 1.05, 0.95); const th = mesh(pill(0.036, 0.06), skin, h, -s * 0.055, 0.0, 0.085); th.rotation.set(0.5, 0, s * 0.4); return { sh, el }; };
  const L = arm(1), R = arm(-1);

  // Tête
  mesh(pill(0.12, 0.12), skin, body, 0, 1.62, 0);
  const head = group(body, 0, 2.3, 0), D = 0.36, B = 0.15; mesh(soft(piece(0.58, 0.16, [-1, 1, 0, 1], [0.05, 0.125, 0.215], [0.15, 0.205, 0.2]), D, 0.09, B), skin, head);
  const face = group(head, 0, -0.13, D / 2 + B - 0.004); face.scale.setScalar(1.2);
  const eyes = group(face, 0, 0, 0), open = group(eyes); const lids: THREE.Group[] = [];
  for (const s of [-1, 1]) { const e = group(open, s * 0.205, 0, 0); mesh(ball(0.1), dark, e).scale.set(0.86, 1.18, 0.4); const w = mesh(ball(0.036), white, e, 0.03, 0.046, 0.032); w.scale.z = 0.5; mesh(ball(0.017), white, e, -0.03, -0.045, 0.033).scale.z = 0.5; lids.push(e); }
  const arcs = (up: boolean) => { const g = group(eyes); for (const s of [-1, 1]) { const a = mesh(new THREE.TorusGeometry(0.085, 0.021, 12, 32, Math.PI * 0.8), line, g, s * 0.205, up ? -0.045 : 0.035, 0.012); a.rotation.z = (up ? 0 : Math.PI) + Math.PI * 0.1; } return g; };
  const joy = arcs(true), shut = arcs(false);
  const brows = [-1, 1].map((s) => { const b = mesh(pill(0.017, 0.085), brow, face, s * 0.21, 0.205, 0.006); b.rotation.z = Math.PI / 2; return b; });
  for (const s of [-1, 1]) mesh(ball(0.075), pink, face, s * 0.335, -0.17, -0.004).scale.set(1.1, 0.72, 0.3);
  const mg = group(face, 0, -0.185, 0.006); const mouths: Record<string, THREE.Object3D> = {}; const arc = (r: number, a: number, x = 0) => { const o = mesh(new THREE.TorusGeometry(r, 0.0165, 12, 32, a), line, mg, x, r * 0.55, 0); o.rotation.z = Math.PI * 1.5 - a / 2; return o; };
  mouths.smile = arc(0.085, Math.PI * 0.62); mouths.side = arc(0.085, Math.PI * 0.45, 0.03); mouths.side.rotation.z += 0.35; mouths.flat = mesh(pill(0.0165, 0.09), line, mg); mouths.flat.rotation.z = Math.PI / 2; mouths.oh = mesh(ball(0.05), line, mg); mouths.oh.scale.set(0.85, 1.1, 0.35);
  { const g = group(mg, 0, 0.035, 0), half = new THREE.Shape(); half.absarc(0, 0, 0.088, Math.PI, Math.PI * 2, false); half.closePath(); mesh(soft(half, 0.008, 0.013), line, g); const t = mesh(ball(0.045), tongue, g, 0, -0.062, 0.012); t.scale.set(1.05, 0.6, 0.35); mouths.open = g; }
  // Casque anti-bruit
  const phones = group(head); { const b = mesh(new THREE.TorusGeometry(0.86, 0.055, 14, 64, Math.PI), cup, phones, 0, 0.02, -0.2); b.scale.y = 1.0; for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.31, 0.36, 0.3, 48), cup, phones, s * 0.9, 0, 0); c.rotation.z = -s * Math.PI / 2; c.scale.set(0.9, 1, 1.24); const p = mesh(new THREE.TorusGeometry(0.28, 0.085, 16, 40), pad, phones, s * 0.74, 0, 0); p.rotation.y = Math.PI / 2; p.scale.set(1.22, 0.92, 1); const k = mesh(ball(0.2), accent, phones, s * 1.04, 0, 0); k.scale.set(0.25, 1.25, 1.25); } }

  const st = { l: [...REST], r: [...REST], tilt: 0, yaw: 0, nod: 0, brow: 0, browTilt: 0 }; // pose courante
  const rig = {
    root, accent,
    /** Applique une pose. s : état propre à l'apparition ; k : part du chemin à parcourir (1 = tout de suite). */
    apply(p: Pose, s = st, k = 1, live = { gx: 0, gy: 0, blink: 0, t: 0, wave: 0, breathe: 0 }) {
      const go = (a: number, b: number) => a + (b - a) * k; const w = live.wave; const l: Arm = w ? [-0.4, 1.85, -0.1, 0.75 + Math.sin(live.t * 13) * 0.42] : p.l;
      for (let i = 0; i < 4; i++) { s.l[i] = go(s.l[i], l[i]); s.r[i] = go(s.r[i], p.r[i]); } for (const n of ['tilt', 'yaw', 'nod', 'brow', 'browTilt'] as const) s[n] = go(s[n], p[n]);
      const br = Math.sin(live.t * 1.7) * live.breathe, sw = Math.sin(live.t * 0.85) * live.breathe;
      L.sh.rotation.set(s.l[0], 0, s.l[1] + br * 0.03); L.el.rotation.set(s.l[2], 0, s.l[3]); R.sh.rotation.set(s.r[0], 0, -s.r[1] - br * 0.03); R.el.rotation.set(s.r[2], 0, -s.r[3]);
      body.scale.set(1 - br * 0.004, 1 + br * 0.007, 1 - br * 0.004); body.rotation.z = sw * 0.012; head.rotation.set(s.nod - live.gy * 0.16 + br * 0.008, s.yaw + live.gx * 0.34, s.tilt + sw * 0.022); eyes.position.set(live.gx * 0.035, -0.005 + live.gy * 0.03, 0);
      open.visible = p.eyes === 'open'; joy.visible = p.eyes === 'joy'; shut.visible = p.eyes === 'shut'; lids.forEach((e) => { e.scale.y = 1 - live.blink * 0.92; }); brows.forEach((b, i) => { b.position.y = 0.19 + s.brow; b.rotation.z = Math.PI / 2 + (i ? -1 : 1) * s.browTilt; });
      for (const n in mouths) mouths[n].visible = n === p.mouth; phones.visible = p.phones;
    },
  };
  rig.apply(POSES.happy); return rig;
}

/** Scène de portrait partagée : lumière douce de fenêtre, reflet léger, ombre au sol. */
export function createStudio() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight('#FFF4E4', 1.9); key.position.set(-2.6, 5, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.6, bottom: -2.4, near: 1, far: 14 }); key.shadow.normalBias = 0.03; key.shadow.bias = -0.0008; key.target.position.y = 1.5; scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#D9CCFF', 1.5); rim.position.set(3, 3, -4); scene.add(rim, new THREE.HemisphereLight('#FFFFFF', '#DCE4FF', 0.7));
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(47,63,110,.42)'); g.addColorStop(0.5, 'rgba(47,63,110,.16)'); g.addColorStop(1, 'rgba(47,63,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, 0.08); scene.add(floor);
  const rig = buildMascot(); scene.add(rig.root); const cam = new THREE.PerspectiveCamera(20, 200 / 232, 1, 30); cam.position.set(0, 2.1, 9.7); cam.lookAt(0, 1.53, 0);
  let W = 0, HH = 0; return { rig, el: renderer.domElement, render(w: number, h: number) { if (w !== W || h !== HH) { renderer.setSize(w, h, false); W = w; HH = h; } renderer.render(scene, cam); } };
}
