/** Maquette 3D construite à partir des dimensions du plan (src/data/plan.ts). Rendu à la demande : aucun calcul quand rien ne bouge. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import { ROOMS, ROOM_ORDER, SCALE, WALLS, WET, type RoomId } from '../data/plan';
import { onWalk, walker } from './walker';
import { isCalm } from './util';
export interface ModelApi { select(r: RoomId, now?: boolean): void; zoom(k: 'in' | 'out' | 'reset'): void; pause(p: boolean): void }
const CX = 416, CY = 210; const X = (x: number) => (x - CX) * SCALE, Z = (y: number) => (y - CY) * SCALE;

export async function createModel(host: HTMLElement, names: Record<RoomId, string>, pick: (r: RoomId) => void): Promise<ModelApi> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; host.append(renderer.domElement); renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 120); cam.position.set(-5.5, 19, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9c6e6, 1.55)); const sun = new THREE.DirectionalLight(0xfff3dd, 1.9); sun.position.set(-9, 17, -8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 50 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun);
  const mat = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, ...o });
  const shape = (p: [number, number][]) => new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(X(x), -Z(y))));
  const slab = (p: [number, number][], h: number, m: THREE.Material) => { const g = new THREE.ExtrudeGeometry(shape(p), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o; };

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.13 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.2; ground.receiveShadow = true; scene.add(ground);
  // Dalle sous l'ensemble des murs et des pièces
  const base = mat('#ffffff'); for (const [a, b, c, d] of WALLS) { const o = slab([[a, b], [c, b], [c, d], [a, d]], 0.18, base); o.position.y = -0.19; scene.add(o); }
  for (const p of WET) { const o = slab(p, 0.18, mat('#E3D9FA')); o.position.y = -0.18; scene.add(o); }
  const rooms = {} as Record<RoomId, { g: THREE.Group; m: THREE.MeshStandardMaterial }>; const pickables: THREE.Mesh[] = [];
  for (const r of ROOM_ORDER) { const m = mat(ROOMS[r].color), g = new THREE.Group(); for (const p of ROOMS[r].polys) { const o = slab(p, 0.2, m); o.position.y = -0.2; o.userData.room = r; g.add(o); pickables.push(o); } scene.add(g); rooms[r] = { g, m }; }
  // Seuils des portes, dans la couleur de la circulation
  const wallM = mat('#ffffff'), glassM = new THREE.MeshStandardMaterial({ color: '#8FC1EF', transparent: true, opacity: 0.6, roughness: 0.2 }), railM = mat('#A9B4D3');
  const H = { w: 1.25, g: 1.25, p: 0.55 }, walls: THREE.Mesh[] = [];
  for (const [a, b, c, d, k] of WALLS) { const h = H[k], o = new THREE.Mesh(new THREE.BoxGeometry((c - a) * SCALE, k === 'g' ? 0.55 : h, (d - b) * SCALE), k === 'w' ? wallM : k === 'g' ? glassM : railM); o.position.set(X((a + c) / 2), k === 'g' ? 0.95 : h / 2, Z((b + d) / 2)); o.castShadow = k !== 'g'; o.receiveShadow = true; scene.add(o); walls.push(o); if (k === 'g') { const s = new THREE.Mesh(new THREE.BoxGeometry((c - a) * SCALE, 0.68, (d - b) * SCALE), wallM); s.position.set(o.position.x, 0.34, o.position.z); s.castShadow = true; scene.add(s); } }
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.25, 20), wallM); col.position.set(X(175), 0.62, Z(216)); col.castShadow = true; scene.add(col);

  // La mascotte se promène de pièce en pièce, toute bleue
  const pin = new THREE.Group(), figure = new THREE.Group(), legs: THREE.Mesh[] = []; { const blue = mat('#5B8FF2', { roughness: 0.6, emissive: '#5B8FF2', emissiveIntensity: 0.35 }), deep = mat('#3D70DB', { roughness: 0.6 }), ink = mat('#17264F', { roughness: 0.3 }), white = mat('#ffffff', { roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.55 });
    const s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0.42, 0); s.lineTo(0.42, 0.6); s.lineTo(0, 0.88); s.lineTo(-0.42, 0.6); const g = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 5 }); g.translate(0, 0.24, -0.18);
    const body = new THREE.Mesh(g, blue), neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.2, 18), blue), knob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), blue); neck.position.y = 1.2; knob.position.y = 1.38; figure.add(body, neck, knob);
    for (const x of [-0.18, 0.18]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), white), p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), ink), f = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.14, 4, 12), deep), arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 4, 12), deep); e.position.set(x, 0.74, 0.27); e.scale.z = 0.5; p.position.set(x, 0.74, 0.34); p.scale.z = 0.5; f.position.set(x * 1.15, 0.12, 0); arm.position.set(x * 3.1, 0.5, 0.02); arm.rotation.z = x > 0 ? 0.35 : -0.35; legs.push(f); figure.add(e, p, f, arm); }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 18, Math.PI), ink); smile.rotation.z = Math.PI; smile.position.set(0, 0.56, 0.28); figure.add(smile); figure.rotation.x = -0.42; pin.add(figure); pin.traverse((o) => { o.castShadow = true; }); pin.scale.setScalar(1.45); scene.add(pin); }

  const tag = document.createElement('div'); tag.className = 'tag3'; host.append(tag);
  const ctl = new OrbitControls(cam, renderer.domElement); Object.assign(ctl, { enableZoom: false, enablePan: false, enableDamping: !isCalm(), dampingFactor: 0.08, minPolarAngle: 0.25, maxPolarAngle: 1.2, rotateSpeed: 0.7 }); renderer.domElement.style.touchAction = 'pan-y';
  let dirty = true, paused = false, visible = true, cur: RoomId = 'sensory', hover: RoomId | null = null, z = 1; const v = new THREE.Vector3(), dirt = () => { dirty = true; };
  ctl.addEventListener('change', dirt);
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h); const span = Math.max(27.2, 15.5 * (w / h)) / 2; cam.left = -span; cam.right = span; cam.top = span * (h / w) + 0.9; cam.bottom = -span * (h / w) + 0.9; cam.updateProjectionMatrix(); dirt(); };
  new ResizeObserver(size).observe(host); size();
  const label = () => { const [x, y] = ROOMS[cur].anchor; v.set(X(x), 3.1, Z(y)).project(cam); const w = host.clientWidth, h = host.clientHeight, half = tag.offsetWidth / 2 + 8; tag.style.transform = `translate(${Math.min(w - half, Math.max(half, ((v.x + 1) / 2) * w))}px,${Math.max(100, ((1 - v.y) / 2) * h)}px)`; };
  onWalk(() => { pin.position.set(X(walker.x), Math.abs(Math.sin(walker.step)) * 0.14, Z(walker.y)); legs.forEach((l, i) => { l.rotation.x = Math.sin(walker.step + i * Math.PI) * 0.7; }); dirt(); });
  const loop = () => { requestAnimationFrame(loop); if (paused || !visible) return; ctl.update(); if (!dirty) return; dirty = false; pin.rotation.y = Math.atan2(cam.position.x - ctl.target.x, cam.position.z - ctl.target.z) + (walker.moving ? walker.dir * 0.55 : 0); renderer.render(scene, cam); label(); }; loop();
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; dirt(); }).observe(host);

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = [0, 0];
  const at = (e: PointerEvent) => { const b = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(ptr, cam); return (ray.intersectObjects(pickables, false)[0]?.object.userData.room ?? null) as RoomId | null; };
  const paint = () => { for (const r of ROOM_ORDER) { const c = new THREE.Color(ROOMS[r].color); if (r !== cur && r !== hover) c.lerp(new THREE.Color('#ffffff'), 0.06); rooms[r].m.color.copy(c); rooms[r].m.emissive.set(r === cur ? ROOMS[r].color : '#000000'); rooms[r].m.emissiveIntensity = r === cur ? 0.32 : 0; } dirt(); };
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => { if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) { const r = at(e); if (r) pick(r); } });
  renderer.domElement.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || e.buttons) return; const r = at(e); if (r !== hover) { hover = r; renderer.domElement.style.cursor = r ? 'pointer' : ''; paint(); } });
  const d = (t: number) => (isCalm() ? 0 : t);
  const api: ModelApi = {
    select(r, now) {
      cur = r; tag.textContent = names[r]; paint(); const [x, y] = ROOMS[r].anchor, tx = X(x), tz = Z(y);
      const t = d(now ? 0 : 0.9);
      if (z > 1) gsap.to(ctl.target, { x: tx, z: tz, duration: t, onUpdate: dirt }); dirt();
    },
    zoom(k) { z = k === 'reset' ? 1 : Math.min(3, Math.max(0.8, z * (k === 'in' ? 1.35 : 1 / 1.35))); const [x, y] = ROOMS[cur].anchor, near = z > 1; gsap.to(cam, { zoom: z, duration: d(0.6), onUpdate: () => { cam.updateProjectionMatrix(); dirt(); } }); gsap.to(ctl.target, { x: near ? X(x) : 0, y: 0, z: near ? Z(y) : 0, duration: d(0.6), onUpdate: dirt }); if (k === 'reset') gsap.to(cam.position, { x: -5.5, y: 19, z: 20, duration: d(0.8), onUpdate: dirt }); },
    pause(p) { paused = p; if (!p) { size(); dirt(); } },
  };
  // Entrée : les murs montent autour des pièces
  if (!isCalm()) { gsap.from(walls.map((w) => w.scale), { y: 0.02, duration: 0.9, ease: 'back.out(1.4)', stagger: { amount: 0.7 }, onUpdate: dirt }); gsap.from(cam.position, { x: 6, z: 25, duration: 1.8, ease: 'power3.out', onUpdate: dirt }); }
  return api;
}
