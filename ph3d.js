// Realistic-but-model Nokia E72 (2009), built in three.js. Units: cm (11.4 x 5.83 x 1.0).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const stage = document.getElementById('btsStage');
const cvs = document.createElement('canvas'); cvs.id = 'ph3gl'; cvs.setAttribute('aria-hidden', 'true');
stage.prepend(cvs);
const R = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;
const S = new THREE.Scene();
const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const CAM = new THREE.PerspectiveCamera(28, 1, 0.1, 100); CAM.position.set(0, 0, 27);
const key = new THREE.DirectionalLight(0xfff1dd, 1.6); key.position.set(-5, 8, 10); S.add(key);
const head = new THREE.DirectionalLight(0xffffff, 1.1); head.position.set(2, 3, 10); CAM.add(head); S.add(CAM);
const rim = new THREE.DirectionalLight(0xc8a8e9, 1.2); rim.position.set(8, -2, -6); S.add(rim);

const W = 5.83, H = 11.4, D = 1.0, FZ = D / 2;
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.g = g; t.userData.c = c; return t; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const metal = (c, r = .32, m = .95) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r, clearcoat: .3, clearcoatRoughness: .4 });

const phone = new THREE.Group(); const tilt = new THREE.Group(); tilt.add(phone); S.add(tilt);
// body (bronze frame)
phone.add(new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 6, .3), metal(0x8c6a45, .3)));

// ---- front plate texture: 100 px per cm, plate 5.3 x 10.85 cm
const PW = 5.3, PH = 10.85, px = x => (x + PW / 2) * 100, py = y => (PH / 2 - y) * 100;
const front = tex(530, 1085, (g, w, h) => {
  rr(g, 0, 0, w, h, 26); g.save(); g.clip();
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9b7a55'); gr.addColorStop(.45, '#6f5134'); gr.addColorStop(1, '#8a6a47'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,235,200,${Math.random() * .035})`; g.fillRect(0, Math.random() * h, w, 1); }
  g.strokeStyle = 'rgba(235,215,180,.55)'; g.lineWidth = 6; rr(g, 3, 3, w - 6, h - 6, 24); g.stroke();
  // earpiece + logo + model
  g.fillStyle = '#2b2017'; rr(g, px(-.8), py(5.06), 160, 13, 7); g.fill();
  g.fillStyle = '#efe1c6'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.letterSpacing = '6px'; g.fillText('NOKIA', px(0), py(4.3));
  g.font = 'bold 20px Arial'; g.letterSpacing = '1px'; g.fillStyle = '#d9c7a6'; g.fillText('E72', px(2.0), py(4.85));
  // screen bezel
  g.fillStyle = '#121014'; rr(g, px(-2.3), py(4.12), 460, 350, 10); g.fill();
  // nav area recess
  g.fillStyle = 'rgba(40,28,18,.55)'; rr(g, px(-2.45), py(.7), 490, 170, 16); g.fill();
  // keyboard bed
  g.fillStyle = '#3a2a1c'; rr(g, px(-2.55), py(-1.05), 510, 420, 14); g.fill();
  g.restore();
});
const plate = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshPhysicalMaterial({ map: front, metalness: .75, roughness: .38, transparent: true, alphaTest: .5, clearcoat: .4 }));
plate.position.z = FZ + .001; phone.add(plate);

// ---- screen (glass, state drawn on canvas)
const kid = new Image(); kid.src = 'img/kid_toycar.jpg';
const scrT = tex(512, 384, () => {});
const scrM = new THREE.MeshPhysicalMaterial({ map: scrT, emissiveMap: scrT, emissive: 0x000000, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .02 });
const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 3.22), scrM); scr.position.set(0, 2.4, FZ + .004); phone.add(scr);
function drawScreen(st) {
  const g = scrT.userData.g, w = 512, h = 384;
  g.fillStyle = '#050507'; g.fillRect(0, 0, w, h);
  const gl = g.createLinearGradient(0, 0, w, h); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(.5, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
  if (st === 'broken') { g.strokeStyle = 'rgba(220,230,240,.9)'; g.lineWidth = 3; g.beginPath(); [[300, 0, 260, 140], [260, 140, 330, 200], [330, 200, 240, 384], [260, 140, 140, 120], [140, 120, 30, 220], [330, 200, 512, 170], [260, 140, 290, 60]].forEach(([a, b, c, d]) => { g.moveTo(a, b); g.lineTo(c, d); }); g.stroke(); }
  if (st === 'boot') { g.fillStyle = '#fff'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.letterSpacing = '10px'; g.fillText('NOKIA', w / 2, h / 2 + 10); g.font = '22px Arial'; g.letterSpacing = '2px'; g.fillStyle = '#9fb8d8'; g.fillText('Connecting People', w / 2, h / 2 + 50); }
  if (st === 'on') {
    if (kid.complete && kid.naturalWidth) { const r = Math.max(w / kid.naturalWidth, (h - 34) / kid.naturalHeight); const iw = kid.naturalWidth * r, ih = kid.naturalHeight * r; g.drawImage(kid, (w - iw) / 2, 34 + (h - 34 - ih) / 2, iw, ih); }
    g.fillStyle = '#1b3d73'; g.fillRect(0, 0, w, 34); g.fillStyle = '#fff'; g.font = 'bold 20px Arial'; g.textAlign = 'left'; g.letterSpacing = '0px'; g.fillText('▮▮▮▮  VIDEO_2009.3GP', 12, 24); g.textAlign = 'right'; g.fillText('00:03', w - 12, 24);
  }
  scrT.needsUpdate = true; scrM.emissive.set(st === 'on' || st === 'boot' ? 0xffffff : 0x000000); scrM.emissiveIntensity = st === 'on' ? .9 : .7;
}
kid.onload = () => { if (cur === 'on') drawScreen('on'); };

// ---- keys
const keyMat = new THREE.MeshPhysicalMaterial({ color: 0xe9e3d8, metalness: .55, roughness: .3, clearcoat: .6 });
const silver = metal(0xd9d4cc, .22, 1);
const lab = s => tex(96, 128, (g, w, h) => { g.fillStyle = '#2a2a2e'; g.font = `bold ${s.length > 2 ? 30 : 52}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 4); });
const rows = ['QWERTYUIOP', 'ASDFGHJKL⌫', '⇧ZXCVBNM.↵', ['Fn', 'Ctl', 'Sym', '', '', '', '', '@', ',', '⇧']];
const kg = new RoundedBoxGeometry(.44, .7, .14, 2, .06), lg = new THREE.PlaneGeometry(.36, .48);
rows.forEach((row, r) => [...(Array.isArray(row) ? row : row)].forEach((ch, c) => {
  const y = -1.55 - r * .93, x = -2.25 + c * .5;
  if (r === 3 && c >= 3 && c <= 6) { if (c === 3) { const sp = new THREE.Mesh(new RoundedBoxGeometry(1.94, .7, .14, 2, .06), keyMat); sp.position.set(-2.25 + 4.5 * .5, y, FZ + .07); phone.add(sp); } return; }
  const k = new THREE.Mesh(kg, keyMat); k.position.set(x, y, FZ + .07); phone.add(k);
  if (ch) { const l = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ map: lab(ch), transparent: true })); l.position.set(x, y, FZ + .141); phone.add(l); }
}));
// nav keys
const pill = new RoundedBoxGeometry(1.25, .42, .12, 2, .1);
[[-1.75, .3], [-1.75, -.35], [1.75, .3], [1.75, -.35]].forEach(([x, y]) => { const k = new THREE.Mesh(pill, silver); k.position.set(x, y, FZ + .06); phone.add(k); });
const navi = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.15, .14, 3, .22), silver); navi.position.set(0, -.02, FZ + .07); phone.add(navi);
const navc = new THREE.Mesh(new RoundedBoxGeometry(.62, .62, .16, 3, .12), metal(0x2a2018, .25, .6)); navc.position.set(0, -.02, FZ + .08); phone.add(navc);
// side keys + camera button
[[2.0, 1.2], [3.0, .9]].forEach(([y, l]) => { const k = new THREE.Mesh(new RoundedBoxGeometry(.12, l, .4, 2, .05), silver); k.position.set(W / 2 + .03, y, 0); phone.add(k); });

// ---- back plate group (comes off at the "board" step)
const back = new THREE.Group(); phone.add(back);
const backT = tex(530, 1085, (g, w, h) => {
  rr(g, 0, 0, w, h, 26); g.save(); g.clip();
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#c9ab77'); gr.addColorStop(.5, '#e3cc9d'); gr.addColorStop(1, '#c3a46f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,250,235' : '120,90,50'},${Math.random() * .05})`; g.fillRect(0, Math.random() * h, w, 1); }
  g.fillStyle = 'rgba(150,120,80,.35)'; g.fillRect(0, 220, w, 4);
  g.fillStyle = '#9c7d4f'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.letterSpacing = '6px'; g.fillText('NOKIA', w / 2, 620);
  g.fillStyle = '#6b5434'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w / 2 - 80 + i * 20, 1010, 5, 0, 7); g.fill(); }
  g.restore();
});
const bp = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshPhysicalMaterial({ map: backT, metalness: .85, roughness: .34, transparent: true, alphaTest: .5, clearcoat: .5 }));
bp.rotation.y = Math.PI; bp.position.z = -FZ - .008; back.add(bp);
const camMod = new THREE.Mesh(new RoundedBoxGeometry(2.7, 1.15, .1, 3, .3), metal(0xece6db, .18, .9)); camMod.position.set(0, 4.35, -FZ - .05); back.add(camMod);
const lens = new THREE.Mesh(new THREE.CylinderGeometry(.33, .36, .12, 40), new THREE.MeshPhysicalMaterial({ color: 0x0d1a2a, metalness: .2, roughness: .05, clearcoat: 1 })); lens.rotation.x = Math.PI / 2; lens.position.set(-.45, 4.35, -FZ - .12); back.add(lens);
const ring = new THREE.Mesh(new THREE.TorusGeometry(.38, .05, 12, 40), silver); ring.position.set(-.45, 4.35, -FZ - .14); back.add(ring);
const flash = new THREE.Mesh(new RoundedBoxGeometry(.5, .32, .06, 2, .05), new THREE.MeshPhysicalMaterial({ color: 0xfaf8f0, roughness: .2, transmission: .3 })); flash.position.set(.55, 4.35, -FZ - .11); back.add(flash);
// ---- board (visible when the back is off)
const boardT = tex(512, 1024, (g, w, h) => {
  g.fillStyle = '#1d5f35'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a640'; g.lineWidth = 3;
  for (let i = 0; i < 60; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { Math.random() < .5 ? x += (Math.random() - .5) * 200 : y += (Math.random() - .5) * 200; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = '#d8d8d8'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 10, 6);
  g.fillStyle = '#1a1a1a'; g.fillRect(150, 380, 200, 200); g.fillStyle = '#888'; g.font = 'bold 22px Arial'; g.fillText('E72 · 2009', 190, 490);
});
const board = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 10.6), new THREE.MeshStandardMaterial({ map: boardT, roughness: .5, metalness: .2, emissive: 0xfbe285, emissiveIntensity: 0 }));
board.rotation.y = Math.PI; board.position.z = -FZ - .002; phone.add(board);
const chip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, .12), metal(0x222222, .4, .3)); chip.position.set(.3, .8, -FZ - .02); phone.add(chip);
const shield = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2, .1), metal(0x9a9a9a, .35, 1)); shield.position.set(-.6, -2.4, -FZ - .02); phone.add(shield);
const batt = new THREE.Mesh(new RoundedBoxGeometry(4.2, 4.6, .14, 2, .1), new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: .6 })); batt.position.set(0, -1.6, -FZ - .03); phone.add(batt); batt.visible = false;
// ---- the rubber band
const bandM = new THREE.MeshStandardMaterial({ color: 0xe7c43a, roughness: .55 });
const by = -.95, bw = .26, bt = .035;
[[W + .02, bw, bt, 0, FZ + .16], [W + .02, bw, bt, 0, -FZ - .02], [bt, bw, D + .2, W / 2 + .02, .07], [bt, bw, D + .2, -W / 2 - .02, .07]].forEach(([a, b, c, x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), bandM); m.position.set(x, by, z); phone.add(m); });

// ---- state + motion
let cur = '', tgt = { rx: -.14, ry: -.44 }, usr = { x: 0, y: 0 }, shakeT = 0, backOff = 0, backTgt = 0, t0 = performance.now();
const deg = Math.PI / 180;
function set(rx, ry, c) { tgt = { rx: rx * deg, ry: ry * deg }; usr = { x: 0, y: 0 }; cur = c || ''; backTgt = cur === 'open' ? 1 : 0; drawScreen(cur); }
function shake() { shakeT = 1; }
// drag to look around
let drag = null;
cvs.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ux: usr.x, uy: usr.y }; cvs.setPointerCapture(e.pointerId); });
cvs.addEventListener('pointermove', e => { if (!drag) return; usr.y = drag.uy + (e.clientX - drag.x) * .012; usr.x = drag.ux + (e.clientY - drag.y) * .008; });
cvs.addEventListener('pointerup', () => drag = null); cvs.addEventListener('pointercancel', () => drag = null);
function size() { const r = stage.getBoundingClientRect(); if (!r.width) return; R.setSize(r.width, r.height, false); CAM.aspect = r.width / r.height; CAM.updateProjectionMatrix(); }
new ResizeObserver(size).observe(stage); size();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(now) {
  requestAnimationFrame(loop);
  if (!stage.offsetParent || stage.classList.contains('vid')) return;
  const t = (now - t0) / 1000, k = .08;
  phone.rotation.x += (tgt.rx + usr.x - phone.rotation.x) * k; phone.rotation.y += (tgt.ry + usr.y - phone.rotation.y) * k;
  tilt.position.y = reduce ? 0 : Math.sin(t * 2) * .18; tilt.rotation.z = reduce ? 0 : Math.sin(t * 1.3) * .02;
  if (shakeT > 0) { tilt.position.x = Math.sin(shakeT * 60) * .25 * shakeT; shakeT = Math.max(0, shakeT - .03); } else tilt.position.x = 0;
  backOff += (backTgt - backOff) * .07; back.position.y = backOff * 14; back.position.z = -backOff * 1.2; back.rotation.x = backOff * .35;
  chip.visible = shield.visible = backOff > .05;
  board.material.emissiveIntensity = backTgt ? .04 + .04 * Math.sin(t * 5) : 0;
  R.render(S, CAM);
}
drawScreen('');
requestAnimationFrame(loop);
stage.classList.add('gl');
window.PH3D = { set, shake };
if (window.PH3D_PENDING) set(...window.PH3D_PENDING);
