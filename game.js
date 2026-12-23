'use strict';
/* Zeta Front - Halo x Total War battle prototype (gameplay only) */
const $ = id => document.getElementById(id);
let HALF = 150;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = () => Math.random();

// ---------------------------------------------------------------- scene
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
const SKY = new THREE.Color(0xc9d4d8);
scene.background = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; if (!c.getContext) return SKY; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);   // a soft sky: deeper blue overhead, warm haze at the horizon
  gr.addColorStop(0, '#6f9bc9'); gr.addColorStop(0.45, '#a9c4d8'); gr.addColorStop(0.8, '#e4dcc6'); gr.addColorStop(1, '#efe3c8'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); return t; })();
scene.fog = new THREE.Fog(0xd3d2bf, 150, 400);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let MAP = null;
function H(x, z) {   // gentle rolling hills (flattened or reshaped per map)
  const h = MAP.amp * (2.2 * Math.sin(x * 0.021 + 1) * Math.cos(z * 0.017) + 1.4 * Math.sin(x * 0.047 + z * 0.031) + 0.8 * Math.cos(x * 0.09 - z * 0.07)) + 1.5;
  const hh = MAP.hf ? MAP.hf(x, z, h) : h;
  if (FLATC) { const d = Math.max(Math.abs(x - FLATC.x), Math.abs(z - FLATC.z)); if (d < FLATC.r1) return FLATC.y + (hh - FLATC.y) * (d <= FLATC.r0 ? 0 : sstep(FLATC.r0, FLATC.r1, d)); }
  for (const F of FLATX) { const d = Math.max(Math.abs(x - F.x), Math.abs(z - F.z)); if (d < F.r1) return F.y + (hh - F.y) * (d <= F.r0 ? 0 : sstep(F.r0, F.r1, d)); }
  if (FLATC2) { const d = Math.max(Math.abs(x - FLATC2.x), Math.abs(z - FLATC2.z)); if (d < FLATC2.r1) return FLATC2.y + (hh - FLATC2.y) * (d <= FLATC2.r0 ? 0 : sstep(FLATC2.r0, FLATC2.r1, d)); }
  return hh;
}
let FLATC = null, FLATC2 = null, FLATX = [];   // the levelled ground under the walled compound: {x, z, y, r0 (flat out to here), r1 (blends back into the hills by here)}
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const riverX = z => 6 * Math.sin(z * 0.022);
const MAPS = {
  valley: { ridge: true, id: 'valley', name: 'Valley Pass', amp: 1, tint: [1, 1, 1], gray: 0, fog: 0xc9cdc4, gaps: [{ z: 0, hw: 9 }, { z: 80, hw: 4.5 }], hold: [-12, 0], sc: { rocks: 40, trees: 100, bush: 120, tufts: 900, rub: 80 } },
  ruins: { id: 'ruins', name: 'Ashfall Ruins', amp: 0.3, tint: [1.06, 0.99, 0.88], gray: 0.8, fog: 0xb8aea0, gaps: [], hold: [-8, 0], sc: { rocks: 20, trees: 16, bush: 30, tufts: 200, rub: 260 } },
  river: { id: 'river', name: 'Highland Crossing', amp: 0.55, tint: [0.92, 1.08, 0.95], gray: 0, fog: 0xbfd0d6, gaps: [{ z: -15, hw: 8 }, { z: 70, hw: 5 }], hold: [-6, -16], water: 0.35, sc: { rocks: 30, trees: 140, bush: 160, tufts: 1100, rub: 80 },
    hf(x, z, h) {
      h += 6.5 * Math.exp(-(((x + 38) / 30) ** 2 + ((z + 78) / 26) ** 2)) + 6.5 * Math.exp(-(((x - 38) / 30) ** 2 + ((z - 78) / 26) ** 2));   // a hill on each side
      const d = Math.abs(x - riverX(z)), w = 1 - sstep(5, 13, d), ford = 1 - sstep(9, 13, Math.abs(z + 15)), br = (1 - sstep(4, 7, Math.abs(z - 70))) * (1 - sstep(13, 17, d));
      h += (-1.0 + 1.15 * ford - h) * w;            // the river bed, shallow at the ford
      return h + (2.2 - h) * br;                     // a raised causeway under the bridge
    } }
};
MAPS.castle = { castleAt: [-55, 0], sites: [[-185, -75], [-150, 95]], rebels: [[-130, -10, 2], [25, 125, 1], [85, -150, 2], [-80, 190, 1], [-30, -125, 2], [135, 30, 1], [180, -70, 1], [15, 0, 2], [-100, -200, 1], [125, 160, 1], [-230, 20, 1], [60, 230, 1]], nodes: [[-115, 0, 'West outpost'], [115, 0, 'East outpost'], [-70, -90, 'North-west crater'], [70, 90, 'South-east crater'], [-70, 90, 'South-west crater'], [70, -90, 'North-east crater'], [0, 0, 'The ford'], [-120, 200, 'South crossing'], [120, -200, 'North crossing']], start: [-255, 190], allyBase: [-255, -190], covBase: [255, -190], covBase2: [255, 190], id: 'castle', name: 'Castle Front', half: 330, ridge: true, skirm: true, amp: 1, tint: [1, 1, 1], gray: 0, fog: 0xc9cdc4, gaps: [{ z: -150, hw: 9 }, { z: 0, hw: 18 }, { z: 150, hw: 9 }], hold: [-12, 0], sc: { rocks: 170, trees: 540, bush: 600, tufts: 3600, rub: 220 } };
MAPS.highland = { id: 'highland', name: 'Highland Crossing', half: 270, skirm: true, amp: 0.6, tint: [0.92, 1.08, 0.95], gray: 0, fog: 0xbfd0d6, gaps: [{ z: -140, hw: 10 }, { z: 10, hw: 12 }, { z: 150, hw: 10 }], hold: [-12, 0], water: 0.35, start: [-205, 150], covBase: [205, -150],
  nodes: [[-100, 10, 'West outpost'], [100, 10, 'East outpost'], [-75, -90, 'North-west hill'], [75, -90, 'North-east hill'], [-75, 90, 'South-west hill'], [75, 90, 'South-east hill'], [0, 10, 'The bridge']],
  sc: { rocks: 110, trees: 420, bush: 460, tufts: 2800, rub: 120 },
  hf(x, z, h) {   // a river down the middle with two fords and a wide bridge, and a hill in each quarter
    for (const [hx, hz] of [[-75, -90], [75, -90], [-75, 90], [75, 90]]) h += 7 * Math.exp(-(((x - hx) / 30) ** 2 + ((z - hz) / 30) ** 2));
    const d = Math.abs(x - riverX(z)), w = 1 - sstep(5, 13, d);
    const ford = Math.max(1 - sstep(9, 13, Math.abs(z + 140)), 1 - sstep(9, 13, Math.abs(z - 150)));
    const br = (1 - sstep(10, 14, Math.abs(z - 10))) * (1 - sstep(13, 17, d));
    h += (-1.0 + 1.15 * ford - h) * w;
    return h + (2.2 - h) * br;
  } };
MAPS.plains = Object.assign({}, MAPS.valley, { id: 'plains', name: 'Open Plains', ridge: false, gaps: [], amp: 0.35, sc: { rocks: 6, trees: 8, bush: 40, tufts: 1100, rub: 0 } });
// ground maps made per planet: same place = same map. Theme decides colours and what is built on it.
const THEMES = {
  grass: { n: 'grassland', amp: 0.8, fog: 0xc9d4c4, rockC: 0xffffff, tree: 0x3a6a34, bush: 0x3f6b2e, tuft: 0x7ea84e, dirt: [0x7a6a45, 0x8a8a4a], kit: ['outcrop', 'ring', 'house', 'bags'], sc: { rocks: 36, trees: 130, bush: 120, tufts: 1100, rub: 60 } },
  desert: { n: 'desert', amp: 1.1, fog: 0xd9c4a0, rockC: 0xe8b080, tree: 0x6f6a34, bush: 0x8a7a40, tuft: 0xb89a58, dirt: [0x9a7a4a, 0xb08a56], kit: ['outcrop', 'outcrop', 'ring', 'wreck'], sc: { rocks: 70, trees: 0, bush: 50, tufts: 260, rub: 220 } },
  snow: { n: 'snowfield', amp: 0.9, fog: 0xdde6ee, rockC: 0xc4d4ff, tree: 0x8fb4e0, bush: 0xcdd8e0, tuft: 0xaab4bc, dirt: [0xc4ccd6, 0xaeb8c4], kit: ['ring', 'outcrop', 'house', 'bags'], sc: { rocks: 34, trees: 220, bush: 60, tufts: 200, rub: 60 } },
  city: { n: 'ruined city', amp: 0.12, fog: 0xb4b2ae, rockC: 0xb8b4ae, tree: 0x3a5a34, bush: 0x55604a, tuft: 0x767a64, dirt: [0x55524e, 0x6a6660], kit: ['house', 'house', 'house', 'bags', 'wreck'], sc: { rocks: 0, trees: 0, bush: 20, tufts: 120, rub: 320 } },
  forest: { n: 'forest', amp: 0.9, fog: 0x9fb4a0, rockC: 0xc4ccb0, tree: 0x2c5c30, bush: 0x2f5a26, tuft: 0x5d8a3a, dirt: [0x4a3c26, 0x35502a], kit: [], sc: { rocks: 45, trees: 800, bush: 420, tufts: 1500, rub: 90 } }
};
const PTHEME = { earth: 'grass', reach: 'grass', c0: 'grass', c5: 'forest', verdant: 'forest', meridian: 'grass',
  mars: 'desert', arcadia: 'desert', c2: 'desert', c3: 'desert', freeport: 'desert', ironcove: 'desert', dust: 'desert', salt: 'desert',
  c1: 'snow', c4: 'snow', coldanchor: 'snow', alexandria: 'city', c6: 'city', c7: 'city' };
// three winding trails run from your side to theirs; trees stay off them so squads and vehicles can get through
const forestTrail = (x, z) => Math.min(Math.abs(z - 7 * Math.sin(x / 27)), Math.abs(z - 46 - 9 * Math.sin(x / 33 + 2)), Math.abs(z + 46 - 9 * Math.sin(x / 31 + 4)));
function genMap(node) {
  const id = 'gen_' + node, th = PTHEME[node] || 'city', T = THEMES[th];   // anywhere that is not a planet fights among city-like ruins
  if (!MAPS[id]) MAPS[id] = { id, theme: th, name: T.n, amp: T.amp, tint: [1, 1, 1], gray: 0, fog: T.fog, gaps: [], hold: [-12, 0], sc: T.sc, seed: [...String(node)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7), retry: 0 };
  return id;
}
function mapOpen() {   // can infantry and vehicles get from your side to every enemy start?
  buildNav(); let ok = true;
  for (const g of [navI, navV]) {
    const s = nearestFree(g, -90, 0), seen = new Uint8Array(NN * NN), st = [s]; seen[s] = 1;
    while (st.length) { const c = st.pop(), i = c % NN, j = (c / NN) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b, n = y * NN + x; if (x >= 0 && y >= 0 && x < NN && y < NN && !seen[n] && !g[n]) { seen[n] = 1; st.push(n); } } }
    for (const [x, z] of [[-90, -26], [-90, 26], [62, -34], [70, 30], [96, 0], [112, -24], [112, 26], [86, -64], [88, 62], [130, 0], [8, -40], [-6, 44]]) { const t = nearestFree(g, x, z); if (t < 0 || !seen[t]) ok = false; }
  }
  navReady = false; return ok;
}
MAP = MAPS.valley;
const camera = new THREE.PerspectiveCamera(48, 1, 1, 700);
const hemi = new THREE.HemisphereLight(0xcfe0f4, 0x5a5636, 0.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd9a0, 1.05);   // low warm sun, long shadows
const SUNV = new THREE.Vector3(-55, 62, 38);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006;
{ const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 260; }
scene.add(sun); scene.add(sun.target);
// lighting mood per battlefield, and short-lived lights for gunfire and explosions
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const MOODS = {
  day:    { sky: ['#4f7fb8', '#8fb0d0', '#f2d9a8', '#f6e2b8'], fog: 0xd8cdb0, sun: 0xffd29a, si: 1.55, dir: [-62, 46, 36], hs: 0xbcd4f4, hg: 0x55502e, hi: 0.62, ex: 1.12, dome: true, land: 'hills' },
  grass:  { sky: ['#3f6fb0', '#88a8cc', '#ffd59a', '#ffe0a8'], fog: 0xd6c8a4, sun: 0xffc478, si: 1.75, dir: [-70, 36, 34], hs: 0xaecbf4, hg: 0x4c4a28, hi: 0.62, ex: 1.12, dome: true, land: 'hills' },
  desert: { sky: ['#6a8fc0', '#c3b9a8', '#f0b878', '#f6c48a'], fog: 0xe0b888, sun: 0xffbe78, si: 1.45, dir: [-52, 50, 28], hs: 0xc0b8e0, hg: 0x8a5a30, hi: 0.5, ex: 0.95, dome: true, land: 'mesa' },
  snow:   { sky: ['#31507e', '#7b98bc', '#d6dfe8', '#f4dccb'], fog: 0xc6d4e6, sun: 0xffd8c0, si: 1.0, dir: [-72, 30, 20], hs: 0x9cc0ff, hg: 0x8090a8, hi: 0.62, ex: 1.0, dome: true, land: 'peaks' },
  forest: { sky: ['#4a78a8', '#8fb0b8', '#d8e0b8', '#e6e8c0'], fog: 0xa8bca4, sun: 0xffe0a0, si: 1.6, dir: [-55, 55, 30], hs: 0xbfdcd0, hg: 0x33421f, hi: 0.7, ex: 1.12, dome: true, land: 'pines' },
  city:   { sky: ['#355b9c', '#7f9fc8', '#e9bd93', '#f4d3a4'], fog: 0xbfa794, sun: 0xffc184, si: 1.75, dir: [-64, 40, 42], hs: 0xb4c8ee, hg: 0x6e5a4a, hi: 0.78, ex: 1.1, dome: true, land: 'city' }
};
const clockHour = () => adm.on ? (adm.hour === undefined ? 12 : adm.hour) : (((camp.t || 0) / DAY) * 24 + 8) % 24;   // a campaign starts at 08:00
const clockDay = () => 1 + Math.floor((((camp.t || 0) / DAY) * 24 + 8) / 24);
const clockText = () => { const h = clockHour(); return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(h % 1 * 6) * 10).padStart(2, '0'); };
function applyTime(h) {   // over the battlefield's own mood: night is blue and dim (still readable), dawn and dusk are orange
  if (!sun.color || !hemi.color || !scene.fog.color) return;
  const day = Math.max(0, Math.min(1, Math.min(h - 5, 19.5 - h) / 2)), edge = Math.max(0, 1 - Math.min(Math.abs(h - 6.2), Math.abs(h - 18.3)) / 1.5), N = 1 - day;
  sun.color.lerp(new THREE.Color(0xff8a48), edge * 0.6); sun.color.lerp(new THREE.Color(0x8aa6e8), N * 0.9); sun.intensity *= 1 - 0.6 * N; hemi.color.lerp(new THREE.Color(0x5a74b8), N * 0.8); hemi.intensity *= 1 - 0.15 * N; scene.fog.color.lerp(new THREE.Color(0x121a30), N * 0.85);
  const c = scene.background && scene.background.image; if (c && c.getContext) { const x = c.getContext('2d'); x.fillStyle = 'rgba(255,128,64,' + edge * 0.35 + ')'; x.fillRect(0, 140, 4, 116); x.fillStyle = 'rgba(8,14,34,' + N * 0.85 + ')'; x.fillRect(0, 0, 4, 256); scene.background.needsUpdate = true; }
  if (skyDome && skyDome.material.color && skyDome.material.color.setRGB) skyDome.material.color.setRGB(1 - 0.82 * N, 1 - 0.8 * N - 0.18 * edge, 1 - 0.68 * N - 0.32 * edge);   // the painted sky follows the clock
}
// a painted sky that surrounds the battlefield: clouds, the sun where the light comes from, a hazy skyline and smoke far off
let skyDome = null;
function paintSky(m) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); if (!x.createRadialGradient) return null;
  let n = 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, W = 2048, hz = 512, hex = v => '#' + v.toString(16).padStart(6, '0');
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, m.sky[0]); g.addColorStop(0.55, m.sky[1]); g.addColorStop(0.88, m.sky[2]); g.addColorStop(1, m.sky[3]); x.fillStyle = g; x.fillRect(0, 0, W, hz);
  const blob = (px, py, rx, ry, col, a) => { for (const ox of [-W, 0, W]) { x.save(); x.translate(px + ox, py); x.scale(rx, ry); const q = x.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(' + col + ',' + a + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.restore(); } };
  const u = ((Math.atan2(m.dir[2], -m.dir[0]) / (Math.PI * 2)) % 1 + 1) % 1, sy = hz * (1 - Math.atan2(m.dir[1], Math.hypot(m.dir[0], m.dir[2])) / (Math.PI / 2) * 0.75);
  blob(u * W, sy, 300, 200, '255,214,150', 0.55); blob(u * W, sy, 70, 70, '255,236,200', 0.9); blob(u * W, sy, 20, 20, '255,255,240', 1);
  for (let i = 0; i < 90; i++) { const px = r() * W, py = 90 + r() * 360, k = 0.35 + (py / hz) * 0.8, rx = (50 + r() * 130) * k;   // cloud banks: soft shadow underneath, lit tops
    for (let j = 0; j < 5; j++) { const ox = (r() - 0.5) * rx * 1.4, oy = (r() - 0.5) * 16 * k; blob(px + ox, py + oy + 7, rx * 0.55, 13 * k + 4, '120,116,150', 0.2); blob(px + ox, py + oy - 3, rx * 0.5, 11 * k + 3, '255,228,205', 0.3); } }
  if (m.land === 'city') {
  for (const [col, hmin, hvar] of [['150,135,140', 14, 46], ['112,100,112', 6, 30]]) for (let px = 0; px < W; ) {   // two rows of broken towers in the haze
    const w = 12 + r() * 34, h = hmin + r() * r() * hvar; x.fillStyle = 'rgb(' + col + ')'; x.beginPath(); x.moveTo(px, hz + 6); x.lineTo(px, hz - h); x.lineTo(px + w * 0.45, hz - h - r() * 7); x.lineTo(px + w * 0.6, hz - h + r() * 8); x.lineTo(px + w, hz - h * (0.8 + r() * 0.2)); x.lineTo(px + w, hz + 6); x.fill(); px += w + r() * 14; }
  for (let i = 0; i < 5; i++) { let px = r() * W, py = hz - 14; for (let j = 0; j < 16; j++) { const t = j / 16; blob(px + t * t * 90, py - j * 11, 11 + t * 40, 11 + t * 24, '62,52,58', 0.62 * (1 - t * 0.75)); } }   // smoke columns
  } else paintLand(x, m.land, r, W, hz);
  const low = x.createLinearGradient(0, hz - 26, 0, hz + 40), f = m.fog, rgb = (f >> 16) + ',' + ((f >> 8) & 255) + ',' + (f & 255);
  low.addColorStop(0, 'rgba(' + rgb + ',0)'); low.addColorStop(0.55, 'rgba(' + rgb + ',0.75)'); low.addColorStop(1, hex(f)); x.fillStyle = low; x.fillRect(0, hz - 26, W, 66); x.fillStyle = hex(f); x.fillRect(0, hz + 40, W, 1024 - hz - 40);
  return new THREE.CanvasTexture(c);
}
// horizons: far ridges in the haze, each a closed loop around the sky so there is no seam
function paintLand(x, land, r, W, hz) {
  const ridge = (col, base, amp, sharp, step) => { const k = [3, 7, 13, 29].map((f, i) => [f + (r() * 3 | 0), r() * 6.283, [1, 0.55, 0.3, 0.14][i]]), pts = [];
    for (let px = 0; px <= W; px += step) { let v = 0; for (const [f, ph, a] of k) { const w = Math.sin(px / W * 6.283 * f + ph); v += a * (sharp ? 1 - 2 * Math.abs(w) : w); } pts.push([px, hz - Math.max(2, base + v * amp * 0.6)]); }
    x.fillStyle = col; x.beginPath(); x.moveTo(0, hz + 8); for (const p of pts) x.lineTo(p[0], p[1]); x.lineTo(W, hz + 8); x.fill(); return pts; };
  const smoke = n => { for (let i = 0; i < n; i++) { const px0 = r() * (W - 120), py = hz - 10; for (let j = 0; j < 14; j++) { const t = j / 14, cx = px0 + t * t * 80, cy = py - j * 10, rx = 9 + t * 34, q = x.createRadialGradient(cx, cy, 0, cx, cy, rx); q.addColorStop(0, 'rgba(58,50,56,' + 0.55 * (1 - t * 0.75) + ')'); q.addColorStop(1, 'rgba(58,50,56,0)'); x.fillStyle = q; x.fillRect(cx - rx, cy - rx, rx * 2, rx * 2); } } };
  if (land === 'mesa') {
    for (const [col, lo, hi, n] of [['#b98f86', 26, 60, 16], ['#96604a', 14, 42, 12]]) { ridge(col, 8, 7, false, 8); for (let i = 0; i < n; i++) { const w = 34 + r() * 120, h = lo + r() * (hi - lo), px = r() * (W - w - 30) + 15;
      x.fillStyle = col; x.beginPath(); x.moveTo(px - 14, hz + 6); x.lineTo(px, hz - h * 0.45); x.lineTo(px + 5, hz - h); x.lineTo(px + w * 0.5, hz - h - 3); x.lineTo(px + w - 6, hz - h + 2); x.lineTo(px + w, hz - h * 0.5); x.lineTo(px + w + 16, hz + 6); x.fill();
      x.fillStyle = 'rgba(255,214,160,0.22)'; x.fillRect(px + 5, hz - h, w - 11, 3); x.fillStyle = 'rgba(60,30,30,0.18)'; for (let y = hz - h + 9; y < hz - 8; y += 9) x.fillRect(px + 3, y, w - 6, 2); } }
  } else if (land === 'peaks') {
    for (const [col, base, amp, cap] of [['#7f95b8', 52, 46, 1], ['#94aac6', 22, 20, 0.6]]) { const pts = ridge(col, base, amp, true, 7); x.fillStyle = 'rgba(244,248,255,' + cap * 0.85 + ')';
      for (let i = 1; i < pts.length - 1; i++) { const [px, py] = pts[i]; if (hz - py > base * 0.85 && py <= pts[i - 1][1] && py <= pts[i + 1][1]) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + 26, py + 17 + r() * 6); x.lineTo(px + 10, py + 12); x.lineTo(px + 1, py + 22); x.lineTo(px - 11, py + 13); x.lineTo(px - 25, py + 18 + r() * 5); x.fill(); } } }
    ridge('#a9bdd4', 8, 8, false, 8);
  } else {
    const woods = land === 'pines';
    ridge(woods ? '#8aa6a4' : '#8f9fb8', 40, 30, false, 8); ridge(woods ? '#5f8274' : '#728a86', 24, 20, false, 8);
    const pts = ridge(woods ? '#35573f' : '#566d4c', 10, 10, false, 4);
    for (let i = 0; i < (woods ? 900 : 260); i++) { const k = 2 + (r() * (pts.length - 4) | 0), [px, py] = pts[k], h = (woods ? 10 : 6) + r() * (woods ? 24 : 9), w = h * 0.28;
      x.fillStyle = woods ? ['#2c4a36', '#365840', '#263f30'][i % 3] : ['#4a6240', '#587050'][i % 2];
      x.beginPath(); if (woods) { x.moveTo(px - w, py + 6); x.lineTo(px, py - h); x.lineTo(px + w, py + 6); } else x.ellipse(px, py, h * 0.6, h * 0.45, 0, 0, 6.283); x.fill(); }
  }
  if (land !== 'pines') smoke(3);
}
// ground textures for each kind of country (mostly grey, so the terrain colours show through)
const GTEX = {};
function themeGround(th) {
  if (th in GTEX) return GTEX[th];
  return (GTEX[th] = canvasTex(512, 512, (g, r) => {
    const wrap = f => { const x = r() * 512, y = r() * 512; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) if (x + ox > -70 && x + ox < 582 && y + oy > -70 && y + oy < 582) f(x + ox, y + oy); };
    const patch = (n, rad, col) => { for (let i = 0; i < n; i++) { const q = rad * (0.4 + r() * 0.6), c = col[r() * col.length | 0]; wrap((x, y) => { const gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(' + c + ',0.34)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }); } };
    const stroke = (n, len, col, lw, up) => { for (let i = 0; i < n; i++) { const a = up ? -1.57 + (r() - 0.5) * 1.6 : r() * 6.283, l = len * (0.5 + r()), x = r() * 512, y = r() * 512; g.strokeStyle = col[r() * col.length | 0]; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } };
    const pebble = (n, size) => { for (let i = 0; i < n; i++) { const x = r() * 512, y = r() * 512, s = 1 + r() * size; g.fillStyle = 'rgba(60,54,46,0.45)'; g.beginPath(); g.ellipse(x + 1, y + 2, s, s * 0.7, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgb(' + [200, 196, 188].map(v => v - (r() * 40 | 0)).join(',') + ')'; g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, 6.3); g.fill(); } };
    g.fillStyle = th === 'snow' ? '#e4e6ea' : '#cacaca'; g.fillRect(0, 0, 512, 512);
    if (th === 'desert') {
      patch(60, 70, ['120,100,80', '255,246,225']); speckle(g, r, 512, 512, 9000, 130, 255, 0.35);
      for (let y = 0; y < 512; y += 22) { const ph = r() * 6.3; for (const [col, dy] of [['rgba(255,248,228,0.55)', 0], ['rgba(115,92,68,0.3)', 5]]) { g.strokeStyle = col; g.lineWidth = 3.5; g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + dy + Math.sin(x / 512 * 6.283 * 3 + ph) * 6 + Math.sin(x / 512 * 6.283 * 7 + ph * 2) * 2.5); g.stroke(); } }
      pebble(120, 4.5); cracks(g, r, 512, 512, 7, 'rgba(105,80,58,0.45)');
    } else if (th === 'snow') {
      patch(70, 66, ['176,192,220', '255,255,255']); speckle(g, r, 512, 512, 3500, 190, 255, 0.5);
      for (let i = 0; i < 500; i++) { g.fillStyle = '#ffffff'; g.fillRect(r() * 512, r() * 512, 1.6, 1.6); }
      for (let t = 0; t < 5; t++) { let x = r() * 512, y = r() * 512; const a = r() * 6.3; for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(110,130,165,0.4)'; g.beginPath(); g.ellipse(x + (i % 2 ? 5 : -5) * Math.sin(a), y - (i % 2 ? 5 : -5) * Math.cos(a), 6, 3.5, a, 0, 6.3); g.fill(); x += Math.cos(a) * 15; y += Math.sin(a) * 15; } }
      stroke(70, 8, ['rgba(120,110,90,0.5)'], 1.2, true);
    } else if (th === 'forest') {
      patch(90, 60, ['70,52,34', '90,130,60', '235,228,200']); speckle(g, r, 512, 512, 5000, 90, 230, 0.4);
      for (let i = 0; i < 1500; i++) { const x = r() * 512, y = r() * 512, a = r() * 6.3, s = 2.5 + r() * 4; g.fillStyle = ['#d9b77a', '#a8894f', '#8f9a5c', '#e3c994', '#7d6848'][r() * 5 | 0]; g.beginPath(); g.ellipse(x, y, s, s * 0.45, a, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(60,44,26,0.55)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.stroke(); }
      stroke(150, 20, ['rgba(70,50,32,0.7)'], 2, false); stroke(1400, 7, ['rgba(235,245,190,0.6)', 'rgba(60,90,40,0.6)'], 1.3, true); pebble(60, 3.5);
    } else {
      patch(100, 58, ['110,90,60', '110,150,60', '250,245,195', '80,110,50']); speckle(g, r, 512, 512, 6000, 110, 245, 0.35);
      stroke(5200, 8, ['rgba(250,255,210,0.55)', 'rgba(72,100,42,0.55)', 'rgba(130,150,80,0.5)', 'rgba(170,150,100,0.45)'], 1.4, true); pebble(90, 4);
      for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? '#f4efd8' : '#e8d45a'; g.fillRect(r() * 512, r() * 512, 2.2, 2.2); }
    } }, true));
}
function setSky(m) {
  if (skyDome) skyDome.visible = !!m.dome;
  if (!m.dome || !THREE.SphereGeometry) return;
  const t = m.tex || (m.tex = paintSky(m)); if (!t) { if (skyDome) skyDome.visible = false; return; }
  if (!skyDome) {
    skyDome = new THREE.Mesh(new THREE.SphereGeometry(600, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    skyDome.renderOrder = -10; skyDome.frustumCulled = false; skyDome.onBeforeRender = (rn, sc, cm) => { skyDome.position.copy(cm.position); skyDome.updateMatrixWorld(); }; scene.add(skyDome); }
  if (skyDome.material.map !== t) skyDome.material.map = t;
  skyDome.visible = true;
}
function setMood(name) {
  const m = MOODS[name] || MOODS.day;
  if (!sun.color || !hemi.color || !hemi.groundColor) return;
  sun.color.setHex(m.sun); sun.intensity = m.si; SUNV.set(m.dir[0], m.dir[1], m.dir[2]); hemi.color.setHex(m.hs); hemi.groundColor.setHex(m.hg); hemi.intensity = m.hi; renderer.toneMappingExposure = m.ex;
  if (scene.fog.color) scene.fog.color.setHex(m.fog);
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; if (!c.getContext) return;
  const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); [0, 0.45, 0.8, 1].forEach((t, i) => gr.addColorStop(t, m.sky[i])); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  if (scene.background && scene.background.dispose) scene.background.dispose(); scene.background = new THREE.CanvasTexture(c);
  setSky(m);
}
const LAMPS = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.6); scene.add(l); return { l, t: 0, life: 1, p: 0 }; });
// cheap light you can see: soft additive glows on the ground and in the air (the real lights barely show on big flat ground)
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; if (!c.getContext || !THREE.Sprite) return null; const g = c.getContext('2d'); if (!g.createRadialGradient) return null;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const GLOWS = [], PGLOW = []; let glowG = null, sunDisc = null;
function glowMesh(flat) {
  const o = { map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false };
  const m = flat ? new THREE.Mesh(glowG || (glowG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial(Object.assign(o, { polygonOffset: true, polygonOffsetFactor: -3 }))) : new THREE.Sprite(new THREE.SpriteMaterial(o));
  m.visible = false; m.renderOrder = 3; scene.add(m); return m;
}
function glowAt(flat, x, y, z, col, size, life, op) {   // oldest slot is reused, so the cost stays fixed however big the fight
  if (!glowTex) return; const pool = GLOWS;
  let g = null; for (const q of pool) if (q.flat === flat && !q.m.visible) { g = q; break; }
  if (!g) { let n = 0; for (const q of pool) if (q.flat === flat) n++; if (n < (flat ? 20 : 14)) pool.push(g = { flat, m: glowMesh(flat) }); else for (const q of pool) if (q.flat === flat && (!g || q.t / q.life > g.t / g.life)) g = q; }
  g.t = 0; g.life = life; g.op = op; g.m.visible = true; g.m.position.set(x, y, z); g.m.scale.set(size, flat ? 1 : size, size); g.m.material.color.setHex(col); g.m.material.opacity = op;
}
function glowTick(dt) {
  for (const g of GLOWS) if (g.m.visible) { g.t += dt; if (g.t >= g.life) g.m.visible = false; else g.m.material.opacity = g.op * (1 - g.t / g.life); }
  if (!glowTex) return; let n = 0;
  for (const p of projs) {   // plasma and rockets light the ground as they pass
    if (n >= 24 || p.wait > 0 || !p.mesh || !p.mesh.visible || !(p.kind === 'plasma' || p.kind === 'rocket' || p.kind === 'mortar' || p.kind === 'flame')) continue;
    const q = p.mesh.position; if (Math.hypot(q.x - cam.x, q.z - cam.z) > 80) continue;
    const m = PGLOW[n] || (PGLOW[n] = glowMesh(true)); n++; const gy = H(q.x, q.z), h = clamp(1 - (q.y - gy) / 7, 0, 1);
    m.visible = true; m.position.set(q.x, gy + 0.14, q.z); const sz = p.kind === 'mortar' ? 6 : 3.6; m.scale.set(sz, 1, sz); m.material.color.setHex(p.col); m.material.opacity = 0.5 * h;
  }
  for (; n < PGLOW.length; n++) PGLOW[n].visible = false;
}
function lamp(x, y, z, col, power, dist, life) {   // takes the dimmest light; small flashes never steal from a big blast
  const gy = H(x, z), big = power >= 3 && dist > 20;
  glowAt(true, x, gy + 0.13, z, col, big ? dist * 0.7 : dist * 0.55, big ? life * 1.4 : life * 1.3, big ? 0.85 : 0.55);
  glowAt(false, x, y, z, col, big ? dist * 0.28 : 0.9 + power * 0.35, life, big ? 0.7 : 0.65);
  let best = null; for (const s of LAMPS) if (!best || s.l.intensity < best.l.intensity) best = s;
  if (!best.l.color || !best.l.color.setHex || best.l.intensity > power) return;
  best.l.color.setHex(col); best.l.position.set(x, y, z); best.l.distance = dist; best.l.intensity = best.p = power; best.t = 0; best.life = life;
}
function lampTick(dt) { for (const s of LAMPS) if (s.l.intensity > 0) { s.t += dt; s.l.intensity = Math.max(0, s.p * (1 - s.t / s.life)); } }
function flashAt(s) {   // the light thrown by one shot
  if (!s.def || Math.hypot(s.x - cam.x, s.z - cam.z) > 90) return;
  const veh = s.def.veh, f = veh ? 3.5 : 1.3; lamp(s.x + Math.sin(s.ang) * f, H(s.x, s.z) + (s.elv || 0) + (veh ? 2.6 : 1.7), s.z + Math.cos(s.ang) * f, s.def.side === 'C' ? 0xc08aff : 0xffc060, veh ? 3 : 1.6, veh ? 18 : 10, veh ? 0.18 : 0.1);
}
function shade(root, recv) { root.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.castShadow = true; if (recv) o.receiveShadow = true; } }); }

let groundMesh = null;
const GRAIN = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; if (!c.getContext) return null; const g = c.getContext('2d'); g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, 256, 256);   // fine speckle, blades and soil crumbs, tiled over the whole ground
  for (let i = 0; i < 5200; i++) { const v = 150 + Math.floor(Math.random() * 105); g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.5)'; const x = Math.random() * 256, y = Math.random() * 256; g.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 3); }
  for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(90,90,90,' + (0.1 + Math.random() * 0.12) + ')'; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })();
// ---------------------------------------------------------------- city streets: worn asphalt with lane paint, kerbed pavements, crossings, scorch marks and loose debris
let CSTREET = null;
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext && c.getContext('2d'); if (!g || !g.createRadialGradient) return null;
  let n = 11; draw(g, () => (n = (n * 16807) % 2147483647) / 2147483647);
  const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function speckle(g, r, w, h, n, lo, hi, a) { for (let i = 0; i < n; i++) { const v = lo + (r() * (hi - lo) | 0); g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a + ')'; g.fillRect(r() * w, r() * h, 1 + r() * 2.5, 1 + r() * 2.5); } }
function cracks(g, r, w, h, n, col) { g.strokeStyle = col; for (let i = 0; i < n; i++) { let x = r() * w, y = r() * h, a = r() * 6.3; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.5; x += Math.cos(a) * 11; y += Math.sin(a) * 11; g.lineTo(x, y); } g.stroke(); } }
const asphalt = (g, r, w, h) => { g.fillStyle = '#55555a'; g.fillRect(0, 0, w, h); speckle(g, r, w, h, w * h / 14, 45, 135, 0.45);
  for (let i = 0; i < 9; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,30,34,0.35)' : 'rgba(120,115,108,0.18)'; g.fillRect(r() * w, r() * h, 30 + r() * 90, 18 + r() * 50); } };
function cityTex() {
  if (CSTREET) return CSTREET;
  const road = canvasTex(1024, 704, (g, r) => { const W = 1024, H2 = 704; asphalt(g, r, W, H2);
    for (const y of [180, 524]) { g.fillStyle = 'rgba(20,20,22,0.22)'; g.fillRect(0, y - 62, W, 26); g.fillRect(0, y + 36, W, 26); }   // tyre tracks
    cracks(g, r, W, H2, 46, 'rgba(18,18,20,0.75)');
    g.fillStyle = 'rgba(214,176,70,0.85)'; g.fillRect(0, 338, W, 9); g.fillRect(0, 357, W, 9); g.fillStyle = 'rgba(225,222,212,0.8)'; g.fillRect(0, 30, W, 10); g.fillRect(0, 664, W, 10);
    for (const y of [186, 514]) for (let x = 40; x < W; x += 256) g.fillRect(x, y, 120, 9);
    speckle(g, r, W, H2, 5000, 70, 100, 0.7); }, true);   // paint worn away in flecks
  if (!road) return null;
  const cross = canvasTex(704, 704, (g, r) => { asphalt(g, r, 704, 704); cracks(g, r, 704, 704, 30, 'rgba(18,18,20,0.75)'); g.fillStyle = 'rgba(225,222,212,0.72)';
    for (let k = 70; k < 620; k += 70) { g.fillRect(k, 14, 36, 86); g.fillRect(k, 604, 36, 86); g.fillRect(14, k, 86, 36); g.fillRect(604, k, 86, 36); }
    g.fillStyle = '#333338'; g.beginPath(); g.arc(430, 300, 34, 0, 6.3); g.fill(); g.strokeStyle = '#77736c'; g.lineWidth = 5; g.stroke(); speckle(g, r, 704, 704, 3000, 70, 100, 0.7); }, false);
  const walk = canvasTex(256, 128, (g, r) => { g.fillStyle = '#a7a299'; g.fillRect(0, 0, 256, 128); speckle(g, r, 256, 128, 2600, 90, 200, 0.4); g.fillStyle = 'rgba(60,56,52,0.7)'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 3, 128); g.fillRect(0, 62, 256, 3); cracks(g, r, 256, 128, 6, 'rgba(60,56,52,0.6)'); g.fillStyle = '#cbc6bb'; g.fillRect(0, 0, 256, 8); }, true);
  const pave = canvasTex(512, 512, (g, r) => { g.fillStyle = '#cfcbc4'; g.fillRect(0, 0, 512, 512); speckle(g, r, 512, 512, 9000, 110, 240, 0.4);
    for (let x = 0; x < 512; x += 128) for (let y = 0; y < 512; y += 128) { g.fillStyle = 'rgba(' + (r() < 0.5 ? '40,36,32' : '255,250,240') + ',' + r() * 0.14 + ')'; g.fillRect(x, y, 128, 128); }
    g.fillStyle = 'rgba(80,74,66,0.6)'; for (let k = 0; k < 512; k += 128) { g.fillRect(k, 0, 4, 512); g.fillRect(0, k, 512, 4); } cracks(g, r, 512, 512, 26, 'rgba(70,64,56,0.65)'); }, true);
  const scorch = canvasTex(256, 256, (g, r) => { const q = g.createRadialGradient(128, 128, 6, 128, 128, 126); q.addColorStop(0, 'rgba(8,6,5,0.92)'); q.addColorStop(0.4, 'rgba(24,18,14,0.7)'); q.addColorStop(1, 'rgba(30,22,16,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(14,10,8,0.55)'; for (let i = 0; i < 26; i++) { const a = r() * 6.3, l = 50 + r() * 74; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke(); } speckle(g, r, 256, 256, 500, 60, 130, 0.25); }, false);
  return (CSTREET = { road, cross, walk, pave, scorch });
}
function cityStreets(T) {
  if (!THREE.BufferGeometry || !THREE.Float32BufferAttribute) return false;
  const X = cityTex(); if (!X) return false;
  let n = 5; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const bag = () => ({ p: [], u: [] });
  const quad = (b, x0, z0, x1, z1, lift, uv) => { const P = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]].map(([x, z]) => [x, H(x, z) + lift, z, ...uv(x, z)]); for (const k of [0, 1, 2, 0, 2, 3]) { b.p.push(P[k][0], P[k][1], P[k][2]); b.u.push(P[k][3], P[k][4]); } };
  const strip = (b, x0, z0, x1, z1, lift, uv) => { const nx = Math.max(1, Math.ceil((x1 - x0) / 4)), nz = Math.max(1, Math.ceil((z1 - z0) / 4)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) quad(b, x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * (j + 1) / nz, lift, uv); };
  const emit = (b, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.userData.decal = true; o.userData.baked = true; o.receiveShadow = true; T.add(o); };
  const mt = (map, o) => new THREE.MeshLambertMaterial(Object.assign({ map, polygonOffset: true, polygonOffsetFactor: -3 }, o));
  const ZS = [-96, -64, -32, 0, 32, 64, 96], XS = [-68, -34, 0, 36, 72, 108], road = bag(), cross = bag(), walk = bag(), mark = bag();
  const gaps = (list, a, b, half) => { const out = []; let p = a; for (const c of list) { if (c - half > p) out.push([p, c - half]); p = c + half; } if (b > p) out.push([p, b]); return out; };
  for (const z of ZS) {
    for (const [a, b] of gaps(XS, -123, 127, 5.5)) strip(road, a, z - 5.5, b, z + 5.5, 0.07, (x, zz) => [x / 16, (zz - z + 5.5) / 11]);
    for (const [a, b] of gaps(XS, -123, 127, 5.5)) { strip(walk, a, z - 7.7, b, z - 5.5, 0.12, (x, zz) => [x / 4.4, (z - 5.5 - zz) / -2.2 + 1]); strip(walk, a, z + 5.5, b, z + 7.7, 0.12, (x, zz) => [x / 4.4, 1 - (zz - z - 5.5) / 2.2]); }
    for (const x of XS) strip(cross, x - 5.5, z - 5.5, x + 5.5, z + 5.5, 0.09, (xx, zz) => [(xx - x + 5.5) / 11, (zz - z + 5.5) / 11]);
  }
  for (const x of XS) for (const [a, b] of gaps(ZS, -116, 116, 5.5)) {
    strip(road, x - 5.5, a, x + 5.5, b, 0.075, (xx, z) => [z / 16, (xx - x + 5.5) / 11]);
    const c = a + 2.2 > b ? b : a + 2.2, d = Math.max(c, b - 2.2);   // leave the corners to the cross street's pavement
    if (d > c) { strip(walk, x - 7.7, c, x - 5.5, d, 0.12, (xx, z) => [z / 4.4, (xx - x + 7.7) / 2.2]); strip(walk, x + 5.5, c, x + 7.7, d, 0.12, (xx, z) => [z / 4.4, 1 - (xx - x - 5.5) / 2.2]); }
  }
  for (let i = 0; i < 90; i++) {   // shell hits and burn marks, mostly out on the streets
    const on = r(), x = on < 0.35 ? XS[r() * XS.length | 0] + (r() - 0.5) * 9 : -110 + r() * 225, z = on >= 0.35 && on < 0.75 ? ZS[r() * ZS.length | 0] + (r() - 0.5) * 9 : -105 + r() * 210, s = 1.2 + r() * r() * 4;
    quad(mark, x - s, z - s, x + s, z + s, 0.14 + (i % 5) * 0.004, (xx, zz) => [(xx - x + s) / (2 * s), (zz - z + s) / (2 * s)]);
  }
  emit(road, mt(X.road)); emit(cross, mt(X.cross)); emit(walk, mt(X.walk, { polygonOffsetFactor: -4 })); emit(mark, mt(X.scorch, { transparent: true, depthWrite: false, polygonOffsetFactor: -6 }));
  const chips = [bag(), bag()];   // loose chunks of concrete and brick
  for (let i = 0; i < 1500; i++) {
    const near = r() < 0.6, cx = near ? XS[r() * XS.length | 0] + (r() < 0.5 ? -1 : 1) * (4 + r() * 4) : -115 + r() * 235, cz = near ? -108 + r() * 216 : ZS[r() * ZS.length | 0] + (r() < 0.5 ? -1 : 1) * (4 + r() * 4), s = 0.07 + r() * r() * 0.34, y = H(cx, cz) + 0.1;
    const v = [0, 1, 2].map(k => { const a = k * 2.1 + r(); return [cx + Math.cos(a) * s, y, cz + Math.sin(a) * s]; }), top = [cx + (r() - 0.5) * s, y + s * (0.5 + r() * 0.6), cz + (r() - 0.5) * s], b = chips[r() < 0.75 ? 0 : 1];
    for (let k = 0; k < 3; k++) for (const q of [v[(k + 1) % 3], v[k], top]) { b.p.push(q[0], q[1], q[2]); b.u.push(0, 0); }
  }
  emit(chips[0], new THREE.MeshLambertMaterial({ color: 0x8f8a80, side: THREE.DoubleSide })); emit(chips[1], new THREE.MeshLambertMaterial({ color: 0x8a4f3c, side: THREE.DoubleSide }));
  return true;
}
// ---------------------------------------------------------------- city buildings: painted facades with shopfronts, blown-out floors, roof clutter
let CBLD = null;
function cityBld() {
  if (CBLD) return CBLD;
  const glass = (g, r, x, y, w, h) => { const q = g.createLinearGradient(x, y, x + w * 0.4, y + h), k = r();
    if (k < 0.14) { g.fillStyle = '#0b0b0d'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(160,190,200,0.55)'; for (let i = 0; i < 4; i++) { g.beginPath(); const sx = x + r() * w; g.moveTo(sx, r() < 0.5 ? y : y + h); g.lineTo(sx + 6 + r() * 12, y + r() * h); g.lineTo(sx - 4 - r() * 10, y + r() * h); g.fill(); } return; }   // smashed
    if (k < 0.2) { g.fillStyle = '#6d5236'; g.fillRect(x, y, w, h); g.strokeStyle = '#3f2e1c'; g.lineWidth = 3; for (let i = 6; i < h; i += 14) { g.beginPath(); g.moveTo(x, y + i + r() * 5); g.lineTo(x + w, y + i - r() * 5); g.stroke(); } return; }   // boarded
    if (k < 0.26) { q.addColorStop(0, '#ffd88a'); q.addColorStop(1, '#a8702c'); } else { q.addColorStop(0, '#8fb0c8'); q.addColorStop(0.45, '#3d566e'); q.addColorStop(1, '#1d2836'); }
    g.fillStyle = q; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.45, y); g.lineTo(x + w * 0.65, y); g.lineTo(x + w * 0.2, y + h); g.fill(); };
  const wall = style => canvasTex(512, 512, (g, r) => {
    g.fillStyle = '#e8e5de'; g.fillRect(0, 0, 512, 512); speckle(g, r, 512, 512, 7000, 140, 255, 0.35);
    if (style === 1) { g.fillStyle = 'rgba(90,60,45,0.28)'; for (let y = 0; y < 512; y += 12) { g.fillRect(0, y, 512, 2); for (let x = (y / 12 % 2) * 13; x < 512; x += 26) g.fillRect(x, y, 2, 12); } }   // brick
    for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 4; cx++) { const X = cx * 128, Y = cy * 128;
      if (style === 2) { g.fillStyle = '#44484e'; g.fillRect(X, Y + 30, 128, 74); for (let i = 0; i < 2; i++) glass(g, r, X + 4 + i * 62, Y + 34, 58, 66); g.fillStyle = 'rgba(70,66,60,0.5)'; g.fillRect(X, Y + 104, 128, 5); continue; }   // office bands
      g.fillStyle = '#55524c'; g.fillRect(X + 30, Y + 24, 68, 82); glass(g, r, X + 35, Y + 29, 58, 72); g.fillStyle = '#d4d0c6'; g.fillRect(X + 62, Y + 29, 4, 72); g.fillRect(X + 35, Y + 58, 58, 4);
      g.fillStyle = '#f6f3ea'; g.fillRect(X + 24, Y + 106, 80, 9); g.fillStyle = 'rgba(40,34,28,0.35)'; g.fillRect(X + 24, Y + 115, 80, 4);
      if (r() < 0.35) { const q = g.createLinearGradient(0, Y + 115, 0, Y + 128); q.addColorStop(0, 'rgba(60,50,40,0.35)'); q.addColorStop(1, 'rgba(60,50,40,0)'); g.fillStyle = q; g.fillRect(X + 34 + r() * 30, Y + 115, 20 + r() * 30, 13); }
      if (r() < 0.1) { const q = g.createRadialGradient(X + 64, Y + 24, 4, X + 64, Y + 14, 56); q.addColorStop(0, 'rgba(10,8,6,0.85)'); q.addColorStop(1, 'rgba(10,8,6,0)'); g.fillStyle = q; g.fillRect(X, Y - 20, 128, 90); } }   // soot from a fire inside
    g.fillStyle = 'rgba(60,54,46,0.5)'; for (let y = 124; y < 512; y += 128) g.fillRect(0, y, 512, 4);
    cracks(g, r, 512, 512, 14, 'rgba(50,44,38,0.55)'); }, true);
  const walls = [wall(0), wall(1), wall(2)]; if (!walls[0]) return null;
  const shop = canvasTex(512, 128, (g, r) => { g.fillStyle = '#a49e94'; g.fillRect(0, 0, 512, 128); speckle(g, r, 512, 128, 2500, 60, 200, 0.35);
    for (let k = 0; k < 4; k++) { const X = k * 128, sign = ['#8a3a32', '#2f5a6e', '#b7892a', '#3c5a40'][k]; g.fillStyle = sign; g.fillRect(X + 8, 8, 112, 22); g.fillStyle = 'rgba(255,245,220,0.8)'; for (let c = 0; c < 7; c++) g.fillRect(X + 22 + c * 12, 14, 7, 10);
      if (k === 1) { g.fillStyle = '#7d8084'; g.fillRect(X + 10, 34, 108, 88); g.fillStyle = 'rgba(40,40,44,0.6)'; for (let y = 38; y < 122; y += 7) g.fillRect(X + 10, y, 108, 2); }   // shutter down
      else { g.fillStyle = '#2b2925'; g.fillRect(X + 10, 34, 70, 80); glass(g, r, X + 14, 38, 62, 72); g.fillStyle = '#3a2c20'; g.fillRect(X + 86, 34, 32, 94); g.fillStyle = '#141210'; g.fillRect(X + 90, 40, 24, 88); g.fillStyle = '#caa54a'; g.fillRect(X + 92, 82, 4, 8); } }
    g.fillStyle = 'rgba(30,26,22,0.45)'; g.fillRect(0, 122, 512, 6); }, true);
  const hole = canvasTex(256, 256, (g, r) => { const jag = (rad, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283, q = rad * (0.68 + r() * 0.32); g.lineTo(128 + Math.cos(a) * q * 1.05, 128 + Math.sin(a) * q); } g.fill(); };
    jag(126, 'rgba(30,22,16,0.55)'); jag(108, '#8d877c'); jag(94, '#17120f'); g.fillStyle = '#6b655c'; g.fillRect(52, 122, 150, 12); g.fillStyle = '#3a342d'; g.fillRect(52, 134, 150, 5);
    g.strokeStyle = '#7a4a30'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 55 + r() * 140; g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + r() * 30 - 15, 150, x + r() * 40 - 20, 165 + r() * 35); g.stroke(); }
    cracks(g, r, 256, 256, 12, 'rgba(20,14,10,0.6)'); }, false);
  const mats = {};
  return (CBLD = { walls, shop, hole, mat: (map, col, o) => mats[map.uuid + col] || (mats[map.uuid + col] = new THREE.MeshLambertMaterial(Object.assign({ map, color: col }, o))) });
}
function facade(T, x, z, w, d, h, col) {
  if (!THREE.BufferGeometry || !THREE.Float32BufferAttribute) return false;
  const B = cityBld(); if (!B) return false;
  let n = (Math.abs(x * 131 + z * 17) | 0) % 2147483646 + 1; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; r(); r();
  const style = r() * 3 | 0, tint = new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.3).getHex(), hw = w / 2, hd = d / 2;
  const sides = [[-hw, hd, hw, hd], [hw, hd, hw, -hd], [hw, -hd, -hw, -hd], [-hw, -hd, -hw, hd]];   // corners of each wall, outside facing
  const skin = (y0, y1, map, color, uw, vh, out) => { const p = [], uv = []; let u0 = (r() * 4 | 0) / 4;
    for (const [ax, az, bx, bz] of sides) { const L = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(L / (uw / 4))) / 4, nx = -(bz - az) / L * out, nz = (bx - ax) / L * out, P = [[ax, y0, az, u0, 0], [bx, y0, bz, u0 + k, 0], [bx, y1, bz, u0 + k, (y1 - y0) / vh], [ax, y1, az, u0, (y1 - y0) / vh]];
      for (const i of [0, 1, 2, 0, 2, 3]) { p.push(P[i][0] - nx, P[i][1], P[i][2] - nz); uv.push(P[i][3], P[i][4]); } u0 += k; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const o = new THREE.Mesh(g, B.mat(map, color)); o.position.set(x, 0, z); o.receiveShadow = true; T.add(o); return o; };
  const box = (bw, bh, bd, c, px, py, pz, ry) => { const m = part(T, bw, bh, bd, mat(c), px, py, pz); if (ry) m.rotation.y = ry; return m; };
  skin(-1.4, 0, B.shop, 0x6a655e, 10.8, 2.6, 0); skin(0, 2.6, B.shop, 0xffffff, 10.8, 2.6, 0);
  skin(2.6, h, B.walls[style], tint, 10.8, 9.6, 0);
  for (const [bx, bz, bw, bd] of [[0, hd + 0.08, w + 0.4, 0.24], [0, -hd - 0.08, w + 0.4, 0.24], [hw + 0.08, 0, 0.24, d], [-hw - 0.08, 0, 0.24, d]]) { box(bw, 0.55, bd, 0x8c877e, x + bx, h + 0.65, z + bz); box(bw, 0.2, bd + 0.02, 0x6f6a62, x + bx, 2.65, z + bz); }   // parapet and the ledge over the shops
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.42, h, 0.42, 0x9a948a, x + sx * hw, h / 2, z + sz * hd);   // corner piers
  for (let i = 0; i < 2; i++) { const ux = x + (r() - 0.5) * (w - 4), uz = z + (r() - 0.5) * (d - 4); box(1.7, 0.9, 1.2, 0xb4b6b4, ux, h + 0.85, uz); box(0.8, 0.08, 0.8, 0x34373a, ux, h + 1.34, uz); }   // air units
  if (r() < 0.5) { const ux = x + (r() - 0.5) * (w - 3), uz = z + (r() - 0.5) * (d - 3); box(0.1, 3.4, 0.1, 0x3a3d40, ux, h + 2.1, uz); box(1.2, 0.08, 0.08, 0x3a3d40, ux, h + 3.2, uz); }
  const holes = r() < 0.3 ? 0 : r() < 0.7 ? 1 : 2;
  for (let i = 0; i < holes; i++) {   // shell damage: a torn opening with floor and rebar showing, rubble spilled underneath
    const [ax, az, bx, bz] = sides[r() * 4 | 0], L = Math.hypot(bx - ax, bz - az), t = 0.22 + r() * 0.56, sz = Math.min(2.4 + r() * 2.6, h - 2), px = ax + (bx - ax) * t, pz = az + (bz - az) * t, nx = -(bz - az) / L, nz = (bx - ax) / L;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(sz * 1.15, sz), B.mat(B.hole, 0xffffff, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    o.position.set(x + px + nx * 0.05, 2.4 + r() * Math.max(0.1, h - sz - 2.4) + sz / 2, z + pz + nz * 0.05); o.rotation.y = Math.atan2(nx, nz); o.userData.decal = true; T.add(o);
    for (let k = 0; k < 7; k++) { const q = 0.25 + r() * 0.6, m = box(q * 1.5, q * 0.5, q, r() < 0.5 ? 0x8a857c : 0x8a5a46, x + px + nx * (0.4 + r() * 1.1) + (r() - 0.5) * sz * (nz ? 1 : 0.3), q * 0.2, z + pz + nz * (0.4 + r() * 1.1) + (r() - 0.5) * sz * (nx ? 1 : 0.3), r() * 3); m.rotation.z = (r() - 0.5) * 0.5; }
  }
  return true;
}
function buildGround() {   // (FLATC, when set, is picked up by H)
  const g = new THREE.PlaneGeometry(HALF * 3, HALF * 3, 240, 240);
  g.rotateX(-Math.PI / 2);
  { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, H(q.getX(i), q.getZ(i))); }
  const cols = [], c = new THREE.Color(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = H(x, z);
    const big = Math.sin(x * 0.028 + 2) * Math.cos(z * 0.022), mid = Math.sin(x * 0.11 + z * 0.07) * Math.cos(z * 0.09 - x * 0.04), fine = Math.random() * 0.1;
    const sl = Math.hypot(H(x + 2, z) - H(x - 2, z), H(x, z + 2) - H(x, z - 2)) / 4;            // steepness
    const dry = clamp((big * 0.5 + 0.5) * 0.7 + (h - 1.5) * 0.06, 0, 1), rock = clamp((sl - 0.12) * 5, 0, 1), lush = clamp(0.5 - h * 0.08 + mid * 0.2, 0, 1);
    let r = 0.27 + dry * 0.17 - lush * 0.04 + mid * 0.03 + fine, gg = 0.42 + dry * 0.02 + lush * 0.07 + mid * 0.04 + fine, b = 0.21 + dry * 0.02 - lush * 0.02 + fine * 0.6;
    const mx = (u, v, t) => u + (v - u) * t; r = mx(r, 0.46, rock * 0.55); gg = mx(gg, 0.4, rock * 0.55); b = mx(b, 0.31, rock * 0.55);   // bare earth on slopes
    { const lu = (r + gg + b) / 3; r = (r + (lu - r) * MAP.gray) * MAP.tint[0]; gg = (gg + (lu - gg) * MAP.gray) * MAP.tint[1]; b = (b + (lu - b) * MAP.gray) * MAP.tint[2]; }
    { const pa = Math.sin(x * 0.047 + 1.3) * Math.sin(z * 0.053 - 0.7) + Math.sin(x * 0.019 - z * 0.023) * 0.6, fl = Math.sin(x * 0.31 + z * 0.17) * Math.sin(z * 0.29 - x * 0.13);   // meadow, straw and clover patches, small flower-ish flecks
      if (pa > 0.55) { r = mx(r, 0.52, (pa - 0.55) * 0.9); gg = mx(gg, 0.5, (pa - 0.55) * 0.9); b = mx(b, 0.24, (pa - 0.55) * 0.9); }   // dry straw
      else if (pa < -0.6) { r = mx(r, 0.2, (-pa - 0.6) * 0.9); gg = mx(gg, 0.46, (-pa - 0.6) * 0.9); b = mx(b, 0.17, (-pa - 0.6) * 0.9); }   // lush
      if (fl > 0.93 && rock < 0.3) { r = mx(r, 0.8, 0.5); gg = mx(gg, 0.75, 0.5); b = mx(b, 0.35, 0.5); } }
    if (MAP.theme && MAP.theme !== 'grass') {
      const n = big * 0.5 + mid * 0.5 + fine - 0.05;
      if (MAP.theme === 'desert') { r = 0.66 + n * 0.09; gg = 0.5 + n * 0.08; b = 0.3 + n * 0.05; }
      else if (MAP.theme === 'forest') { const trail = forestTrail(x, z) < 4.5; r = (trail ? 0.42 : 0.2) + n * 0.07; gg = (trail ? 0.32 : 0.3) + n * 0.09; b = (trail ? 0.2 : 0.14) + n * 0.04; }
      else if (MAP.theme === 'snow') { r = 0.8 + n * 0.07; gg = 0.84 + n * 0.07; b = 0.9 + n * 0.06; }
      else { const d = clamp((Math.sin(x * 0.09 + z * 0.05) * Math.sin(z * 0.11 - x * 0.03) + Math.sin(x * 0.23) * Math.sin(z * 0.19) * 0.5 - 0.15) * 1.3, 0, 1); r = 0.43 + n * 0.05 - d * 0.04; gg = r - d * 0.04; b = r + 0.01 - d * 0.11; }   // paving, with dirt blown over it in drifts
      if (rock > 0 && MAP.theme !== 'city') { const k = rock * 0.45; r += (0.42 - r) * k; gg += (0.36 - gg) * k; b += (0.32 - b) * k; }
    }
    c.setRGB(r, gg, b);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  if (groundMesh) { scene.remove(groundMesh); if (groundMesh.geometry && groundMesh.geometry.dispose) groundMesh.geometry.dispose(); }
  { const slab = MAP.theme === 'city' && cityTex(), own = !slab && themeGround(MAP.theme || 'grass'), map = slab ? slab.pave : own || GRAIN, tile = slab ? 8 : own ? 13 : 9; if (map) map.repeat.set(HALF * 3 / tile, HALF * 3 / tile); const gm = new THREE.Mesh(g, new THREE.MeshLambertMaterial(map ? { vertexColors: true, map } : { vertexColors: true })); gm.receiveShadow = true; scene.add(gm); groundMesh = gm; }
}

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------- first person: your own arms and gun, drawn over the world
let fpOn = true; try { fpOn = localStorage.getItem('zeta.eye') !== '0'; } catch (e) {}
const FPV = { S: null, cam: null, root: null, guns: {}, id: null, show: false, t: 0, bob: 0, draw: 0, kz: 0, kzv: 0, kr: 0, krv: 0, sx: 0, sy: 0, hd: 0, pit: 0, spr: 0, shots: 0, cas: [], flash: 0, pump: 9 };
// per weapon: receiver length, barrel length, barrel size, magazine, sight ('iron', 'holo', 'scope'), body and accent colours
const FPG = {
  ar: { rec: 0.34, bar: 0.14, br: 0.018, mag: 'box', sight: 'holo', c: 0x3f4a3a, a: 0x8fd0ff }, br: { rec: 0.38, bar: 0.22, br: 0.015, mag: 'box', sight: 'scope', c: 0x4a5040, a: 0xffb040 },
  dmr: { rec: 0.4, bar: 0.32, br: 0.014, mag: 'box', sight: 'scope', c: 0x54493a, a: 0xff6a40 }, pistol: { rec: 0.17, bar: 0.02, br: 0.014, mag: 'grip', sight: 'iron', c: 0x34383e, a: 0xaab4c0, small: 1 },
  smg: { rec: 0.24, bar: 0.07, br: 0.016, mag: 'long', sight: 'holo', c: 0x2c3a34, a: 0x9dff7a }, shotgun: { rec: 0.3, bar: 0.3, br: 0.024, mag: 'none', sight: 'iron', c: 0x3a302a, a: 0xffa040, pump: 1 },
  rail: { rec: 0.42, bar: 0.34, br: 0.02, mag: 'cell', sight: 'scope', c: 0x2a3550, a: 0x50e0ff, rails: 1 }, rl: { rec: 0.5, bar: 0.18, br: 0.075, mag: 'none', sight: 'iron', c: 0x44503a, a: 0xff5a3a, tube: 1 },
  mg: { rec: 0.4, bar: 0.3, br: 0.022, mag: 'drum', sight: 'iron', c: 0x3a3f36, a: 0xd8c060 }
};
function fpBox(p, w, h, d, c, x, y, z, rx) { return part(p, w, h, d, mat(c), x, y, z, rx); }
function fpCyl(p, r, len, c, x, y, z) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat(c)); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); p.add(m); return m; }
function fpArmCols() { const m = STAGE[stageIx()].model; return m === 'spartan' ? { sl: 0x34482a, pl: 0x4a5f36, gl: 0x1c1f22 } : m === 'odst' ? { sl: 0x1c2025, pl: 0x2a2f36, gl: 0x121417 } : { sl: 0x35462a, pl: 0x46583a, gl: 0x2c261e }; }
function fpRod(p, r0, r1, len, c, x, y, z) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 12), mat(c)); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); p.add(m); return m; }   // r0 at the near end toward the hand, r1 further back
function fpBall(p, r, c, x, y, z, sx, sy, sz) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(c)); m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); p.add(m); return m; }
function fpHand(g, K, x, y, z, left) {   // gloved hand with jointed fingers round the grip, and a rounded sleeve running back out of view
  const h = new THREE.Group(); h.position.set(x, y, z); g.add(h); const sg = left ? -1 : 1;
  fpBall(h, 0.042, K.gl, 0, 0, 0.004, 0.85, 1.05, 1.05); fpBall(h, 0.026, K.pl, sg * 0.026, 0.006, 0.006, 0.6, 1.2, 1.2);   // palm and knuckle plate
  for (let i = 0; i < 4; i++) { const yy = 0.028 - i * 0.019; fpRod(h, 0.0095, 0.0095, 0.05, K.gl, sg * 0.014, yy, -0.026); fpBall(h, 0.0105, K.gl, sg * 0.014, yy, -0.052); const t = fpRod(h, 0.0085, 0.0085, 0.038, K.gl, -sg * 0.008, yy, -0.052); t.rotation.set(0, 0, Math.PI / 2); fpBall(h, 0.009, K.gl, -sg * 0.028, yy, -0.052); }
  const th = fpRod(h, 0.011, 0.009, 0.062, K.gl, -sg * 0.026, 0.04, -0.016); th.rotation.x = Math.PI / 2 - 0.2;
  const arm = new THREE.Group(); arm.position.set(sg * 0.01, -0.018, 0.036); arm.rotation.set(left ? 0.62 : 0.5, sg * (left ? 0.62 : 0.3), 0); h.add(arm);
  fpRod(arm, 0.027, 0.031, 0.05, K.gl, 0, 0, 0.022); fpRod(arm, 0.033, 0.033, 0.012, K.pl, 0, 0, 0.05);   // glove cuff and strap
  fpRod(arm, 0.031, 0.044, 0.19, K.sl, 0, 0, 0.15); fpBall(arm, 0.034, K.pl, 0, 0.02, 0.15, 0.95, 0.55, 2); fpRod(arm, 0.047, 0.047, 0.018, K.pl, 0, 0, 0.245); fpBall(arm, 0.046, K.sl, 0, 0, 0.26);
  fpRod(arm, 0.044, 0.05, 0.3, K.sl, 0, -0.004, 0.41);
  h.userData.arm = arm; return h;
}
function fpGun(id) {
  const q = FPG[id] || FPG.ar, K = fpArmCols(), g = new THREE.Group(), D = 0x1b1e22, S = 0x6a727c, L = q.rec, front = -L / 2;
  if (q.tube) { fpCyl(g, q.br, L, q.c, 0, 0.02, -0.02); fpCyl(g, q.br * 1.2, 0.07, D, 0, 0.02, front - 0.02); fpCyl(g, q.br * 1.25, 0.09, D, 0, 0.02, L / 2); fpCyl(g, q.br * 1.05, 0.03, q.a, 0, 0.02, front + 0.08); }
  else {
    fpBox(g, 0.066, 0.08, L, q.c, 0, 0, 0); fpBox(g, 0.05, 0.022, L * 0.92, D, 0, 0.05, -0.01); for (let z = -L / 2 + 0.04; z < L / 2 - 0.03; z += 0.035) fpBox(g, 0.052, 0.008, 0.014, S, 0, 0.064, z);
    fpBox(g, 0.07, 0.012, L * 0.5, q.a, 0, 0.012, 0.02); fpBox(g, 0.074, 0.03, 0.09, D, 0, -0.01, 0.05); for (const x of [-0.035, 0.035]) for (const z of [-L / 2 + 0.03, L / 2 - 0.04]) fpCyl(g, 0.006, 0.006, S, x, -0.018, z).rotation.set(0, 0, Math.PI / 2);
  }
  const bz = front - q.bar / 2;
  if (!q.tube) { fpCyl(g, q.br, q.bar + 0.06, D, 0, 0.008, bz + 0.03); fpCyl(g, q.br * 1.5, 0.045, S, 0, 0.008, front - q.bar - 0.01); if (!q.small) { fpBox(g, 0.06, 0.056, Math.min(0.16, q.bar * 0.75), q.c, 0, -0.012, front - q.bar * 0.34); for (let i = 0; i < 3; i++) fpBox(g, 0.064, 0.012, 0.018, D, 0, -0.012, front - 0.02 - i * 0.034); } }
  if (q.rails) for (const x of [-0.026, 0.026]) { fpBox(g, 0.012, 0.02, q.bar + 0.05, S, x, 0.03, bz); for (let i = 0; i < 4; i++) part(g, 0.014, 0.008, 0.03, glow(q.a), x, 0.043, front - 0.04 - i * 0.075); }
  if (!q.small) { fpBox(g, 0.05, 0.062, 0.14, D, 0, -0.012, L / 2 + 0.06); fpBox(g, 0.056, 0.11, 0.045, q.c, 0, -0.034, L / 2 + 0.14); }
  fpBox(g, 0.042, 0.11, 0.05, D, 0, -0.082, L / 2 - 0.06, 0.28); fpBox(g, 0.012, 0.012, 0.075, D, 0, -0.064, L / 2 - 0.12);   // grip and trigger guard
  const mag = new THREE.Group(); mag.position.set(0, -0.04, q.mag === 'grip' ? L / 2 - 0.06 : -0.04); g.add(mag);
  if (q.mag === 'box') { fpBox(mag, 0.042, 0.13, 0.062, D, 0, -0.06, 0, -0.14); fpBox(mag, 0.044, 0.018, 0.066, q.a, 0, -0.118, 0.01, -0.14); }
  else if (q.mag === 'long') { fpBox(mag, 0.036, 0.19, 0.04, D, 0, -0.09, 0, -0.06); fpBox(mag, 0.038, 0.018, 0.044, q.a, 0, -0.178, 0.006); }
  else if (q.mag === 'grip') fpBox(mag, 0.03, 0.12, 0.036, S, 0, -0.04, 0, 0.28);
  else if (q.mag === 'cell') { fpBox(mag, 0.06, 0.08, 0.1, D, 0, -0.035, 0); part(mag, 0.064, 0.022, 0.07, glow(q.a), 0, -0.035, 0); }
  else if (q.mag === 'drum') { const m = fpCyl(mag, 0.07, 0.07, D, -0.01, -0.07, 0); m.rotation.set(0, 0, Math.PI / 2); fpCyl(mag, 0.04, 0.074, q.a, -0.01, -0.07, 0).rotation.set(0, 0, Math.PI / 2); }
  // sights: sy is the height your eye lines up with when aiming
  let sy = 0.1;
  if (q.sight === 'iron') { const top = q.tube ? q.br + 0.02 : 0.05; sy = top + 0.026; for (const x of [-0.016, 0.016]) fpBox(g, 0.01, 0.028, 0.014, D, x, top + 0.02, L / 2 - 0.04); fpBox(g, 0.008, 0.028, 0.008, D, 0, top + 0.012, front + 0.02); part(g, 0.008, 0.007, 0.008, glow(q.a), 0, top + 0.026, front + 0.02); }
  else if (q.sight === 'holo') { sy = 0.108; fpBox(g, 0.05, 0.016, 0.07, D, 0, 0.072, 0.02); for (const x of [-0.028, 0.028]) fpBox(g, 0.006, 0.058, 0.028, D, x, 0.108, 0); fpBox(g, 0.062, 0.006, 0.028, D, 0, 0.139, 0); part(g, 0.005, 0.005, 0.002, glow(0xff4a3a), 0, sy, 0); }
  else { sy = 0.115; fpCyl(g, 0.03, 0.15, D, 0, sy, 0.02); fpCyl(g, 0.038, 0.045, D, 0, sy, -0.07); fpCyl(g, 0.036, 0.035, D, 0, sy, 0.11); for (const z of [-0.02, 0.06]) fpBox(g, 0.02, 0.04, 0.018, S, 0, 0.075, z); fpCyl(g, 0.012, 0.02, q.a, 0.035, sy, 0.02).rotation.set(0, 0, Math.PI / 2); }
  const bolt = fpBox(g, 0.018, 0.022, 0.05, S, 0.042, 0.022, 0.02);
  if (!q.tube) {   // ejection port, screws, rounded top edges, sling loop, charging handle
    fpBox(g, 0.003, 0.032, 0.085, D, 0.0345, 0.022, 0.015); for (const x of [-0.031, 0.031]) fpCyl(g, 0.009, L * 0.96, q.c, x, 0.036, 0);
    for (const z of [-L / 2 + 0.05, 0.01, L / 2 - 0.05]) fpCyl(g, 0.0055, 0.004, S, -0.035, -0.014, z).rotation.set(0, 0, Math.PI / 2);
    fpRod(g, 0.006, 0.006, 0.05, S, -0.044, 0.03, L / 2 - 0.09).rotation.set(0, 0, Math.PI / 2); fpBall(g, 0.01, D, -0.066, 0.03, L / 2 - 0.09);
    if (!q.small) { fpRod(g, 0.012, 0.012, 0.06, D, 0, -0.052, front + 0.01).rotation.set(0, 0, 0); part(g, 0.002, 0.018, 0.04, glow(q.a), -0.0352, 0.016, L / 2 - 0.13); }
  } else { for (let i = 0; i < 3; i++) fpCyl(g, q.br * 1.08, 0.012, D, 0, 0.02, -0.14 + i * 0.13); part(g, 0.004, 0.02, 0.07, glow(q.a), -q.br - 0.002, 0.03, 0.06); }
  const rh = fpHand(g, K, 0.006, -0.085, L / 2 - 0.055, false);
  const lz = q.small ? L / 2 - 0.075 : Math.max(front - 0.07, -0.27), lh = fpHand(g, K, q.small ? -0.03 : -0.012, q.small ? -0.11 : q.tube ? -0.06 : -0.064, lz, true); if (!q.small) lh.rotation.z = -0.25;
  const fl = new THREE.Group(); fl.position.set(0, q.tube ? 0.02 : 0.008, front - q.bar - 0.05); const fm = new THREE.MeshBasicMaterial({ color: id === 'smg' ? 0xb8ff9a : id === 'rail' ? 0x9af0ff : 0xffd27a, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [w, h, d] of [[0.13, 0.018, 0.018], [0.018, 0.13, 0.018], [0.05, 0.05, 0.11]]) part(fl, w, h, d, fm, 0, 0, 0); if (glowTex) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: fm.color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.set(0.34, 0.34, 1); fl.add(sp); }
  fl.visible = false; g.add(fl);
  g.userData = { q, sy, rh, mag, magP: mag.position.clone(), lh, lhP: lh.position.clone(), bolt, boltP: bolt.position.clone(), fl };
  return g;
}
function fpInit() {
  const S = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.01, 10);
  const hemi = new THREE.HemisphereLight(0xdde8ff, 0x55483a, 0.85), sun = new THREE.DirectionalLight(0xffe2b8, 0.7); sun.position.set(-0.6, 1, 0.5);
  const fl = new THREE.PointLight(0xffc070, 0, 2.5); fl.position.set(0.15, -0.05, -0.8); S.add(hemi, sun, fl);
  const root = new THREE.Group(); S.add(root); Object.assign(FPV, { S, cam: cam2, root, light: fl });
}
const FPK = 0.52;   // how big the gun sits in view
const fpS = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// how each gun feels in your hands: model kick back and up, sideways twist, camera jolt, how hard it shoves and staggers what it hits, low-end thump, rumble
const FEEL = {
  ar:      { kz: 1.2, kr: 1.1, roll: 0.5, shake: 0.14, push: 0.9, stag: 0.08, flash: 1,   thump: 0.7, rumble: 0.35 },
  br:      { kz: 1.45, kr: 1.3, roll: 0.55, shake: 0.18, push: 1.1, stag: 0.1, flash: 1.15, thump: 0.85, rumble: 0.45 },
  dmr:     { kz: 1.35, kr: 1.5, roll: 0.8, shake: 0.3,  push: 2.4, stag: 0.22, flash: 1.4, thump: 1.1, rumble: 0.7 },
  pistol:  { kz: 1.3, kr: 1.8, roll: 0.7, shake: 0.16, push: 0.9, stag: 0.09, flash: 0.9, thump: 0.6, rumble: 0.35 },
  smg:     { kz: 0.75, kr: 0.6, roll: 0.45, shake: 0.09, push: 0.45, stag: 0.04, flash: 0.8, thump: 0.45, rumble: 0.2 },
  shotgun: { kz: 1.6, kr: 1.7, roll: 0.9, shake: 0.46, push: 1.3, stag: 0.1, flash: 1.8, thump: 1.4, rumble: 1 },
  rail:    { kz: 1.8, kr: 1.9, roll: 1.0, shake: 0.55, push: 4.2, stag: 0.5,  flash: 1.6, thump: 1.5, rumble: 1 },
  rl:      { kz: 1.9, kr: 1.8, roll: 1.0, shake: 0.6,  push: 3,   stag: 0.4,  flash: 1.9, thump: 1.5, rumble: 1 },
  mg:      { kz: 0.95, kr: 0.75, roll: 0.6, shake: 0.13, push: 0.8, stag: 0.07, flash: 1.2, thump: 0.75, rumble: 0.35 }
};
const feelOf = s => FEEL[s && s.wpn] || FEEL.ar;
const BLOOD = { grunt: 0x55e0ff, jackal: 0xc468ff, elite: 0x8a5cff, rebel: 0xd8382c, marine: 0xd8382c };
const HEFT = { grunt: 1, jackal: 0.9, rebel: 0.85, elite: 0.4 };   // how easily each kind is shoved about
function rumble(k, ms) {   // controller buzz, where the browser allows it
  try { const p = [...navigator.getGamepads()].find(g => g && g.connected), a = p && p.vibrationActuator; if (a && a.playEffect) { const r = a.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, k), weakMagnitude: Math.min(1, k * 0.6) }); r && r.catch && r.catch(() => {}); } } catch (e) {}
}
function playerHit(e, p, hadShield) {   // what your rounds do to whoever they hit
  const F = feelOf(p.from), dx = e.x - p.ox, dz = e.z - p.oz, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, key = e.def.key;
  const y = H(e.x, e.z) + (e.elv || 0) + (e.def.hh || 1.8) * (e.hitY || 0.62), x = e.x - ux * 0.4, z = e.z - uz * 0.4;
  VW.thud = (VW.thud || 0) + 1;
  if (e.def.veh) { fpSparks(x, y, z, 0xffc070, 6); return; }
  if (hadShield && e.sh <= 0 && !e.dead) { fpSparks(x, y, z, 0x8fe4ff, 22); glowAt(false, x, y, z, 0x6ad8ff, 2.6, 0.28, 0.95); snd('pop', e.x, e.z); e.stagT = 0.6; }
  else if (e.sh > 0) { glowAt(false, x, y, z, 0x6ac8ff, 1.0, 0.1, 0.7); return; }
  else { fpSparks(x, y, z, BLOOD[key] || 0xb070ff, e.dead ? 16 : 7); glowAt(false, x, y, z, BLOOD[key] || 0xb070ff, e.dead ? 1.7 : 0.85, e.dead ? 0.22 : 0.12, 0.85); }
  const h = HEFT[key] === undefined ? 0.5 : HEFT[key];
  if (!e.dead) { e.kbx = ux * F.push * h * 4; e.kbz = uz * F.push * h * 4; e.kbT = 0.12; e.stagT = Math.max(e.stagT || 0, F.stag * (0.5 + h)); e.cd = Math.max(e.cd, e.stagT + 0.1); e.flinchA = Math.min(2.2, (e.flinchA || 1) * (1 + F.push * h * 0.3)); }
}
function fpTick(dt) {
  const fpv = FPV.show; if (document.body && document.body.classList) document.body.classList.toggle('fpv', !!fpv);
  const s = VW.man && fpOn && !VW.ride && VW.vb > 0.75 && !over ? cmdrSoldier() : null; FPV.show = !!s;
  let ov = $('fpScope'); if (!s) { if (ov) ov.style.display = 'none'; FPV.id = null; return; }
  if (!FPV.S) fpInit();
  const id = FPG[s.wpn] ? s.wpn : 'ar', key = id + STAGE[stageIx()].model;
  if (FPV.id !== key) { for (const k in FPV.guns) FPV.guns[k].visible = false; const g = FPV.guns[key] || (FPV.guns[key] = fpGun(id), FPV.guns[key].scale.setScalar(FPK), FPV.root.add(FPV.guns[key]), FPV.guns[key]); g.visible = true; FPV.id = key; FPV.draw = 1; FPV.hd = VW.hd; FPV.pit = VW.fpPit; FPV.shots = VW.shots || 0; }
  const g = FPV.guns[key], u = g.userData, q = u.q, a = VW.ads;
  FPV.t += dt; FPV.draw = Math.max(0, FPV.draw - dt * 3.2);
  if ((VW.shots || 0) !== FPV.shots) {   // a round went off: kick the gun, flash, throw the casing
    FPV.shots = VW.shots || 0; const heavy = q.pump || q.tube || id === 'rail' || id === 'dmr', k = (heavy ? 1.9 : 1) * (1 - 0.55 * a);
    const F = feelOf(s), calmK = 1 - 0.55 * a;
    FPV.kzv += 1.6 * F.kz * calmK; FPV.krv += 2.7 * F.kr * calmK; FPV.kxv = (FPV.kxv || 0) + (Math.random() - 0.5) * 6 * F.roll * calmK; FPV.flash = 0.06; u.fl.rotation.z = Math.random() * 3; u.fl.scale.setScalar((0.8 + Math.random() * 0.5) * F.flash); FPV.pump = 0;
    FPV.hot = Math.min(3, (FPV.hot || 0) + 0.35 * F.flash); jolt(F.shake * (1 - 0.5 * a)); rumble(F.rumble, 70 + F.rumble * 80);
    if (THREE.Sprite && glowTex) {
      if (!u.bloom) { u.bloom = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb060, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); u.bloom.scale.set(0.3, 0.3, 1); u.fl.add(u.bloom); }
    }
    if (!q.tube && id !== 'rail') { const c = part(FPV.S, 0.012, 0.012, q.pump ? 0.05 : 0.03, mat(q.pump ? 0xc03a2a : 0xd9b24a), 0, 0, 0); c.position.copy(g.position); c.position.x += 0.04; FPV.cas.push({ m: c, vx: 0.7 + Math.random() * 0.5, vy: 0.6 + Math.random() * 0.4, t: 0.5 }); }
  }
  FPV.kxv = (FPV.kxv || 0) + (-150 * (FPV.kx || 0) - 13 * (FPV.kxv || 0)) * dt; FPV.kx = (FPV.kx || 0) + FPV.kxv * dt;
  // a hot barrel breathes smoke
  FPV.hot = Math.max(0, (FPV.hot || 0) - dt * 1.6); FPV.puffs = FPV.puffs || [];
  if (THREE.Sprite && glowTex && FPV.hot > 0.5 && (FPV.smk = (FPV.smk || 0) - dt) <= 0 && u.fl.getWorldPosition) { FPV.smk = 0.07; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x9a948c, transparent: true, opacity: 0.22, depthWrite: false })); u.fl.getWorldPosition(m.position); FPV.S.add(m); FPV.puffs.push({ m, t: 0 }); }
  for (let i = FPV.puffs.length - 1; i >= 0; i--) { const p = FPV.puffs[i]; p.t += dt; const q = p.t / 0.7; p.m.position.y += dt * 0.09; p.m.scale.set(0.04 + q * 0.14, 0.04 + q * 0.14, 1); p.m.material.opacity = 0.22 * (1 - q); if (q >= 1) { FPV.S.remove(p.m); p.m.material.dispose && p.m.material.dispose(); FPV.puffs.splice(i, 1); } }
  FPV.kzv += (-170 * FPV.kz - 17 * FPV.kzv) * dt; FPV.kz += FPV.kzv * dt; FPV.krv += (-170 * FPV.kr - 16 * FPV.krv) * dt; FPV.kr += FPV.krv * dt;
  const sp = Math.hypot(s.vx || 0, s.vz || 0), mf = Math.min(1, sp / 4.5); FPV.bob += dt * sp * 1.75; FPV.spr += ((VW.spr && sp > 4.5 && a < 0.2 && s.reloadT <= 0 ? 1 : 0) - FPV.spr) * Math.min(1, dt * 8);
  const dh = Math.atan2(Math.sin(VW.hd - FPV.hd), Math.cos(VW.hd - FPV.hd)), dp = VW.fpPit - FPV.pit; FPV.hd = VW.hd; FPV.pit = VW.fpPit;
  const sk = Math.min(1, dt * 9); FPV.sx += (clamp(dh / Math.max(dt, 0.001) * 0.012, -0.05, 0.05) - FPV.sx) * sk; FPV.sy += (clamp(-dp / Math.max(dt, 0.001) * 0.012, -0.04, 0.04) - FPV.sy) * sk;
  const calm = 1 - 0.85 * a, bx = Math.cos(FPV.bob) * 0.012 * mf * calm * (1 + FPV.spr), by = -Math.abs(Math.sin(FPV.bob)) * 0.015 * mf * calm * (1 + FPV.spr) + Math.sin(FPV.t * 1.7) * 0.003 * calm;
  // where it sits: at the hip, or with the sights brought up to your eye
  const hx = 0.13, hy = -0.135, hz = -0.53, px = hx * (1 - a), py = hy * (1 - a) + (-u.sy * FPK) * a, pz = hz * (1 - a) + (q.small ? -0.52 : -0.46) * a;
  let x = px + bx + FPV.sx * calm, y = py + by + FPV.sy * calm - FPV.draw * 0.25, z = pz + FPV.kz * 0.09, rx = FPV.kr * 0.11 + FPV.sy * calm - FPV.draw * 0.6, ry = 0.045 * (1 - a) + FPV.sx * 1.4 * calm, rz = -FPV.sx * calm;
  x -= 0.05 * FPV.spr; y -= 0.05 * FPV.spr; rx -= 0.2 * FPV.spr; ry += 0.75 * FPV.spr; rz += 0.3 * FPV.spr;
  // reload: tip the gun, drop the old magazine, bring a fresh one up, rack it
  const K = s.reloadT > 0 && s.rlDur ? clamp(1 - s.reloadT / s.rlDur, 0, 1) : -1; let out = 0, take = 0, rack = 0;
  u.mag.visible = true; u.lh.position.copy(u.lhP);
  if (K >= 0) {
    const tilt = fpS(0, 0.14, K) - fpS(0.84, 0.98, K); rz -= 0.55 * tilt; rx += 0.3 * tilt; y += 0.035 * tilt; x -= 0.05 * tilt;
    out = fpS(0.12, 0.34, K) - fpS(0.46, 0.66, K); take = fpS(0.06, 0.18, K) - fpS(0.68, 0.8, K); rack = fpS(0.78, 0.85, K) - fpS(0.87, 0.95, K);
    u.mag.visible = !(K > 0.34 && K < 0.46);
    const m = u.magP, tx = m.x - 0.02, ty = m.y - 0.09 - out * 0.3, tz = m.z + (q.pump || q.tube ? (q.tube ? 0.34 : 0.1) : 0);
    u.lh.position.set(u.lhP.x + (tx - u.lhP.x) * take, u.lhP.y + (ty - u.lhP.y) * take + (q.pump ? Math.abs(Math.sin(K * 25)) * 0.04 * take : 0), u.lhP.z + (tz - u.lhP.z) * take);
  }
  u.mag.position.set(u.magP.x, u.magP.y - out * 0.3, u.magP.z);
  FPV.pump += dt; const slide = q.pump ? fpS(0.14, 0.26, FPV.pump) - fpS(0.3, 0.44, FPV.pump) : 0; if (slide) u.lh.position.z += slide * 0.09;
  u.bolt.position.z = u.boltP.z + (FPV.flash > 0 ? 0.04 : 0) + rack * 0.06 + slide * 0.07; z += rack * 0.015;
  if (s.meleeT > 0) { const m = 1 - clamp(s.meleeT / 0.4, 0, 1), wind = fpS(0, 0.3, m), hit = fpS(0.3, 0.55, m), back = fpS(0.65, 1, m), sw = wind * (1 - hit); x += 0.1 * sw - 0.2 * (hit - back); z += 0.1 * sw - 0.22 * (hit - back); ry += -0.4 * sw + 1.1 * (hit - back); rz += -0.7 * (hit - back); }
  rz += FPV.kx * 0.12 - (VW.ln || 0) * 0.09; x += FPV.kx * 0.006;
  g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
  u.rh.userData.arm.rotation.x = 0.5 + 0.75 * a; u.lh.userData.arm.rotation.x = 0.62 + 0.65 * a;   // elbows drop when you aim
  FPV.flash -= dt; u.fl.visible = FPV.flash > 0 && !(q.sight === 'scope' && a > 0.8); FPV.light.intensity = FPV.flash > 0 ? 3 + 2 * feelOf(s).flash : 0;
  for (let i = FPV.cas.length - 1; i >= 0; i--) { const c = FPV.cas[i]; c.t -= dt; c.vy -= 4 * dt; c.m.position.x += c.vx * dt; c.m.position.y += c.vy * dt; c.m.rotation.x += 14 * dt; c.m.rotation.z += 9 * dt; if (c.t <= 0) { FPV.S.remove(c.m); FPV.cas.splice(i, 1); } }
  // scoped weapons: the scope fills your view when aiming
  const scoped = q.sight === 'scope' && a > 0.82 && s.reloadT <= 0; g.visible = !scoped;
  if (scoped && !ov) { ov = document.createElement('div'); ov.id = 'fpScope'; ov.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 36vmin,#04070a 37vmin)'; ov.innerHTML = '<div style="position:absolute;left:50%;top:calc(50% - 36vmin);width:1px;height:72vmin;background:#000a"></div><div style="position:absolute;top:50%;left:calc(50% - 36vmin);height:1px;width:72vmin;background:#000a"></div>'; document.body.appendChild(ov); }
  if (ov) ov.style.display = scoped ? 'block' : 'none';
  const asp = window.innerWidth / window.innerHeight; if (Math.abs(FPV.cam.aspect - asp) > 0.001) { FPV.cam.aspect = asp; FPV.cam.updateProjectionMatrix(); }
}
function fpDraw() { if (!FPV.show || !FPV.S || !renderer.clearDepth) return; renderer.autoClear = false; renderer.clearDepth(); renderer.render(FPV.S, FPV.cam); renderer.autoClear = true; }

// ---------------------------------------------------------------- camera
const cam = { x: -35, z: 0, yaw: -Math.PI / 2, dist: 75, pitch: 0.95 };
function resetCam() { cam.x = -60; cam.z = 0; cam.yaw = -Math.PI / 2; cam.dist = 75; }
const VW = { v: 'top', vb: 0, fpYaw: 0, fpPit: 0, goal: null, cmdr: null, hd: 0, man: false, mv: [0, 0], fire: false, tfire: false, rl: false, st: 0, stH: 1, ads: 0, spread: 0.02, bloomX: 0, onEn: false, hitT: 0, hitK: 0, aimP: false, aimM: false, aimT: false };   // views: top-down, tabletop, first-person (blend vb 0..1)
function cmdrSoldier() { const r = VW.cmdr; return r && !r.gone && r.alive && r.alive[0] ? r.alive[0] : null; }
function updateCam() {
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const px = cam.x + Math.sin(cam.yaw) * cp * cam.dist, py = H(cam.x, cam.z) + sp * cam.dist, pz = cam.z + Math.cos(cam.yaw) * cp * cam.dist, ly = H(cam.x, cam.z);
  const cs = VW.vb > 0.001 ? cmdrSoldier() : null;
  if (cs) {   // third-person: behind your Spartan's shoulder, looking where he aims
    const e = VW.vb * VW.vb * (3 - 2 * VW.vb), f = VW.man || VW.v === 'fp' ? VW.hd : cs.ang, p = VW.fpPit, D = (VW.ride ? 2.1 : 1) * (7.6 + (3.7 - 7.6) * VW.ads) * (1 - 0.18 * (VW.st === 2 ? 1 : 0)), cp2 = Math.cos(p), dx = Math.sin(f) * cp2, dy = Math.sin(p), dz = Math.cos(f) * cp2;
    const ck = Math.min(1, (VW.cdt || 0.016) * 14); if (VW.cx === undefined || Math.hypot(cs.x - VW.cx, cs.z - VW.cz) > 4) { VW.cx = cs.x; VW.cz = cs.z; } VW.cx += (cs.x - VW.cx) * ck; VW.cz += (cs.z - VW.cz) * ck;
    const spd = Math.hypot(cs.vx || 0, cs.vz || 0), bob = Math.abs(Math.sin(cs.ph || 0)) * 0.07 * Math.min(1, spd / 5) * (1 - VW.ads);
    VW.fvs = (VW.fvs || 0) + ((spd > 6.2 && VW.spr ? 7 : 0) - (VW.fvs || 0)) * Math.min(1, (VW.cdt || 0.016) * 6);
    const fy = H(cs.x, cs.z) + (cs.elv || 0) + 2.1 * VW.stH + bob, so = 1.1 + 0.4 * VW.ads; let tx = VW.cx - dx * D - Math.cos(f) * so, ty = fy - dy * D + 0.5 + 0.2 * VW.ads, tz = VW.cz - dz * D + Math.sin(f) * so; const gh = H(tx, tz) + 0.9; if (ty < gh) ty = gh;
    const eye = fpOn && !VW.ride;
    if (eye) { const eh = 1.72 * (cs.def.scale || 1) * VW.stH, lo = leanOff(cs, f); tx = cs.x + Math.sin(f) * 0.2 + lo[0]; tz = cs.z + Math.cos(f) * 0.2 + lo[1]; ty = H(cs.x, cs.z) + (cs.elv || 0) + Math.max(0.55, eh) + bob * 1.2 * VW.stH; }
    if (!eye && MAP.boxes) for (let i = 1; i <= 16; i++) {   // don't let the camera sit inside a building: pull it in toward your Spartan
      const k = i / 16, x = VW.cx + (tx - VW.cx) * k, y = fy + (ty - fy) * k, z = VW.cz + (tz - VW.cz) * k;
      if (MAP.boxes.some(q => x > q[0] - 0.5 && x < q[1] + 0.5 && z > q[2] - 0.5 && z < q[3] + 0.5 && y < q[4] + 0.5)) { const b = (i - 1) / 16; tx = VW.cx + (tx - VW.cx) * b; ty = fy + (ty - fy) * b; tz = VW.cz + (tz - VW.cz) * b; break; }
    }
    camera.position.set(px + (tx - px) * e, py + (ty - py) * e, pz + (tz - pz) * e);
    camera.lookAt(cam.x + (tx + dx * 30 - cam.x) * e, ly + (ty + dy * 30 - ly) * e, cam.z + (tz + dz * 30 - cam.z) * e);
    const fv = 48 + ((eye ? 18 : 10) - ((eye ? 26 : 22) + (VW.zm || 0)) * VW.ads + (VW.fvs || 0) + 1.3 * (VW.punch || 0)) * e; if (Math.abs(camera.fov - fv) > 0.05) { camera.fov = fv; camera.near = e > 0.5 ? (eye ? 0.15 : 0.5) : 1; camera.updateProjectionMatrix(); }
    if (camera.rotateZ) { const side = ((cs.vx || 0) * -Math.cos(f) + (cs.vz || 0) * Math.sin(f)) / 6; VW.lean = (VW.lean || 0) + (clamp(side, -1, 1) - (VW.lean || 0)) * Math.min(1, (VW.cdt || 0.016) * 6); camera.rotateZ(-VW.lean * 0.018 * e * (1 - VW.ads) - (eye ? (VW.ln || 0) * 0.13 * e : 0)); }
    cs.g.visible = !(eye && e > 0.75);
  } else {
    camera.position.set(px, py, pz); camera.lookAt(cam.x, ly, cam.z);
    if (camera.fov !== 48) { camera.fov = 48; camera.near = 1; camera.updateProjectionMatrix(); }
    const c2 = cmdrSoldier(); if (c2) c2.g.visible = true;
  }
  if (VW.shake > 0.01) {   // blasts and hits jolt the camera
    const a = VW.shake * VW.shake * (cs ? 0.35 : 0.9), t = performance.now() * 0.001;
    camera.position.x += Math.sin(t * 61) * a; camera.position.y += Math.sin(t * 47 + 1) * a * 0.7; camera.position.z += Math.sin(t * 53 + 2) * a;
    if (cs && camera.rotateZ) camera.rotateZ(Math.sin(t * 39) * VW.shake * 0.012);
  }
}
function jolt(a) { VW.shake = Math.min(1, Math.max(VW.shake || 0, a)); }
function hurtFlash(shielded) {   // edge glow when your Spartan is hit: blue while the shield holds, red when it is you
  if (!window.addEventListener) return; let el = $('dmgFx');
  if (!el) { el = document.createElement('div'); el.id = 'dmgFx'; el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0'; document.body.appendChild(el); }
  el.style.boxShadow = 'inset 0 0 120px 30px ' + (shielded ? 'rgba(80,170,255,.75)' : 'rgba(255,50,40,.8)'); VW.dmg = 1; el.style.opacity = 1;
}
// ---------------------------------------------------------------- war atmosphere: smoke over the battlefield, fires, wrecks, ships passing overhead, far-off flashes. Scenery only.
let ATMO = null;
function atmoBuild() {
  const G = new THREE.Group(); scene.add(G);
  const A = ATMO = { G, map: curMap, t: 0, smoke: [], fire: [], ships: [], flash: [], nextShip: 3, nextFlash: 1 };
  if (!THREE.Sprite || !THREE.SpriteMaterial || !glowTex) return;
  const puff = canvasTex(128, 128, (g, r) => { for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = r() * 30, q = 14 + r() * 20, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(255,255,255,0.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); } });
  if (!puff) return;
  let n = [...String(curMap)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7) + 1; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const sprite = (map, col, op, add) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !add })); m.renderOrder = 4; G.add(m); return m; };
  const column = (x, z, big) => { const y = H(x, z), c = { x, y, z, big, puffs: [] }; for (let i = 0; i < (big ? 12 : 7); i++) c.puffs.push({ m: sprite(puff, 0x2e2a2c, 0), o: i / (big ? 12 : 7), a: r() * 6.3 }); A.smoke.push(c); };
  const flame = canvasTex(64, 128, (g) => { for (const [w, h, col] of [[30, 120, 'rgba(235,70,10,0.9)'], [21, 88, 'rgba(255,150,20,0.95)'], [12, 54, 'rgba(255,232,130,1)']]) { g.fillStyle = col; g.beginPath(); g.moveTo(32, 126 - h); g.bezierCurveTo(32 + w * 0.3, 126 - h * 0.6, 32 + w, 126 - h * 0.34, 32 + w * 0.8, 112); g.quadraticCurveTo(32, 134, 32 - w * 0.8, 112); g.bezierCurveTo(32 - w, 126 - h * 0.34, 32 - w * 0.3, 126 - h * 0.6, 32, 126 - h); g.fill(); } });
  const fire = (x, z, size) => { const y = H(x, z);
    for (let i = 0; i < 6; i++) { const d = i ? size * (0.2 + r() * 0.35) : 0, a = i * 1.26 + r(), h = size * (i ? 0.55 + r() * 0.45 : 1.25), m = sprite(flame || glowTex, 0xffffff, 0.95); m.center && m.center.set(0.5, 0.08); A.fire.push({ m, x: x + Math.cos(a) * d, y, z: z + Math.sin(a) * d, s: h, w: 0.55, p: r() * 6.3 }); }
    A.fire.push({ m: sprite(glowTex, 0xff7a20, 0.35, true), x, y: y + size * 0.5, z, s: size * 2.6, w: 1, p: r() * 6.3, glow: true });
    for (let i = 0; i < 8; i++) { const q = size * (0.14 + r() * 0.2), a = r() * 6.3, d = r() * size * 0.75, m = part(G, q * 2.2, q * 0.45, q, mat(r() < 0.6 ? 0x1b1918 : 0x3a302a), x + Math.cos(a) * d, y + q * 0.2, z + Math.sin(a) * d); m.rotation.y = a; m.rotation.z = (r() - 0.5) * 0.5; } };
  const wreck = (x, z) => { const y = H(x, z), W = new THREE.Group(); W.position.set(x, y, z); W.rotation.y = r() * 6.3; G.add(W);
    const bit = (w, h, d, c, px, py, pz, rz) => { const m = part(W, w, h, d, mat(c), px, py, pz); if (rz) m.rotation.z = rz; return m; };
    bit(6.5, 1.5, 3, 0x26272a, 0, 1, 0, 0.12); bit(2.6, 1.1, 2.6, 0x33352f, -1, 2.2, 0, 0.22); bit(3.4, 0.25, 1.4, 0x1c1d1f, 3.4, 2, 1.2, 0.7); bit(2.4, 0.3, 0.3, 0x141416, -2.6, 2.6, 0.2, -0.3); for (const px of [-2.2, 2.2]) for (const pz of [-1.7, 1.7]) bit(1.2, 1.2, 0.5, 0x121213, px, 0.6, pz, r() * 0.6); };
  // big fires and wrecks sit just past the edge of the field so they never block a path
  const a0 = r() * 6.3;
  for (let i = 0; i < 6; i++) { const a = a0 + i * 1.047 + (r() - 0.5) * 0.5, c = Math.cos(a), sn = Math.sin(a), q = (HALF + 8 + r() * 22) / Math.max(Math.abs(c), Math.abs(sn)), x = c * q, z = sn * q;
    column(x, z, true); if (i % 2 === 0) { wreck(x, z); fire(x, z, 4.5); } }
  // small fires among the fighting
  for (let i = 0, k = 0; i < 60 && k < (MAP.theme === 'city' ? 5 : 2); i++) { const x = (r() - 0.5) * HALF * 1.5, z = (r() - 0.5) * HALF * 1.5; if (SPAWNS.some(p => Math.hypot(x - p[0], z - p[1]) < 20) || OBS.some(o => Math.hypot(x - o.x, z - o.z) < o.r + 1)) continue; k++; column(x, z, false); fire(x, z, 1.4); }
}
function atmoShip(covenant) {
  const g = new THREE.Group(), bit = (geo, c, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); if (sx) m.scale.set(sx, sy, sz); g.add(m); return m; };
  const box = (w, h, d, c, x, y, z) => bit(new THREE.BoxGeometry(w, h, d), c, x, y, z), ball = (rad, c, x, y, z, sx, sy, sz) => bit(new THREE.SphereGeometry(rad, 10, 7), c, x, y, z, sx, sy, sz);
  if (covenant) { ball(2.4, 0x6a4a8a, 0, 0, 0, 1.9, 0.55, 1); ball(1.3, 0x7d58a0, 3.6, -0.5, 0, 1.6, 0.6, 0.8); for (const s of [-1, 1]) { ball(1.5, 0x55386f, -1.4, -0.2, s * 2.9, 2, 0.45, 0.6); ball(0.45, 0x8affff, -4, -0.1, s * 2.9); } ball(0.7, 0xc28cff, -4.4, 0, 0); }
  else { box(5.4, 1.5, 1.9, 0x5c6650, 0, 0, 0); box(2.2, 1.1, 1.4, 0x4a5342, 3.6, -0.15, 0); box(1.3, 0.5, 1, 0x8fd0ff, 4.5, 0.2, 0); box(3.4, 0.5, 0.6, 0x4a5342, -4.2, 0.5, 0); box(0.3, 1.8, 2.4, 0x5c6650, -5.6, 1.1, 0);
    for (const s of [-1, 1]) for (const x of [-1.8, 1.4]) { box(1.6, 0.8, 1, 0x434b3b, x, 0.2, s * 2.2); box(0.7, 0.2, 1.4, 0x5c6650, x, 0.6, s * 1.3); box(0.3, 0.5, 0.6, 0xffb060, x - 0.95, 0.2, s * 2.2); } }
  return g;
}
function atmoTick(dt) {
  if (!curMap || !THREE.Sprite) return;
  if (!ATMO || ATMO.map !== curMap) { if (ATMO) scene.remove(ATMO.G); atmoBuild(); }
  const A = ATMO, top = VW.v !== 'fp'; A.t += dt;
  for (const c of A.smoke) for (const p of c.puffs) { const u = (p.o + A.t * (c.big ? 0.035 : 0.07)) % 1, H0 = c.big ? 62 : 16, s = (c.big ? 5 + u * 24 : 1.4 + u * 6);
    p.m.position.set(c.x + u * u * H0 * 0.55 + Math.sin(p.a + A.t * 0.3) * u * 2, c.y + 1 + u * H0, c.z + u * u * H0 * 0.18 + Math.cos(p.a) * u * 3); p.m.scale.set(s, s, 1);
    p.m.material.opacity = Math.min(1, u * 9) * (1 - u) * (c.big ? 0.85 : 0.6) * (top ? 0.45 : 1); }
  for (const f of A.fire) { const k = 0.72 + 0.28 * Math.sin(A.t * 11 + f.p) * Math.sin(A.t * 6.3 + f.p * 2.7); f.m.position.set(f.x + Math.sin(A.t * 5 + f.p) * 0.07, f.y, f.z);
    if (f.glow) { f.m.scale.set(f.s * (0.85 + k * 0.2), f.s * 0.8, 1); f.m.material.opacity = 0.18 + 0.2 * k; } else f.m.scale.set(f.s * f.w * (1.25 - k * 0.35), f.s * (0.55 + k * 0.7), 1); }
  if ((A.nextShip -= dt) <= 0) { A.nextShip = 9 + Math.random() * 11; const cov = Math.random() < 0.5, a = Math.random() * 6.3, off = (Math.random() - 0.5) * HALF, y = 34 + Math.random() * 30, reach = HALF * 1.9, n = 1 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) { const m = atmoShip(cov); m.scale.setScalar(1.7); const sd = off + (i - (n - 1) / 2) * 16, lag = reach + i % 2 * 12; m.position.set(-Math.cos(a) * lag - Math.sin(a) * sd, y + i * 2, -Math.sin(a) * lag + Math.cos(a) * sd); m.rotation.y = -a; A.G.add(m); A.ships.push({ m, vx: Math.cos(a) * 34, vz: Math.sin(a) * 34, y: y + i * 2, left: reach * 2 / 34, p: Math.random() * 6 }); } }
  for (let i = A.ships.length - 1; i >= 0; i--) { const p = A.ships[i]; p.left -= dt; p.m.position.x += p.vx * dt; p.m.position.z += p.vz * dt; p.m.position.y = p.y + Math.sin(A.t * 1.7 + p.p) * 0.8; p.m.rotation.x = Math.sin(A.t * 0.9 + p.p) * 0.08; p.m.visible = !top;
    if (p.left <= 0) { A.G.remove(p.m); p.m.traverse && p.m.traverse(o => o.geometry && o.geometry.dispose && o.geometry.dispose()); A.ships.splice(i, 1); } }
  if ((A.nextFlash -= dt) <= 0 && glowTex) { A.nextFlash = 0.6 + Math.random() * 3.5; const a = Math.random() * 6.3, q = HALF * 1.25 + Math.random() * 60, size = 14 + Math.random() * 26;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: Math.random() < 0.35 ? 0x9ad8ff : 0xffb060, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.position.set(Math.cos(a) * q, 4 + Math.random() * 14, Math.sin(a) * q); m.scale.set(size, size * 0.6, 1); A.G.add(m); A.flash.push({ m, t: 0, life: 0.25 + Math.random() * 0.5 }); }
  for (let i = A.flash.length - 1; i >= 0; i--) { const f = A.flash[i]; f.t += dt; f.m.material.opacity = Math.max(0, 1 - f.t / f.life); if (f.t >= f.life) { A.G.remove(f.m); f.m.material.dispose && f.m.material.dispose(); A.flash.splice(i, 1); } }
}
function viewStep(dt) {
  VW.cdt = dt; VW.shake = Math.max(0, (VW.shake || 0) - dt * 2.6);
  if (VW.dmg > 0) { VW.dmg = Math.max(0, VW.dmg - dt * 3); const el = $('dmgFx'); if (el) el.style.opacity = VW.man ? VW.dmg : 0; }
  const want = VW.v === 'fp' && cmdrSoldier() ? 1 : 0; VW.man = want === 1 && VW.vb > 0.3; if (!VW.man) { VW.fire = false; VW.mv = [0, 0]; VW.aim = false; VW.aimP = VW.aimM = VW.aimT = false; VW.st = 0; VW.sbOn = false; }
  aimTick(dt);
  VW.vb += clamp(want - VW.vb, -dt * 2.2, dt * 2.2);
  if (VW.goal) { const k = Math.min(1, dt * 4); if (VW.goal.x !== undefined) { cam.x += (VW.goal.x - cam.x) * k; cam.z += (VW.goal.z - cam.z) * k; } cam.dist += (VW.goal.dist - cam.dist) * k; cam.pitch += (VW.goal.pitch - cam.pitch) * k; if (Math.abs(VW.goal.dist - cam.dist) < 1 && Math.abs(VW.goal.pitch - cam.pitch) < 0.02) VW.goal = null; }
}
const VNAME = { top: 'Top-down', table: 'Tabletop', fp: fpOn ? 'First person' : 'Third-person' };
function setView(v) {
  if (v === 'fp' && !cmdrSoldier()) { say('You are down'); v = 'top'; }
  if (VW.v === 'fp' && v !== 'fp') { const cs = cmdrSoldier(); if (cs) { cam.x = cs.x; cam.z = cs.z; } VW.fpYaw = 0; VW.fpPit = 0; }
  VW.v = v; VW.goal = v === 'table' ? (() => { let x = 0, z = 0, n = 0; for (const r of regs) if (r.side === 'U' && !r.gone && !r.ally && !r.struct) { x += r.x; z += r.z; n++; } return n ? { dist: 135, pitch: 1.2, x: x / n, z: z / n } : { dist: 135, pitch: 1.2 }; })() : v === 'top' ? { dist: Math.min(cam.dist, 95), pitch: 0.95 } : null;
  if (v === 'fp') { VW.fpYaw = 0; VW.fpPit = 0; const c3 = cmdrSoldier(); if (c3) VW.hd = c3.ang; }
  { const fb = $('fpFire'); if (fb) fb.style.display = v === 'fp' ? 'block' : 'none'; const rb = $('fpRun'); if (rb) rb.style.display = v === 'fp' ? 'block' : 'none'; const tc = $('tpCmd'); if (tc) tc.style.display = v === 'fp' ? 'flex' : 'none'; }
  const b = $('bView'); if (b) b.querySelector('small').textContent = VNAME[v];
}
function cycleView() { setView(VW.v === 'top' ? 'table' : VW.v === 'table' ? 'fp' : 'top'); }
function panCam(dx, dy) { // pixels
  const k = cam.dist * 0.0014;
  const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw), fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  cam.x += -rx * dx * k + fx * dy * k;
  cam.z += -rz * dx * k + fz * dy * k;
  cam.x = clamp(cam.x, -HALF, HALF); cam.z = clamp(cam.z, -HALF, HALF);
}
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitV = new THREE.Vector3();
function ground(px, py) {
  ray.setFromCamera({ x: (px / window.innerWidth) * 2 - 1, y: -(py / window.innerHeight) * 2 + 1 }, camera);
  let h = 0, r = null;
  for (let i = 0; i < 3; i++) { plane.constant = -h; if (!ray.ray.intersectPlane(plane, hitV)) return null; r = { x: hitV.x, z: hitV.z }; h = H(r.x, r.z); }
  return r;
}

// ---------------------------------------------------------------- unit data
const DEFS = {
  marine:   { name: 'Marines',  tag: 'UNSC', side: 'U', n: 5, hp: 40, sh: 0,   spd: 3.6,   range: 30, dmg: 4,  cd: 0.45, acc: 0.7,  sp: 2.2, aim: 0.5, burst: 3, kick: 0.35, mag: 24, reload: 1.8, proj: 'bullet', spread: 0.03, movePen: 1.5, ab: 'grenade',    abName: 'Grenades',    abCd: 22, targeted: true, abRange: 48 },

  rebel:    { name: 'Rebels',  tag: 'Rebels', side: 'C', n: 4, hp: 40, sh: 0,   spd: 3.6,   range: 30, dmg: 4,  cd: 0.45, acc: 0.7,  sp: 2.2, aim: 0.5, burst: 3, kick: 0.35, mag: 24, reload: 1.8, proj: 'bullet', spread: 0.03, movePen: 1.5 },
  spartan:  { name: 'Spartan', tag: 'UNSC', side: 'U', n: 1,  hp: 90, sh: 140, spd: 4.6, range: 34, dmg: 9,  cd: 0.35, acc: 0.9,  sp: 3.2, scale: 1.3, aim: 0.35, burst: 3, kick: 0.2, mag: 32, reload: 1.6, proj: 'bullet', spread: 0.012, movePen: 1, ab: 'overshield', abName: 'Overshield',  abCd: 25 },
  hog:      { name: 'Warthogs', tag: 'UNSC', side: 'U', n: 2,  hp: 160, sh: 0,  settle: 0.5, mag: 14, reload: 0.9, spd: 6.0, turn: 1.9, acc2: 3.5, range: 28, dmg: 8.4,  cd: 0.16, acc: 0.6,  sp: 6,   veh: true, proj: 'bullet', spread: 0.05, movePen: 1, ab: 'charge',      abName: 'Boost Charge', abCd: 14, targeted: true, abRange: 60 },
  falcon:   { name: 'Falcon',    tag: 'UNSC', side: 'U', n: 1,  hp: 150, sh: 0, settle: 0.3, mag: 30, reload: 1.4, spd: 7.0, turn: 1.5, acc2: 3.2, range: 40, dmg: 6.5, cd: 0.14, acc: 0.6, sp: 7, veh: true, fly: true, proj: 'bullet', spread: 0.045, movePen: 0.6, tspd: 2.6 },
  scorpion: { name: 'Scorpions',tag: 'UNSC', side: 'U', n: 1,  hp: 520, sh: 0,  spd: 3.0, turn: 1.0, acc2: 1.6, settle: 0.9, tspd: 1.1, range: 48, dmg: 122, cd: 4.6,  acc: 0.85, sp: 8,   veh: true, proj: 'shell', splash: 6, spread: 0.025, movePen: 3 },
  grunt:    { name: 'Grunts',   tag: 'COV',  side: 'C', n: 6,  hp: 22, sh: 0,   spd: 3.9, range: 24, dmg: 3.2, cd: 0.55, acc: 0.5, sp: 2.0, scale: 1.0, aim: 0.6, burst: 2, kick: 0.5, mag: 16, reload: 1.4, proj: 'plasma', spread: 0.06, movePen: 1.5, pcol: 0x6dff7a },
  jackal:   { name: 'Jackals',  tag: 'COV',  side: 'C', n: 2,  hp: 26, sh: 0, shield: 70, spd: 4.6, range: 26, dmg: 4.2, cd: 0.7, acc: 0.8, sp: 2.0, scale: 1.08, aim: 0.5, burst: 1, kick: 0.3, mag: 12, reload: 1.5, proj: 'plasma', spread: 0.03, movePen: 1.3, pcol: 0x7fffd0 },
  elite:    { name: 'Elites',   tag: 'COV',  side: 'C', n: 4,  hp: 55, sh: 110, dodge: 1, spd: 4.2, range: 28, dmg: 7,  cd: 0.5,  acc: 0.75, sp: 3.0, scale: 1.35, aim: 0.45, burst: 2, kick: 0.3, mag: 18, reload: 1.3, proj: 'plasma', spread: 0.028, movePen: 1.2, pcol: 0x7fd0ff, melee: { dmg: 42, cd: 0.8, r: 2.6 }, ab: 'rush', abName: 'Sword Rush', abCd: 16 },
  wraith:   { name: 'Wraiths',  tag: 'COV',  side: 'C', n: 1,  hp: 380, sh: 0,  spd: 2.8, turn: 1.0, acc2: 1.5, settle: 1.2, tspd: 1.0, range: 58, dmg: 109, cd: 5.4,  acc: 0.8,  sp: 9,   veh: true, proj: 'mortar', splash: 6.5, spread: 0.05, movePen: 3 }
};
DEFS.odst = Object.assign({}, DEFS.marine, { name: 'ODST', n: 4, hp: 75, sh: 25, spd: 4.0, range: 32, dmg: 6, acc: 0.82, scale: 1.1, aim: 0.4, kick: 0.25, spread: 0.02, abCd: 20 });
const ROLE0 = { ab: undefined, abName: undefined, abCd: undefined, targeted: undefined, abRange: undefined, n: 1 };
DEFS.flamer = Object.assign({}, DEFS.marine, ROLE0, { name: 'Flamethrower', hp: 46, spd: 3.5, range: 12, dmg: 1.8, cd: 0.12, acc: 0.9, aim: 0.1, burst: 0, kick: 0, mag: 0, spread: 0.07, movePen: 0.4, proj: 'flame', pcol: 0xff8a2a, burn: 1, rush: true });
DEFS.sniper = Object.assign({}, DEFS.marine, ROLE0, { name: 'Sniper', hp: 34, spd: 3.3, range: 64, dmg: 24, cd: 2.4, acc: 0.95, aim: 0.9, burst: 0, kick: 0.1, mag: 6, reload: 3, spread: 0.004, movePen: 4, scale: 1.0 });
DEFS.medic = Object.assign({}, DEFS.marine, ROLE0, { name: 'Medic', hp: 40, spd: 3.8, range: 22, dmg: 2.5, cd: 0.6, acc: 0.6, aim: 0.5, burst: 2, mag: 20, heal: 5, healR: 10 });
DEFS.mongoose = { name: 'Mongooses', tag: 'UNSC', side: 'U', n: 2, hp: 85, sh: 0, settle: 0.3, mag: 24, reload: 1.1, spd: 9.0, turn: 2.6, acc2: 4.5, range: 26, dmg: 4.6, cd: 0.14, acc: 0.6, sp: 6, veh: true, proj: 'bullet', spread: 0.06, movePen: 1, tspd: 3.2 };
DEFS.troop = Object.assign({}, DEFS.hog, { name: 'Troop Hogs', n: 1, hp: 210, spd: 6.8, mag: 0, dmg: 0, cd: 99, range: 0.01, ab: null, abName: null, abCd: 0, targeted: false, abRange: 0, spread: 0 });
DEFS.spartanM = Object.assign({}, DEFS.spartan, { name: 'Spartan Marksman', range: 66, dmg: 22, cd: 1.7, acc: 0.97, aim: 0.8, burst: 0, kick: 0.1, mag: 8, reload: 2.4, spread: 0.004, movePen: 2.5 });   // Spartans: the same armour, trained for other jobs
DEFS.spartanH = Object.assign({}, DEFS.spartan, { name: 'Spartan Heavy', hp: 110, spd: 4.0, range: 30, dmg: 10, cd: 0.3, mag: 60, reload: 3.0 });
for (const k in DEFS) { const d = DEFS[k]; d.key = k; d.mLoss = d.veh ? 38 : 130 / d.n;
  d.hr = d.veh ? (k === 'hog' || k === 'troop' ? 1.5 : k === 'mongoose' ? 1.2 : 2.3) : 0.5 * (d.scale || 1); d.hh = d.veh ? 2.8 : 1.9 * (d.scale || 1); d.aimY = d.veh ? 1.2 : 1.0 * (d.scale || 1); if (d.fly) { d.hr = 2.6; d.hh = 15; d.aimY = 10; } }

// ---------------------------------------------------------------- meshes
const GC = {}, MC = {};
const geo = (w, h, d) => GC[w + ',' + h + ',' + d] || (GC[w + ',' + h + ',' + d] = new THREE.BoxGeometry(w, h, d));
const mat = c => MC[c] || (MC[c] = new THREE.MeshLambertMaterial({ color: c }));
const bmat = c => new THREE.MeshLambertMaterial({ color: c });
// Merge the static meshes under `root` into one mesh per material (cuts draw calls). Anything in `keep` (and its children) is left alone.
function mergeStatic(root, keep) {
  if (typeof root.updateMatrixWorld !== "function" || !THREE.BufferGeometry || !THREE.Matrix3) return;   // headless mock
  keep = keep || new Set(); root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), nm = new THREE.Matrix3(), m4 = new THREE.Matrix4(), by = new Map(), rm = [];
  const inKeep = o => { for (let q = o; q && q !== root; q = q.parent) if (keep.has(q)) return true; return false; };
  root.traverse(o => {
    if (o === root || !o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.visible || inKeep(o)) return;
    const mt = o.material; if (mt.vertexColors || mt.map || mt.transparent || o.geometry.type === 'CircleGeometry' || o.geometry.type === 'RingGeometry' || (o.userData && (o.userData.water || o.userData.decal))) return;
    for (let q = o.parent; q && q !== root; q = q.parent) if (!q.visible) return;
    const g = o.geometry; if (!g.attributes.position || !g.attributes.normal) return;
    let L = by.get(o.material); if (!L) by.set(o.material, L = []); L.push(o); rm.push(o);
  });
  for (const [material, list] of by) {
    let nv = 0, ni = 0; for (const o of list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = new Uint32Array(ni); let vo = 0, io = 0;
    for (const o of list) {
      const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal; m4.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m4);
      const v = new THREE.Vector3();
      for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(m4); P[(vo + i) * 3] = v.x; P[(vo + i) * 3 + 1] = v.y; P[(vo + i) * 3 + 2] = v.z; v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); N[(vo + i) * 3] = v.x; N[(vo + i) * 3 + 1] = v.y; N[(vo + i) * 3 + 2] = v.z; }
      if (g.index) for (let i = 0; i < g.index.count; i++) I[io++] = g.index.getX(i) + vo; else for (let i = 0; i < pa.count; i++) I[io++] = vo + i;
      vo += pa.count;
    }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); bg.setIndex(new THREE.BufferAttribute(I, 1));
    const mm = new THREE.Mesh(bg, material); mm.userData.merged = true; root.add(mm);
  }
  for (const o of rm) if (o.parent) o.parent.remove(o);
}
function part(g, w, h, d, m, x, y, z) { const o = new THREE.Mesh(geo(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; }
const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12); wheelGeo.rotateZ(Math.PI / 2);
const wheelGeoS = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 10); wheelGeoS.rotateZ(Math.PI / 2);
const glowM = {};
const glow = c => glowM[c] || (glowM[c] = new THREE.MeshBasicMaterial({ color: c }));
function grp(parent, x, y, z) { const q = new THREE.Group(); q.position.set(x, y, z); parent.add(q); return q; }
const lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

// two detail levels for soldiers: bevelled "near" shapes, and plain blocks with bigger heads and guns that read well from above
const CH = {};
function chamfer(w, h, d) {
  const key = w + ',' + h + ',' + d; if (CH[key]) return CH[key];
  const H2 = [w / 2, h / 2, d / 2], c = Math.min(w, h, d) * 0.3, P = [];
  const v = (s, ax) => [0, 1, 2].map(i => s[i] * (i === ax ? H2[i] : H2[i] - c));
  const tri = (a, b, e) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [e[0] - a[0], e[1] - a[1], e[2] - a[2]];
    const n = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]];
    if (n[0] * (a[0] + b[0] + e[0]) + n[1] * (a[1] + b[1] + e[1]) + n[2] * (a[2] + b[2] + e[2]) < 0) P.push(...a, ...e, ...b); else P.push(...a, ...b, ...e); };
  const quad = (a, b, e, f) => { tri(a, b, e); tri(a, e, f); };
  for (let ax = 0; ax < 3; ax++) { const i = (ax + 1) % 3, j = (ax + 2) % 3;
    for (const s of [-1, 1]) { const at = (x, y) => { const q = [0, 0, 0]; q[ax] = s; q[i] = x; q[j] = y; return v(q, ax); }; quad(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)); }
    for (const x of [-1, 1]) for (const y of [-1, 1]) { const at = (z, face) => { const q = [0, 0, 0]; q[i] = x; q[j] = y; q[ax] = z; return v(q, face); }; quad(at(-1, i), at(1, i), at(1, j), at(-1, j)); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(v([x, y, z], 0), v([x, y, z], 1), v([x, y, z], 2));
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.computeVertexNormals(); return CH[key] = bg;
}
const domeG = typeof THREE !== 'undefined' && THREE.SphereGeometry ? new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2) : null;
function dome(p, m, rx, ry, rz, y, z) { if (!domeG) return; const o = new THREE.Mesh(domeG, m); o.scale.set(rx, ry, rz); o.position.set(0, y, z); p.add(o); }
const JG = new Map();
let vcL = null, vcB = null;   // shared vertex-colour materials: plates of any colour can then be one shape
function joinGeo(list, near, paint) {   // bake a joint's plates into one shape; identical soldiers share it
  const key = (near ? 'n' : 'f') + list.map(o => { const q = o.userData.lo || o.geometry; return q.id + (paint ? '#' + o.material.color.getHex() : '') + ':' + [o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z, o.scale.x, o.scale.y, o.scale.z].map(v => +v.toFixed(3)).join(); }).join('|');
  let bg = JG.get(key); if (bg) return bg;
  const P = [], N = [], C = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const o of list) {
    let q = o.userData.lo || o.geometry; const w = q.parameters;
    if (near && w && w.width !== undefined && Math.min(w.width, w.height, w.depth) >= 0.04) q = chamfer(w.width, w.height, w.depth);
    const pa = q.attributes.position, na = q.attributes.normal, ix = q.index, n = ix ? ix.count : pa.count; o.updateMatrix(); nm.getNormalMatrix(o.matrix);
    for (let i = 0; i < n; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(pa, j).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(na, j).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); if (paint) C.push(o.material.color.r, o.material.color.g, o.material.color.b); }
  }
  bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (paint) bg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); JG.set(key, bg); return bg;
}
function joinSoldier(s) {
  if (s.joined || !THREE.Matrix3 || !s.g.traverse || !THREE.Float32BufferAttribute) return; s.joined = true;
  const r = s.rig, skip = new Set([s.body, r.muzzle, r.blade, r.hilt, r.shield]), nodes = [];
  const walk = o => { if (o === r.wp && s.wBase) return; if (!o.children || !o.children.length) return; nodes.push(o); for (const c of o.children) walk(c); };
  walk(s.g);
  for (const nd of nodes) {
    const by = new Map();
    for (const o of nd.children) { if (!o.isMesh || skip.has(o) || !o.visible || (o.children && o.children.length) || Array.isArray(o.material) || o.material.transparent || !o.geometry.attributes || !o.geometry.attributes.normal) continue; const mt = o.material, paint = !(s.body && mt === s.body.material) && mt.color && !mt.map && !mt.vertexColors && !(mt.emissive && mt.emissive.getHex()), k = !paint ? mt : mt.isMeshBasicMaterial ? 'B' : 'L';
      let L = by.get(k); if (!L) by.set(k, L = []); L.push(o); }
    for (const [k, L] of by) {
      if (L.length < 2) continue;
      const paint = typeof k === 'string', m = k === 'L' ? vcL || (vcL = new THREE.MeshLambertMaterial({ vertexColors: true })) : k === 'B' ? vcB || (vcB = new THREE.MeshBasicMaterial({ vertexColors: true })) : k;
      const lo = joinGeo(L, false, paint), hi = joinGeo(L, true, paint), mm = new THREE.Mesh(lo, m); mm.userData.lo = lo; mm.userData.hi = hi; mm.castShadow = L[0].castShadow; mm.receiveShadow = L[0].receiveShadow;
      for (const o of L) nd.remove(o); nd.add(mm);
    }
  }
}
function lodSoldier(s, near) {
  if (s.lod === near || !s.rig || !s.rig.head || !s.g.traverse) return; s.lod = near; joinSoldier(s);
  s.g.traverse(o => { if (o.isMesh && o.userData.hi) { o.geometry = near ? o.userData.hi : o.userData.lo; return; }
    const q = o.isMesh && o.geometry && o.geometry.parameters; if (!q || q.width === undefined && !o.userData.lo) return;
    if (!o.userData.lo) o.userData.lo = o.geometry; const p = o.userData.lo.parameters; if (Math.min(p.width, p.height, p.depth) < 0.04) return;
    o.geometry = near ? chamfer(p.width, p.height, p.depth) : o.userData.lo; });
  s.rig.head.scale.setScalar(near ? 1 : 1.22); if (s.rig.wp) s.rig.wp.scale.setScalar(near ? 1 : 1.18);
}
// jointed humanoid: hips > torso > head / shoulders > elbows ; hips > thighs > knees
const BALLS = {}, TUBES = {};
function ball(g, r, m, y, sx, sy, sz, x, z) {   // smooth round piece: joint fillers and curved armour caps
  const o = new THREE.Mesh(BALLS[r] || (BALLS[r] = new THREE.SphereGeometry(r, 12, 9)), m); o.position.set(x || 0, y || 0, z || 0); if (sx) o.scale.set(sx, sy, sz); g.add(o); return o;
}
function tube(g, r0, r1, len, m, y, z) {   // tapered round limb, r0 at the top, hanging from y
  const key = r0.toFixed(3) + ',' + r1.toFixed(3) + ',' + len.toFixed(3), o = new THREE.Mesh(TUBES[key] || (TUBES[key] = new THREE.CylinderGeometry(r0, r1, len, 12, 1, true)), m);
  o.position.set(0, y - len / 2, z || 0); o.castShadow = true; g.add(o); return o;
}
function hand(wr, sd, w, m, D) {   // palm, curled fingers and thumb, closed around a grip
  part(wr, w * 1.02, 0.1, w * 0.62, m, 0, -0.035, -w * 0.3); part(wr, w * 0.3, 0.045, w * 0.9, m, -w * 0.33, -0.065, w * 0.12); part(wr, w * 0.3, 0.045, w * 0.9, m, 0, -0.07, w * 0.12); part(wr, w * 0.3, 0.045, w * 0.9, m, w * 0.33, -0.065, w * 0.12);
  part(wr, w * 0.98, 0.075, w * 0.3, D, 0, -0.035, w * 0.48); part(wr, w * 0.34, 0.05, w * 0.7, m, -sd * w * 0.55, 0.01, w * 0.1); part(wr, w * 1.08, 0.05, w * 0.3, D, 0, -0.01, -w * 0.62);
}
function zealotHelm(hd, bm, A2, L) {   // L.lv 0 Minor, 1 Major, 2 Ultra, 3 Zealot and up. Ornate officer's helmet: hooded brow, tall blade crest, two long swept-back wings, cheek plates, gold edging
  const G = mat(L.trim), lv = L.lv, bit = (w, h, d, m, x, y, z, rx, ry, rz) => { const p = part(hd, w, h, d, m, x, y, z); p.rotation.set(rx || 0, ry || 0, rz || 0); return p; };
  dome(hd, bm, 0.16, 0.13, 0.23, 0.33, 0.02);
  bit(0.27, 0.06, 0.12, bm, 0, 0.345, 0.25, 0.28); bit(0.28, 0.018, 0.03, G, 0, 0.318, 0.31, 0.28);              // brow hood and its gold lip
  if (lv >= 1) bit(0.05, 0.07, 0.2, bm, 0, 0.385, 0.27, 0.45); if (lv >= 1) bit(0.018, 0.02, 0.2, G, 0, 0.425, 0.27, 0.45);                  // beak over the brow
  bit(0.19, 0.022, 0.015, glow(0xffd070), 0, 0.29, 0.285);                                                           // visor slit
  if (lv >= 2) { bit(0.045, 0.1, 0.42, A2, 0, 0.49, -0.04, 0.3); bit(0.02, 0.028, 0.44, G, 0, 0.545, -0.045, 0.3); } else bit(0.045, 0.06, 0.28, A2, 0, 0.45, 0, 0.12);               // centre crest, rising toward the back
  for (const sd of [-1, 1]) {
    if (lv >= 1) { bit(0.035, 0.09, 0.36, bm, sd * 0.17, 0.41, -0.12, 0.42, -sd * 0.3); bit(0.04, 0.022, 0.38, G, sd * 0.17, 0.462, -0.12, 0.42, -sd * 0.3); }    // swept wings
    if (lv >= 3) { bit(0.025, 0.055, 0.22, A2, sd * 0.245, 0.56, -0.35, 0.55, -sd * 0.34); bit(0.028, 0.018, 0.23, G, sd * 0.245, 0.59, -0.35, 0.55, -sd * 0.34); }  // wing tips
    bit(0.035, 0.15, 0.19, bm, sd * 0.14, 0.23, 0.11, -0.25, 0, sd * 0.1); bit(0.04, 0.02, 0.2, G, sd * 0.147, 0.16, 0.13, -0.25, 0, sd * 0.1);    // cheek plates
    bit(0.04, 0.07, 0.07, A2, sd * 0.155, 0.31, 0.05);
  }
  bit(0.2, 0.14, 0.05, A2, 0, 0.25, -0.15, -0.3);   // neck guard
}
// Elite ranks and the named commanders: colours, trim, how much armour, and their own crest and cape
const ELOOKS = {
  minor:  { lv: 0, armor: 0x4a74e0, armor2: 0x324ea0, trim: 0x9fb8ff },
  major:  { lv: 1, armor: 0xc0392f, armor2: 0x84261f, trim: 0xf0a070 },
  ultra:  { lv: 2, armor: 0xdfe3ea, armor2: 0x9aa3b4, trim: 0x6fd8ff },
  zealot: { lv: 3, armor: 0xd9a22e, armor2: 0x9a6a14, trim: 0xffe9a0 },
  vorak:  { lv: 3, armor: 0x5b2a86, armor2: 0x39185a, trim: 0xf2c14e, cape: 0x8e1b2c, crest: 'fan' },     // Zealot Vorak
  ruun:   { lv: 3, armor: 0x33343c, armor2: 0x1c1d24, trim: 0xff7a22, cape: 0xb0521a, crest: 'blade' },   // Field Master Ruun
  tel:    { lv: 3, armor: 0x17807a, armor2: 0x0e504c, trim: 0xe8eef2, cape: 0x1c2b4a, crest: 'crown' }    // Shipmaster Tel
};
function eliteRank() { const r = Math.random(); return r < 0.55 ? 'minor' : r < 0.82 ? 'major' : r < 0.95 ? 'ultra' : 'zealot'; }
function eliteTrim(rig, to, hd, bm, A2, L) {   // the armour each rank adds
  const G = mat(L.trim), add = (g, w, h, d, m, x, y, z, rx, ry, rz) => { const p = part(g, w, h, d, m, x, y, z); p.rotation.set(rx || 0, ry || 0, rz || 0); return p; };
  if (L.lv >= 1) for (const sd of [-1, 1]) add(to, 0.31, 0.035, 0.35, G, sd * 0.47, 0.635, 0);                                   // shoulder edging
  if (L.lv >= 2) for (const [lo, th] of [[rig.lL, rig.lT], [rig.rL, rig.rT]]) { add(lo, 0.19, 0.2, 0.19, bm, 0, -0.17, 0); add(lo, 0.2, 0.03, 0.2, G, 0, -0.07, 0); add(th, 0.2, 0.26, 0.07, bm, 0, -0.2, 0.19); }   // forearm and thigh guards
  if (L.lv >= 3) for (const sd of [-1, 1]) { add(to, 0.06, 0.34, 0.2, bm, sd * 0.64, 0.95, -0.05, 0, 0, -sd * 0.45); add(to, 0.065, 0.05, 0.21, G, sd * 0.72, 1.11, -0.05, 0, 0, -sd * 0.45); }   // pauldron fins
  if (L.cape) { const C = mat(L.cape); add(to, 0.66, 0.5, 0.035, C, 0, 0.52, -0.31, 0.1); add(to, 0.56, 0.62, 0.035, C, 0, -0.01, -0.4, 0.17); add(to, 0.58, 0.04, 0.045, G, 0, -0.3, -0.455, 0.17); add(to, 0.72, 0.07, 0.09, G, 0, 0.78, -0.27); }
  if (L.crest === 'fan') for (let i = -2; i <= 2; i++) add(hd, 0.03, 0.3 - Math.abs(i) * 0.04, 0.07, i % 2 ? A2 : G, i * 0.065, 0.62 - Math.abs(i) * 0.03, -0.08, -0.35, 0, -i * 0.22);
  if (L.crest === 'blade') { add(hd, 0.035, 0.36, 0.2, bm, 0, 0.66, -0.06, -0.55); add(hd, 0.04, 0.38, 0.03, G, 0, 0.71, 0.04, -0.55); }
  if (L.crest === 'crown') for (const sd of [-1, 1]) { add(hd, 0.05, 0.27, 0.06, G, sd * 0.2, 0.55, 0.06, -0.2, 0, -sd * 0.35); add(hd, 0.04, 0.2, 0.05, G, sd * 0.11, 0.57, -0.1, -0.35, 0, -sd * 0.15); }
}
function humanoid(c) {
  const g = new THREE.Group(), bm = bmat(c.armor), A2 = mat(c.armor2), UN = mat(c.under), PT = mat(c.pants), BT = mat(c.boot), SK = mat(c.skin);
  const rig = { c };
  const hips = grp(g, 0, c.legLen + 0.06, 0); rig.hips = hips; rig.baseY = c.legLen + 0.06;
  part(hips, c.hipW * 2 + 0.06, 0.2, 0.28, UN, 0, 0, 0);
  for (const sd of [-1, 1]) {
    const th = grp(hips, sd * c.hipW, -0.05, 0), sh = grp(th, 0, -c.thigh, 0);
    if (c.fine) {
      const w = c.legW, AH = c.hock || 0.09;
      if (c.vee) { tube(th, w * 0.98, w * 0.56, c.thigh, PT, 0); tube(th, w * 1.04, w * 0.76, c.thigh * 0.55, A2, -c.thigh * 0.12, 0.012); }   // big thighs tapering to the knee
      else { tube(th, w * 0.7, w * 0.54, c.thigh, PT, 0); tube(th, w * 0.78, w * 0.66, c.thigh * 0.55, A2, -c.thigh * 0.16, 0.008); }
      tube(sh, w * (c.vee ? 0.66 : 0.54), w * (c.vee ? 0.46 : 0.4), c.shin - AH, PT, 0); tube(sh, w * (c.vee ? 0.8 : 0.66), w * 0.5, (c.shin - AH) * 0.6, A2, -(c.shin - AH) * (c.vee ? 0.1 : 0.22), 0.012);
      ball(sh, w * 0.5, A2, -0.005, 0.95, 1.2, 0.7, 0, w * 0.34);   // curved knee cap
    } else {
      part(th, c.legW, c.thigh, c.legW, PT, 0, -c.thigh / 2, 0);
      part(th, c.legW * 1.25, c.thigh * 0.45, c.legW * 1.25, A2, 0, -c.thigh * 0.35, 0.01);
      part(sh, c.legW * 0.9, c.shin, c.legW * 0.9, PT, 0, -c.shin / 2, 0);
      part(sh, c.legW * 1.2, c.shin * 0.4, c.legW * 1.2, A2, 0, -c.shin * 0.35, 0.02);
    }
    if (c.fine) {   // boot on its own ankle joint, so the foot can stay flat and roll off the toe
      const AH = c.hock || 0.09, an = grp(sh, 0, -c.shin + AH, 0); rig[sd < 0 ? 'lF' : 'rF'] = an;
      ball(th, c.legW * 0.69, PT, 0); ball(sh, c.legW * 0.54, PT, 0); ball(an, c.legW * 0.4, PT, 0);
      if (c.hock) {   // bird-like leg: a long shank from the raised heel down to two toes
        const w = c.legW, dz = 0.12, dy = c.hock - 0.05, m = grp(an, 0, 0, 0); m.rotation.x = -Math.atan2(dz, dy);
        tube(m, w * 0.42, w * 0.34, Math.hypot(dz, dy), PT, 0); tube(m, w * 0.56, w * 0.46, dy * 0.55, A2, -0.03);
        ball(an, w * 0.34, PT, -dy, 0, 0, 0, 0, dz);
        for (const x of [-0.45, 0.45]) { part(an, w * 0.6, 0.07, w * 1.7, BT, x * w, -c.hock + 0.02, dz + w * 0.6); part(an, w * 0.34, 0.05, w * 0.5, UN, x * w, -c.hock + 0.01, dz + w * 1.6); }
      } else {
        part(an, c.legW * 1.15, 0.11, c.legW * 1.45, BT, 0, -0.045, c.legW * 0.2); part(an, c.legW * 1.08, 0.075, c.legW * 0.75, A2, 0, -0.06, c.legW * 1.25);   // boot and toe cap
        part(an, c.legW * 1.2, 0.035, c.legW * 2.35, UN, 0, -0.105, c.legW * 0.55); part(an, c.legW * 1.28, 0.08, c.legW * 1.15, A2, 0, 0.02, 0);             // sole and ankle cuff
      }
    } else {
      part(sh, c.legW * 1.1, 0.09, c.legW * 2.1, BT, 0, -c.shin + 0.03, c.legW * 0.5);
      part(sh, c.legW * 1.15, 0.04, c.legW * 2.3, UN, 0, -c.shin + 0.0, c.legW * 0.5);   // boot sole
    }
    if (!c.fine) part(sh, c.legW * 1.25, 0.13, c.legW * 1.35, A2, 0, -0.02, c.legW * 0.55);   // knee pad
    rig[sd < 0 ? 'lT' : 'rT'] = th; rig[sd < 0 ? 'lS' : 'rS'] = sh;
  }
  const to = grp(hips, 0, 0.08, 0); rig.torso = to;
  const body = part(to, c.chestW, c.torsoH, c.chestD, bm, 0, c.torsoH / 2, 0);
  if (c.vee && body.geometry && body.geometry.clone && THREE.CylinderGeometry) {   // broad rounded chest over a narrow, segmented waist
    const W = c.chestW, ch = c.torsoH * 0.6;
    body.geometry = new THREE.CylinderGeometry(W * 0.5, W * 0.31, ch, 10, 1); body.scale.z = c.chestD / W * 1.25; body.position.y = c.torsoH - ch / 2;
    tube(to, W * 0.29, W * 0.25, c.torsoH * 0.44, UN, c.torsoH * 0.46);
    for (let k = 0; k < 2; k++) part(to, W * (0.27 + k * 0.05), 0.085, 0.06, A2, 0, 0.21 + k * 0.11, W * 0.27);
  }
  part(to, c.chestW * 1.04 * (c.vee ? c.vee + 0.08 : 1), 0.07, c.chestD * 1.1, UN, 0, 0.14, 0); part(to, 0.1, 0.075, 0.03, A2, 0, 0.14, c.chestD * 0.56);   // belt and buckle
  part(to, 0.14, 0.08, 0.14, SK, 0, c.torsoH + 0.01, 0);   // neck
  part(to, c.chestW * (c.vee ? c.vee + 0.02 : 0.9), 0.12, c.chestD * 1.05, A2, 0, 0.04, 0);
  part(to, c.chestW * 0.55, c.torsoH * 0.4, 0.06, A2, 0, c.torsoH * 0.62, c.chestD / 2 + 0.02);
  const hd = grp(to, 0, c.torsoH + 0.04, 0); rig.head = hd;
  part(hd, 0.1, 0.1, 0.1, SK, 0, 0.03, 0);
  for (const sd of [-1, 1]) {
    const up = grp(to, sd * (c.chestW / 2 + 0.07), c.torsoH - 0.08, 0), lo = grp(up, 0, -c.upArm, 0);
    if (c.fine) {
      const w = c.armW;
      tube(up, w * 0.72, w * 0.56, c.upArm, bm, 0);
      ball(up, w * 1.2, A2, 0.045, 1.1, 0.68, 1.12, sd * 0.022);   // rounded shoulder cap
      tube(lo, w * 0.56, w * 0.4, c.foreArm, UN, 0); tube(lo, w * 0.7, w * 0.55, c.foreArm * 0.55, A2, -c.foreArm * 0.3);
    } else {
      part(up, c.armW, c.upArm, c.armW, bm, 0, -c.upArm / 2, 0);
      part(up, c.armW * 1.8, 0.12, c.armW * 1.8, A2, 0, 0.02, 0);
      part(up, c.armW * 2.2, 0.07, c.armW * 2.2, A2, sd * 0.015, 0.1, 0);   // shoulder cap
      part(lo, c.armW * 1.15, 0.1, c.armW * 1.15, A2, 0, -c.foreArm * 0.55, 0);   // forearm bracer
      part(lo, c.armW * 0.9, c.foreArm, c.armW * 0.9, UN, 0, -c.foreArm / 2, 0);
    }
    if (c.fine) {
      const wr = grp(lo, 0, -c.foreArm, 0); rig[sd < 0 ? 'lH' : 'rH'] = wr; hand(wr, sd, c.armW, mat(c.glove || 0x222222), UN);
      ball(up, c.armW * 0.72, bm, 0); ball(lo, c.armW * 0.57, UN, 0); ball(wr, c.armW * 0.4, UN, 0);
    } else part(lo, 0.09, 0.09, 0.09, mat(c.glove || 0x222222), 0, -c.foreArm, 0);
    rig[sd < 0 ? 'lU' : 'rU'] = up; rig[sd < 0 ? 'lL' : 'rL'] = lo;
  }
  rig.wp = grp(to, c.chestW * 0.46, c.torsoH * 0.58, c.chestD / 2 + 0.18);
  c.weapon(rig.wp, rig);
  rig.muzzle.visible = false;
  c.extra(rig, to, hd, bm, A2, SK);
  return { g, body, rig };
}
const BUILD = {
  marine() {
  const AR = 0x66744a, AR2 = 0x4b5735, UN = 0x2e3228, PT = 0x525a3e;
  const b = humanoid({ fine: true, legLen: 0.9, thigh: 0.45, shin: 0.45, legW: 0.16, hipW: 0.125, chestW: 0.52, chestD: 0.29, torsoH: 0.58, armW: 0.105, upArm: 0.3, foreArm: 0.28, hunch: 0.05,
    armor: PT, armor2: AR2, under: UN, pants: PT, boot: 0x23201c, skin: 0xbd8e68, glove: 0x25231f,
    weapon(wp, rig) { const D = mat(0x1d1f20), M = mat(0x454a45);
      part(wp, 0.085, 0.13, 0.42, M, 0, 0, 0.12); part(wp, 0.1, 0.1, 0.28, D, 0, -0.005, 0.46); part(wp, 0.035, 0.035, 0.3, D, 0, 0.015, 0.72); part(wp, 0.055, 0.055, 0.07, D, 0, 0.015, 0.88);
      part(wp, 0.07, 0.15, 0.24, M, 0, -0.025, -0.2); part(wp, 0.08, 0.17, 0.04, D, 0, -0.03, -0.33); part(wp, 0.06, 0.2, 0.09, D, 0, -0.15, 0.17); part(wp, 0.05, 0.13, 0.06, D, 0, -0.12, -0.02);
      part(wp, 0.05, 0.03, 0.3, D, 0, 0.08, 0.14); part(wp, 0.055, 0.07, 0.16, D, 0, 0.13, 0.15); part(wp, 0.04, 0.045, 0.02, glow(0x6ab4ff), 0, 0.13, 0.235); part(wp, 0.025, 0.07, 0.025, D, 0, 0.09, 0.58);
      rig.muzzle = part(wp, 0.1, 0.1, 0.12, glow(0xffe08a), 0, 0.02, 0.96); },
    extra(rig, to, hd, bm, A2, SK) {
      const G = mat(AR), G2 = mat(AR2), U = mat(UN), D = mat(0x1d1f20), W = mat(0x7a6c48), W2 = mat(0x5e5236), HI = mat(0x8a9862), LIP = mat(0x8d5f4a), HAIR = mat(0x3a2a1c);
      // ---- head: face with brow, eyes, nose, mouth and jaw
      ball(hd, 0.105, SK, 0.17, 1, 1.14, 1, 0, 0.015); part(hd, 0.13, 0.07, 0.1, SK, 0, 0.095, 0.05);
      for (const s of [-1, 1]) { part(hd, 0.045, 0.02, 0.012, mat(0xe8e2d8), s * 0.042, 0.19, 0.117); part(hd, 0.018, 0.02, 0.012, mat(0x2a1c12), s * 0.04, 0.19, 0.124); part(hd, 0.06, 0.016, 0.02, HAIR, s * 0.043, 0.215, 0.116); part(hd, 0.025, 0.05, 0.035, SK, s * 0.108, 0.17, 0.0); }
      part(hd, 0.03, 0.065, 0.035, SK, 0, 0.162, 0.125); part(hd, 0.06, 0.014, 0.012, LIP, 0, 0.11, 0.106);
      // ---- helmet: rounded shell, brim, ear guards, chin strap, goggles up, headset mic
      dome(hd, G, 0.155, 0.15, 0.17, 0.235, -0.005); part(hd, 0.3, 0.028, 0.325, G2, 0, 0.238, -0.005); part(hd, 0.19, 0.028, 0.07, G2, 0, 0.245, 0.17);
      for (const s of [-1, 1]) { part(hd, 0.05, 0.12, 0.17, G, s * 0.135, 0.2, -0.035); part(hd, 0.03, 0.07, 0.07, D, s * 0.163, 0.19, -0.01); part(hd, 0.016, 0.14, 0.022, U, s * 0.104, 0.12, 0.05); part(hd, 0.022, 0.018, 0.07, G2, s * 0.155, 0.3, 0.0); }
      part(hd, 0.26, 0.12, 0.05, G, 0, 0.19, -0.165); part(hd, 0.2, 0.05, 0.06, G2, 0, 0.11, -0.15); part(hd, 0.07, 0.02, 0.05, U, 0, 0.058, 0.08);
      part(hd, 0.27, 0.035, 0.34, D, 0, 0.272, -0.005); for (const s of [-1, 1]) { part(hd, 0.085, 0.052, 0.03, D, s * 0.055, 0.29, 0.155); part(hd, 0.062, 0.032, 0.012, glow(0x7fc4d8), s * 0.055, 0.29, 0.174); }
      part(hd, 0.05, 0.05, 0.045, G2, 0, 0.345, 0.13); part(hd, 0.012, 0.012, 0.09, D, -0.13, 0.12, 0.09); part(hd, 0.03, 0.025, 0.03, D, -0.085, 0.11, 0.135);
      // ---- torso: rounded jacket, plate carrier front and back, straps, pouches
      for (const s of [-1, 1]) { part(to, 0.1, 0.05, 0.36, G, s * 0.15, 0.6, -0.005); part(to, 0.085, 0.2, 0.04, G, s * 0.15, 0.52, 0.168); part(to, 0.025, 0.045, 0.02, D, s * 0.15, 0.49, 0.195); part(to, 0.06, 0.24, 0.24, G2, s * 0.262, 0.3, 0); }
      part(to, 0.4, 0.22, 0.075, G, 0, 0.42, 0.158); part(to, 0.3, 0.06, 0.08, G, 0, 0.55, 0.14); part(to, 0.34, 0.012, 0.082, G2, 0, 0.44, 0.162); part(to, 0.09, 0.035, 0.02, HI, 0.1, 0.49, 0.2); part(to, 0.07, 0.07, 0.02, D, -0.11, 0.47, 0.198);
      part(to, 0.38, 0.14, 0.07, G2, 0, 0.245, 0.153);
      for (const x of [-0.12, 0, 0.12]) { part(to, 0.095, 0.13, 0.065, W, x, 0.245, 0.2); part(to, 0.102, 0.035, 0.075, W2, x, 0.315, 0.202); part(to, 0.02, 0.03, 0.01, D, x, 0.3, 0.243); }
      part(to, 0.13, 0.06, 0.1, U, 0, 0.625, 0.03); part(to, 0.2, 0.08, 0.05, G2, 0, 0.625, -0.11);
      part(to, 0.42, 0.34, 0.07, G, 0, 0.4, -0.16);
      part(to, 0.34, 0.32, 0.15, G2, 0, 0.36, -0.27); part(to, 0.24, 0.15, 0.06, G, 0, 0.3, -0.365); part(to, 0.36, 0.11, 0.17, W2, 0, 0.575, -0.27); for (const s of [-1, 1]) { part(to, 0.03, 0.13, 0.185, D, s * 0.11, 0.575, -0.27); part(to, 0.07, 0.18, 0.11, W, s * 0.21, 0.3, -0.26); }
      part(to, 0.1, 0.14, 0.07, D, -0.25, 0.42, 0.1); part(to, 0.014, 0.4, 0.014, D, -0.27, 0.68, 0.08);
      // ---- belt and hips
      for (const x of [-0.17, 0.17]) part(to, 0.1, 0.1, 0.08, W2, x, 0.1, 0.155); part(to, 0.09, 0.12, 0.1, W, -0.27, 0.07, -0.02); ball(to, 0.045, G2, 0.08, 1, 1.25, 1, 0.27, 0.11); part(to, 0.2, 0.1, 0.08, W2, 0, 0.09, -0.17);
      // ---- limbs
      for (const s of [-1, 1]) {
        const T = s < 0 ? rig.lT : rig.rT, S = s < 0 ? rig.lS : rig.rS, Up = s < 0 ? rig.lU : rig.rU, Lo = s < 0 ? rig.lL : rig.rL;
        ball(Up, 0.105, G, 0.02, 1.15, 0.85, 1.2, s * 0.035); part(Up, 0.03, 0.09, 0.17, G, s * 0.135, -0.04, 0); part(Up, 0.012, 0.035, 0.09, HI, s * 0.153, -0.025, 0);
        part(Up, 0.135, 0.03, 0.135, G2, 0, -0.16, 0); ball(Lo, 0.068, G2, -0.015, 1, 1, 0.9, 0, -0.035);
        part(Lo, 0.13, 0.15, 0.06, G, 0, -0.15, 0.055);
        part(T, 0.05, 0.17, 0.15, W2, s * 0.105, -0.24, 0); part(T, 0.058, 0.035, 0.16, G2, s * 0.106, -0.15, 0);
        ball(S, 0.085, G, -0.02, 1, 1.15, 0.65, 0, 0.075); part(S, 0.19, 0.022, 0.19, D, 0, -0.035, 0); part(S, 0.11, 0.2, 0.05, G2, 0, -0.2, 0.065);
        part(S, 0.175, 0.05, 0.19, U, 0, -0.33, 0); part(S, 0.165, 0.11, 0.17, mat(0x2b2620), 0, -0.4, 0.005);
      }
      part(rig.rT, 0.07, 0.16, 0.11, D, 0.13, -0.14, 0.01); part(rig.rT, 0.05, 0.07, 0.05, D, 0.135, -0.05, 0.02); part(rig.rT, 0.2, 0.028, 0.19, U, 0.005, -0.18, 0);
    } });
  // shape the trunk: broad chest tapering to the waist in place of a plain box
  if (b.body.geometry && THREE.CylinderGeometry) { b.body.geometry = new THREE.CylinderGeometry(0.28, 0.215, 0.58, 12, 1); b.body.scale.z = 0.62; }
  return b;
  },
  spartan() { return humanoid({ fine: true, legLen: 0.95, thigh: 0.48, shin: 0.47, legW: 0.19, hipW: 0.15, chestW: 0.62, chestD: 0.34, torsoH: 0.66, armW: 0.13, upArm: 0.32, foreArm: 0.3, hunch: 0.03,
    armor: 0x46753a, armor2: 0x2c4a26, under: 0x1a1a1a, pants: 0x1f2a1b, boot: 0x1a2616, skin: 0x1a1a1a, glove: 0x24391f,
    weapon(wp, rig) { part(wp, 0.1, 0.15, 0.85, mat(0x2a2f2a), 0, 0, 0.25); part(wp, 0.05, 0.05, 0.4, mat(0x111111), 0, 0.02, 0.8); part(wp, 0.09, 0.18, 0.28, mat(0x2a2f2a), 0, -0.02, -0.25);
      part(wp, 0.06, 0.08, 0.2, mat(0x111111), 0, 0.12, 0.3); rig.muzzle = part(wp, 0.12, 0.12, 0.14, glow(0xffe08a), 0, 0.02, 1.05);
      const DK = mat(0x15191a), MT = mat(0x3a403a);   // battle rifle: scope, handguard, magazine, stock, sights
      part(wp, 0.055, 0.055, 0.34, DK, 0, 0.2, 0.32); part(wp, 0.07, 0.07, 0.05, glow(0x6ab4ff), 0, 0.2, 0.5); part(wp, 0.07, 0.07, 0.05, DK, 0, 0.2, 0.14);   // scope + lens
      part(wp, 0.14, 0.11, 0.36, MT, 0, -0.005, 0.55); part(wp, 0.07, 0.04, 0.3, DK, 0, 0.065, 0.55);          // handguard + rail
      part(wp, 0.075, 0.22, 0.1, DK, 0, -0.17, 0.15); part(wp, 0.07, 0.06, 0.08, MT, 0, -0.3, 0.16);             // magazine
      part(wp, 0.1, 0.2, 0.1, MT, 0, -0.03, -0.42); part(wp, 0.11, 0.07, 0.04, DK, 0, 0.0, -0.49);              // stock + butt pad
      part(wp, 0.025, 0.07, 0.025, DK, 0, 0.09, 0.95); part(wp, 0.05, 0.05, 0.08, DK, 0, 0.02, 0.98); },          // front sight + flash hider
    extra(rig, to, hd, bm, A2) { part(hd, 0.34, 0.34, 0.36, bm, 0, 0.22, 0); part(hd, 0.26, 0.14, 0.06, mat(0xe0b030), 0, 0.24, 0.19); part(hd, 0.2, 0.1, 0.1, A2, 0, 0.06, 0.17);
      part(to, 0.26, 0.22, 0.3, A2, -0.46, 0.6, 0); part(to, 0.26, 0.22, 0.3, A2, 0.46, 0.6, 0); part(to, 0.3, 0.4, 0.16, A2, 0, 0.4, -0.27); part(to, 0.16, 0.12, 0.1, A2, -0.22, 0.12, 0.2); part(to, 0.16, 0.12, 0.1, A2, 0.22, 0.12, 0.2);
      part(to, 0.5, 0.2, 0.06, bm, 0, 0.46, 0.2); part(to, 0.4, 0.06, 0.07, mat(0x14180f), 0, 0.32, 0.21);                            // chest plate, vent
      part(to, 0.22, 0.05, 0.06, glow(0x6ab4ff), 0, 0.28, -0.36);                                                                    // shield recharge light
      part(to, 0.7, 0.1, 0.4, mat(0x1c2a18), 0, 0.02, 0); part(hd, 0.1, 0.14, 0.08, A2, -0.18, 0.1, 0.1); part(hd, 0.1, 0.14, 0.08, A2, 0.18, 0.1, 0.1);
      part(hd, 0.4, 0.05, 0.4, A2, 0, 0.36, 0); dome(hd, bm, 0.2, 0.15, 0.22, 0.37, -0.01); for (const sd of [-1, 1]) { const q = grp(to, sd * 0.47, 0.74, 0); dome(q, bm, 0.19, 0.14, 0.2, 0, 0); }
      // ---- extra armour detail: MJOLNIR-style layered plates
      const GD = mat(0xe0b030), DK = mat(0x15191a), TR = mat(0x6e8a52);
      part(hd, 0.36, 0.05, 0.1, A2, 0, 0.34, 0.17); part(hd, 0.08, 0.1, 0.34, A2, 0, 0.46, 0); part(hd, 0.3, 0.26, 0.1, A2, 0, 0.2, -0.2);   // brow, crest, rear dome
      for (const sd of [-1, 1]) { part(hd, 0.07, 0.17, 0.15, A2, sd * 0.19, 0.12, 0.1); part(hd, 0.08, 0.1, 0.05, GD, sd * 0.15, 0.26, 0.17); part(hd, 0.06, 0.2, 0.2, bm, sd * 0.19, 0.24, 0); }   // cheeks, visor wings, ear plates
      part(hd, 0.02, 0.3, 0.02, DK, 0.2, 0.5, -0.12); part(hd, 0.22, 0.03, 0.04, DK, 0, 0.17, 0.19);   // antenna, mouth grille
      part(to, 0.78, 0.1, 0.36, bm, 0, 0.6, 0); part(to, 0.5, 0.08, 0.32, A2, 0, 0.7, 0);                      // shoulder yoke + collar
      for (const sd of [-1, 1]) { part(to, 0.06, 0.3, 0.3, A2, sd * 0.33, 0.35, 0); part(to, 0.24, 0.08, 0.34, bm, sd * 0.46, 0.7, 0); }   // ribs, upper pauldron tier
      for (let i = 0; i < 3; i++) part(to, 0.3, 0.05, 0.05, A2, 0, 0.2 + i * 0.07, 0.2);                           // abdomen plates
      part(to, 0.12, 0.3, 0.05, TR, 0, 0.46, 0.215);                                                              // chest stripe
      part(to, 0.4, 0.46, 0.18, A2, 0, 0.42, -0.3); for (const sd of [-1, 1]) { part(to, 0.04, 0.34, 0.04, DK, sd * 0.12, 0.72, -0.36); part(to, 0.1, 0.24, 0.06, DK, sd * 0.1, 0.4, -0.4); }   // power pack, vents, tubes
      part(to, 0.02, 0.5, 0.02, DK, 0.22, 0.98, -0.34);
      for (const sd of [-1, 1]) {
        const T = sd < 0 ? rig.lT : rig.rT, S = sd < 0 ? rig.lS : rig.rS, U = sd < 0 ? rig.lU : rig.rU, L = sd < 0 ? rig.lL : rig.rL;
        part(T, 0.05, 0.34, 0.22, A2, sd * 0.12, -0.24, 0); part(T, 0.26, 0.1, 0.26, bm, 0, -0.04, 0);             // thigh plate, hip guard
        part(S, 0.05, 0.32, 0.16, A2, sd * 0.1, -0.22, 0.02); part(S, 0.2, 0.1, 0.26, A2, 0, -0.43, 0.12);        // greave, boot toe cap
        part(U, 0.17, 0.2, 0.17, bm, 0, -0.17, 0); part(U, 0.19, 0.05, 0.19, A2, 0, -0.3, 0);                      // bicep plate, elbow
        part(L, 0.17, 0.2, 0.17, bm, 0, -0.2, 0); part(L, 0.05, 0.16, 0.05, DK, sd * 0.09, -0.2, 0.04); part(L, 0.12, 0.12, 0.12, mat(0x24391f), 0, -0.34, 0.01);   // gauntlet, ridge, glove
      }
      part(rig.rT, 0.06, 0.18, 0.12, DK, 0.13, -0.2, 0.04); part(rig.rT, 0.03, 0.1, 0.05, DK, 0.13, -0.06, 0.04);   // pistol holster
      part(rig.lT, 0.06, 0.16, 0.12, mat(0x2b2f27), -0.13, -0.18, 0.05); part(rig.lT, 0.06, 0.16, 0.12, mat(0x2b2f27), -0.13, -0.18, -0.06);   // magazine pouches
    } }); },
  grunt() {
  return humanoid({ fine: true, wide: 0.19, liftK: 0.75, drop: 0.01, legLen: 0.5, thigh: 0.28, shin: 0.28, legW: 0.15, hipW: 0.11, chestW: 0.48, chestD: 0.32, torsoH: 0.46, armW: 0.095, upArm: 0.24, foreArm: 0.22, hunch: 0.35,
    armor: 0xd9741f, armor2: 0xa24f17, under: 0x3f3a44, pants: 0x6d5c4c, boot: 0x3a2a1e, skin: 0x8c7660, glove: 0x6d5c4c,
    weapon(wp, rig) { rig.gripR = [0, -0.1, 0.0]; rig.gripL = [0, -0.02, 0.2]; const P = mat(0x4a3a68), P2 = mat(0x6a5592);
      ball(wp, 0.085, P, 0.0, 1, 0.95, 1.7, 0, 0.1); ball(wp, 0.06, P2, 0.06, 0.9, 0.7, 1.6, 0, 0.06); part(wp, 0.05, 0.14, 0.07, P, 0, -0.09, -0.01);
      for (const y of [-0.045, 0.05]) part(wp, 0.045, 0.03, 0.17, P2, 0, y, 0.27); part(wp, 0.035, 0.035, 0.14, glow(0x4aff6a), 0, 0.1, 0.11);
      rig.muzzle = part(wp, 0.1, 0.1, 0.1, glow(0x9dffa8), 0, 0, 0.36); },
    extra(rig, to, hd, bm, A2, SK) {
      const O = mat(0xd9741f), O2 = mat(0xa24f17), HI = mat(0xf29a3c), SKD = mat(0x6a5644), MK = mat(0x3d3f4a), MK2 = mat(0x5a5d6b), EY = mat(0x120c08), G = glow(0x4aff6a), AM = glow(0xffa624), T = mat(0x2f8f9e), T2 = mat(0x53bfca);
      // head: low wide skull, heavy brow, deep-set eyes, mask with grille and hoses
      ball(hd, 0.17, SK, 0.22, 1.1, 0.92, 1.0, 0, 0.0); ball(hd, 0.12, SK, 0.32, 1.15, 0.7, 1.1, 0, -0.05);
      for (const s of [-1, 1]) { ball(hd, 0.062, SKD, 0.285, 1.35, 0.6, 1, s * 0.085, 0.135); ball(hd, 0.043, EY, 0.235, 1, 1, 0.6, s * 0.082, 0.16); ball(hd, 0.02, AM, 0.232, 1, 1, 0.6, s * 0.08, 0.186); ball(hd, 0.055, SKD, 0.17, 0.8, 1.3, 1, s * 0.155, 0.05); }
      ball(hd, 0.105, MK, 0.1, 1.1, 0.85, 0.9, 0, 0.135); part(hd, 0.13, 0.085, 0.06, MK2, 0, 0.095, 0.22); for (const x of [-0.035, 0, 0.035]) part(hd, 0.014, 0.06, 0.012, EY, x, 0.092, 0.253);
      for (const s of [-1, 1]) { ball(hd, 0.035, MK2, 0.085, 1, 1, 1, s * 0.105, 0.17); ball(hd, 0.014, G, 0.085, 1, 1, 1, s * 0.12, 0.2); const h = part(hd, 0.045, 0.045, 0.3, MK, s * 0.15, 0.08, 0.02); h.rotation.y = s * 0.2; }
      // shell armour: humped carapace, collar, chest plate
      ball(to, 0.25, O, 0.3, 1.08, 1.0, 0.72, 0, 0.045); ball(to, 0.16, O2, 0.17, 1.1, 0.7, 0.8, 0, 0.1); part(to, 0.03, 0.26, 0.02, O2, 0, 0.34, 0.228); ball(to, 0.035, G, 0.37, 1, 1, 0.5, 0.11, 0.215);
      ball(to, 0.2, O2, 0.47, 1.2, 0.45, 1.0, 0, 0.0);
      // methane tank: tall tapered cone with teal cells and caps
      ball(to, 0.21, O, 0.36, 1.05, 1.15, 0.75, 0, -0.2);
      tube(to, 0.05, 0.19, 0.36, O, 0.87, -0.27); ball(to, 0.058, HI, 0.87, 1, 1, 1, 0, -0.27); part(to, 0.3, 0.035, 0.06, O2, 0, 0.56, -0.38);
      for (const s of [-1, 1]) { ball(to, 0.07, T, 0.38, 1, 1.9, 1, s * 0.13, -0.33); ball(to, 0.04, T2, 0.44, 1, 1.6, 1, s * 0.145, -0.375); part(to, 0.1, 0.03, 0.1, MK, s * 0.13, 0.52, -0.33); part(to, 0.1, 0.03, 0.1, MK, s * 0.13, 0.23, -0.33); }
      part(to, 0.52, 0.05, 0.36, mat(0x4a3222), 0, 0.1, 0); for (const x of [-0.17, 0, 0.17]) { part(to, 0.09, 0.1, 0.07, MK, x, 0.06, 0.19); part(to, 0.095, 0.03, 0.075, MK2, x, 0.105, 0.192); }
      // limbs: shoulder shells, bracers, knee plates, clawed feet
      for (const s of [-1, 1]) {
        const T0 = s < 0 ? rig.lT : rig.rT, S = s < 0 ? rig.lS : rig.rS, U = s < 0 ? rig.lU : rig.rU, L = s < 0 ? rig.lL : rig.rL, F = s < 0 ? rig.lF : rig.rF;
        ball(U, 0.13, O, 0.03, 1.1, 0.85, 1.15, s * 0.04); ball(U, 0.08, HI, 0.1, 1.1, 0.5, 1.1, s * 0.055);
        ball(L, 0.075, O, -0.14, 1.05, 1.35, 1.05); ball(T0, 0.09, O2, -0.1, 1.15, 1.2, 0.9, 0, 0.05);
        ball(S, 0.085, O, -0.03, 1.1, 1.1, 0.8, 0, 0.07);
        if (F) for (const x of [-0.055, 0, 0.055]) part(F, 0.035, 0.035, 0.08, mat(0xd8cbb0), x, -0.085, 0.24);
      }
    } });
  },
  elite(L = ELOOKS.minor) { return humanoid({ fine: true, hock: 0.3, liftK: 0.9, drop: 0.03, legLen: 1.02, thigh: 0.52, shin: 0.67, legW: 0.19, hipW: 0.14, chestW: 0.74, chestD: 0.36, torsoH: 0.74, armW: 0.14, upArm: 0.38, foreArm: 0.36, wide: 0.23, vee: 0.54, oneHand: true, hunch: 0.1, stride: 1.2,
    armor: L.armor, armor2: L.armor2, under: 0x1e2a4a, pants: 0x2a3050, boot: L.armor2, skin: 0x4a4f66, glove: L.armor2,
    weapon(wp, rig) { rig.gripR = [0, -0.16, 0.0]; rig.gripL = [0, -0.08, 0.36]; part(wp, 0.14, 0.2, 0.6, mat(0x2c3350), 0, 0, 0.2); part(wp, 0.04, 0.04, 0.55, glow(0x7fd0ff), -0.08, 0.04, 0.22); part(wp, 0.04, 0.04, 0.55, glow(0x7fd0ff), 0.08, 0.04, 0.22);
      rig.muzzle = part(wp, 0.12, 0.12, 0.12, glow(0xbfeaff), 0, 0, 0.55); },
    extra(rig, to, hd, bm, A2, SK) { part(hd, 0.12, 0.14, 0.12, SK, 0, 0.1, 0); part(hd, 0.24, 0.2, 0.36, SK, 0, 0.24, 0.1); zealotHelm(hd, bm, A2, L); for (const sd of [-1, 1]) { const q = grp(to, sd * 0.5, 0.8, 0); dome(q, bm, 0.23, 0.15, 0.23, 0, 0); }
      for (const x of [-1, 1]) { const u = part(hd, 0.045, 0.045, 0.17, SK, x * 0.085, 0.19, 0.31); u.rotation.set(0.35, x * 0.35, 0); const l = part(hd, 0.035, 0.035, 0.13, SK, x * 0.05, 0.13, 0.29); l.rotation.set(0.6, x * 0.2, 0); for (const t of [u, l]) part(t, 0.02, 0.06, 0.02, mat(0xe8e2d0), 0, -0.035, 0.05); }
      part(to, 0.3, 0.17, 0.34, A2, -0.47, 0.72, 0); part(to, 0.3, 0.17, 0.34, A2, 0.47, 0.72, 0); part(to, 0.44, 0.44, 0.1, A2, 0, 0.42, -0.23); for (const x of [-0.15, 0.15]) { const p = part(to, 0.27, 0.19, 0.08, bm, x, 0.57, 0.22); p.rotation.y = x * 1.6; }
      rig.blade = part(rig.rL, 0.05, 1.0, 0.09, glow(0x9ff6ff), 0, -0.9, 0); rig.blade.visible = false; rig.hilt = part(rig.rL, 0.09, 0.2, 0.09, A2, 0, -0.34, 0); rig.hilt.visible = false;
      for (const x of [-0.6, 0.6]) { part(to, 0.07, 0.22, 0.07, A2, x, 0.9, 0); part(to, 0.1, 0.1, 0.1, glow(0x7fd0ff), x, 0.76, 0.17); }   // shoulder spikes and lights
      part(to, 0.44, 0.09, 0.36, mat(0x20284a), 0, 0.05, 0); part(to, 0.12, 0.1, 0.06, glow(0x7fd0ff), 0, 0.05, 0.19);                    // belt with shield emitter
      part(to, 0.1, 0.06, 0.06, glow(0x7fd0ff), 0, 0.66, 0.24); hd.scale.setScalar(1.18); rig.wp.scale.setScalar(1.3);   eliteTrim(rig, to, hd, bm, A2, L); } }); },
  mongoose() {   // UNSC Mongoose: light four-wheel ATV, driver up front, rider on a swivel mount behind
    const g = new THREE.Group(), bm = bmat(0x5a6a3a), D = mat(0x222222), G2 = mat(0x4a5a2e), rig = { wheels: [] };
    const ch = grp(g, 0, 0, 0); rig.ch = ch;
    const body = part(ch, 1.25, 0.4, 2.5, bm, 0, 0.8, 0);
    part(ch, 1.0, 0.3, 0.9, G2, 0, 1.05, 0.95); part(ch, 0.9, 0.12, 0.7, D, 0, 1.3, 0.9);              // hood and dash
    part(ch, 1.1, 0.16, 0.9, G2, 0, 1.08, -0.55); part(ch, 0.5, 0.45, 0.14, D, 0, 1.3, -1.05);           // seats and backrest
    part(ch, 1.4, 0.12, 0.2, D, 0, 0.62, 1.4); part(ch, 1.5, 0.14, 0.25, D, 0, 0.62, -1.3);                // bumpers
    for (const x of [-0.45, 0.45]) { part(ch, 0.2, 0.14, 0.12, glow(0xfff2b0), x, 0.92, 1.28); part(ch, 0.1, 0.1, 0.05, glow(0xff4030), x, 0.9, -1.27); }
    for (const x of [-0.62, 0.62]) { part(ch, 0.08, 0.7, 0.08, D, x, 1.35, 0.55); }                         // roll bars
    part(ch, 1.3, 0.07, 0.07, D, 0, 1.72, 0.55); part(ch, 0.07, 0.07, 0.9, D, -0.62, 1.7, 0.1); part(ch, 0.07, 0.07, 0.9, D, 0.62, 1.7, 0.1);
    part(ch, 0.4, 0.3, 0.55, mat(0x3a4a28), -0.4, 1.0, -1.0);                                            // cargo box
    const dr = BUILD.marine(), dg = dr.rig; dr.g.scale.setScalar(0.8); dr.g.position.set(0, 0.55, 0.55); dg.wp.visible = false; ch.add(dr.g);
    dg.rU.rotation.set(-0.9, 0, -0.1); dg.lU.rotation.set(-0.9, 0, 0.1); dg.rL.rotation.x = -0.3; dg.lL.rotation.x = -0.3; dg.lS.rotation.x = -1.2; dg.rS.rotation.x = -1.2; dg.lT.rotation.x = -1.0; dg.rT.rotation.x = -1.0; rig.driver = dr.g;
    const tur = grp(ch, 0, 1.25, -0.85); rig.tur = tur; part(tur, 0.12, 0.5, 0.12, D, 0, 0.2, 0.3);
    const brl = grp(tur, 0, 0.55, 0.3); rig.brl = brl; part(brl, 0.14, 0.14, 0.9, D, 0, 0, 0.5); part(brl, 0.5, 0.35, 0.06, bm, 0, 0, 0.1);
    rig.muzzle = part(brl, 0.16, 0.16, 0.16, glow(0xffe08a), 0, 0, 1.05); rig.muzzle.visible = false;
    const gn = BUILD.marine(), gr = gn.rig; gn.g.scale.setScalar(0.8); gn.g.position.set(0, -0.2, -0.15); tur.add(gn.g);
    gr.wp.visible = false; gr.rU.rotation.set(-1.25, 0, -0.15); gr.rL.rotation.x = -0.2; gr.lU.rotation.set(-1.2, 0, 0.25); gr.lL.rotation.x = -0.4; gr.torso.rotation.x = 0.1; rig.gunner = gn.g;
    for (const [x, z] of [[-0.8, 0.95], [0.8, 0.95], [-0.8, -0.95], [0.8, -0.95]]) {
      const st = grp(g, x, 0.5, z), sp = grp(st, 0, 0, 0); const w = new THREE.Mesh(wheelGeo, mat(0x1b1b1b)); w.scale.setScalar(0.9); sp.add(w); part(sp, 0.34, 0.1, 0.1, mat(0xdddddd), 0, 0.45, 0);
      rig.wheels.push({ spin: sp, steer: st, front: z > 0, r: 0.5 });
    }
    return { g, body, rig };
  },
  hog() {
    const g = new THREE.Group(), bm = bmat(0x5a6a3a), D = mat(0x222222), G2 = mat(0x4a5a2e), rig = { wheels: [] };
    const ch = grp(g, 0, 0, 0); rig.ch = ch;
    const body = part(ch, 2.1, 0.55, 3.5, bm, 0, 0.95, 0);
    part(ch, 2.0, 0.35, 1.2, G2, 0, 1.35, 1.2); part(ch, 1.7, 0.5, 0.9, G2, 0, 1.4, 0.15); part(ch, 1.6, 0.5, 0.06, mat(0x3a5a6a), 0, 1.7, 0.55);
    part(ch, 1.4, 0.35, 0.6, D, 0, 1.3, -0.5); part(ch, 2.0, 0.25, 1.2, G2, 0, 1.15, -1.4); part(ch, 2.1, 0.2, 0.2, D, 0, 0.8, 1.8);
    for (const x of [-0.9, 0.9]) { part(ch, 0.3, 0.12, 1.0, G2, x * 1.2, 1.05, 1.2); part(ch, 0.1, 1.1, 0.1, D, x, 1.7, -0.8); }
    part(ch, 1.9, 0.1, 0.1, D, 0, 2.25, -0.8);
    const tur = grp(ch, 0, 1.5, -1.1); rig.tur = tur; part(tur, 0.15, 0.7, 0.15, D, 0, 0.35, 0);
    const brl = grp(tur, 0, 0.8, 0); rig.brl = brl; part(brl, 0.18, 0.18, 1.2, D, 0, 0, 0.6); part(brl, 0.7, 0.5, 0.08, bm, 0, 0, 0.1);
    rig.muzzle = part(brl, 0.2, 0.2, 0.2, glow(0xffe08a), 0, 0, 1.3); rig.muzzle.visible = false;
    part(ch, 1.9, 0.12, 0.3, D, 0, 0.62, 2.05); for (const x of [-0.7, 0.7]) part(ch, 0.28, 0.18, 0.1, glow(0xfff2b0), x, 1.0, 1.82);      // bumper and headlights
    part(ch, 0.9, 0.9, 0.4, mat(0x2b2b2b), 0, 1.0, -1.95); part(ch, 0.12, 0.12, 0.05, glow(0xff4030), -0.9, 1.15, -1.78); part(ch, 0.12, 0.12, 0.05, glow(0xff4030), 0.9, 1.15, -1.78); // spare wheel, tail lights
    for (const x of [-1.15, 1.15]) { part(ch, 0.08, 0.3, 0.12, D, x * 0.97, 1.55, 0.75); part(ch, 0.1, 0.18, 0.22, mat(0x1b1b1b), x * 1.05, 1.62, 0.75); } // mirrors
    part(ch, 0.45, 0.28, 0.5, mat(0x3a4a28), 0.55, 1.45, -1.55); part(ch, 0.08, 0.7, 0.08, D, -0.9, 2.0, 0.45); part(ch, 1.8, 0.07, 0.07, D, 0, 2.3, 0.45); // ammo crate, windshield frame
    const gn = BUILD.marine(), gr = gn.rig;   // standing gunner, turns with the turret
    gn.g.scale.setScalar(0.85); gn.g.position.set(0, -0.3, -0.32); tur.add(gn.g);
    gr.wp.visible = false; gr.rU.rotation.set(-1.25, 0, -0.15); gr.rL.rotation.x = -0.2; gr.lU.rotation.set(-1.2, 0, 0.25); gr.lL.rotation.x = -0.4;
    gr.lT.rotation.z = 0.12; gr.rT.rotation.z = -0.12; gr.lS.rotation.x = 0.12; gr.rS.rotation.x = 0.12; gr.torso.rotation.x = 0.12; rig.gunner = gn.g;
    for (const [x, z] of [[-1.15, 1.2], [1.15, 1.2], [-1.15, -1.2], [1.15, -1.2]]) {
      const st = grp(g, x, 0.55, z), sp = grp(st, 0, 0, 0); const w = new THREE.Mesh(wheelGeo, mat(0x1b1b1b)); sp.add(w); part(sp, 0.42, 0.1, 0.12, mat(0xdddddd), 0, 0.5, 0);
      rig.wheels.push({ spin: sp, steer: st, front: z > 0, r: 0.55 });
    }
    return { g, body, rig };
  },
  falcon() {   // UNSC Falcon: hovering gunship, two tilting ducted-fan pods, door gunners and a chin gun
    const g = new THREE.Group(), bm = bmat(0x5d6e4c), D = mat(0x25292a), G2 = mat(0x44503a), glass = mat(0x24506a), rig = { wheels: [], fans: [], pods: [] };
    const ch = grp(g, 0, 0, 0); rig.ch = ch;
    const body = part(ch, 1.9, 1.5, 5.4, bm, 0, 0, 0);
    part(ch, 1.7, 0.7, 2.2, bm, 0, -0.3, 3.3); part(ch, 1.4, 0.6, 1.4, bm, 0, -0.45, 4.4);
    part(ch, 1.6, 0.9, 1.9, glass, 0, 0.55, 2.6).rotation.x = 0.35; part(ch, 0.08, 0.9, 1.9, D, 0, 0.55, 2.6);
    part(ch, 1.0, 0.9, 3.4, bm, 0, 0.2, -3.9); part(ch, 0.7, 0.6, 2.2, G2, 0, 0.2, -5.6);
    for (const sx of [-1, 1]) { part(ch, 0.12, 1.6, 1.4, bm, sx * 0.9, 1.1, -6.0).rotation.z = sx * 0.12; part(ch, 1.4, 0.14, 1.1, G2, sx * 1.2, 0.6, -5.2); }
    part(ch, 2.0, 0.12, 4.6, D, 0, -0.78, -0.2); part(ch, 0.12, 0.7, 0.12, D, -0.7, -1.1, 1.4); part(ch, 0.12, 0.7, 0.12, D, 0.7, -1.1, 1.4); part(ch, 0.12, 0.7, 0.12, D, -0.7, -1.1, -1.6); part(ch, 0.12, 0.7, 0.12, D, 0.7, -1.1, -1.6);
    for (const sx of [-1, 1]) {   // wing stub, tilting fan pod with spinning blades
      part(ch, 1.4, 0.25, 1.6, bm, sx * 1.6, 0.35, 0.2);
      const pod = grp(ch, sx * 2.6, 0.5, 0.2); rig.pods.push(pod);
      part(pod, 1.0, 0.9, 2.2, D, 0, 0, 0); part(pod, 2.4, 0.18, 0.5, G2, 0, 0.5, 0); part(pod, 0.5, 0.18, 2.4, G2, 0, 0.5, 0);
      const fan = grp(pod, 0, 0.62, 0); rig.fans.push(fan); part(fan, 3.0, 0.05, 0.28, D, 0, 0, 0); part(fan, 0.28, 0.05, 3.0, D, 0, 0, 0); part(fan, 0.4, 0.14, 0.4, G2, 0, 0.05, 0);
      part(pod, 1.0, 0.1, 1.0, glow(0x7fd0ff), 0, -0.52, 0);
      part(ch, 0.9, 0.5, 0.7, mat(0x3a4a30), sx * 1.0, 0.05, 0.4);
      part(ch, 0.1, 0.1, 1.4, D, sx * 1.1, 0.05, 1.1);
    }
    const tur = grp(ch, 0, -0.9, 3.2); rig.tur = tur; part(tur, 0.5, 0.5, 0.7, D, 0, 0, 0);
    const brl = grp(tur, 0, -0.1, 0.3); rig.brl = brl; part(brl, 0.14, 0.14, 1.2, D, 0, 0, 0.6);
    rig.muzzle = part(brl, 0.2, 0.2, 0.2, glow(0xffe08a), 0, 0, 1.3); rig.muzzle.visible = false;
    part(ch, 0.14, 0.14, 0.1, glow(0xff3030), -1.0, 0.8, -6.2); part(ch, 0.14, 0.14, 0.1, glow(0x30ff60), 1.0, 0.8, -6.2);
    return { g, body, rig };
  },
  scorpion() {
    const g = new THREE.Group(), bm = bmat(0x4a5a35), D = mat(0x1e1e1e), rig = { wheels: [] };
    const ch = grp(g, 0, 0, 0); rig.ch = ch;
    const body = part(ch, 3.0, 0.9, 5.0, bm, 0, 1.0, 0); part(ch, 2.6, 0.4, 1.2, bm, 0, 1.15, 2.5); part(ch, 3.0, 0.3, 1.0, mat(0x3f4f2c), 0, 0.6, -2.2);
    for (const sd of [-1, 1]) { part(ch, 0.85, 0.8, 5.4, D, sd * 1.85, 0.5, 0); part(ch, 0.9, 0.12, 5.0, mat(0x3a4a2a), sd * 1.85, 0.98, 0);
      for (let i = 0; i < 5; i++) { const sp = grp(g, sd * 2.3, 0.4, -2 + i), w = new THREE.Mesh(wheelGeoS, mat(0x2b2b2b)); sp.add(w); part(sp, 0.32, 0.08, 0.1, mat(0x999999), 0, 0.34, 0); rig.wheels.push({ spin: sp, r: 0.36 }); } }
    const tur = grp(ch, 0, 1.5, -0.3); rig.tur = tur; part(tur, 2.0, 0.8, 2.4, mat(0x3f4f2c), 0, 0.4, 0); part(tur, 0.7, 0.3, 0.7, D, 0.5, 0.95, -0.3); part(tur, 1.6, 0.3, 0.8, mat(0x3f4f2c), 0, 0.35, -1.4);
    const brl = grp(tur, 0, 0.55, 1.2); rig.brl = brl; part(brl, 0.36, 0.36, 3.4, D, 0, 0, 1.7); part(brl, 0.5, 0.5, 0.4, D, 0, 0, 3.4); part(brl, 0.5, 0.5, 0.7, mat(0x3f4f2c), 0, 0, 0.3);
    rig.muzzle = part(brl, 0.5, 0.5, 0.4, glow(0xffb040), 0, 0, 3.8); rig.muzzle.visible = false;
    for (const sd of [-1, 1]) { part(ch, 0.12, 0.55, 4.6, mat(0x354426), sd * 2.3, 0.85, 0); part(ch, 0.5, 0.3, 0.8, mat(0x2a3520), sd * 1.5, 1.6, -2.3);   // side skirts, rear stowage
      for (let i = 0; i < 3; i++) part(tur, 0.14, 0.14, 0.14, D, sd * 0.9, 0.55, -0.9 + i * 0.25); }                                              // smoke dischargers
    part(tur, 0.55, 0.12, 0.55, mat(0x2a3520), -0.5, 0.88, 0.4); part(tur, 0.05, 1.4, 0.05, D, -0.8, 1.6, -1.2);                                      // commander hatch, antenna
    part(tur, 0.28, 0.24, 0.3, glow(0xdfe8ff), 0.5, 1.15, 0.2); part(ch, 0.9, 0.1, 0.1, mat(0x6a6a5a), 0, 1.4, 3.1); part(ch, 2.4, 0.08, 0.5, D, 0, 1.6, 2.9);   // searchlight, tow cable, fender
    return { g, body, rig };
  },
  wraith() {
    const g = new THREE.Group(), bm = bmat(0x5b3f8a), rig = { wheels: [] };
    const ch = grp(g, 0, 0, 0); rig.ch = ch;
    const body = part(ch, 3.0, 1.0, 4.2, bm, 0, 1.3, 0); part(ch, 2.2, 0.7, 1.4, bm, 0, 1.2, 2.4); part(ch, 1.6, 0.6, 1.6, mat(0x7a56b0), 0, 1.95, -0.3);
    part(ch, 0.5, 0.5, 4.8, mat(0x8a6ac0), -1.8, 0.9, 0); part(ch, 0.5, 0.5, 4.8, mat(0x8a6ac0), 1.8, 0.9, 0); part(ch, 2.4, 0.1, 3.6, glow(0xb070ff), 0, 0.6, 0);
    const tur = grp(ch, 0, 2.1, -1.0); rig.tur = tur; part(tur, 1.0, 0.5, 1.0, mat(0x3a2860), 0, 0, 0);
    const brl = grp(tur, 0, 0.3, 0); brl.rotation.x = -0.8; rig.brl = brl; rig.brlRest = -0.8; part(brl, 0.55, 0.55, 2.4, mat(0x2a1a44), 0, 0, 1.2);
    rig.muzzle = part(brl, 0.6, 0.6, 0.5, glow(0xd9a0ff), 0, 0, 2.6); rig.muzzle.visible = false;
    for (const sd of [-1, 1]) { part(ch, 0.7, 0.3, 1.2, glow(0x9a60ff), sd * 1.8, 0.55, -2.5); part(ch, 0.12, 0.8, 1.6, mat(0x7a56b0), sd * 1.3, 2.0, -1.8);   // thrusters and tail fins
      part(ch, 0.3, 0.3, 1.5, mat(0x4a3070), sd * 1.1, 1.8, 2.0); part(ch, 0.12, 0.12, 0.9, glow(0xb070ff), sd * 1.4, 1.2, 2.5); }                   // prow ridges, running light strips
    part(ch, 1.4, 0.1, 1.0, glow(0xd9a0ff), 0, 1.78, 1.2); part(ch, 2.4, 0.2, 0.5, mat(0x3a2860), 0, 1.6, 2.9);
    return { g, body, rig };
  }
};
function arm2(up, lo, sx, sy, sz, tx, ty, tz, L1, L2) {   // two-bone arm: put the hand on (tx,ty,tz) in torso space, elbow down and out
  let dx = tx - sx, dy = ty - sy, dz = tz - sz, D = Math.hypot(dx, dy, dz) || 1e-4; const mx = (L1 + L2) * 0.985;
  if (D > mx) { const k = mx / D; dx *= k; dy *= k; dz *= k; D = mx; }
  const nx = dx / D, ny = dy / D, nz = dz / D, al = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - al * al));
  let px = Math.sign(sx) * 0.55, py = -1, pz = -0.15; const pd = px * nx + py * ny + pz * nz; px -= pd * nx; py -= pd * ny; pz -= pd * nz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const ex = sx + nx * al + px * h, ey = sy + ny * al + py * h, ez = sz + nz * al + pz * h;
  const ux = (ex - sx) / L1, uy = (ey - sy) / L1, uz = (ez - sz) / L1, b = Math.asin(clamp(ux, -1, 1)), a = Math.atan2(-uz, -uy);
  const fx = (sx + dx - ex) / L2, fy = (sy + dy - ey) / L2, fz = (sz + dz - ez) / L2;
  const y1 = fy * Math.cos(a) + fz * Math.sin(a), z1 = -fy * Math.sin(a) + fz * Math.cos(a), x2 = fx * Math.cos(b) + y1 * Math.sin(b), y2 = -fx * Math.sin(b) + y1 * Math.cos(b);
  return [a, b, Math.atan2(-z1, -y2), Math.asin(clamp(x2, -1, 1))];
}
// each species moves its own way; this is layered on top of the shared walk and aim
const CADENCE = { spartan: 0.85, marine: 1.15, elite: 0.78, grunt: 1.55, jackal: 1.05 };
// leg style per species: cyc = stride length (under 1 = quicker, shorter steps), lift = how high the feet come, bob = rise and fall, low = crouch while moving, splay = feet kept apart
const GAIT = {
  marine:  { cyc: 0.92, lift: 0.9,  bob: 0.8, low: 0.05, splay: 0 },      // tight, low tactical jog
  spartan: { cyc: 1.0,  lift: 0.85, bob: 0.7, low: 0,    splay: 0.02 },   // planted and heavy
  elite:   { cyc: 1.0,  lift: 1.35, bob: 0.5, low: 0.09, splay: 0.04 },   // long, smooth prowl
  grunt:   { cyc: 0.68, lift: 0.7,  bob: 1.9, low: 0,    splay: 0.16 },   // short, wide, bouncy scurry
  jackal:  { cyc: 0.82, lift: 1.55, bob: 2.3, low: 0.1,  splay: 0 }       // high-stepping, bird-like hop
};
const gaitOf = r => GAIT[r.sp] || GAIT.spartan;
// Feet: on the ground a foot travels backwards exactly as fast as the body moves forward, so it never slides.
function footPath(u, run, cyc) {
  const beta = lerp(0.6, 0.34, run), half = beta * cyc / 2; u -= Math.floor(u);
  if (u < beta) { const q = u / beta; return { z: half - 2 * half * q, y: 0, a: q > 0.75 ? (q - 0.75) * 2.0 : q < 0.15 ? (q / 0.15 - 1) * 0.3 : 0 }; }   // heel strike, flat, roll onto the toe
  const t = (u - beta) / (1 - beta), e = t * t * (3 - 2 * t), up = Math.sin(Math.PI * Math.min(1, t * (1 + 0.25 * run)));
  return { z: -half + 2 * half * e - Math.sin(Math.PI * t) * 0.18 * run * (1 - t), y: lerp(0.15, 0.46, run) * (t < 0.5 ? Math.max(up, Math.sin(Math.PI * t)) : Math.sin(Math.PI * t)), a: lerp(0.5, -0.3, e) + run * 0.5 * Math.sin(Math.PI * t) };
}
function legDrop(c, run) { return 0.085 + 0.07 * run + (c.drop || 0); }
function cycLen(c, run) {   // distance covered in one full left-right cycle
  const AH = c.hock || 0.09, R = c.thigh + c.shin - AH, dy = c.legLen + 0.01 - legDrop(c, run) - AH - 0.015, reach = Math.sqrt(Math.max(0.01, R * R - dy * dy)) - (c.hock ? 0.11 : 0);
  return Math.max(0.5, 2 * reach / lerp(0.6, 0.34, run));
}
function solveLeg(th, sh, c, hipY, z, y) {   // thigh and knee angles that put the ankle at (z, y)
  const AH = c.hock || 0.09, a = c.thigh, b = c.shin - AH; if (c.hock) z -= 0.12; const dy = Math.max(0.12, hipY - AH - 0.015 - y), d = clamp(Math.hypot(dy, z), Math.abs(a - b) + 0.02, a + b - 0.002), lean = Math.atan2(z, dy);
  const hip = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), knee = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  th.rotation.x = -(lean + hip); sh.rotation.x = knee;
}
function fineLegs(s, r, c, mf, run, dt, aim) {
  const G = gaitOf(r), u = s.ph / (2 * Math.PI), cyc = cycLen(c, run) * G.cyc, cr = s.stc || 0, size = c.legLen / 0.95;
  const yaw = s.g.rotation.y; let turn = s.yaw0 === undefined ? 0 : angDiff(s.yaw0, yaw); s.yaw0 = yaw;
  s.trn = (s.trn || 0) + (clamp(dt > 0 ? Math.abs(turn) / dt / 2.5 : 0, 0, 1) - (s.trn || 0)) * Math.min(1, dt * 8);
  const step = s.trn * (1 - mf); s.tph = (s.tph || 0) + Math.min(0.2, Math.abs(turn) * 1.6);
  const walkBob = Math.abs(Math.cos(s.ph)), bob = lerp(0.045 * (1 - walkBob), 0.09 * walkBob, run) * mf * G.bob;   // walking rises over the planted leg; running sinks into it
  const drop = (c.drop || 0) + 0.035 + 0.035 * aim * (1 - mf) + (0.05 + G.low) * mf + 0.07 * run * mf + 0.34 * cr + bob * size - Math.sin(simT * 1.7 + s.id) * 0.006 * (1 - mf);
  r.hips.position.y = r.baseY - drop; const hipY = r.hips.position.y - 0.05;
  const sway = Math.sin(s.ph) * 0.045 * mf * (1 - run) + Math.sin(simT * 0.6 + s.id) * 0.012 * (1 - mf); r.hips.position.x = sway;
  for (const sd of [-1, 1]) {
    const L = sd < 0, th = L ? r.lT : r.rT, sh = L ? r.lS : r.rS, f = footPath(u + (L ? 0.5 : 0), run, cyc);
    const idleZ = (L ? 0.17 : -0.15) * size * (0.45 + 0.55 * Math.max(aim, cr)), tl = step > 0.05 ? Math.max(0, Math.sin(s.tph + (L ? Math.PI : 0))) * 0.13 * step : 0;
    const z = lerp(idleZ, f.z * (1 - 0.35 * cr), mf), y = f.y * size * (c.liftK || 1) * G.lift * mf * (1 - 0.6 * cr) + tl;
    solveLeg(th, sh, c, hipY, z, y);
    th.rotation.z = sd * ((c.wide || 0.075) + 0.05 * cr) * (1 - mf * 0.8) + sd * G.splay * mf - sway * 0.6;   // feet apart when standing, narrow when moving
    (L ? r.lF : r.rF).userData.a = (f.a * mf + tl * 1.5) * (c.hock ? 0.45 : 1);
  }
}
function fineFinish(s, r, c) {   // last step: feet flat to the ground, hands wrapped round the gun
  const lie = s.stp || 0;
  for (const sd of [-1, 1]) {
    const L = sd < 0, an = L ? r.lF : r.rF, th = L ? r.lT : r.rT, sh = L ? r.lS : r.rS;
    an.rotation.x = lerp(clamp(-(th.rotation.x + sh.rotation.x) + (an.userData.a || 0), -1.1, 1.0), 0.9, lie); an.rotation.z = -th.rotation.z * (1 - lie);
  }
  if (!r.wp.quaternion || !r.wp.quaternion.clone) return;
  for (const sd of [-1, 1]) {
    const L = sd < 0, h = L ? r.lH : r.rH, up = L ? r.lU : r.rU, lo = L ? r.lL : r.rL;
    const arm = up.quaternion.clone().multiply(lo.quaternion).invert(), want = arm.multiply(r.wp.quaternion);
    if (L && (s.swing > 0 || (c.oneHand && !(s.reloadT > 0)))) { h.rotation.set(0, 0, 0); continue; }
    h.quaternion.copy(want);
  }
}
function gait(s, r, mf, run, dt) {
  const sp = r.sp, up = (1 - (s.stp || 0)) * (1 - (s.cr || 0)); if (!sp || up <= 0.01) { if (sp === 'grunt') r.wp.visible = true; return; }
  const m = mf * up, sn = Math.sin(s.ph), sc = r.c.legLen / 0.9, fighting = s.tgt && !s.tgt.dead;
  const legs = (th, kn) => { if (r.c.fine) return; r.lT.rotation.x += th; r.rT.rotation.x += th; r.lS.rotation.x += kn; r.rS.rotation.x += kn; };
  const lean = a => { r.torso.rotation.x += a; r.wp.rotation.x -= a; };
  if (sp === 'spartan') {   // heavy and steady: upright chest, little sway, each step lands with weight
    r.hips.rotation.z *= 0.35; r.hips.rotation.y *= 0.5; lean(-0.07 * m); if (!r.c.fine) r.hips.position.y -= 0.08 * Math.pow(Math.abs(Math.cos(s.ph)), 4) * m;
  } else if (sp === 'marine') {   // tight crouched jog
    if (!r.c.fine) r.hips.position.y -= 0.12 * m; legs(-0.3 * m, 0.6 * m); lean(0.24 * m); r.head.rotation.x -= 0.18 * m;
  } else if (sp === 'elite') {   // long prowling stride, digitigrade knees, roars now and then
    legs(-0.22 * up, 0.45 * up); if (!r.c.fine) { r.hips.position.y -= 0.07 * up; r.lT.rotation.x -= sn * 0.3 * m; r.rT.rotation.x += sn * 0.3 * m; } lean(0.16 * m); r.head.rotation.x -= 0.14 * m;
    if (s.roarCd === undefined) s.roarCd = 1.5 + rnd() * 7; s.roarCd -= dt;
    if (s.roarCd <= 0) { s.roarCd = 8 + rnd() * 9; if (fighting && !(s.reloadT > 0)) s.roarT = 1.1; }
    if (s.roarT > 0) { s.roarT -= dt; const q = Math.sin(clamp(1 - s.roarT / 1.1, 0, 1) * Math.PI), e = Math.min(1, q * 1.6);
      lean(-0.4 * e); r.head.rotation.x -= 0.7 * e; r.head.rotation.z += Math.sin(simT * 38) * 0.07 * e; r.lU.rotation.set(lerp(r.lU.rotation.x, 0.35, e), 0, lerp(r.lU.rotation.z, -1.5, e)); r.lL.rotation.x = lerp(r.lL.rotation.x, -0.9, e); legs(-0.15 * e, 0.3 * e); }
  } else if (sp === 'grunt') {   // waddle; arms flailing and gun forgotten when they panic
    r.hips.rotation.z += sn * 0.26 * m; r.torso.rotation.z -= sn * 0.14 * m; if (r.c.fine) { r.lT.rotation.z -= sn * 0.2 * m; r.rT.rotation.z -= sn * 0.2 * m; } else { r.lT.rotation.z = 0.16 * up; r.rT.rotation.z = -0.16 * up; }
    const panic = s.reg.routing; r.wp.visible = !panic;
    if (panic) { const f = simT * 15 + s.id; r.lU.position.set(-(r.c.chestW / 2 + 0.07), r.c.torsoH - 0.08, 0); r.lU.rotation.set(Math.sin(f) * 0.8, 0, -2.3 - Math.cos(f) * 0.4); r.rU.rotation.set(-Math.sin(f) * 0.8, 0, 2.3 + Math.cos(f * 1.1) * 0.4); r.lL.rotation.set(-0.4, 0, 0); r.rL.rotation.set(-0.4, 0, 0); r.head.rotation.y = Math.sin(simT * 7 + s.id) * 0.8; lean(0.15); }
  } else if (sp === 'jackal') {   // low behind the shield, quick bird-like hops, head jabbing forward
    if (!r.c.fine) r.hips.position.y -= 0.17 * sc * up; legs(-0.6 * up, 1.15 * up); r.hips.position.y += Math.abs(sn) * (r.c.fine ? 0.04 : 0.13) * m; lean(0.3 * up); r.head.rotation.x += -0.22 * up + Math.sin(s.ph * 2) * 0.22 * m;
  }
}
function animHuman(s, dt, aimOn) {
  const r = s.rig, c = r.c, raw = Math.hypot(s.vx, s.vz); s.vsm = s.vsm === undefined ? raw : s.vsm + (raw - s.vsm) * Math.min(1, dt * 10);
  const v = s.vsm, mf = clamp(v / 1.2, 0, 1), mine = !!(s.reg.cmdr && VW.man);
  let legDir = 0, stepSign = 1;
  { const k = Math.min(1, dt * 9); s.dvx = (s.dvx || 0) + (s.vx - (s.dvx || 0)) * k; s.dvz = (s.dvz || 0) + (s.vz - (s.dvz || 0)) * k; }   // smoothed travel direction, so rock-sliding doesn't twitch the legs
  if (raw > 0.4) { legDir = angDiff(s.ang, mine ? Math.atan2(s.vx, s.vz) : Math.atan2(s.dvx, s.dvz));
    s.back = Math.abs(legDir) > (s.back ? 1.7 : 2.05);   // a margin either way, so it doesn't flicker between forward and backpedal
    if (s.back) { legDir -= Math.sign(legDir) * Math.PI; stepSign = -1; } }   // backing up: legs run in reverse
  const step0 = Math.floor(s.ph / Math.PI);
  s.run = (s.run || 0) + (clamp((v - 2.5) / 3.5, 0, 1) - (s.run || 0)) * Math.min(1, dt * 6);
  s.ph += v * stepSign * dt * (c.fine ? 2 * Math.PI / (cycLen(c, s.run) * gaitOf(r).cyc) : Math.PI / (c.legLen * 2.0) * (CADENCE[r.sp] || 1));
  if (mine && mf > 0.5 && Math.floor(s.ph / Math.PI) !== step0) snd('step', s.x, s.z, VW.st ? 0.35 : 0.8);   // one step per ~2 leg-lengths travelled, so feet match the speed
  s.rl += ((s.reloadT > 0 ? 1 : 0) - s.rl) * Math.min(1, dt * 9); if (s.flinch > 0) s.flinch = Math.max(0, s.flinch - dt * 3.2);
  s.aim += ((aimOn && s.reloadT <= 0 ? 1 : 0) - s.aim) * Math.min(1, dt * 8);
  const run = c.fine ? s.run : clamp((v - 2.5) / 3.5, 0, 1);       // 0 = walking, 1 = running flat out
  const a = s.aim, sn = Math.sin(s.ph), amp = (0.34 + run * 0.5) * mf;
  r.lT.rotation.x = -sn * amp; r.rT.rotation.x = sn * amp;
  r.lS.rotation.x = (Math.max(0, sn) * 1.1 + 0.12) * amp; r.rS.rotation.x = (Math.max(0, -sn) * 1.1 + 0.12) * amp;
  r.hips.position.y = r.baseY - (0.025 + 0.04 * run) * mf * (1 - Math.cos(2 * s.ph)) * 0.5 - 0.03 * run * mf + Math.sin(simT * 2 + s.id) * 0.004;   // weight dips on each step
  r.hips.rotation.z = sn * 0.07 * mf; r.hips.rotation.y = -sn * 0.12 * mf * (1 - a * 0.6);                                                      // hip sway and twist
  r.torso.rotation.x = c.hunch + mf * (0.06 + 0.2 * run) - s.rec * 0.05;                                                                        // lean into a run
  r.torso.rotation.y = (sn * (c.fine ? 0.18 : 0.12) * mf) * (1 - a);
  if (c.fine) { fineLegs(s, r, c, mf, run, dt, a); r.torso.rotation.x += Math.sin(2 * s.ph) * 0.025 * mf + Math.sin(simT * 1.7 + s.id) * 0.012 * (1 - mf); r.torso.rotation.y += Math.sin(simT * 0.6 + s.id) * 0.02 * (1 - mf) * (1 - a); }
  const sw = sn * (0.3 + 0.25 * run) * mf;
  // weapon: low-ready when walking, raised to the shoulder and pitched at the target when aiming; hands follow the gun
  const tgt = s.tgt && !s.tgt.dead ? s.tgt : null, ap = tgt ? clamp(s.aimT / Math.max(s.def.aim, 0.05), 0, 1) : 0, k = a * (0.55 + 0.45 * ap);
  let el = 0; if (tgt && a > 0.2) { const dd = Math.hypot(tgt.x - s.x, tgt.z - s.z) + 0.5; el = Math.atan2((H(tgt.x, tgt.z) + (tgt.def.aimY || 1)) - (H(s.x, s.z) + (s.def.aimY || 1)), dd); }
  s.pitch = (s.pitch || 0) + (clamp(el, -0.5, 0.5) - (s.pitch || 0)) * Math.min(1, dt * 6);
  const still = mf < 0.15, tc = Math.sin(simT * 1.3 + s.id) * 0.012 + Math.sin(simT * 2.9 + s.id * 2) * 0.007, sway = tc * (1 + (1 - ap) * 1.5 + mf);
  let lowTh = still ? 0.95 : 0.7, q = s.rl, th = lerp(lerp(lowTh, 1.0, q), -(s.pitch + (s.aimPit || 0)), k * (1 - q)) + sway, ph2 = lerp(-0.6, -0.45, k) + Math.sin(simT * 2.1 + s.id) * 0.008 * (1 + mf);
  let wx = c.chestW * lerp(0.44, 0.46, k), wy = lerp(still ? 0.3 : 0.36, c.torsoH * 0.86, k) - q * 0.08 + Math.sin(2 * s.ph) * 0.025 * mf * (1 - k * 0.7), wz = c.chestD / 2 + lerp(0.2, 0.18, k) - s.rec * 0.07 + Math.cos(s.ph) * 0.015 * mf;
  { const sp = s.stp || 0; if (sp > 0.01) { th = lerp(th, -1.4 - (s.aimPit || 0) * 0.4, sp); wy = lerp(wy, c.torsoH + 0.5, sp); wz = lerp(wz, 0.28, sp); wx = lerp(wx, 0.08, sp); } }   // prone: rifle out in front of the head
  const pist = s.wpn === 'pistol'; if (pist) { const flat0 = 1 - (s.stp || 0); wx = lerp(wx, 0.1, k * flat0); wz += 0.2 * flat0; wy += 0.04 * k; }
  if (s.drawT > 0) { s.drawT = Math.max(0, s.drawT - dt * 4); th += 0.9 * s.drawT; wy -= 0.22 * s.drawT; }
  const rp = s.reloadT > 0 && s.rlDur > 0 ? clamp(1 - s.reloadT / s.rlDur, 0, 1) : -1;
  if (rp >= 0) { const bump = v => Math.max(0, 1 - Math.abs(rp - v) / 0.06); wy += 0.04 * bump(0.68) - 0.02 * bump(0.27); th += -0.12 * bump(0.88); wz -= 0.05 * bump(0.88); }
  const one = c.oneHand && rp < 0; if (one) { wx = c.chestW * lerp(0.62, 0.55, k); wy = lerp(0.14, c.torsoH * 0.56, k) - q * 0.06 + Math.sin(2 * s.ph) * 0.02 * mf; wz = lerp(0.26, 0.5, k) - s.rec * 0.08; th = lerp(0.3, th, k); }
  const flat = s.stp || 0, tw = lerp(0.15, 0.45, k) * (one ? 0.45 : 1) * (1 - flat); ph2 *= 1 - flat;   // body turns side-on behind the gun
  r.torso.rotation.y += tw; if (r.shield) { r.shield.rotation.order = 'YXZ'; r.shield.rotation.set(-th, -ph2, 0); }
  r.wp.position.set(wx, wy, wz); r.wp.rotation.set(th, ph2, -0.55 * q * (1 - flat)); r.wp.scale.z = r.wp.scale.x * 0.85; if (c.oneHand) r.wp.scale.set(1.3, 1.3, 1.1);
  const gR = pist ? [0, -0.14, 0.05] : r.gripR || [0, -0.14, 0.08], gr0 = pist ? [-0.03, -0.17, 0.09] : r.gripL || [0, -0.04, 0.36], gL = [gr0[0], gr0[1], Math.min(gr0[2], 0.22)], tap = Math.sin(simT * 11 + s.id) * 0.03;
  const hand = (g) => { const cy = Math.cos(ph2), sy = Math.sin(ph2), x1 = g[0] * cy + g[2] * sy, z1 = -g[0] * sy + g[2] * cy, ct = Math.cos(th), st = Math.sin(th); return [wx + x1, wy + g[1] * ct - z1 * st, wz + g[1] * st + z1 * ct]; };
  const sx = c.chestW / 2 + 0.07, sy2 = c.torsoH - 0.08, hr = hand(gR); let off = [gL[0], gL[1] - 0.2 * q + tap * q, gL[2] - 0.2 * q];
  if (rp >= 0) {   // off hand: to the magazine well, down to the belt for a fresh one, seat it, rack, back to the grip
    const wz0 = WPN[s.wpn] && WPN[s.wpn].well, well = pist ? [0, -0.32, 0.05] : [0, -0.22, wz0 === undefined ? 0.18 : wz0], belt = [-0.18, -0.55, -0.08], rack = pist ? [0, 0.12, 0.08] : [0, 0.14, 0.14];
    const keys = [[0, gL], [0.18, well], [0.28, well], [0.46, belt], [0.54, belt], [0.68, well], [0.76, well], [0.88, rack], [1, gL]];
    let i = 1; while (i < keys.length - 1 && rp > keys[i][0]) i++; const A = keys[i - 1], B2 = keys[i], u = clamp((rp - A[0]) / (B2[0] - A[0]), 0, 1), e = u * u * (3 - 2 * u);
    off = [lerp(A[1][0], B2[1][0], e), lerp(A[1][1], B2[1][1], e), lerp(A[1][2], B2[1][2], e)];
  }
  if (mine) {   // a magazine you can see: pulled out in the off hand, a fresh one brought back up
    if (!r.magM) { r.magM = part(r.wp, 0.07, 0.18, 0.09, mat(0x252b2c), 0, 0, 0); r.magM.visible = false; const lit = part(r.magM, 0.074, 0.02, 0.094, glow(0x48e0d0), 0, 0.05, 0); lit.castShadow = false; }
    r.magM.visible = rp >= 0.2 && rp <= 0.74 && !(s.wpn === 'rl'); if (r.magM.visible) r.magM.position.set(off[0], off[1] + 0.07, off[2]);
    if (rp >= 0) { const was = s.rpWas === undefined ? 0 : s.rpWas; if (was < 0.22 && rp >= 0.22) snd('click', s.x, s.z); if (was < 0.68 && rp >= 0.68) snd('clack', s.x, s.z); if (was < 0.88 && rp >= 0.88) snd('click', s.x, s.z); } s.rpWas = rp < 0 ? 0 : rp;
  }
  const hl = hand(off);
  const ar = arm2(r.rU, r.rL, sx, sy2, 0, hr[0], hr[1], hr[2], c.upArm, c.foreArm), lx = -(sx - 0.1), al = arm2(r.lU, r.lL, lx, sy2, 0.14, hl[0], hl[1], hl[2], c.upArm, c.foreArm);
  r.lU.position.set(lx, sy2, 0.14);   // off-side shoulder rolls forward to reach the handguard
  const lw = one ? 0 : 1 - clamp((run - 0.5) * 2, 0, 1) * (1 - k) * (1 - q) * (rp < 0 ? 1 : 0);   // sprinting: the off hand lets go of the gun and pumps
  r.rU.rotation.set(ar[0], 0, ar[1]); r.rL.rotation.set(ar[2], 0, ar[3]);
  r.lU.rotation.set(lerp(one ? -0.12 + sw * 0.8 : -0.5 + sw * 1.4, al[0], lw), 0, lerp(one ? -0.34 : 0.1, al[1], lw)); r.lL.rotation.set(lerp(one ? -0.55 : -1.2, al[2], lw), 0, lerp(0, al[3], lw));
  const c0 = (s.reg.posted || s.cov || s.reg.digging) ? 1 : 0, lip = !!(s.reg.fort && s.reg.fort.dug && s.reg.posted);
  if (c0 && !s.pc0 && mf > 0.35) s.dive = 1; s.pc0 = c0;   // arrived at cover at a run: dive in
  s.cr += (c0 - s.cr) * Math.min(1, dt * (c0 ? 8 : 4.5));
  const hide = s.reg.digging ? 0 : (s.rl > 0.5 || (s.reg.supp || 0) > 6 || s.crack > 0 || s.flinch > 0.3) ? 1 : 0, fire = (a > 0.6 && !hide && !s.reg.digging) ? 1 : 0;
  const dT = s.reg.digging ? 1 : hide ? 1.15 : fire ? (lip ? 0.62 : 0.5) : 0.85;   // pop up to shoot over the cover, drop down to reload or when pinned
  s.dep = (s.dep === undefined ? 1 : s.dep) + (dT - (s.dep === undefined ? 1 : s.dep)) * Math.min(1, dt * 9);
  if (s.cr > 0.01) {   // posted behind cover: kneel, rise to fire, duck to reload
    const k = s.cr * s.dep, sc = c.legLen / 0.9;
    r.hips.position.y -= 0.3 * sc * k;
    r.lT.rotation.x = lerp(r.lT.rotation.x, -1.15, k); r.lS.rotation.x = lerp(r.lS.rotation.x, 1.35, k);
    r.rT.rotation.x = lerp(r.rT.rotation.x, -0.3, k); r.rS.rotation.x = lerp(r.rS.rotation.x, 1.9, k);
    r.torso.rotation.x += 0.16 * k + (lip && fire ? 0.1 : 0) * s.cr; r.hips.rotation.z *= 1 - k;
    if (hide) { r.head.rotation.x += 0.3 * s.cr; r.torso.rotation.x += 0.12 * s.cr; }
  }
  if (s.dive > 0) {   // dive into cover: body pitches forward, legs tuck, then settles
    s.dive = Math.max(0, s.dive - dt * 2.8); const q = Math.sin(clamp(s.dive, 0, 1) * Math.PI);
    r.torso.rotation.x += 0.55 * q; r.hips.position.y -= 0.14 * q * (c.legLen / 0.9); r.lT.rotation.x -= 0.7 * q; r.rT.rotation.x -= 0.4 * q; r.hips.rotation.z += 0.25 * q * (s.id % 2 ? 1 : -1);
  }
  if (s.rise > 0) {   // back on your feet after a revive: push up out of the kneel
    s.rise = Math.max(0, s.rise - dt * 1.4); const q = s.rise * s.rise;
    r.hips.position.y -= r.baseY * 0.45 * q; r.torso.rotation.x += 0.5 * q; r.head.rotation.x += 0.3 * q; r.lT.rotation.x -= 1.2 * q; r.lS.rotation.x += 1.3 * q; r.rS.rotation.x += 1.2 * q;
  }
  if (s.rl > 0.02) {   // reload: drop the weapon, off hand to the magazine, slap it in
    const q = s.rl;
    r.torso.rotation.x += 0.12 * q;
  }
  if (s.flinch > 0) {   // hit reaction: three kinds, pushed away from the shot, harder hits move more; eases in so rapid fire does not snap
    s.fz = (s.fz || 0) + (s.flinch * s.flinch - (s.fz || 0)) * Math.min(1, dt * 28);
    const f = s.fz * (s.flinchA || 1) * (mine ? 0.6 : 1), bk = s.flinchBk ? -1 : 1, lat = Math.sin((s.hitA || 0) - s.ang), dr = s.flinchDir, v3 = s.flinchV || 0;
    r.torso.rotation.x -= 0.5 * f * bk; r.torso.rotation.z = (lat * 0.32 + dr * 0.1) * f; r.head.rotation.x = -0.45 * f * bk; r.head.rotation.z = -dr * 0.22 * f; r.hips.position.y -= 0.1 * f;
    if (v3 === 1) { r.torso.rotation.y += dr * 0.6 * f; r.head.rotation.y -= dr * 0.3 * f; (dr > 0 ? r.lU : r.rU).rotation.x -= 0.7 * f; }   // shoulder hit: spun round
    else if (v3 === 2) { const lg = dr > 0 ? ['lT', 'lS'] : ['rT', 'rS']; r[lg[0]].rotation.x -= 0.55 * f; r[lg[1]].rotation.x += 1.15 * f; r.hips.position.y -= 0.14 * f; r.torso.rotation.x += 0.45 * f; }   // leg gives way
    else { r.lS.rotation.x += 0.5 * f; r.rS.rotation.x += 0.3 * f; r.lU.rotation.z += 0.5 * f; }
  } else { s.fz = 0; r.torso.rotation.z = 0; r.head.rotation.set(0, 0, 0); }
  if (s.flinch <= 0) {   // head: tracks the target while aiming; looks around when idle
    const idle = still && !tgt && !s.reg.routing; r.head.rotation.y = idle ? Math.sin(simT * 0.45 + s.id * 3) * 0.7 * clamp(Math.sin(simT * 0.17 + s.id) * 3, -1, 1) : 0; r.head.rotation.x = -s.pitch * 0.6 * a; r.head.rotation.y -= tw;
  }
  gait(s, r, mf, run, dt);
  const trn = dt > 0 ? clamp(angDiff(s.ang0 === undefined ? s.ang : s.ang0, s.ang) / dt, -9, 9) : 0; s.ang0 = s.ang; s.trn = (s.trn || 0) + (trn - (s.trn || 0)) * Math.min(1, dt * 9);
  const push = dt > 0 ? clamp((v - (s.v0 === undefined ? v : s.v0)) / dt, -20, 20) : 0; s.v0 = v;
  s.brk = (s.brk || 0) + (clamp(-push * 0.09, 0, 1) - (s.brk || 0)) * Math.min(1, dt * 8);
  {
    s.legYaw = (s.legYaw || 0) + (clamp(legDir, -1.1, 1.1) * mf * (1 - (s.stp || 0)) - (s.legYaw || 0)) * Math.min(1, dt * 10);
    r.hips.rotation.y += s.legYaw; r.torso.rotation.y -= s.legYaw;   // hips turn to where you run, chest and gun stay on target
  }
  {   // lean into a start, rock back on a stop, bank into turns
    const fwd = s.vx * Math.sin(s.ang) + s.vz * Math.cos(s.ang), side = s.vx * Math.cos(s.ang) - s.vz * Math.sin(s.ang), up = 1 - (s.stp || 0);
    const pf = mine ? (dt > 0 ? (fwd - (s.fwd0 === undefined ? fwd : s.fwd0)) / dt : 0) : push; s.fwd0 = fwd;
    s.lnF = (s.lnF || 0) + (clamp(pf * 0.022, -0.2, 0.24) - (s.lnF || 0)) * Math.min(1, dt * 7);
    s.lnS = (s.lnS || 0) + (clamp(-side * (mine ? 0.022 : 0) - s.trn * Math.min(v, 6) * 0.012, -0.18, 0.18) - (s.lnS || 0)) * Math.min(1, dt * 7);
    r.torso.rotation.x += s.lnF * up; r.torso.rotation.z += s.lnS * up; r.hips.position.y -= 0.09 * s.brk * up;
    const tn = clamp((Math.abs(s.trn) - 0.8) / 3, 0, 1) * (1 - mf) * up * (1 - (s.cr || 0));   // turning on the spot: step the feet round
    if (tn > 0.01) { s.ph += Math.abs(s.trn) * dt * 1.6; const t = Math.sin(s.ph); r.lT.rotation.x -= Math.max(0, t) * 0.45 * tn; r.lS.rotation.x += Math.max(0, t) * 0.8 * tn; r.rT.rotation.x -= Math.max(0, -t) * 0.45 * tn; r.rS.rotation.x += Math.max(0, -t) * 0.8 * tn; }
  }
  if (r.shield) r.shield.visible = s.shE > 0;
  shieldTick(s, dt);
  if (s.crack > 0) { const q = Math.min(1, s.crack * 4); r.torso.rotation.x += 0.28 * q; r.head.rotation.x += 0.2 * q; r.hips.position.y -= 0.07 * q; }   // duck as a round cracks past
  if (s.dodgeT > 0) { const q = Math.sin(clamp(s.dodgeT / 0.3, 0, 1) * Math.PI); r.torso.rotation.z = (s.dodgeSide || 1) * 0.55 * q; r.hips.rotation.z += (s.dodgeSide || 1) * 0.3 * q; r.hips.position.y -= 0.12 * q; r.lT.rotation.x = -0.9 * q; r.rS.rotation.x = 1.2 * q; }
  if (s.swing > 0) {   // sword: wind up, fast slash, follow through (alternating sides)
    s.swing = Math.max(0, s.swing - dt * 1.9); const k = 1 - s.swing, al = s.swAlt || 1;
    const w = k < 0.3 ? k / 0.3 : 1, sl = k < 0.3 ? 0 : clamp((k - 0.3) / 0.3, 0, 1), e = sl * sl * (3 - 2 * sl), rc = k > 0.6 ? (k - 0.6) / 0.4 : 0;
    r.rU.rotation.set(lerp(-0.5, -2.5, w) + 2.9 * e - 0.4 * rc, 0, al * (lerp(0.2, 0.9, w) - 1.5 * e * 0.9));
    r.rL.rotation.set(-0.5 + 0.3 * e, 0, 0);
    r.torso.rotation.y = al * (lerp(0, -0.7, w) + 1.4 * e - 0.3 * rc); r.torso.rotation.x += 0.2 * e; r.wp.rotation.x = 0.9;
    r.lU.rotation.x = -0.4 - 0.8 * e;
    if (r.blade) { r.blade.visible = true; r.blade.rotation.x = 1.3 - 0.4 * e; if (r.hilt) r.hilt.visible = true; }
  } else if (r.blade) { r.blade.visible = false; if (r.hilt) r.hilt.visible = false; }
  if (s.throwT > 0 && r.rU) {   // overarm throw (grenade) or shouldered launcher (rocket)
    s.throwT -= dt; const rk = s.rocketT, tot = rk ? 0.5 : 0.38, k = 1 - clamp(s.throwT / tot, 0, 1);
    if (rk) { r.rU.rotation.set(-1.6, 0, -0.1); r.rL.rotation.set(-1.0, 0, 0); r.lU.rotation.set(-1.3, 0, 0.3); r.torso.rotation.x = 0.1 - 0.25 * Math.sin(k * 3.1); }
    else { const wind = k < 0.45 ? k / 0.45 : 1, rel = k < 0.45 ? 0 : clamp((k - 0.45) / 0.3, 0, 1); r.rU.rotation.set(lerp(-0.3, -2.8, wind) + 3.4 * rel, 0, lerp(0.1, 0.5, wind) * (1 - rel)); r.rL.rotation.set(-0.4 + 0.3 * rel, 0, 0); r.torso.rotation.y = lerp(0, -0.6, wind) + 1.0 * rel; r.lU.rotation.x = -0.4 - 0.5 * rel; }
    if (s.throwT <= 0) s.rocketT = false;
  }
  if (s.meleeT > 0 && r.rU) {   // rifle-butt strike: wind back, then drive it through
    s.meleeT -= dt; const k = 1 - clamp(s.meleeT / 0.4, 0, 1), wind = Math.min(1, k / 0.3), hit = clamp((k - 0.3) / 0.3, 0, 1);
    r.rU.rotation.set(-0.3 + 0.9 * wind - 2.3 * hit, 0, 0.3 * wind - 0.5 * hit); r.rL.rotation.set(-1.6 + 1.3 * hit, 0, 0); r.lU.rotation.set(-1.1 - 0.4 * hit, 0, 0.4); r.torso.rotation.y += -0.6 * wind + 1.3 * hit * (1 - k * 0.5); r.torso.rotation.x += 0.25 * hit;
  }
  if (s.reg.cmdr) {   // your Spartan's stance: crouch bends both knees, prone lies flat with the rifle out front
    const tc = VW.man && VW.st === 1 ? 1 : 0, tp = VW.man && VW.st === 2 ? 1 : 0; s.stc = (s.stc || 0) + (tc - (s.stc || 0)) * Math.min(1, dt * 7); s.stp = (s.stp || 0) + (tp - (s.stp || 0)) * Math.min(1, dt * 5);
    const kc = s.stc, kp = s.stp, sc2 = c.legLen / 0.9;
    if (kc > 0.01 && c.fine) r.torso.rotation.x += 0.22 * kc; else if (kc > 0.01) { r.hips.position.y -= 0.36 * sc2 * kc; r.lT.rotation.x = lerp(r.lT.rotation.x, -1.15 + sn * 0.25 * mf, kc); r.rT.rotation.x = lerp(r.rT.rotation.x, -1.0 - sn * 0.25 * mf, kc); r.lS.rotation.x = lerp(r.lS.rotation.x, 1.45, kc); r.rS.rotation.x = lerp(r.rS.rotation.x, 1.55, kc); r.torso.rotation.x += 0.22 * kc; }
    if (kp > 0.01) {
      r.hips.position.y = lerp(r.hips.position.y, r.baseY, kp); r.hips.rotation.z *= 1 - kp; r.hips.rotation.y *= 1 - kp;
      r.lT.rotation.x = lerp(r.lT.rotation.x, 0.05 + sn * 0.3 * mf, kp); r.rT.rotation.x = lerp(r.rT.rotation.x, 0.05 - sn * 0.3 * mf, kp); r.lT.rotation.z = lerp(r.lT.rotation.z, -0.12, kp); r.rT.rotation.z = lerp(r.rT.rotation.z, 0.12, kp);
      r.lS.rotation.x = lerp(r.lS.rotation.x, 0.12 + Math.max(0, sn) * 0.5 * mf, kp); r.rS.rotation.x = lerp(r.rS.rotation.x, 0.12 + Math.max(0, -sn) * 0.5 * mf, kp);
      r.torso.rotation.x = lerp(r.torso.rotation.x, -0.3, kp); r.torso.rotation.y *= 1 - kp; r.head.rotation.x += -0.95 * kp;
    } else if (!c.fine) { r.lT.rotation.z = 0; r.rT.rotation.z = 0; }
  }
  if (c.fine) fineFinish(s, r, c);
  if (s.rec > 0) s.rec = Math.max(0, s.rec - dt * 9);
  if (s.mz > 0) { s.mz -= dt; r.muzzle.visible = s.mz > 0; }
}
function animVeh(s, dt, tg) {
  const r = s.rig, v = Math.hypot(s.vx, s.vz), key = s.def.key;
  let want = 0;
  if (tg) want = angDiff(0, Math.atan2(tg.x - s.x, tg.z - s.z) - s.ang);
  r.tur.rotation.y = turnToward(r.tur.rotation.y, want, (s.def.tspd || 2.6) * dt);
  s.turErr = Math.abs(angDiff(r.tur.rotation.y, want));
  for (const w of r.wheels) { w.spin.rotation.x += v / w.r * dt; if (w.steer) w.steer.rotation.y = 0; }
  if (r.brl) r.brl.position.z = (key === 'scorpion' ? 1.2 : key === 'hog' ? 0 : 0) - s.rec * (key === 'scorpion' ? 0.6 : 0.15);
  if (r.fans) { for (const f of r.fans) f.rotation.y += dt * 38; for (const p of r.pods) p.rotation.x = lerp(p.rotation.x, -clamp(v * 0.05, 0, 0.35), Math.min(1, dt * 4)); }
  if (key === 'falcon') r.ch.position.y = Math.sin(simT * 1.9 + s.id) * 0.25;
  else if (key === 'wraith') r.ch.position.y = 0.2 + Math.sin(simT * 2.2 + s.id) * 0.1;
  else r.ch.position.y = Math.sin(simT * 14 + s.id) * 0.03 * clamp(v / 4, 0, 1);
  if (s.rec > 0) s.rec = Math.max(0, s.rec - dt * 4);
  if (s.mz > 0) { s.mz -= dt; r.muzzle.visible = s.mz > 0; }
}
// ---------------------------------------------------------------- ragdolls: a fallen soldier is a jointed set of weights that falls, folds and settles
// points: 0 pelvis, 1 chest, 2 head, 3-5 left shoulder/elbow/hand, 6-8 right arm, 9-11 left hip/knee/foot, 12-14 right leg
const RBONE = [[3, 4], [4, 5], [6, 7], [7, 8], [9, 10], [10, 11], [12, 13], [13, 14], [0, 1], [0, 3], [0, 6], [0, 9], [0, 12], [1, 3], [1, 6], [1, 9], [1, 12], [3, 6], [3, 9], [3, 12], [6, 9], [6, 12], [9, 12], [2, 1], [2, 3], [2, 6]];
const RMIN = [[3, 5, 0.45], [6, 8, 0.45], [9, 11, 0.55], [12, 14, 0.55], [2, 0, 0.85], [10, 13, 0.7], [5, 0, 0.5], [8, 0, 0.5]];   // limbs cannot fold flat through themselves
function ragNew(s) {
  const r = s.rig; if (!r || !r.lU || !r.lL || !r.lT || !r.lS || !r.hips || !THREE.Quaternion || !THREE.Matrix4 || !s.g.updateMatrixWorld) return null;
  try {
    s.g.updateMatrixWorld(true); const K = s.def.scale || 1;
    const at = (o, p) => { const v = new THREE.Vector3(); if (p) v.copy(p); return o.localToWorld(v); };
    const end = (mid, child, len) => child && child.position ? child.position.clone() : new THREE.Vector3(0, -len, 0);
    const eL = end(r.lL, r.lH, 0.24), eR = end(r.rL, r.rH, 0.24), fL = end(r.lS, r.lF, 0.34), fR = end(r.rS, r.rF, 0.34);
    const sl = at(r.lU), sr = at(r.rU), neck = at(r.head);
    const P = [at(r.hips), sl.clone().add(sr).multiplyScalar(0.5), at(r.head, new THREE.Vector3(0, 0.22, 0)), sl, at(r.lL), at(r.lL, eL), sr, at(r.rL), at(r.rL, eR), at(r.lT), at(r.lS), at(r.lS, fL), at(r.rT), at(r.rS), at(r.rS, fR)];
    if (P.some(p => !isFinite(p.x + p.y + p.z))) return null;
    const push = s.killPush || 0, big = (s.lastAmt || 0) >= 45 || push >= 2, dx = -Math.sin(s.hitA || 0), dz = -Math.cos(s.hitA || 0), sp = 1.3 + push * 0.75 + (big ? 2.2 : 0), hy = P[11].y + (s.hitY || 0.65) * 1.8 * K;
    const h = 1 / 60, prev = P.map((p, i) => { const w = Math.max(0.15, 1 - Math.abs(p.y - hy) / (1.1 * K)), twist = (rnd() - 0.5) * 1.6;
      return new THREE.Vector3(p.x - ((s.vx || 0) * 0.7 + dx * sp * w + twist * dz) * h, p.y - ((big ? 2.4 : 0.5) * w + (i > 8 ? 0 : 0.2)) * h, p.z - ((s.vz || 0) * 0.7 + dz * sp * w - twist * dx) * h); });
    const len = RBONE.map(([a, b]) => P[a].distanceTo(P[b]));
    const min = RMIN.map(([a, b, f]) => { const via = a === 3 || a === 6 || a === 9 || a === 12 ? P[a].distanceTo(P[a + 1]) + P[a + 1].distanceTo(P[b]) : P[a].distanceTo(P[b]); return via * f; });
    const rest = o => o && o.position && o.position.lengthSq() > 1e-4 ? o.position.clone().normalize() : new THREE.Vector3(0, -1, 0);
    const rag = { P, prev, len, min, t: 0, calm: 0, acc: 0, K, rest: [rest(r.lL), rest(r.lH || { position: eL }), rest(r.rL), rest(r.rH || { position: eR }), rest(r.lS), rest(r.lF || { position: fL }), rest(r.rS), rest(r.rF || { position: fR })], gun: null };
    // the weapon falls out of their hands
    if (r.wp && battle.attach) { battle.attach(r.wp); s.gDrop = r.wp; const a = rnd() * 6.3; rag.gun = { o: r.wp, vx: dx * 1.5 + Math.sin(a), vy: 1.5 + rnd(), vz: dz * 1.5 + Math.cos(a), sp: (rnd() - 0.5) * 9, down: false }; }
    if (r.blade) r.blade.visible = false; if (r.muzzle) r.muzzle.visible = false; if (r.shield) r.shield.visible = false;
    return rag;
  } catch (e) { return null; }
}
function ragSim(R, h, gx) {
  const { P, prev } = R, K = R.K, t = new THREE.Vector3();
  let moved = 0;
  for (let i = 0; i < P.length; i++) { const p = P[i], q = prev[i]; t.copy(p); if (p.distanceToSquared(q) > 0.04) q.lerp(p, 1 - 0.2 / p.distanceTo(q)); p.x += (p.x - q.x) * 0.992; p.y += (p.y - q.y) * 0.992 - 17 * h * h; p.z += (p.z - q.z) * 0.992; q.copy(t); moved += p.distanceToSquared(q); }
  const v = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3(), fw = new THREE.Vector3();
  const link = (a, b, L, k, onlyPush) => { v.subVectors(P[b], P[a]); const d = v.length() || 1e-4; if (onlyPush && d >= L) return; v.multiplyScalar((d - L) / d * 0.5 * k); P[a].add(v); P[b].sub(v); if (onlyPush) { prev[a].add(v); prev[b].sub(v); } };
  for (let it = 0; it < 7; it++) {
    for (let k = 0; k < RBONE.length; k++) link(RBONE[k][0], RBONE[k][1], R.len[k], k < 8 ? 1 : k < 23 ? 0.9 : 0.5, false);
    for (let k = 0; k < RMIN.length; k++) link(RMIN[k][0], RMIN[k][1], R.min[k], 0.5, true);
    if (it === 2) {   // knees only bend forward, elbows only back
      up.subVectors(P[1], P[0]).normalize(); rt.subVectors(P[6], P[3]).normalize(); fw.crossVectors(rt, up).normalize();
      for (const [a, b, c, sg] of [[9, 10, 11, 1], [12, 13, 14, 1], [3, 4, 5, -1], [6, 7, 8, -1]]) { v.copy(P[a]).add(P[c]).multiplyScalar(0.5); const off = ((P[b].x - v.x) * fw.x + (P[b].y - v.y) * fw.y + (P[b].z - v.z) * fw.z) * sg; if (off < 0) { const m = -off * 0.5 * sg; for (const [i, q] of [[b, m], [a, -m * 0.5], [c, -m * 0.5]]) { P[i].addScaledVector(fw, q); prev[i].addScaledVector(fw, q); } } }   // moved in both frames, so correcting a joint adds no speed
    }
    for (let i = 0; i < P.length; i++) { const p = P[i], fl = gx + (i === 0 || i === 1 ? 0.17 : i === 2 ? 0.15 : 0.085) * K; if (p.y < fl) { p.y = fl; const q = prev[i]; q.x += (p.x - q.x) * 0.22; q.z += (p.z - q.z) * 0.22; } }   // ground, with drag
  }
  if (MAP.boxes) for (let i = 0; i < P.length; i++) { const p = P[i]; for (const b of MAP.boxes) if (p.x > b[0] && p.x < b[1] && p.z > b[2] && p.z < b[3] && p.y < b[4]) { const d = [p.x - b[0], b[1] - p.x, p.z - b[2], b[3] - p.z], m = Math.min(...d), k = d.indexOf(m); if (k === 0) p.x = b[0]; else if (k === 1) p.x = b[1]; else if (k === 2) p.z = b[2]; else p.z = b[3]; prev[i].x = p.x; prev[i].z = p.z; } }
  return Math.sqrt(moved / P.length) / h;
}
function ragPose(s) {   // turn the points back into joint angles
  const R = s.rag, P = R.P, r = s.rig, g = s.g;
  const up = new THREE.Vector3().subVectors(P[1], P[0]).normalize(), rt = new THREE.Vector3().subVectors(P[6], P[3]).normalize(), fw = new THREE.Vector3().crossVectors(rt, up).normalize(); rt.crossVectors(up, fw).normalize();
  g.position.copy(P[0]); g.rotation.set(0, 0, 0); r.hips.position.set(0, 0, 0);
  const root = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt, up, fw)); r.hips.quaternion.copy(root); r.torso.rotation.set(0, 0, 0);
  const aim = (joint, parentQ, rest, a, b) => { const d = new THREE.Vector3().subVectors(P[b], P[a]).normalize().applyQuaternion(parentQ.clone().invert()); joint.quaternion.setFromUnitVectors(rest, d); return parentQ.clone().multiply(joint.quaternion); };
  aim(r.head, root, new THREE.Vector3(0, 1, 0), 1, 2);
  aim(r.lL, aim(r.lU, root, R.rest[0], 3, 4), R.rest[1], 4, 5); aim(r.rL, aim(r.rU, root, R.rest[2], 6, 7), R.rest[3], 7, 8);
  aim(r.lS, aim(r.lT, root, R.rest[4], 9, 10), R.rest[5], 10, 11); aim(r.rS, aim(r.rT, root, R.rest[6], 12, 13), R.rest[7], 13, 14);
}
function ragStep(s, dt) {
  const R = s.rag, gy = H(R.P[0].x, R.P[0].z) + (s.elv || 0), h = 1 / 60;
  if (s.air) { const A = s.air; R.P.forEach((p, i) => { R.prev[i].set(p.x - A.vx * h * 0.7, p.y - A.vy * h * 0.6 * (i < 9 ? 1.15 : 0.8), p.z - A.vz * h * 0.7); }); s.air = null; R.t = 0; R.calm = 0; }   // a blast throws the body
  R.acc = Math.min(0.1, R.acc + dt); let speed = 9;
  while (R.acc >= h) { R.acc -= h; R.t += h; speed = ragSim(R, h, gy); R.calm = speed < 0.25 ? R.calm + h : 0; }
  ragPose(s); s.x = R.P[0].x; s.z = R.P[0].z;
  const G = R.gun; if (G && !G.down) { G.vy -= 17 * dt; G.o.position.x += G.vx * dt; G.o.position.y += G.vy * dt; G.o.position.z += G.vz * dt; G.o.rotation.x += G.sp * dt; G.o.rotation.z += G.sp * 0.6 * dt; const fl = H(G.o.position.x, G.o.position.z) + 0.07; if (G.o.position.y <= fl) { G.o.position.y = fl; G.down = true; G.o.rotation.set(0, G.o.rotation.y, 1.57); } }
  s.fall = Math.min(0.99, R.t / 2);
  if ((R.t > 0.8 && R.calm > 0.3 && (!G || G.down)) || R.t > 4) { bloodSplat(R.P[1].x, R.P[1].z, bloodOf(s), 0.55 * R.K + rnd() * 0.35); s.fall = 1; s.rag = null; if (s.g.traverse) s.g.traverse(o => { if (o.isMesh) o.castShadow = false; }); }
}
// ---------------------------------------------------------------- wounds: blood, and limbs that come off (never the player's)
const LIMBS = [], DECALS = [], BM = {};
const bloodOf = s => BLOOD[s.def.key] || (s.reg.side === 'U' || s.reg.rebel ? 0xd8382c : 0x8a5cff);
const bloodDark = c => { const k = new THREE.Color(c); if (k.multiplyScalar) k.multiplyScalar(0.55); return k; };
const bloodMat = c => BM[c] || (BM[c] = new THREE.MeshBasicMaterial({ color: bloodDark(c) }));
function bloodSpray(x, y, z, col, n, dx, dz, power) {
  if (fxs.length > 170) return; const m = bloodMat(col);
  for (let i = 0; i < n; i++) { const o = new THREE.Mesh(boxG, m); o.position.set(x, y, z); battle.add(o); const sz = 0.03 + Math.random() * 0.05; o.scale.set(sz, sz, sz);
    const vx = dx * power * (0.4 + Math.random()) + (Math.random() - 0.5) * 2.4, vz = dz * power * (0.4 + Math.random()) + (Math.random() - 0.5) * 2.4; let vy = 0.6 + Math.random() * 2.8, last = 0;
    fxs.push({ m: o, t: 0, life: 0.4 + Math.random() * 0.3, r: 0, shared: true, upd: f => { const d = f.t - last; last = f.t; vy -= 14 * d; const p = f.m.position, fl = H(p.x, p.z) + 0.04; if (p.y > fl) { p.x += vx * d; p.y = Math.max(fl, p.y + vy * d); p.z += vz * d; } else f.m.scale.set(sz * 2.4, 0.01, sz * 2.4); } }); }
}
let splatG = null;
function bloodSplat(x, z, col, size) {   // a stain that stays on the ground; the oldest are reused
  if (!THREE.CircleGeometry || !battle) return;
  if (!splatG) { splatG = new THREE.CircleGeometry(1, 14); const P = splatG.attributes && splatG.attributes.position; if (P && P.setXY) for (let i = 1; i < P.count; i++) { const k = 0.55 + Math.random() * 0.65; P.setXY(i, P.getX(i) * k, P.getY(i) * k); } if (splatG.rotateX) splatG.rotateX(-Math.PI / 2); }
  let d = DECALS.length >= 110 ? DECALS.shift() : null;
  if (!d) d = new THREE.Mesh(splatG, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  d.material.color.set(bloodDark(col)); d.position.set(x, H(x, z) + 0.035 + Math.random() * 0.01, z); d.rotation.y = Math.random() * 6.3; d.scale.set(size, 1, size); battle.add(d); DECALS.push(d);
}
function toss(o, vx, vy, vz, bleed) {   // lift a part off a body into the world and let it fall
  if (!o || !o.clone || !o.matrixWorld || !o.updateMatrixWorld || !o.matrixWorld.decompose) return null;
  o.updateMatrixWorld(true); const c = o.clone(true); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.visible = true;
  if (c.traverse) c.traverse(q => { if (q.material && q.material.isShaderMaterial) q.visible = false; });
  battle.add(c); if (LIMBS.length >= 40) { const old = LIMBS.shift(); battle.remove(old.o); }
  LIMBS.push({ o: c, vx, vy, vz, sx: (rnd() - 0.5) * 12, sz: (rnd() - 0.5) * 12, down: false, bleed, t: 0 }); return c;
}
function limbStep(dt) {
  for (const L of LIMBS) { if (L.down) continue; const p = L.o.position; L.t += dt; L.vy -= 17 * dt; p.x += L.vx * dt; p.y += L.vy * dt; p.z += L.vz * dt; L.o.rotation.x += L.sx * dt; L.o.rotation.z += L.sz * dt;
    const fl = H(p.x, p.z) + 0.12;
    if (p.y <= fl) { p.y = fl; if (L.vy < -3) { L.vy *= -0.28; L.vx *= 0.5; L.vz *= 0.5; L.sx *= 0.4; L.sz *= 0.4; if (L.bleed) bloodSplat(p.x, p.z, L.bleed, 0.25); } else { L.down = true; L.o.rotation.set(0, L.o.rotation.y, 1.57); if (L.bleed) bloodSplat(p.x, p.z, L.bleed, 0.35); } } }
}
const sided = d => !d.veh && !d.struct;
function loseLimb(s, kind, side, dx, dz) {   // kind 'arm' or 'leg', side -1 left, 1 right
  const r = s.rig; if (!r || s.reg.cmdr || !sided(s.def) || !r.lU || !r.lT) return false;
  const lost = s.lost || (s.lost = {}), key = (side < 0 ? 'l' : 'r') + (kind === 'arm' ? 'U' : 'T'), J = r[key];
  if (!J || lost[key]) return false;
  const col = bloodOf(s), K = s.def.scale || 1;
  const piece = toss(J, dx * (2 + rnd() * 2) + (rnd() - 0.5) * 2, 3 + rnd() * 2.5, dz * (2 + rnd() * 2) + (rnd() - 0.5) * 2, col);
  lost[key] = true; J.visible = false;
  const host = J.parent; if (host && host.add) { const stump = new THREE.Mesh(sphereG, bloodMat(col)); stump.position.copy(J.position); stump.scale.setScalar(kind === 'arm' ? 0.085 : 0.11); host.add(stump); }
  if (piece || host) { const y = H(s.x, s.z) + (s.elv || 0) + (kind === 'arm' ? 1.35 : 0.8) * K; bloodSpray(s.x, y, s.z, col, 16, dx, dz, 2.6); bloodSplat(s.x + dx * 0.5, s.z + dz * 0.5, col, 0.6); }
  if (!s.dead) maim(s, kind);
  return true;
}
function maim(s, kind) {   // living with it: a pistol in the hand that is left, or down on the ground
  const r = s.rig, lost = s.lost, arms = (lost.lU ? 1 : 0) + (lost.rU ? 1 : 0), human = s.reg.side === 'U' || s.reg.rebel;
  if (kind === 'leg') { s.crawl = true; s.def = Object.assign({}, s.def, { spd: s.def.spd * 0.24, dodge: 0, melee: null, rush: false, ab: null }); s.diveIn = s.diveT = s.getUp = 0; }
  const d = s.def, side = lost.lU ? 'r' : 'l', hand = r[side + 'L'];
  s.def = Object.assign({}, d, human ? { dmg: d.dmg * 0.6, range: Math.min(d.range, 20), cd: 0.55, burst: 0, mag: 12, reload: 2.2, spread: (d.spread || 0.03) * 1.3, proj: 'bullet', pcol: undefined, burn: 0, heal: 0, splash: 0, melee: null, shield: 0 }
    : { spread: (d.spread || 0.03) * 2.2, cd: d.cd * 1.35, range: Math.min(d.range, 22), melee: null, shield: 0, ab: null });
  if (s.def.mag) s.mag = Math.min(s.mag || s.def.mag, s.def.mag); s.shE = 0; s.swordOn = false; s.swing = 0; if (r.blade) r.blade.visible = false; if (r.shield) r.shield.visible = false;
  if (r.wp && r.wp.visible !== false) { if (arms === 1) toss(r.wp, (rnd() - 0.5) * 3, 2, (rnd() - 0.5) * 3); r.wp.visible = false; }
  if (s.side1) { if (s.side1.parent) s.side1.parent.remove(s.side1); s.side1 = null; }
  if (arms < 2 && hand) { const g = new THREE.Group(), M = mat(human ? 0x23262a : 0x5a3f8a), y = -(r.c && r.c.foreArm || 0.26); const slide = new THREE.Mesh(geo(0.06, 0.24, 0.085), M), grip = new THREE.Mesh(geo(0.05, 0.07, 0.14), M); slide.position.set(0, y - 0.11, 0.035); grip.position.set(0, y - 0.03, -0.015); g.add(slide, grip); hand.add(g); s.side1 = g; }
  else if (arms >= 2) s.def = Object.assign({}, s.def, { range: 0.01, dmg: 0, cd: 99 });
}
function woundPose(s) {   // applied over the usual animation
  const r = s.rig, lost = s.lost; if (!lost) return;
  const arm = lost.lU ? r.rU : r.lU, fore = lost.lU ? r.rL : r.lL;
  if (s.crawl) {   // face down, dragging along on an elbow
    const t = Math.sin((s.ph || 0) * 1.4) * (s.moving ? 1 : 0);
    s.g.rotation.order = 'YXZ'; s.g.rotation.x = 1.42; s.g.rotation.z = t * 0.12; s.g.position.y = H(s.x, s.z) + (s.elv || 0) + 0.22 * (s.def.scale || 1); s.stp = 1;
    r.hips.position.y = r.baseY; r.torso.rotation.set(-0.12, 0, 0); r.head.rotation.set(-0.9, 0, 0);
    r.lT.rotation.set(0.1 + t * 0.35, 0, -0.14); r.rT.rotation.set(0.1 - t * 0.35, 0, 0.14); r.lS.rotation.x = 0.35; r.rS.rotation.x = 0.35;
    if (s.side1) { arm.rotation.set(-2.85 + t * 0.2, 0, 0); fore.rotation.x = -0.2; }
  } else if ((lost.lU || lost.rU) && s.side1 && arm) { if (s.aim > 0.3 || s.aimT > 0 || s.rec > 0.1) { arm.rotation.set(-1.45 - (s.rec || 0) * 0.3, 0, 0); fore.rotation.set(-0.08, 0, 0); } else { arm.rotation.set(-0.15, 0, 0); fore.rotation.set(-0.3, 0, 0); } }
}
function woundHit(s, amt, fx, fz) {   // blood where a round gets through, and now and then a limb
  if (s.def.veh || s.def.struct || (VW.man && s.reg.cmdr)) { s.limbZone = null; return; }
  const K = s.def.scale || 1, l = Math.hypot(s.x - fx, s.z - fz) || 1, dx = (s.x - fx) / l, dz = (s.z - fz) / l, col = bloodOf(s), y = H(s.x, s.z) + (s.elv || 0) + (s.crawl ? 0.3 : (s.hitY || 0.6) * 1.8 * K);
  bloodSpray(s.x - dx * 0.2, y, s.z - dz * 0.2, col, Math.min(10, 3 + (amt / 4 | 0)), dx, dz, 2);
  if (rnd() < 0.3) bloodSplat(s.x + dx * (0.4 + rnd()), s.z + dz * (0.4 + rnd()), col, 0.18 + rnd() * 0.3);
  const z = s.limbZone, frac = amt / (s.def.hp || 40), side = s.limbSide || (rnd() < 0.5 ? -1 : 1); s.limbZone = null; s.limbSide = 0;
  if (s.reg.cmdr) return;
  if ((z === 'arm' || z === 'leg') && rnd() < Math.min(0.7, 0.1 + frac * 1.4)) loseLimb(s, z, side, dx, dz);
  else if (!z && frac > 0.45 && rnd() < 0.5) loseLimb(s, rnd() < 0.5 ? 'arm' : 'leg', side, dx, dz);   // blasts and blades
}
function deathBlend(s, f) {   // limbs go slack over the first part of the fall; the body is shoved away from the shot
  const d = s.dp; if (!d) return; const u = clamp(f / 0.6, 0, 1), e = u * u * (3 - 2 * u);
  d.J.forEach((j, i) => j.rotation.set(lerp(d.a[i][0], d.b[i][0], e), lerp(d.a[i][1], d.b[i][1], e), lerp(d.a[i][2], d.b[i][2], e)));
  const sl = 1 - (1 - f) * (1 - f); s.g.position.x = d.x + d.kx * sl; s.g.position.z = d.z + d.kz * sl;
}
function deathPose(s) {
  const r = s.rig; if (r.muzzle) r.muzzle.visible = false;
  if (s.def.veh) { if (r.gunner) r.gunner.visible = false; return; }
  r.lU.rotation.set(-0.3 + rnd() * 1.2, 0, 0.9 + rnd() * 0.5); r.rU.rotation.set(-0.3 + rnd() * 1.2, 0, -(0.9 + rnd() * 0.5));
  r.lT.rotation.set(-0.2 + rnd() * 0.5, 0, 0.18); r.rT.rotation.set(0.1 + rnd() * 0.5, 0, -0.18); r.lS.rotation.x = 0.5; r.rS.rotation.x = 0.2;
  r.torso.rotation.set(0, 0, 0); if (r.lF) { r.lF.rotation.set(0.4, 0, 0); r.rF.rotation.set(0.2, 0, 0); r.lH.rotation.set(0.3, 0, 0); r.rH.rotation.set(0.3, 0, 0); } r.wp.rotation.x = 1.0; if (r.blade) r.blade.visible = false; r.hips.position.y = r.baseY;
}

// ---------------------------------------------------------------- terrain: props, cover, defensive positions
BUILD.odst = function () {   // the Marine's kit in matte black, sealed helmet with a wide visor, heavier plate
  const b = BUILD.marine(), tone = new Map(), r = b.rig;
  if (r.head.children) for (const o of r.head.children.slice()) r.head.remove(o);
  b.g.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color || !o.material.clone || o.material.type === 'MeshBasicMaterial') return;
    let m = tone.get(o.material);
    if (!m) { const c = o.material.color, l = (c.r + c.g + c.b) / 3; m = o.material.clone(); m.color.setRGB(l * 0.42 + 0.035, l * 0.46 + 0.04, l * 0.54 + 0.05); tone.set(o.material, m); }
    o.material = m;
  });
  const hd = r.head, to = r.torso, A = mat(0x2a2f36), B = mat(0x3c434d), D = mat(0x111316), V = glow(0x4f8fb8), V2 = glow(0xa8dcf0), RED = mat(0xa8322c);
  // helmet
  ball(hd, 0.13, A, 0.19, 1.08, 1.1, 1.14, 0, -0.01); dome(hd, B, 0.15, 0.13, 0.165, 0.245, -0.015);
  part(hd, 0.25, 0.1, 0.05, D, 0, 0.195, 0.125); part(hd, 0.21, 0.072, 0.025, V, 0, 0.198, 0.152); part(hd, 0.08, 0.014, 0.01, V2, -0.05, 0.22, 0.167);   // visor and its glint
  part(hd, 0.26, 0.028, 0.09, B, 0, 0.262, 0.12); part(hd, 0.19, 0.085, 0.08, B, 0, 0.102, 0.11); part(hd, 0.08, 0.05, 0.03, D, 0, 0.096, 0.158);   // brow, chin guard, breather
  for (const s of [-1, 1]) { part(hd, 0.05, 0.11, 0.13, B, s * 0.138, 0.17, 0.01); part(hd, 0.02, 0.05, 0.05, D, s * 0.168, 0.16, 0.01); part(hd, 0.03, 0.05, 0.03, D, s * 0.045, 0.092, 0.165); part(hd, 0.035, 0.09, 0.12, A, s * 0.12, 0.11, 0.07); }
  part(hd, 0.035, 0.03, 0.26, D, 0, 0.372, -0.02); part(hd, 0.012, 0.1, 0.012, D, -0.16, 0.27, -0.03); part(hd, 0.2, 0.07, 0.08, A, 0, 0.12, -0.12);
  // heavier plate on the chest, shoulders, arms and shins
  part(to, 0.36, 0.17, 0.05, B, 0, 0.475, 0.2); part(to, 0.012, 0.15, 0.052, D, 0, 0.475, 0.203); part(to, 0.3, 0.1, 0.05, A, 0, 0.6, 0.15); part(to, 0.2, 0.05, 0.3, A, 0, 0.66, -0.02); part(to, 0.06, 0.03, 0.012, RED, 0.11, 0.51, 0.229);
  for (const s of [-1, 1]) {
    const U = s < 0 ? r.lU : r.rU, L = s < 0 ? r.lL : r.rL, S = s < 0 ? r.lS : r.rS, T = s < 0 ? r.lT : r.rT;
    ball(U, 0.125, B, 0.035, 1.15, 0.8, 1.25, s * 0.045); part(U, 0.035, 0.11, 0.2, A, s * 0.165, -0.03, 0); part(U, 0.014, 0.03, 0.14, RED, s * 0.188, -0.01, 0);
    part(L, 0.145, 0.17, 0.08, B, 0, -0.15, 0.05); part(S, 0.14, 0.22, 0.055, B, 0, -0.19, 0.082); part(T, 0.14, 0.2, 0.05, B, 0, -0.22, 0.092);
  }
  return b;
};
BUILD.rebel = function () {   // a Marine body recoloured to dusty tan and brown rags
  const b = BUILD.marine(), tone = new Map();
  b.g.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color || !o.material.clone) return;
    const c = o.material.color;
    if (c.g > c.r * 1.05 && c.g > c.b * 1.15) {
      let m = tone.get(o.material);
      if (!m) { m = o.material.clone(); const l = (c.r + c.g + c.b) / 3; m.color.setRGB(l * 1.5 + 0.1, l * 1.2 + 0.07, l * 0.7 + 0.03); tone.set(o.material, m); }
      o.material = m;
    }
  });
  return b;
};

function buildPelican() {   // UNSC Pelican dropship: swept wings, tilting engine pods, open rear ramp, chin gun
  const g = new THREE.Group(), body = mat(0x7a8776), mid = mat(0x5f6b5c), dark = mat(0x343c36), glass = mat(0x25506a), fl = glow(0x7fd0ff), wh = mat(0xb9c2b4), red = glow(0xff3030), grn = glow(0x30ff60);
  const rot = (m, x, y, z) => { m.rotation.set(x || 0, y || 0, z || 0); return m; };
  part(g, 2.8, 2.3, 8.6, body, 0, 0, -0.4);                                             // main hull
  part(g, 2.5, 0.35, 8.2, mid, 0, 1.2, -0.4); part(g, 2.9, 0.3, 8.0, dark, 0, -1.2, -0.4);   // roof plate, belly
  rot(part(g, 2.5, 1.9, 3.2, body, 0, -0.15, 5.0), 0.12, 0, 0);                         // forward fuselage
  rot(part(g, 1.8, 1.0, 2.2, mid, 0, -0.5, 6.6), 0.22, 0, 0); rot(part(g, 1.3, 0.8, 1.6, mid, 0, -0.75, 7.6), 0.3, 0, 0);                          // nose taper
  rot(part(g, 2.3, 1.0, 2.2, glass, 0, 0.75, 5.5), 0.35, 0, 0);                         // canopy
  part(g, 0.1, 0.9, 2.1, dark, 0, 0.8, 5.4); part(g, 2.35, 0.08, 0.1, dark, 0, 0.85, 5.9);   // canopy frames
  part(g, 0.8, 0.7, 0.9, dark, 0, -1.35, 6.2); part(g, 0.14, 0.14, 1.4, mid, 0, -1.4, 7.2);   // chin turret and barrel
  rot(part(g, 2.2, 0.16, 2.4, dark, 0, -0.55, -5.6), 0.55, 0, 0);                       // rear ramp, lowered
  part(g, 2.4, 1.9, 0.3, mid, 0, 0, -4.7); part(g, 1.6, 1.0, 0.1, dark, 0, -0.1, -4.9); // rear frame and dark bay
  for (const sx of [-1, 1]) {
    rot(part(g, 6.4, 0.34, 3.8, body, sx * 4.8, 0.55, 0.3), 0, -sx * 0.12, sx * 0.04); part(g, 6.0, 0.08, 1.2, mid, sx * 4.8, 0.74, -0.6);  // swept wing
    part(g, 6.0, 0.08, 0.3, wh, sx * 4.8, 0.74, 1.9);                                   // leading edge stripe
    part(g, 0.14, 0.14, 0.14, sx > 0 ? grn : red, sx * 8.6, 0.55, 1.6);                 // nav light
    const pod = grp(g, sx * 8.0, 0.45, 0.2); pod.rotation.x = -0.2;                      // engine pod, tilted
    part(pod, 1.6, 1.5, 4.0, dark, 0, 0, 0); part(pod, 1.2, 1.2, 0.5, mid, 0, 0, 2.15); part(pod, 1.3, 1.3, 0.35, fl, 0, 0, -2.1); part(pod, 1.0, 0.2, 3.6, mid, 0, 0.85, 0);
    part(g, 0.7, 0.5, 2.0, dark, sx * 4.2, -0.05, 0.6); part(g, 0.18, 0.18, 1.8, mid, sx * 4.2, -0.05, 1.8);   // missile pod
    rot(part(g, 0.3, 3.2, 2.4, body, sx * 1.55, 2.4, -4.0), 0, 0, -sx * 0.18);           // tail fin, canted out
    part(g, 0.7, 0.14, 1.6, red, sx * 2.3, 3.9, -4.0);
    part(g, 0.25, 1.0, 0.3, dark, sx * 1.3, -1.7, 2.4); part(g, 0.7, 0.14, 0.9, dark, sx * 1.3, -2.2, 2.4);   // landing gear
    part(g, 0.25, 1.0, 0.3, dark, sx * 1.3, -1.7, -2.6); part(g, 0.7, 0.14, 0.9, dark, sx * 1.3, -2.2, -2.6);
    part(g, 0.1, 1.5, 3.0, dark, sx * 1.42, 0.1, 0.4);                                  // side door seam
  }
  part(g, 4.6, 0.22, 1.5, body, 0, 4.1, -4.0);                                          // tail plane
  part(g, 1.4, 0.5, 1.6, fl, 0, -0.7, -5.2);                                            // belly thruster glow
  return g;
}
let OBS = [], POSTS = []; let TREEM = null;
const SPAWNS = [[-85, -20], [-85, 0], [-85, 20], [-94, 8], [-82, -40], [-104, -8], [85, -20], [85, 0], [85, 20], [100, -8], [100, 12], [118, 2]];
// Valley Pass: a long cliff ridge down the middle (x = 0) with two gaps; everything has to funnel through them
const RIDGE = { gaps: [{ z: 0, hw: 9 }, { z: 80, hw: 4.5 }] };
function ridgeCross(x, tx) { return Math.abs(x) > 2 && Math.abs(tx) > 2 && Math.sign(x) !== Math.sign(tx); }
function waypoint(x, z, tx, tz) {   // where to head next if a straight line would run into the ridge
  if (!RIDGE.gaps.length || !ridgeCross(x, tx)) return null;
  let g = null, bd = 1e9; for (const q of RIDGE.gaps) { const c = Math.abs(z - q.z) + Math.abs(tz - q.z); if (c < bd) { bd = c; g = q; } }
  const sx = Math.sign(x), tol = g.hw - 1.5;
  if (Math.abs(x) > 10 && Math.abs(z - g.z) > tol) return [sx * 13, g.z];
  if (Math.abs(x) <= 10 && Math.abs(z - g.z) > tol) return [sx * 13, g.z];
  return [-sx * 13, g.z];
}

// ---------------------------------------------------------------- navigation: grid path search, line of fire, firing positions
const NC = 3; let NN = Math.ceil(HALF * 2 / NC), navI = new Uint8Array(NN * NN), navV = new Uint8Array(NN * NN);
let navReady = false, OBSH = null;
function buildNav() {
  navReady = true; navI.fill(0); navV.fill(0);
  OBSH = OBS.filter(o => !o.wall && o.h - H(o.x, o.z) > 1.1);
  for (const o of OBS) {
    if (!o.solid) continue;
    for (const [g, inf] of [[navI, o.r === 0.6 ? 0.9 : 1.4], [navV, 2.4]]) {
      if ((o.tree || o.vonly) && g === navI) continue;     // soldiers slip between trees (and tank traps); vehicles do not
      const R = o.r + inf, i0 = Math.max(0, Math.floor((o.x - R + HALF) / NC)), i1 = Math.min(NN - 1, Math.floor((o.x + R + HALF) / NC));
      const j0 = Math.max(0, Math.floor((o.z - R + HALF) / NC)), j1 = Math.min(NN - 1, Math.floor((o.z + R + HALF) / NC));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const cx = i * NC + NC / 2 - HALF, cz = j * NC + NC / 2 - HALF; if (Math.hypot(cx - o.x, cz - o.z) < R) g[j * NN + i] = 1; }
    }
  }
  if (base) for (const b of base.blds) if (b.type === 'gate' && !b.dead) {   // a gate is a real opening: keep its way through clear on the nav grid (3 m cells are coarser than the gap)
    for (const g of [navI, navV]) for (let j = ncell(b.z - 2.5); j <= ncell(b.z + 2.5); j++) for (let i = ncell(b.x - 2.6); i <= ncell(b.x + 2.6); i++) { const cx = i * NC + NC / 2 - HALF; if (Math.abs(cx - b.x) <= 2.6) g[j * NN + i] = 0; }
  }
}
const ncell = v => clamp(Math.floor((v + HALF) / NC), 0, NN - 1), nblocked = (g, x, z) => g[ncell(z) * NN + ncell(x)] === 1;
function lineFree(g, ax, az, bx, bz) {      // straight walk possible? (the first few steps are forgiven so units hugging an obstacle can leave)
  if (!navReady) buildNav();
  const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.5);
  for (let k = 1; k <= n; k++) { const t = k / n; if (t * L < 3.5) continue; if (nblocked(g, ax + (bx - ax) * t, az + (bz - az) * t)) return false; }
  return true;
}
function nearestFree(g, x, z) {
  const ci = ncell(x), cj = ncell(z); if (!g[cj * NN + ci]) return cj * NN + ci;
  for (let r = 1; r < 10; r++) { let best = -1, bd = 1e9;
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      if (i < 0 || j < 0 || i >= NN || j >= NN || (Math.abs(i - ci) !== r && Math.abs(j - cj) !== r) || g[j * NN + i]) continue;
      const dd = (i - ci) ** 2 + (j - cj) ** 2; if (dd < bd) { bd = dd; best = j * NN + i; } }
    if (best >= 0) return best; }
  return -1;
}
let gS = new Float32Array(NN * NN), gF = new Int32Array(NN * NN), gSt = new Int32Array(NN * NN), gStamp = 0;   // path-search scratch: resized with the map in setWorld
function findPath(x0, z0, x1, z1, veh) {
  if (!navReady) buildNav();
  const g = veh ? navV : navI, s = nearestFree(g, x0, z0), t = nearestFree(g, x1, z1); if (s < 0 || t < 0) return null;
  gStamp++; const heap = [], hx = (i) => Math.abs((i % NN) - (t % NN)), hz = (i) => Math.abs(((i / NN) | 0) - ((t / NN) | 0));
  const hf = i => { const a = hx(i), b = hz(i); return Math.max(a, b) + 0.414 * Math.min(a, b); };
  const push = (f, i) => { heap.push([f, i]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { let l = c * 2 + 1, r = l + 1, m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  gSt[s] = gStamp; gS[s] = 0; gF[s] = -1; push(hf(s), s); let found = false, it = 0;
  while (heap.length && it++ < 6000) {
    const [, i] = pop(); if (i === t) { found = true; break; }
    const ci = i % NN, cj = (i / NN) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= NN || nj >= NN) continue;
      const n = nj * NN + ni; if (g[n]) continue; if (di && dj && (g[cj * NN + ni] || g[nj * NN + ci])) continue;   // no cutting corners
      const c = gS[i] + (di && dj ? 1.414 : 1); if (gSt[n] === gStamp && c >= gS[n]) continue;
      gSt[n] = gStamp; gS[n] = c; gF[n] = i; push(c + hf(n), n);
    }
  }
  if (!found) return null;
  const cells = []; for (let i = t; i >= 0; i = gF[i]) cells.push([(i % NN) * NC + NC / 2 - HALF, ((i / NN) | 0) * NC + NC / 2 - HALF]); cells.reverse();
  const pts = [], goalOk = !g[ncell(z1) * NN + ncell(x1)]; if (goalOk) cells.push([x1, z1]);
  let ax = x0, az = z0, k = 0;              // pull the string tight: skip every point we can already walk straight to
  while (k < cells.length) { let far = k; for (let m = cells.length - 1; m > k; m--) if (lineFree(g, ax, az, cells[m][0], cells[m][1])) { far = m; break; } pts.push(cells[far]); ax = cells[far][0]; az = cells[far][1]; k = far + 1; }
  return pts;
}
function navWaypoint(x, z, tx, tz, veh) {   // the next point to head for, or null when the way is open
  const g = veh ? navV : navI; if (lineFree(g, x, z, tx, tz)) return null;
  const p = findPath(x, z, tx, tz, veh); if (!p) return waypoint(x, z, tx, tz);
  for (const q of p) if (Math.hypot(q[0] - x, q[1] - z) > 3) return q;
  return null;
}
function openGoal(r) {   // a move goal inside a building or rock is moved to the nearest open ground
  if (r.def.fly || r.struct) return; if (!navReady) buildNav(); const g = r.def.veh ? navV : navI;
  if (!nblocked(g, r.order.x, r.order.z)) return; const c = nearestFree(g, r.order.x, r.order.z);
  if (c >= 0) { r.order.x = (c % NN) * NC + NC / 2 - HALF; r.order.z = ((c / NN) | 0) * NC + NC / 2 - HALF; }
}
function navNext(reg, tx, tz) {            // same, but remembers the route so it is not re-searched every frame
  if (reg.def.fly) { reg.path = null; return null; }   // aircraft fly straight over rocks and the ridge
  const veh = reg.def.veh, g = veh ? navV : navI;
  if (lineFree(g, reg.x, reg.z, tx, tz)) { reg.path = null; return null; }
  if (!reg.path || simT - reg.pathT > 2.5 || Math.hypot(tx - reg.pathG[0], tz - reg.pathG[1]) > 6) {
    const p = findPath(reg.x, reg.z, tx, tz, veh); reg.pathT = simT; reg.pathG = [tx, tz]; reg.pi = 0;
    if (!p) { reg.path = null; return waypoint(reg.x, reg.z, tx, tz); }
    reg.path = p;
  }
  while (reg.pi < reg.path.length - 1 && Math.hypot(reg.path[reg.pi][0] - reg.x, reg.path[reg.pi][1] - reg.z) < 3) reg.pi++;
  const wp = reg.path[reg.pi]; if (Math.hypot(wp[0] - reg.x, wp[1] - reg.z) < 3) return null; return wp;
}
function shotClear(sx, sz, tx, tz, hi, thi) {   // hi: the shooter stands on the wall; thi: the target does        // would a bullet from here reach there? same rules as the projectile (low cover near either end is fired over)
  if (!navReady) buildNav();
  const minx = Math.min(sx, tx) - 6, maxx = Math.max(sx, tx) + 6, minz = Math.min(sz, tz) - 6, maxz = Math.max(sz, tz) + 6, dx = tx - sx, dz = tz - sz, L2 = dx * dx + dz * dz || 1;
  for (const o of OBSH) {
    if (o.x < minx || o.x > maxx || o.z < minz || o.z > maxz) continue;
    const ds = Math.hypot(sx - o.x, sz - o.z); if (ds < o.r + 0.2) continue;
    if (o.bb && Math.hypot(tx - o.x, tz - o.z) < 3.4) continue;   // aiming at that building itself
    if (!o.tree && !o.cliff && o.h - H(o.x, o.z) < 1.7 && (ds < o.r + 3.2 || Math.hypot(tx - o.x, tz - o.z) < o.r + 2.2)) continue;
    const t = clamp(((o.x - sx) * dx + (o.z - sz) * dz) / L2, 0, 1), ex = o.x - (sx + dx * t), ez = o.z - (sz + dz * t);
    if (ex * ex + ez * ez < o.r * o.r) return false;
  }
  if (!hi && base && base.wall) for (const c of base.wall.secs) {      // a base wall stops shots from the ground, either way
    if (c.dead) continue;
    for (const o of c.obs) {
      if (o.x < minx || o.x > maxx || o.z < minz || o.z > maxz) continue;
      if (Math.hypot(sx - o.x, sz - o.z) < o.r + 0.2 || (thi && Math.hypot(tx - o.x, tz - o.z) < o.r + 3.5)) continue;
      const t = clamp(((o.x - sx) * dx + (o.z - sz) * dz) / L2, 0, 1), ex = o.x - (sx + dx * t), ez = o.z - (sz + dz * t);
      if (ex * ex + ez * ez < o.r * o.r) return false;
    }
  }
  return true;
}
function findFirePos(reg, e) {              // somewhere close by, in range of e, with a clear line of fire
  const d = reg.def, g = d.veh ? navV : navI, R = d.range * 0.85; let best = null, bs = 1e9;
  for (const ring of [5, 9, 14, 20, 28]) for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2 + ring * 0.3, x = clamp(reg.x + Math.cos(a) * ring, -HALF + 3, HALF - 3), z = clamp(reg.z + Math.sin(a) * ring, -HALF + 3, HALF - 3);
    if (nblocked(g, x, z)) continue; const de = Math.hypot(x - e.x, z - e.z); if (de > R || de < 7) continue;
    if (!shotClear(x, z, e.x, e.z) || !lineFree(g, reg.x, reg.z, x, z)) continue;
    const sc = ring + (de < d.range * 0.5 ? 5 : 0) - (POSTS.some(q => Math.hypot(x - q.x, z - q.z) < q.r) ? 6 : 0) + rnd() * 2;
    if (sc < bs) { bs = sc; best = [x, z]; }
  }
  if (!best) { const wp = navWaypoint(reg.x, reg.z, e.x, e.z, d.veh), tx = wp ? wp[0] : e.x, tz = wp ? wp[1] : e.z, L = Math.hypot(tx - reg.x, tz - reg.z) || 1, st = Math.min(14, L); best = [reg.x + (tx - reg.x) / L * st, reg.z + (tz - reg.z) / L * st]; }
  return best;
}
function coverNear(x, z, e, n) {   // the best huddle of solid cover around a point, facing the threat
  const spots = coverSpots({ x, z, facing: Math.atan2(e.x - x, e.z - z) }, 13); let best = null, bs = -1e9;
  for (const p of spots) { if (Math.hypot(e.x - p[0], e.z - p[1]) < 14) continue; let m = 0; for (const q of spots) if ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < 36) m++;
    const sc = Math.min(m, n) * 5 - Math.hypot(p[0] - x, p[1] - z); if (m >= 2 && sc > bs) { bs = sc; best = p; } }
  return best;
}
function seekCover(reg) {   // a squad taking fire out in the open runs to nearby cover, then carries on with what it was doing
  const d = reg.def; if (d.veh || d.melee || d.fly || reg.fort || reg.postTo || reg.follow || simT < (reg.coverCd || 0)) return false;
  reg.coverCd = simT + 2;
  let have = 0; for (const s of reg.alive) if (s.cov) have++; if (have * 2 >= reg.alive.length) return false;
  const e = nearestReg(reg, d.range * 1.4); if (!e) return false;
  const de = Math.hypot(e.x - reg.x, e.z - reg.z), spots = coverSpots({ x: reg.x, z: reg.z, facing: Math.atan2(e.x - reg.x, e.z - reg.z) }, 22);
  let best = null, bs = -1e9;
  for (const p of spots) {
    let n = 0; for (const q of spots) if ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < 36) n++;
    const ep = Math.hypot(e.x - p[0], e.z - p[1]); if (n < 2 || ep < 14 || (de <= d.range && ep > d.range)) continue;   // never run into their arms or out of shooting range
    const score = Math.min(n, reg.alive.length) * 5 - Math.hypot(p[0] - reg.x, p[1] - reg.z) - Math.max(0, de - ep) * 0.6;
    if (score > bs) { bs = score; best = p; }
  }
  if (!best || Math.hypot(best[0] - reg.x, best[1] - reg.z) < 3) return false;
  reg.repo = { x: best[0], z: best[1], until: simT + 7 }; reg.coverCd = simT + 12; return true;
}
function tactics(reg, dt) {
  if (reg.struct) return;
  if (reg.charge > simT) return;                 // a squad with no clear shot walks to a place where it has one
  const d = reg.def; if (reg.routing || reg.gone) return;
  if (d.veh && reg.side === 'U') { reg.repo = null; return; }
  const inside = reg.side === 'U' && !!base && !!base.wall && Math.max(Math.abs(reg.x - base.wall.cx), Math.abs(reg.z - base.wall.cz)) < KK - 1;   // inside the walls
  if (inside) reg.repo = null;
  reg.tacT = (reg.tacT || 0) - dt; if (reg.tacT > 0) return; reg.tacT = 0.5;
  if (reg.hold || (reg.cmdr && VW.man)) { reg.repo = null; return; }
  if (reg.repo) { if (simT > reg.repo.until || Math.hypot(reg.repo.x - reg.x, reg.repo.z - reg.z) < 2) { reg.repo = null; reg.repoCd = simT + 3; } return; }
  const o = reg.order; if (o && o.type === 'move' && !reg.postTo) return;   // the player is marching them: leave it
  let seen = 0, blk = 0, bt = null; for (const q of reg.alive) { if (q.tgt && !q.tgt.dead) seen++; else if (q.blk && !q.blk.dead) { blk++; if (!bt) bt = q.blk; } }
  if (inside) {   // behind the walls with an enemy they cannot shoot through the wall: climb to the nearest free wall position facing it, never walk out of the gate
    if (!d.veh && !d.fly && !reg.postTo && !reg.fort && !seen && blk && bt && simT > (reg.wallCd || 0)) {
      reg.wallCd = simT + 5; let bp = null, bd = 1e9;
      for (const q of POSTS) { if (!q.wall || !q.slots.length || !postFree(q, reg)) continue; const dd = Math.hypot(q.x - bt.x, q.z - bt.z) + 0.5 * Math.hypot(q.x - reg.x, q.z - reg.z); if (dd < bd) { bd = dd; bp = q; } }
      if (bp) { occupyPost(reg, bp); say(reg.def.name + ': manning the wall'); }
    }
    return;
  }
  if (reg.supp > 2 && seekCover(reg)) { reg.blkT = 0; return; }
  if (seen > 0 || !blk) { reg.blkT = 0; return; }
  reg.blkT = (reg.blkT || 0) + 0.5;
  if (reg.blkT < (reg.posted ? 3 : 1.2) || simT < (reg.repoCd || 0)) return;
  const p = findFirePos(reg, bt); reg.blkT = 0; reg.repo = { x: p[0], z: p[1], until: simT + 9 };
}
let terrainGroup = null;
function buildTerrain() {
  const TH = MAP.theme ? THEMES[MAP.theme] : null;
  let seed = TH ? MAP.seed + MAP.retry * 977 + 11 : 11; const tr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const T = new THREE.Group(); scene.add(T); terrainGroup = T; MAP.boxes = null;
  const addObs = (x, z, r, h, solid) => OBS.push({ x, z, r, h: h + H(x, z), solid });
  const free = (x, z, rad) => {
    for (const p of SPAWNS) if (Math.hypot(x - p[0], z - p[1]) < rad + 9) return false;
    if (Math.abs(x) < 9) return false;
    if ((MAP.id === 'river' || MAP.id === 'highland') && Math.abs(x - riverX(z)) < 15) return false;
    if (Math.abs(x) < 24) for (const q of RIDGE.gaps) if (Math.abs(z - q.z) < q.hw + 14) return false;
    for (const p of POSTS) if (Math.hypot(x - p.x, z - p.z) < p.r + rad) return false;
    return Math.abs(x) < HALF - 6 && Math.abs(z) < HALF - 6;
  };
  const post = (name, x, z, r) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.35, r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }));
    ring.position.set(x, 0.12, z); T.add(ring); const p = { name, x, z, r, ring, occ: null, dir: 0, slots: [] }; POSTS.push(p); return p;
  };
  const hsh = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
  const rockGeo = (() => { try { const g = new THREE.IcosahedronGeometry(1, 1), q = g.attributes.position, col = [], c = new THREE.Color();   // lumpy boulders: shared corners pushed by the same amount, pale tops with a touch of moss, dark feet
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 0.78 + hsh(+x.toFixed(3), +y.toFixed(3), +z.toFixed(3)) * 0.42; q.setXYZ(i, x * k, y * k, z * k); }
    for (let i = 0; i < q.count; i++) { const y = q.getY(i), t = clamp((y + 0.8) / 1.6, 0, 1), n = hsh(q.getX(i) * 3, q.getY(i) * 3, q.getZ(i) * 3) * 0.08; c.setRGB(0.36 + t * 0.2 + n, 0.35 + t * 0.2 + n + (t > 0.78 ? 0.05 : 0), 0.32 + t * 0.15 + n); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; } catch (e) { return new THREE.DodecahedronGeometry(1, 0); } })();
  const rockM = new THREE.MeshLambertMaterial({ vertexColors: !!rockGeo.attributes.color, color: TH ? TH.rockC : rockGeo.attributes.color ? 0xffffff : 0x7d7a72, flatShading: true });
  const rock = (x, z, sc, solid) => {
    const m = new THREE.Mesh(rockGeo, rockM); m.scale.set(sc, sc * 0.75, sc * (0.8 + tr() * 0.5)); m.position.set(x, sc * 0.3, z); m.rotation.y = tr() * 6; T.add(m);
    addObs(x, z, sc * 0.85, sc * 0.7, solid !== false); OBS[OBS.length - 1].m = m;
  };
  const bag = (x, z, ang) => {
    const m = part(T, 1.0, 0.5, 0.55, mat(0xb59e6a), x, 0.25, z); m.rotation.y = ang;
    const m2 = part(T, 0.9, 0.45, 0.5, mat(0xa08c5c), x + Math.cos(ang) * 0.2, 0.72, z - Math.sin(ang) * 0.2); m2.rotation.y = ang + 0.1;
    addObs(x, z, 0.6, 1.1, false);
  };
  const bagLine = (x1, z1, x2, z2) => {
    const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / 0.95)), ang = Math.atan2(-(z2 - z1), x2 - x1);
    for (let i = 0; i <= n; i++) bag(x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n, ang);
  };
  const bagArc = (cx, cz, R, a0, a1) => {
    const n = Math.round(Math.abs(a1 - a0) * R / 0.95);
    for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; bag(cx + Math.cos(t) * R, cz + Math.sin(t) * R, Math.atan2(Math.cos(t), -Math.sin(t))); }
  };
  const wall = (x1, z1, x2, z2, h) => {
    const L = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(-(z2 - z1), x2 - x1);
    const m = part(T, L, h, 0.6, mat(MAP.theme === 'forest' ? 0x7a5634 : 0x8d8a82), (x1 + x2) / 2, h / 2, (z1 + z2) / 2); m.rotation.y = ang;
    const m2 = part(T, L * 0.4, h * 0.35, 0.7, mat(MAP.theme === 'forest' ? 0x5e4228 : 0x77746c), (x1 + x2) / 2 + (x2 - x1) * 0.15, h + h * 0.17, (z1 + z2) / 2 + (z2 - z1) * 0.15); m2.rotation.y = ang;
    const n = Math.max(1, Math.round(L / 1.1)); for (let i = 0; i <= n; i++) { addObs(x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n, 0.6, h, true); OBS[OBS.length - 1].hard = true; }
  };
  // soft-edged ground decals that follow the hills (dirt around the trenches, patches of earth)
  const dd = new Uint8Array(32 * 32 * 4); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const u = (i - 15.5) / 15.5, v = (j - 15.5) / 15.5, q = Math.max(0, 1 - Math.hypot(u, v)), a = clamp(q * 2.2, 0, 1); const o = (j * 32 + i) * 4; dd[o] = dd[o + 1] = dd[o + 2] = 255; dd[o + 3] = a * a * (3 - 2 * a) * 255; }
  const decalTex = new THREE.DataTexture(dd, 32, 32, THREE.RGBAFormat); decalTex.magFilter = THREE.LinearFilter; decalTex.minFilter = THREE.LinearFilter; decalTex.needsUpdate = true;
  const decal = (x, z, w, d, col, op) => {
    const g = new THREE.PlaneGeometry(w, d, 10, 10); g.rotateX(-Math.PI / 2); const q = g.attributes.position, h0 = H(x, z);
    for (let i = 0; i < q.count; i++) q.setY(i, H(x + q.getX(i), z + q.getZ(i)) - h0 + 0.06);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: col, map: decalTex, transparent: true, opacity: op || 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(x, 0, z); m.userData.decal = true; T.add(m); return m;
  };
  // --- the ridge: big cliff rocks, solid, with the two gaps left open
  const cliffM = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: 0xd8d4cc });
  for (let z = -(HALF - 1); z <= HALF - 1; z += 4.2) {
    if (!MAP.ridge) break;
    const sc = 4 + tr() * 1.6, r = sc * 0.85; let skip = false;
    for (const q of RIDGE.gaps) if (Math.abs(z - q.z) < q.hw + r) skip = true;
    if (skip) continue;
    const x = (tr() - 0.5) * 2.5, m = new THREE.Mesh(rockGeo, cliffM); m.scale.set(sc, sc * 1.5, sc * 0.95); m.position.set(x, sc * 0.9, z); m.rotation.y = tr() * 6; T.add(m);
    addObs(x, z, r, 9, true); OBS[OBS.length - 1].cliff = true;
  }
  const hedge = (x, z) => {   // tank trap: three crossed beams
    for (let i = 0; i < 3; i++) { const m = part(T, 0.16, 0.16, 2.0, mat(0x4a4d52), x, 0.6, z); m.rotation.set(i * 1.05, i * 0.9, i * 0.6); }
    addObs(x, z, 0.95, 1.4, true);
  };
  const hedgeLine = (x1, z1, x2, z2) => { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, z2 - z1) / 2.2)); for (let i = 0; i <= n; i++) hedge(x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n); };
  const wreck = (x, z, ang) => { const m = part(T, 4.2, 1.5, 2.2, mat(0x3c3f3a), x, 0.75, z); m.rotation.y = ang; const t = part(T, 1.8, 0.7, 1.6, mat(0x2f322e), x, 1.7, z); t.rotation.y = ang + 0.3; addObs(x, z, 2.1, 1.8, true); };
  const lineSlots = (x, z1, z2, n) => Array.from({ length: n }, (_, i) => [x, z1 + (z2 - z1) * i / Math.max(1, n - 1)]);
  const arcSlots = (cx, cz, R, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / Math.max(1, n - 1); return [cx + Math.cos(a) * R, cz + Math.sin(a) * R]; });
  const ruinSkin = (x1, z1, x2, z2, h) => {   // city ruins: painted brick on both faces and a broken top edge
    const B = MAP.theme === 'city' && THREE.BufferGeometry && cityBld(); if (!B) return;
    const L = Math.hypot(x2 - x1, z2 - z1), ang = -Math.atan2(z2 - z1, x2 - x1), dx = (x2 - x1) / L, dz = (z2 - z1) / L;
    let n = (Math.abs(x1 * 71 + z1 * 29 + x2 * 13) | 0) % 2147483646 + 1; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; r(); r();
    if (h > 2) for (const sg of [1, -1]) { const g = new THREE.PlaneGeometry(L, h), a = g.attributes && g.attributes.uv; if (!a) return; const u0 = (r() * 4 | 0) / 4, k = Math.max(1, Math.round(L / 2.7)) / 4;
      for (let i = 0; i < a.count; i++) a.setXY(i, u0 + a.getX(i) * k, a.getY(i) * h / 11.2);
      const o = new THREE.Mesh(g, B.mat(B.walls[1], 0xc9a08a)); o.position.set((x1 + x2) / 2 - dz * 0.32 * sg, h / 2, (z1 + z2) / 2 + dx * 0.32 * sg); o.rotation.y = sg > 0 ? ang : ang + Math.PI; o.receiveShadow = true; T.add(o); }
    for (let t = 0.3 + r(); t < L - 0.3; t += 0.7 + r() * 1.1) { const q = 0.25 + r() * (h > 2 ? 0.9 : 0.3); part(T, 0.4 + r() * 0.6, q, 0.55, mat(r() < 0.5 ? 0x8a5a46 : 0x8d877c), x1 + dx * t, h + q / 2 - 0.02, z1 + dz * t).rotation.y = ang; }
  };
  const house = (name, cx, cz, face) => {   // ruined building: tall back and side walls, a low front wall to fire over, 6-wide gaps as doors
    const put = (a, b, c, d, h) => { wall(a, b, c, d, h); ruinSkin(a, b, c, d, h); };
    const hw = 9, hd = 7, TH = 2.8, LW = 1.2, x0 = cx - hw, x1 = cx + hw, q = post(name, cx, cz, 11); q.dir = face;
    for (const sz of [-1, 1]) { const z = cz + sz * hd; put(x0, z, cx - 3, z, TH); put(cx + 3, z, x1, z, TH); }
    const xb = face >= 0 ? x0 : x1, xf = face > 0 ? x1 : face < 0 ? x0 : null;
    if (face) { put(xb, cz - hd, xb, cz - 3, TH); put(xb, cz + 3, xb, cz + hd, TH); }
    for (const xx of face ? [xf] : [x0, x1]) { put(xx, cz - hd, xx, cz - 3, LW); put(xx, cz + 3, xx, cz + hd, LW); }
    q.slots = face ? [...lineSlots(xf - face * 1.6, cz - 5.5, cz + 5.5, 6), ...lineSlots(xf - face * 3.4, cz - 5.5, cz + 5.5, 6)] : [...lineSlots(x0 + 1.6, cz - 5.5, cz + 5.5, 6), ...lineSlots(x1 - 1.6, cz - 5.5, cz + 5.5, 6)];
    decal(cx, cz, 22, 18, 0x6a6760, 0.85); return q;
  };
  const trench = (name, lx, z1, z2, dir) => {   // now just a marked ground zone: the player digs the trench
    const q = post(name, lx - dir * 3, (z1 + z2) / 2, Math.max(8, Math.abs(z2 - z1) / 2 + 3)); q.dir = dir; q.marker = true;
    q.slots = []; decal(lx - dir * 2, (z1 + z2) / 2, 12, Math.abs(z2 - z1) + 6, 0x4a3d27, 0.8); return q;
  };
  const rockRing = (name, cx, cz, dir) => {   // rocks on the enemy-facing half
    const q = post(name, cx, cz, 8); q.dir = dir; const a0 = dir > 0 ? -1.0 : Math.PI - 1.0, a1 = dir > 0 ? 1.0 : Math.PI + 1.0;
    q.slots = [...arcSlots(cx, cz, 3.6, a0, a1, 6), ...arcSlots(cx, cz, 2.2, a0 + 0.2, a1 - 0.2, 6)];
    for (let i = 0; i < 7; i++) { const a = a0 - 0.2 + i * 0.4; rock(cx + Math.cos(a) * 5.4, cz + Math.sin(a) * 5.4, 1.5, true); } decal(cx, cz, 18, 18, 0x5a5444, 0.8); return q;
  };
  function snowBuild() {   // a frozen research base: huts, domes, a radio mast, containers, parked snow crawlers, drifts and a frozen lake
    MAP.boxes = [];
    const keep = [...SPAWNS, [62, -34], [70, 30], [96, 0], [112, -24], [112, 26], [86, -64], [88, 62], [130, 0], [8, -40], [-6, 44], [-38, -30], [-38, 30]];
    const clear = (x, z, r) => !keep.some(p => Math.hypot(x - p[0], z - p[1]) < r + 5) && !OBS.some(o => Math.hypot(x - o.x, z - o.z) < o.r + r);
    const block = (x, y, z, w, h, d, col, ry) => { const m = part(T, w, h, d, mat(col), x, y, z); if (ry) m.rotation.y = ry; return m; };
    const round = (geom, col, x, y, z) => { const m = new THREE.Mesh(geom, mat(col)); m.position.set(x, y, z); T.add(m); return m; };
    const fill = (x, z, w, d, h) => {
      const nx = Math.ceil(w / 3.5), nz = Math.ceil(d / 3.5), r = Math.max(w / nx, d / nz) * 0.64;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { addObs(x - w / 2 + (i + 0.5) * w / nx, z - d / 2 + (j + 0.5) * d / nz, r, h, true); OBS[OBS.length - 1].tall = true; }
      MAP.boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h]);
    };
    const hut = (x, z) => {   // metal research hut with lit windows and snow on the roof
      const w = 11 + tr() * 3, d = 7, h = 3.6, col = [0xa84a32, 0x3f6a8a, 0x8a8f96][Math.floor(tr() * 3)];
      block(x, h / 2, z, w, h, d, col); block(x, h + 0.2, z, w + 0.5, 0.4, d + 0.5, 0x4a5058); block(x, h + 0.6, z, w - 0.4, 0.45, d - 0.4, 0xeef4fa);
      for (let u = -w / 2 + 1.6; u <= w / 2 - 1.5; u += 2.5) for (const sz of [-1, 1]) block(x + u, 2.1, z + sz * (d / 2 + 0.05), 1.1, 0.9, 0.12, tr() < 0.4 ? 0xf6d27a : 0x223040);
      for (let u = -w / 2 + 0.2; u <= w / 2; u += 2.2) for (const sz of [-1, 1]) block(x + u, h / 2, z + sz * (d / 2 + 0.08), 0.2, h, 0.14, 0x3a3f46);
      for (const sx of [-1, 1]) block(x + sx * (w / 2 + 0.06), 1.2, z, 0.14, 2.4, 1.5, 0x2a2e34);
      fill(x, z, w, d, h);
    };
    const dome = (x, z, r) => {
      round(new THREE.SphereGeometry(r, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0xd7dee6, x, 0, z); round(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.7, 14), 0x5a626c, x, 0.35, z);
      block(x - r - 0.1, 1.1, z, 0.8, 2.2, 2, 0x2a2e34); fill(x, z, r * 1.6, r * 1.6, r * 0.9);
    };
    const mast = (x, z) => {
      for (const [u, v] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { const m = block(x + u * 0.5, 9, z + v * 0.5, 0.25, 18, 0.25, 0xb8503a); m.rotation.set(-v * 0.045, 0, u * 0.045); addObs(x + u, z + v, 0.5, 4, true); }
      for (let y = 3; y < 18; y += 3) { const k = 1.9 - y * 0.07; block(x, y, z, k * 2, 0.15, 0.15, 0xd8dde2); block(x, y, z, 0.15, 0.15, k * 2, 0xd8dde2); }
      const dish = round(new THREE.SphereGeometry(1.6, 12, 5, 0, Math.PI * 2, 0, 0.9), 0xe8edf2, x + 0.6, 15, z); dish.rotation.z = -1.9; block(x, 18.3, z, 0.4, 0.4, 0.4, 0xff5a4a);
    };
    const container = (x, z, a) => {
      const c = Math.cos(a), s = -Math.sin(a), col = [0xb06a2a, 0x2f6a5a, 0x8a3a3a, 0x40597a][Math.floor(tr() * 4)];
      block(x, 1.3, z, 6, 2.6, 2.5, col, a); block(x, 2.72, z, 5.8, 0.22, 2.3, 0xeef4fa, a); for (let u = -2.4; u <= 2.4; u += 0.8) block(x + c * u, 1.3, z + s * u, 0.18, 2.4, 2.6, 0x2c3036, a);
      for (const u of [-2, 0, 2]) addObs(x + c * u, z + s * u, 1.4, 2.8, true);
    };
    const crawler = (x, z, a) => {   // parked tracked snow vehicle
      const c = Math.cos(a), s = -Math.sin(a);
      for (const v of [-1.35, 1.35]) { block(x - s * v, 0.55, z + c * v, 5.2, 1.0, 0.8, 0x1c1e22, a); for (let u = -2; u <= 2; u += 1) block(x + c * u - s * v, 0.55, z + s * u + c * v, 0.7, 0.7, 0.9, 0x34383e, a); }
      block(x, 1.45, z, 4.8, 0.9, 2.3, 0xd86a28, a); block(x + c * 0.9, 2.45, z + s * 0.9, 2.2, 1.2, 2.2, 0xd86a28, a); block(x + c * 0.95, 2.6, z + s * 0.95, 2.26, 0.6, 2.26, 0x223040, a); block(x + c * 0.9, 3.15, z + s * 0.9, 2.3, 0.2, 2.3, 0xeef4fa, a);
      for (const u of [-1.6, 0, 1.6]) addObs(x + c * u, z + s * u, 1.4, 2.6, true);
    };
    const drift = (x, z, a) => { const c = Math.cos(a), s = -Math.sin(a); for (let u = -2.6; u <= 2.6; u += 1.3) { const r = 1.3 - Math.abs(u) * 0.17, m = round(new THREE.SphereGeometry(r, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0xeef4fa, x + c * u, 0, z + s * u); m.scale.y = 1.05; addObs(x + c * u, z + s * u, r * 0.75, 1.3, true); } };
    const barrels = (x, z) => { for (const [u, v] of [[0, 0], [0.95, 0.2], [0.4, 0.95], [-0.8, 0.5]]) { round(new THREE.CylinderGeometry(0.45, 0.45, 1.3, 9), tr() < 0.5 ? 0x9a3428 : 0x3a5a70, x + u, 0.65, z + v); round(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 9), 0xeef4fa, x + u, 1.34, z + v); } addObs(x, z, 1.3, 1.4, true); };
    // the frozen lake: flat open ice, no cover, on one side of the field
    const lx = 14, lz = -46, lake = (rx, rz, col, y) => { const m = round(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), col, lx, y, lz); m.scale.set(rx, 1, rz); m.userData.decal = true; };
    lake(29, 17, 0xe4eef6, 0.14); lake(26, 14.5, 0x8fc4e0, 0.18);
    for (let i = 0; i < 14; i++) block(lx + (tr() - 0.5) * 38, 0.2, lz + (tr() - 0.5) * 20, 3 + tr() * 6, 0.02, 0.12, 0xdcefff, tr() * 3);
    keep.push([lx - 14, lz], [lx, lz], [lx + 14, lz]);
    // the base, and keep the trees off the lake and the base
    for (const [x, z] of [[-30, 18], [-6, 16], [20, 20], [-28, 40], [34, 44], [46, 8]]) if (clear(x, z, 6)) hut(x, z);
    if (clear(10, 44, 7)) dome(10, 44, 6.5); if (clear(46, 26, 6)) dome(46, 26, 5); if (clear(-8, 34, 4)) mast(-8, 34);
    for (const [x, z, a] of [[-44, 4, 1.4], [-18, 2, 0.2], [12, 4, -0.3], [34, -4, 1.3], [-12, 58, 0.1], [30, 64, 1.5], [52, -20, 0.8], [-40, -54, 1.2]]) if (clear(x, z, 4.5)) container(x, z, a);
    for (const [x, z, a] of [[-24, -14, 0.3], [4, -16, -0.5], [28, 32, 1.8], [-46, 54, 2.4]]) if (clear(x, z, 4)) crawler(x, z, a);
    for (let i = 0, made = 0; i < 1500 && made < 70; i++) {
      const x = -68 + tr() * 176, z = (tr() - 0.5) * 170, k = tr(); if (!clear(x, z, 4.5) || Math.hypot((x - lx) / 31, (z - lz) / 19) < 1) continue; made++;
      if (k < 0.6) drift(x, z, Math.PI / 2 + (tr() - 0.5) * 1.2); else if (k < 0.75) barrels(x, z); else { rock(x, z, 1.8 + tr() * 1.6); rock(x + 2.6, z + 1.2, 1 + tr()); }
    }
    let p = 0;
    for (const bx of [-34, 2, 40]) for (const bz of [-20, 28, 58]) {
      const d = bx <= 0 ? 1 : -1; if (!clear(bx, bz, 4)) continue;
      const q = post('Snow wall ' + (++p), bx, bz, 7); q.dir = d; q.slots = [...lineSlots(bx - d * 0.3, bz - 3.5, bz + 3.5, 6), ...lineSlots(bx - d * 1.9, bz - 3.5, bz + 3.5, 6)];
      drift(bx + d * 1.6, bz, Math.PI / 2);
    }
    MAP.ice = [lx, lz, 30, 18];
  }
  function desertBuild() {   // red rock mesas, an adobe village, a crashed ship, market stalls, crates and dry walls
    MAP.boxes = [];
    const keep = [...SPAWNS, [62, -34], [70, 30], [96, 0], [112, -24], [112, 26], [86, -64], [88, 62], [130, 0], [8, -40], [-6, 44], [-38, -30], [-38, 30]];
    const clear = (x, z, r) => !keep.some(p => Math.hypot(x - p[0], z - p[1]) < r + 5) && !OBS.some(o => Math.hypot(x - o.x, z - o.z) < o.r + r);
    const block = (x, y, z, w, h, d, col, ry) => { const m = part(T, w, h, d, mat(col), x, y, z); if (ry) m.rotation.y = ry; return m; };
    const fill = (x, z, w, d, h) => {   // block out a rectangle: stops walking, shots, sight and the camera
      const nx = Math.ceil(w / 3.5), nz = Math.ceil(d / 3.5), r = Math.max(w / nx, d / nz) * 0.64;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { addObs(x - w / 2 + (i + 0.5) * w / nx, z - d / 2 + (j + 0.5) * d / nz, r, h, true); OBS[OBS.length - 1].tall = true; }
      MAP.boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h]);
    };
    const mesa = (x, z, w, d) => {   // stacked layers of red rock
      const h = 6 + tr() * 6, cols = [0xb0643c, 0xc4774a, 0x9c5434]; let y = 0;
      for (let i = 0; i < 4; i++) { const k = 1 - i * 0.12, hh = h / 4; block(x + (tr() - 0.5) * 1.5, y + hh / 2, z + (tr() - 0.5) * 1.5, w * k, hh, d * k, cols[i % 3], (tr() - 0.5) * 0.12); y += hh; }
      fill(x, z, w, d, h); for (let i = 0; i < 6; i++) { const a = tr() * 6.3, px = x + Math.cos(a) * (w / 2 + 2), pz = z + Math.sin(a) * (d / 2 + 2); if (clear(px, pz, 1.5)) rock(px, pz, 1 + tr() * 1.2); }
    };
    const adobe = (x, z) => {   // flat-roofed mud-brick house
      const w = 7 + tr() * 3, d = 6 + tr() * 3, h = 3.4 + (tr() < 0.35 ? 2.6 : 0), col = [0xd8b47c, 0xc99e68, 0xe2c694][Math.floor(tr() * 3)];
      block(x, h / 2, z, w, h, d, col); block(x, h + 0.25, z, w + 0.3, 0.5, d + 0.3, 0xb08a58);
      for (const sz of [-1, 1]) { block(x - w / 4, 1.1, z + sz * (d / 2 + 0.05), 1.3, 2.2, 0.12, 0x5a3c24); block(x + w / 4, 2, z + sz * (d / 2 + 0.05), 1.1, 1, 0.12, 0x33241a); }
      for (let u = -w / 2 + 0.8; u < w / 2; u += 1.6) for (const sz of [-1, 1]) block(x + u, h - 0.45, z + sz * (d / 2 + 0.25), 0.25, 0.25, 0.6, 0x6e4a2a);   // roof beams
      if (tr() < 0.4) { const m = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, d) * 0.28, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat(col)); m.position.set(x, h + 0.4, z); T.add(m); }
      fill(x, z, w, d, h);
    };
    const stall = (x, z) => {
      const c = [0xb03a2e, 0x2e6e8a, 0xd0a030, 0x4a7a40][Math.floor(tr() * 4)];
      for (const u of [-1.6, 1.6]) for (const v of [-1.1, 1.1]) block(x + u, 1.3, z + v, 0.15, 2.6, 0.15, 0x6e4a2a);
      for (let i = 0; i < 5; i++) block(x - 1.4 + i * 0.7, 2.65, z, 0.7, 0.1, 2.7, i % 2 ? 0xe8dcc0 : c);
      block(x, 0.6, z + 0.9, 3.2, 1.2, 0.7, 0x8a6236); for (let i = 0; i < 4; i++) block(x - 1.1 + i * 0.75, 1.36, z + 0.9, 0.45, 0.35, 0.45, i % 2 ? 0xc8702a : 0x6a8a30);
      for (const u of [-1, 0, 1]) addObs(x + u * 1.2, z + 0.9, 0.75, 1.3, true);
    };
    const crates = (x, z) => {
      for (const [u, y, v, s] of [[0, 0.65, 0, 1.3], [1.35, 0.55, 0.3, 1.1], [0.2, 1.75, 0.1, 0.9], [-1.3, 0.5, -0.4, 1]]) { const m = block(x + u, y, z + v, s, s, s, 0x8a6a3a, (tr() - 0.5) * 0.5); block(x + u, y, z + v, s * 1.04, 0.14, s * 1.04, 0x5e4424, m.rotation.y); }
      for (const u of [-1.2, 0, 1.3]) addObs(x + u, z, 0.75, 1.5, true);
    };
    const dryWall = (x, z, a) => { const c = Math.cos(a), s = -Math.sin(a); for (let u = -3; u <= 3; u += 1) { const h = 1.2 + tr() * 0.5; block(x + c * u, h / 2, z + s * u, 1.05, h, 0.6, tr() < 0.5 ? 0xc99e68 : 0xb89060, a); addObs(x + c * u, z + s * u, 0.6, 1.4, true); } };
    const wreckShip = (x, z) => {   // a downed dropship broken in two
      const piece = (px, pz, len, a, tilt) => { const c = Math.cos(a), s = -Math.sin(a), m = block(px, 1.7, pz, len, 3.4, 4.4, 0x5c6258, a); m.rotation.z = tilt; block(px, 3.6, pz, len * 0.6, 0.7, 2.6, 0x474c44, a); for (const v of [-1, 1]) { const w = block(px - s * v * 4.2, 1, pz + c * v * 4.2, len * 0.45, 0.25, 4, 0x4e544b, a); w.rotation.x = v * 0.18; }
        for (let u = -len / 2 + 1.5; u <= len / 2 - 1.5; u += 3) { addObs(px + c * u, pz + s * u, 2.4, 3.6, true); OBS[OBS.length - 1].tall = true; } };
      piece(x - 5, z, 9, 0.35, 0.08); piece(x + 7, z - 3, 7, -0.5, -0.12);
      for (let i = 0; i < 16; i++) { const s = 0.4 + tr(), px = x + (tr() - 0.5) * 26, pz = z + (tr() - 0.5) * 18; block(px, s * 0.2, pz, s * 1.4, s * 0.4, s, 0x3e433c, tr() * 3); }
      decal(x, z, 34, 24, 0x3a2a1e, 0.85);
    };
    for (const [x, z, w, d] of [[-34, -82, 22, 14], [30, 88, 24, 16], [46, -92, 18, 18], [-40, 92, 16, 14], [-6, -108, 26, 16], [4, 116, 22, 14], [100, -100, 20, 20], [108, 96, 24, 18], [-96, -96, 22, 22], [-100, 92, 20, 20], [20, -66, 11, 9], [-22, 66, 10, 10]]) mesa(x, z, w, d);
    wreckShip(26, -28);
    // the village, on the far side of the field from the wreck, with a lane through the middle
    for (const [x, z] of [[-34, 12], [-18, 13], [6, 14], [22, 11], [40, 14], [-30, 30], [8, 30], [26, 32], [44, 30], [-14, 52], [10, 50], [30, 52], [52, 6], [-48, 52]]) { const px = x + (tr() - 0.5) * 3, pz = z + (tr() - 0.5) * 3; if (clear(px, pz, 6.5)) adobe(px, pz); }
    for (const [x, z] of [[-24, 0], [-2, -3], [18, 3], [36, -2], [-8, 24]]) if (clear(x, z, 3.5)) stall(x, z);
    for (let i = 0, made = 0; i < 1500 && made < 70; i++) {
      const x = -68 + tr() * 176, z = (tr() - 0.5) * 170, k = tr(); if (!clear(x, z, 4.5)) continue; made++;
      if (k < 0.35) dryWall(x, z, Math.PI / 2 + (tr() - 0.5) * 1.2); else if (k < 0.6) crates(x, z); else { rock(x, z, 2 + tr() * 1.6); rock(x + 2.8, z + 1.5, 1 + tr()); }
    }
    let p = 0;
    for (const bx of [-28, 6, 46]) for (const bz of [-46, -8, 42]) {
      const d = bx <= 0 ? 1 : -1; if (!clear(bx, bz, 4)) continue;
      const q = post('Dry wall ' + (++p), bx, bz, 7); q.dir = d; q.slots = [...lineSlots(bx - d * 0.3, bz - 3.5, bz + 3.5, 6), ...lineSlots(bx - d * 1.9, bz - 3.5, bz + 3.5, 6)];
      dryWall(bx + d * 1.4, bz, Math.PI / 2);
    }
  }
  function forestBuild() {   // thick woods: fallen logs, mossy boulders, stumps and a few hunting cabins along the trails
    const keep = [...SPAWNS, [62, -34], [70, 30], [96, 0], [112, -24], [112, 26], [86, -64], [88, 62], [130, 0], [8, -40], [-6, 44], [-38, -30], [-38, 30]];
    const clear = (x, z, r) => !keep.some(p => Math.hypot(x - p[0], z - p[1]) < r + 5) && !OBS.some(o => Math.hypot(x - o.x, z - o.z) < o.r + r);
    const log = (x, z, a) => {
      const L = 5 + tr() * 4, c = Math.cos(a), s = -Math.sin(a), rad = 0.55 + tr() * 0.25;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.1, L, 8).rotateZ(Math.PI / 2), mat(0x5a4028)); m.position.set(x, rad * 0.85, z); m.rotation.y = a; T.add(m);
      for (const u of [-L / 2 - 0.03, L / 2 + 0.03]) { const e = part(T, 0.08, rad * 1.5, rad * 1.5, mat(0xb8976a), x + c * u, rad * 0.85, z + s * u); e.rotation.y = a; }
      for (let i = 0; i < 3; i++) { const u = (tr() - 0.5) * L * 0.7, k = part(T, 1.2, 0.16, rad * 1.3, mat(0x4e7a30), x + c * u, rad * 1.8, z + s * u); k.rotation.y = a; }   // moss
      for (let u = -L / 2 + 0.6; u <= L / 2 - 0.4; u += 1.2) addObs(x + c * u, z + s * u, 0.7, 1.4, true);
    };
    const stump = (x, z) => { const r = 0.6 + tr() * 0.4, m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.35, 1.2, 8), mat(0x5a4028)); m.position.set(x, 0.6, z); T.add(m); const t = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.1, 8), mat(0xb8976a)); t.position.set(x, 1.22, z); T.add(t); addObs(x, z, r, 1.3, true); };
    const boulders = (x, z) => { rock(x, z, 2.2 + tr() * 1.4); for (let i = 0; i < 3; i++) { const a = i * 2.1 + tr(); rock(x + Math.cos(a) * 3.2, z + Math.sin(a) * 3.2, 1 + tr()); } };
    const cabin = (x, z) => {
      house('Cabin ' + (++cabins), x, z, tr() < 0.5 ? (x <= 0 ? 1 : -1) : 0);
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 4, 7).rotateZ(Math.PI / 2), mat(0x6e5030)); m.position.set(x - 3 + (i === 3 ? 0 : i * 0.02), i === 3 ? 0.95 : 0.35, z + 9.5 + (i === 3 ? 0.35 : i * 0.7)); T.add(m); }   // woodpile
      for (const u of [-1.4, 0, 1.4]) addObs(x - 3 + u, z + 10.2, 0.9, 1.3, true);
    };
    let cabins = 0, p = 0;
    for (const [x, z] of [[-30, -24], [24, 24], [34, -72], [-28, 74], [78, -18]]) if (clear(x, z, 11)) cabin(x, z);
    for (let i = 0, made = 0; i < 1500 && made < 90; i++) {
      const x = -68 + tr() * 176, z = (tr() - 0.5) * 190, k = tr();
      if (forestTrail(x, z) < 2.5 || !clear(x, z, 5)) continue; made++;
      if (k < 0.45) log(x, z, Math.PI / 2 + (tr() - 0.5) * 1.3); else if (k < 0.7) boulders(x, z); else stump(x, z);
    }
    // log barricades across the trails that squads can be ordered into
    for (const bx of [-30, 8, 44]) for (const tz of [0, -46, 46]) {
      let bz = tz; for (let z = tz - 14; z <= tz + 14; z += 0.5) if (forestTrail(bx, z) < forestTrail(bx, bz)) bz = z;
      const d = bx <= 0 ? 1 : -1; if (keep.some(q => Math.hypot(bx - q[0], bz - q[1]) < 9)) continue;
      const q = post('Log barricade ' + (++p), bx, bz, 7); q.dir = d; q.slots = [...lineSlots(bx - d * 0.3, bz - 4, bz + 4, 6), ...lineSlots(bx - d * 1.9, bz - 4, bz + 4, 6)];
      log(bx + d * 1.4, bz + (tr() < 0.5 ? -2.5 : 2.5), Math.PI / 2 + (tr() - 0.5) * 0.3); decal(bx, bz, 15, 15, 0x3a3020, 0.7);
    }
  }
  function cityBuild() {   // a street grid: tower blocks and shelled houses, with cars, barriers and rubble to fight behind
    MAP.boxes = [];
    const keep = [...SPAWNS, [62, -34], [70, 30], [96, 0], [112, -24], [112, 26], [86, -64], [88, 62], [130, 0], [8, -40], [-6, 44], [-38, -30], [-38, 30]];
    const block = (x, z, w, d, h, col, ry) => { const m = part(T, w, h, d, mat(col), x, h / 2, z); if (ry) m.rotation.y = ry; return m; };
    const solid = (x, z, r, h) => { addObs(x, z, r, h, true); };
    const road = (x, z, w, d, col, lift) => {
      const geom = new THREE.PlaneGeometry(w, d, Math.ceil(w / 8), Math.ceil(d / 8)); geom.rotateX(-Math.PI / 2);
      try { const q = geom.attributes.position, h0 = H(x, z); for (let i = 0; i < q.count; i++) q.setY(i, H(x + q.getX(i), z + q.getZ(i)) - h0 + lift); } catch (e) {}
      const m = new THREE.Mesh(geom, new THREE.MeshLambertMaterial({ color: col, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.set(x, 0, z); m.userData.decal = true; T.add(m);
    };
    if (!cityStreets(T)) {   // no canvas (tests): the plain roads
    for (const z of [-96, -64, -32, 0, 32, 64, 96]) { road(2, z, 250, 11, 0x3b3c3f, 0.07); for (let x = -115; x < 122; x += 9) road(x, z, 3.5, 0.3, 0xc9b96a, 0.11); }
    for (const x of [-68, -34, 0, 36, 72, 108]) road(x, 0, 11, 232, 0x404144, 0.085);
    }
    const tower = (x, z, w, d) => {
      const h = 5 + Math.floor(tr() * 4) * 2.4, col = [0x8f8a82, 0xa0937f, 0x77787e, 0x9c7a6a, 0x84887f][Math.floor(tr() * 5)];
      const core = block(x, z, w, d, h, col); block(x, z, w + 0.5, d + 0.5, 0.4, 0x5c5a56).position.y = h + 0.2; if (cityBld()) core.visible = false;
      if (facade(T, x, z, w, d, h, col)) { for (let y = 2.6; y < h - 0.8; y += 2.4) { for (let u = -w / 2 + 1.7; u <= w / 2 - 1.6; u += 2.7) { tr(); tr(); } for (let u = -d / 2 + 1.7; u <= d / 2 - 1.6; u += 2.7) { tr(); tr(); } } }   // textured walls (the random draws are kept so the streets lay out as before)
      else {
      for (let y = 2.6; y < h - 0.8; y += 2.4) {   // rows of windows on all four sides
        for (let u = -w / 2 + 1.7; u <= w / 2 - 1.6; u += 2.7) for (const sz of [-1, 1]) block(x + u, z + sz * (d / 2 + 0.04), 1.3, 0.12, 1.3, tr() < 0.12 ? 0x141416 : 0x2e3d4e).position.y = y;
        for (let u = -d / 2 + 1.7; u <= d / 2 - 1.6; u += 2.7) for (const sx of [-1, 1]) block(x + sx * (w / 2 + 0.04), z + u, 0.12, 1.3, 1.3, tr() < 0.12 ? 0x141416 : 0x2e3d4e).position.y = y;
      }
      for (const sx of [-1, 1]) block(x + sx * (w / 2 + 0.06), z, 0.14, 2.2, 1.6, 0x26211d).position.y = 1.1;
      }
      for (let i = 0; i < 5; i++) { const s = 0.8 + tr() * 2; block(x + (tr() - 0.5) * (w - 3), z + (tr() - 0.5) * (d - 3), s, s, s * (0.5 + tr()), tr() < 0.5 ? col : 0x55524e, tr() * 3).position.y = h + 0.6; }
      const nx = Math.ceil(w / 4), nz = Math.ceil(d / 4), r = Math.max(w / nx, d / nz) * 0.64;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { solid(x - w / 2 + (i + 0.5) * w / nx, z - d / 2 + (j + 0.5) * d / nz, r, h); OBS[OBS.length - 1].tall = true; }
      MAP.boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h]);
    };
    const car = (x, z, a) => {
      const col = [0x8a3a32, 0x35566e, 0xb7a54a, 0xc9c6bd, 0x2c2b29, 0x46624a][Math.floor(tr() * 6)], c = Math.cos(a), s = -Math.sin(a);
      block(x, z, 4.2, 2, 0.75, col, a).position.y = 0.8; block(x - c * 0.3, z - s * 0.3, 2.2, 1.8, 0.7, col, a).position.y = 1.5; block(x - c * 0.3, z - s * 0.3, 2.25, 1.85, 0.34, 0x1c2630, a).position.y = 1.55;
      for (const u of [-1.35, 1.35]) for (const v of [-1, 1]) block(x + c * u - s * v, z + s * u + c * v, 0.8, 0.3, 0.8, 0x151515, a).position.y = 0.4;
      for (const u of [-1.1, 1.1]) solid(x + c * u, z + s * u, 1.2, 1.7);
    };
    const bus = (x, z, a) => {
      const c = Math.cos(a), s = -Math.sin(a); block(x, z, 9, 2.6, 2.4, tr() < 0.5 ? 0xb98a2e : 0x4a6b7a, a).position.y = 1.6; block(x, z, 8.4, 2.66, 0.8, 0x1c2630, a).position.y = 2.1;
      for (const u of [-3, 3]) for (const v of [-1.25, 1.25]) block(x + c * u - s * v, z + s * u + c * v, 1, 0.4, 1, 0x151515, a).position.y = 0.5;
      for (const u of [-3, 0, 3]) solid(x + c * u, z + s * u, 1.6, 2.8);
    };
    const barrier = (x, z, a) => {   // concrete road block
      const c = Math.cos(a), s = -Math.sin(a); block(x, z, 3.2, 0.9, 0.4, 0xaaa69c, a).position.y = 0.2; block(x, z, 3.1, 0.45, 0.9, 0xbdb9ae, a).position.y = 0.85; block(x + c * 1.1, z + s * 1.1, 0.5, 0.5, 0.3, 0xc78a2a, a).position.y = 1.05;
      for (const u of [-1, 0, 1]) solid(x + c * u, z + s * u, 0.6, 1.25);
    };
    const dumpster = (x, z, a) => { block(x, z, 2.6, 1.5, 1.4, 0x3f5a46, a).position.y = 0.8; block(x, z, 2.7, 1.6, 0.14, 0x2b3a30, a).position.y = 1.57; solid(x, z, 1.35, 1.7); };
    const rubble = (x, z) => { for (let i = 0; i < 9; i++) { const s = 0.5 + tr() * 1.3, m = block(x + (tr() - 0.5) * 3.6, z + (tr() - 0.5) * 3.6, s * 1.3, s, s * 0.8, tr() < 0.5 ? 0x8a857c : 0x6c675f, tr() * 3); m.rotation.z = (tr() - 0.5) * 0.6; m.position.y = s * 0.25; } solid(x, z, 1.9, 1.4); };
    const lamp = (x, z) => { block(x, z, 0.22, 0.22, 5.2, 0x33363a); block(x + 0.5, z, 1.2, 0.22, 0.16, 0x33363a).position.y = 5.2; solid(x, z, 0.35, 5); };
    let n = 0;
    for (const [z0, z1] of [[-121, -103], [-89, -71], [-57, -39], [-25, -7], [7, 25], [39, 57], [71, 89], [103, 121]]) for (const [x0, x1] of [[-95, -75], [-61, -41], [-27, -7], [7, 29], [43, 65], [79, 101], [115, 135]]) {
      const far = z0 < -60 || z1 > 60, x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
      if ((x0 < -70 || x0 > 110) && !far) continue;   // your start and the far end stay open
      if (keep.some(p => p[0] > x0 - 3 && p[0] < x1 + 3 && p[1] > z0 - 3 && p[1] < z1 + 3)) { rubble(x - 4, z); barrier(x + 5, z + 3, Math.PI / 2); continue; }   // left as an open square
      const pick = tr();
      if (!far && pick < 0.34) house('Shell ' + (++n), x, z, tr() < 0.5 ? (x <= 0 ? 1 : -1) : 0);
      else if (pick < 0.7) { const aw = w * (0.4 + tr() * 0.15); tower(x0 + aw / 2, z, aw, d - 2); tower(x1 - (w - aw - 4) / 2, z, w - aw - 4, d - 2); }
      else tower(x, z, w - 3, d - 3);
    }
    // cover out in the streets
    const clear = (x, z, r) => !keep.some(p => Math.hypot(x - p[0], z - p[1]) < r + 4) && !OBS.some(o => Math.hypot(x - o.x, z - o.z) < o.r + r);
    for (let i = 0, made = 0; i < 900 && made < 95; i++) {
      const along = tr() < 0.6, off = (tr() < 0.5 ? -1 : 1) * (1.5 + tr() * 2.5);
      const x = along ? -62 + tr() * 178 : [-68, -34, 0, 36, 72, 108][Math.floor(tr() * 6)] + off, z = along ? [-64, -32, 0, 32, 64][Math.floor(tr() * 5)] + off : -76 + tr() * 152;
      const k = tr(), r = k < 0.06 ? 5.5 : 3.2; if (!clear(x, z, r)) continue; made++;
      const a = (along ? 0 : Math.PI / 2) + (tr() - 0.5) * 0.9;
      if (k < 0.06) bus(x, z, a); else if (k < 0.45) car(x, z, a); else if (k < 0.72) barrier(x, z, a + Math.PI / 2); else if (k < 0.82) dumpster(x, z, a); else rubble(x, z);
    }
    // barricades you can order squads into
    let p = 0;
    for (const bx of [-34, 0, 36]) for (const bz of [-32, 0, 32]) {
      const d = bx <= 0 ? 1 : -1, q = post('Barricade ' + (++p), bx, bz, 7); q.dir = d; q.slots = [...lineSlots(bx - d * 0.2, bz - 4, bz + 4, 6), ...lineSlots(bx - d * 1.8, bz - 4, bz + 4, 6)];
      for (const o of [-3, 3]) if (clear(bx + d * 1.4, bz + o, 0.8)) barrier(bx + d * 1.4, bz + o, Math.PI / 2);
    }
    for (const z of [-48, -16, 16, 48]) for (const x of [-39.8, 5.8, 41.8]) if (clear(x, z, 0.6)) lamp(x, z);
  }
  if (MAP.id === 'valley') {
  // --- defensive positions. West = UNSC side, covers face EAST; east = Covenant side, covers face WEST.
  // The pass trenches line the main gap and funnel the lane down to about 10 wide.
  { const q = post('Pass trench W', -17, 0, 18); q.dir = 1; q.marker = true; } decal(-15, 0, 20, 44, 0x4a3d27, 0.8);
  { const q = post('Pass trench E', 17, 0, 18); q.dir = -1; q.marker = true; } decal(15, 0, 20, 44, 0x4a3d27, 0.8);
  // the narrow side pass: dugouts either side, tank traps pinch the mouths
  { const q = post('Side pass W', -14, 80, 7); q.dir = 1; q.marker = true; } decal(-16, 80, 14, 16, 0x6b5a3a, 0.8);
  { const q = post('Side pass E', 14, 80, 7); q.dir = -1; q.marker = true; } decal(16, 80, 14, 16, 0x6b5a3a, 0.8);
  hedgeLine(-9, 66, -9, 74); hedgeLine(-9, 86, -9, 94); hedgeLine(9, 66, 9, 74); hedgeLine(9, 86, 9, 94);
  // ruined outposts, walls on the enemy-facing side
  { const q = post('Ruins W', -40, -42, 10); q.dir = 1; q.slots = [...lineSlots(-36.2, -47, -37, 6), ...lineSlots(-38.4, -47, -37, 6)]; } decal(-40, -42, 22, 22, 0x6a6760, 0.85);
  wall(-34, -49, -34, -35, 2.4); wall(-34, -49, -42, -49, 1.5); wall(-34, -35, -39, -35, 1.3); part(T, 1.2, 2.6, 1.2, mat(0x8d8a82), -34, 1.3, -50);
  { const q = post('Ruins E', 40, 42, 10); q.dir = -1; q.slots = [...lineSlots(36.2, 37, 47, 6), ...lineSlots(38.4, 37, 47, 6)]; } decal(40, 42, 22, 22, 0x6a6760, 0.85);
  wall(34, 35, 34, 49, 2.4); wall(34, 49, 42, 49, 1.5); wall(34, 35, 39, 35, 1.3); part(T, 1.2, 2.6, 1.2, mat(0x8d8a82), 34, 1.3, 50);
  // rock rings: only the enemy-facing half is built up
  { const q = post('Rock ring W', -48, 40, 8); q.dir = 1; q.slots = [...arcSlots(-48, 40, 3.6, -1.0, 1.0, 6), ...arcSlots(-48, 40, 2.2, -0.8, 0.8, 6)]; } for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; rock(-48 + Math.cos(a) * 5.5, 40 + Math.sin(a) * 5.5, 1.5 + tr() * 0.8); }
  { const q = post('Rock ring E', 48, -40, 8); q.dir = -1; q.slots = [...arcSlots(48, -40, 3.6, Math.PI - 1.0, Math.PI + 1.0, 6), ...arcSlots(48, -40, 2.2, Math.PI - 0.8, Math.PI + 0.8, 6)]; } for (let i = 0; i < 7; i++) { const a = Math.PI - 1.2 + i * 0.4; rock(48 + Math.cos(a) * 5.5, -40 + Math.sin(a) * 5.5, 1.5 + tr() * 0.8); }
  // craters (cover from every side)
  for (const [cx, cz, nm] of [[-30, 22, 'Crater W'], [30, -22, 'Crater E']]) {
    { const q = post(nm, cx, cz, 7); q.slots = [...arcSlots(cx, cz, 4.4, 0, Math.PI * 1.7, 6), ...arcSlots(cx, cz, 3.0, 0.4, Math.PI * 2 - 0.4, 6)]; }
    decal(cx, cz, 15, 15, 0x3e3a2e, 0.9);
    const t = new THREE.Mesh(new THREE.TorusGeometry(6.2, 1.1, 6, 22).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6b5d42 })); t.scale.y = 0.7; t.position.set(cx, 0.3, cz); T.add(t);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; addObs(cx + Math.cos(a) * 6.2, cz + Math.sin(a) * 6.2, 1.1, 1.0, false); }
  }
  // wrecks in the lanes in front of the main pass
  wreck(-28, -9, 0.4); wreck(28, 9, -0.4); wreck(-26, 52, 1.1); wreck(26, -52, -1.1);
  } else if (MAP.id === 'castle') {
    // pass trenches either side of each gap, two ruined outposts on the middle road, craters for cover
    for (const q of RIDGE.gaps) { const r = q.hw > 10 ? 18 : 10; { const a = post('Pass W ' + q.z, -17, q.z, r); a.dir = 1; a.marker = true; } { const a = post('Pass E ' + q.z, 17, q.z, r); a.dir = -1; a.marker = true; } decal(-15, q.z, 20, q.hw * 3, 0x4a3d27, 0.8); decal(15, q.z, 20, q.hw * 3, 0x4a3d27, 0.8); }
    { const q = post('Outpost W', -95, 0, 10); q.dir = 1; q.slots = [...lineSlots(-91.2, -5, 5, 6), ...lineSlots(-93.4, -5, 5, 6)]; } decal(-95, 0, 22, 22, 0x6a6760, 0.85);
    wall(-89, -7, -89, 7, 2.4); wall(-89, 7, -97, 7, 1.5); wall(-89, -7, -97, -7, 1.3);
    { const q = post('Outpost E', 95, 0, 10); q.dir = -1; q.slots = [...lineSlots(91.2, -5, 5, 6), ...lineSlots(93.4, -5, 5, 6)]; } decal(95, 0, 22, 22, 0x6a6760, 0.85);
    wall(89, -7, 89, 7, 2.4); wall(89, 7, 97, 7, 1.5); wall(89, -7, 97, -7, 1.3);
    for (const [cx, cz, nm] of [[-60, -70, 'Crater NW'], [60, 70, 'Crater SE'], [-60, 70, 'Crater SW'], [60, -70, 'Crater NE']]) {
      { const q = post(nm, cx, cz, 7); q.slots = [...arcSlots(cx, cz, 4.4, 0, Math.PI * 1.7, 6), ...arcSlots(cx, cz, 3.0, 0.4, Math.PI * 2 - 0.4, 6)]; } decal(cx, cz, 15, 15, 0x3e3a2e, 0.9);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; addObs(cx + Math.cos(a) * 6.2, cz + Math.sin(a) * 6.2, 1.1, 1.0, false); }
    }
  } else if (MAP.id === 'highland') {
    for (let z = -265; z <= 265; z += 3) {   // deep water cannot be crossed except at the two fords and the bridge
      let skip = false; for (const q of RIDGE.gaps) if (Math.abs(z - q.z) < q.hw + 5) skip = true; if (skip) continue;
      addObs(riverX(z), z, 5, 0.3, true); OBS[OBS.length - 1].water = true;
    }
    { const bx = riverX(10); part(T, 34, 0.4, 24, mat(0x6e5738), bx, 0, 10); part(T, 34, 0.9, 0.3, mat(0x4d3c26), bx, 0.6, -1.9); part(T, 34, 0.9, 0.3, mat(0x4d3c26), bx, 0.6, 21.9); for (const dx of [-14, 0, 14]) part(T, 0.5, 1.4, 0.5, mat(0x4d3c26), bx + dx, 0.7, -1.9), part(T, 0.5, 1.4, 0.5, mat(0x4d3c26), bx + dx, 0.7, 21.9); }
    for (const q of RIDGE.gaps) { const r = q.hw > 10 ? 18 : 12; { const a = post('Crossing W ' + q.z, -19, q.z, r); a.dir = 1; a.marker = true; } { const a = post('Crossing E ' + q.z, 19, q.z, r); a.dir = -1; a.marker = true; } decal(-17, q.z, 20, q.hw * 3, 0x4a3d27, 0.8); decal(17, q.z, 20, q.hw * 3, 0x4a3d27, 0.8); }
    { const q = post('Outpost W', -100, 10, 10); q.dir = 1; q.slots = [...lineSlots(-96.2, 5, 15, 6), ...lineSlots(-98.4, 5, 15, 6)]; } decal(-100, 10, 22, 22, 0x6a6760, 0.85);
    wall(-94, 3, -94, 17, 2.4); wall(-94, 17, -102, 17, 1.5); wall(-94, 3, -102, 3, 1.3);
    { const q = post('Outpost E', 100, 10, 10); q.dir = -1; q.slots = [...lineSlots(96.2, 5, 15, 6), ...lineSlots(98.4, 5, 15, 6)]; } decal(100, 10, 22, 22, 0x6a6760, 0.85);
    wall(94, 3, 94, 17, 2.4); wall(94, 17, 102, 17, 1.5); wall(94, 3, 102, 3, 1.3);
    rockRing('Hill NW', -75, -90, 1); rockRing('Hill NE', 75, -90, -1); rockRing('Hill SW', -75, 90, 1); rockRing('Hill SE', 75, 90, -1);
    house('Mill W', -118, 70, 1); house('Mill E', 118, -50, -1); house('Mill NW', -60, -45, 1); house('Mill SE', 60, 65, -1);
    wreck(-30, -60, 0.5); wreck(30, 70, -0.5); wreck(-35, 120, 0.2); wreck(35, -120, -0.3);
  } else if (MAP.theme === 'city') {
    cityBuild();
  } else if (MAP.theme === 'forest') {
    forestBuild();
  } else if (MAP.theme === 'desert') {
    desertBuild();
  } else if (MAP.theme === 'snow') {
    snowBuild();
  } else if (TH) {
    // a grid of spots across the middle ground, each given one feature from the theme's kit, with room to walk between them
    const cover = (name, cx, cz, build) => { const d = cx <= 0 ? 1 : -1, q = post(name, cx, cz, 8), a0 = d > 0 ? -1.0 : Math.PI - 1.0; q.dir = d; q.slots = [...arcSlots(cx, cz, 3.6, a0, a0 + 2, 6), ...arcSlots(cx, cz, 2.2, a0 + 0.2, a0 + 1.8, 6)]; build(a0); decal(cx, cz, 17, 17, TH.dirt[0], 0.75); };
    let k = 0;
    for (const bz of [-108, -72, -18, 18, 72, 108]) for (const bx of [-32, 0, 32]) {
      const cx = bx + (tr() - 0.5) * 6, cz = bz + (tr() - 0.5) * 8, pick = TH.kit[Math.floor(tr() * TH.kit.length)], skip = tr() < (MAP.theme === 'city' ? 0.12 : 0.3), nm = 'Cover ' + (++k);
      if (skip || [[-38, -30], [-38, 30], [8, -40], [-6, 44]].some(p => Math.abs(cx - p[0]) < 13 && Math.abs(cz - p[1]) < 11)) continue;   // militia and rebels start on open ground
      if (pick === 'house') house(nm, cx, cz, tr() < 0.5 ? (cx <= 0 ? 1 : -1) : 0);
      else if (pick === 'ring') cover(nm, cx, cz, a0 => { for (let i = 0; i < 6; i++) { const a = a0 - 0.1 + i * 0.44; rock(cx + Math.cos(a) * 5.4, cz + Math.sin(a) * 5.4, 1.5); } });
      else if (pick === 'bags') cover(nm, cx, cz, a0 => bagArc(cx, cz, 5, a0, a0 + 2));
      else if (pick === 'wreck') { wreck(cx, cz, tr() * 3); wreck(cx + 7, cz + 5, tr() * 3); decal(cx + 3, cz + 2, 16, 14, 0x3e3a34, 0.8); }
      else { rock(cx, cz, 4 + tr() * (MAP.theme === 'desert' ? 2 : 1)); for (let i = 0; i < 3; i++) { const a = i * 2.1 + tr(); rock(cx + Math.cos(a) * 4.6, cz + Math.sin(a) * 4.6, 1.6 + tr()); } }
    }
  } else if (MAP.id === 'ruins') {
    house('Ruin W1', -30, -32, 1); house('Ruin W2', -30, 34, 1); house('Ruin W3', -62, 2, 1);
    house('Ruin E1', 30, 34, -1); house('Ruin E2', 30, -32, -1); house('Ruin E3', 62, -2, -1);
    house('Ruin N', 0, -62, 0); house('Ruin S', 0, 62, 0);
    trench('Plaza W', -14, -11, 11, 1); trench('Plaza E', 14, -11, 11, -1);
    rock(0, 0, 2.6, true); rock(-7, -16, 1.8); rock(8, 17, 1.8);
    hedgeLine(-6, -24, 6, -24); hedgeLine(-6, 24, 6, 24);
    wreck(-9, -13, 0.4); wreck(10, 13, -0.4); wreck(-48, -24, 1.0); wreck(48, 24, -1.0);
    for (const [x, z] of [[-50, -60], [50, 60], [-20, -82], [20, 82], [-80, 60], [80, -60]]) rock(x, z, 2.2);
  } else {
    if (MAP.water) for (let z = -149; z <= 149; z += 3) {   // the river: deep water cannot be crossed, except at the ford and the bridge
      let skip = false; for (const q of RIDGE.gaps) if (Math.abs(z - q.z) < q.hw + 5) skip = true; if (skip) continue;
      addObs(riverX(z), z, 5, 0.3, true); OBS[OBS.length - 1].water = true;
    }
    const bx = riverX(70);
    if (MAP.water) part(T, 34, 0.4, 10, mat(0x6e5738), bx, 0, 70), part(T, 34, 0.9, 0.3, mat(0x4d3c26), bx, 0.6, 65.2), part(T, 34, 0.9, 0.3, mat(0x4d3c26), bx, 0.6, 74.8);
    trench('Ford W', -17, -27, -3, 1); trench('Ford E', 13, -27, -3, -1);
    { const q = post('Bridge W', -20, 70, 15); q.dir = 1; q.marker = true; const _s = [...lineSlots(-18.6, 57, 64, 3), ...lineSlots(-18.6, 76, 83, 3), ...lineSlots(-20.4, 57, 64, 3), ...lineSlots(-20.4, 76, 83, 3)]; }
    { const q = post('Bridge E', 32, 70, 15); q.dir = -1; q.marker = true; const _s = [...lineSlots(30.6, 57, 64, 3), ...lineSlots(30.6, 76, 83, 3), ...lineSlots(32.4, 57, 64, 3), ...lineSlots(32.4, 76, 83, 3)]; }
    hedgeLine(-12, 62, -12, 66); hedgeLine(-12, 74, -12, 78); hedgeLine(24, 62, 24, 66); hedgeLine(24, 74, 24, 78);
    rockRing('Hill W', -38, -78, 1); rockRing('Hill E', 38, 78, -1);
    house('Mill W', -52, 38, 1); house('Mill E', 52, -38, -1);
    wreck(-26, -42, 0.5); wreck(26, 44, -0.5);
  }
  for (const q of POSTS) q.ring.material.opacity = 0.3;
  // random boulders
  for (let i = 0, n = 0; i < 200 && n < MAP.sc.rocks; i++) { const x = (tr() - 0.5) * HALF * 2, z = (tr() - 0.5) * HALF * 2, sc = 1 + tr() * 3.2; if (free(x, z, sc + 2) && !(MAP.theme === 'snow' && MAP.ice && Math.hypot((x - MAP.ice[0]) / MAP.ice[2], (z - MAP.ice[1]) / MAP.ice[3]) < 1.2) && !(MAP.boxes || []).some(q => x > q[0] - sc && x < q[1] + sc && z > q[2] - sc && z < q[3] + sc)) { rock(x, z, sc); n++; } }
  // dirt and dry-grass patches (soft edged, following the ground)
  for (let i = 0; i < 46; i++) { const px = (tr() - 0.5) * HALF * 2.2, pz = (tr() - 0.5) * HALF * 2.2; if (Math.abs(px) < 3) continue; const w = 8 + tr() * 16; decal(px, pz, w, w * (0.6 + tr() * 0.5), tr() < 0.55 ? (TH ? TH.dirt[0] : 0x7a6a45) : (TH ? TH.dirt[1] : 0x8a8a4a), 0.5 + tr() * 0.25); }
  // trees (instanced), bushes, rubble
  const dm = new THREE.Object3D(), NT = MAP.sc.trees, cones = new THREE.InstancedMesh((() => {   // three stacked skirts, darker below and lighter on top
      try { const parts = [[1.75, 2.5, -1.35], [1.35, 2.4, 0.0], [0.95, 2.3, 1.2]], pos = [], nor = [], col = [], cc = new THREE.Color();
      parts.forEach(([r, h, y], k) => { const g = new THREE.ConeGeometry(r, h, 8).toNonIndexed(); g.translate(0, y, 0); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); const t = (p.getY(i) - y) / h + 0.5; cc.setRGB(0.55 + t * 0.35 + k * 0.08, 0.7 + t * 0.3 + k * 0.06, 0.5 + t * 0.2); col.push(cc.r, cc.g, cc.b); } });
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return G; } catch (e) { return new THREE.ConeGeometry(1.5, 5, 7); } })(), new THREE.MeshLambertMaterial({ vertexColors: true, color: TH ? TH.tree : 0x3a6a34 }), NT), trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.32, 1.8, 6), new THREE.MeshLambertMaterial({ color: 0x5a4028 }), NT);
  let nt = 0;
  const woods = MAP.theme === 'forest', lift = woods || MAP.theme === 'snow' ? 2.4 : 0;
  for (let i = 0; i < Math.max(900, NT * 4) && nt < NT; i++) {
    const x = (tr() - 0.5) * HALF * 2.1, z = (tr() - 0.5) * HALF * 2.1; if (!free(x, z, 2)) continue;
    if (woods && forestTrail(x, z) < 6) continue;
    if (MAP.theme === 'snow' && MAP.ice && Math.hypot((x - MAP.ice[0]) / MAP.ice[2], (z - MAP.ice[1]) / MAP.ice[3]) < 1.1) continue;
    let ok = true; for (const o of OBS) if (Math.hypot(x - o.x, z - o.z) < o.r + 1.5) { ok = false; break; } if (!ok) continue;
    const sc = 0.8 + tr() * 0.8;
    dm.position.set(x, 0.9 * sc + lift / 2 + H(x, z), z); dm.scale.set(sc, sc + lift / 1.8, sc); dm.rotation.set(0, 0, 0); dm.updateMatrix(); trunks.setMatrixAt(nt, dm.matrix);
    dm.position.set(x, 1.8 * sc + 2.3 * sc + lift + H(x, z), z); dm.scale.setScalar(sc); dm.updateMatrix(); cones.setMatrixAt(nt, dm.matrix);
    if (cones.setColorAt && !(TH && MAP.theme !== 'grass' && !woods)) cones.setColorAt(nt, new THREE.Color().setHSL(0.27 + tr() * 0.07, 0.42 + tr() * 0.18, 0.78 + tr() * 0.4)); addObs(x, z, 0.5 * sc, 7, true); OBS[OBS.length - 1].tree = true; OBS[OBS.length - 1].ti = nt; nt++;
  }
  cones.count = trunks.count = nt; T.add(cones); T.add(trunks); TREEM = { cones, trunks };
  const NB = MAP.sc.bush, bushes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.8, 6, 5), new THREE.MeshLambertMaterial({ color: TH ? TH.bush : 0x3f6b2e }), NB);
  for (let i = 0; i < NB; i++) { const sc = 0.6 + tr() * 0.9, bx = (tr() - 0.5) * HALF * 2.2, bz = (tr() - 0.5) * HALF * 2.2; dm.position.set(bx, 0.3 * sc + H(bx, bz), bz); dm.scale.set(sc, sc * 0.6, sc); dm.updateMatrix(); bushes.setMatrixAt(i, dm.matrix); if (bushes.setColorAt && !(TH && MAP.theme !== 'grass')) bushes.setColorAt(i, new THREE.Color().setHSL(0.24 + tr() * 0.1, 0.4 + tr() * 0.2, 0.7 + tr() * 0.5)); }
  T.add(bushes);
  const NG = MAP.sc.tufts, tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.28, 0.8, 4), new THREE.MeshLambertMaterial({ color: TH ? TH.tuft : 0x7ea84e }), NG);
  for (let i = 0; i < NG; i++) { const gx = (tr() - 0.5) * HALF * 2.1, gz = (tr() - 0.5) * HALF * 2.1, sc = 0.6 + tr() * 0.9; dm.position.set(gx, 0.3 * sc + H(gx, gz), gz); dm.scale.set(sc, sc * (0.8 + tr() * 0.7), sc); dm.rotation.set(0, tr() * 6, 0); dm.updateMatrix(); tufts.setMatrixAt(i, dm.matrix); if (tufts.setColorAt && !(TH && MAP.theme !== 'grass')) tufts.setColorAt(i, new THREE.Color().setHSL(0.2 + tr() * 0.1, 0.4 + tr() * 0.3, 0.7 + tr() * 0.5)); }
  dm.rotation.set(0, 0, 0); T.add(tufts);
  const NR = MAP.sc.rub, rub = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.35, 0), rockM, NR);
  for (let i = 0; i < NR; i++) { const sc = 0.5 + tr() * 1.2, bx = (tr() - 0.5) * HALF * 2.2, bz = (tr() - 0.5) * HALF * 2.2; dm.position.set(bx, 0.1 + H(bx, bz), bz); dm.scale.setScalar(sc); dm.updateMatrix(); rub.setMatrixAt(i, dm.matrix); }
  T.add(rub);
  T.children.forEach(o => { if (!o.isInstancedMesh && !(o.userData && o.userData.baked)) o.position.y += H(o.position.x, o.position.z); });
  if (MAP.water) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x2f6f8f, transparent: true, opacity: 0.8, depthWrite: false })); wm.position.y = MAP.water; wm.renderOrder = 1; T.add(wm); wm.userData.water = true; }
  { const kp = new Set(POSTS.map(q => q.ring)); mergeStatic(T, kp); }
  shade(T, true); T.traverse(o => { if (o.geometry && o.geometry.type === 'CircleGeometry') o.castShadow = false; if (o.userData && o.userData.water) { o.castShadow = false; o.receiveShadow = false; } });
  POSTS.forEach(q => { q.ring.castShadow = false; q.ring.receiveShadow = false; });
  T.traverse(o => { if (o.userData && o.userData.decal) o.castShadow = false; if (o.isInstancedMesh && o.count === MAP.sc.tufts) o.castShadow = false; });
}

// ---------------------------------------------------------------- state
let battle, regs, army, projs, fxs, corpses, sel, simT, armed, over, stats, timers, ship, armedShip;
let started = false, paused = true, speed = 1;
const SPEEDS = [1, 2, 3, 4];

BUILD.jackal = () => {   // thin bird-like skirmisher; a round energy shield on the gun arm, held toward the enemy
  const b = humanoid({ fine: true, hock: 0.22, liftK: 1.35, drop: 0.04, legLen: 0.78, thigh: 0.4, shin: 0.52, legW: 0.105, hipW: 0.09, chestW: 0.36, chestD: 0.22, torsoH: 0.5, armW: 0.072, upArm: 0.26, foreArm: 0.24, hunch: 0.25,
    armor: 0x55788f, armor2: 0x38505f, under: 0x6f6a4c, pants: 0x8a8260, boot: 0x3a3428, skin: 0x8f8a62, glove: 0x6f6a4c,
    weapon(wp, rig) {
      rig.gripR = [0, -0.1, 0.0]; rig.gripL = [0, -0.06, 0.12]; const P = mat(0x4a3a68), P2 = mat(0x6a5592);
      ball(wp, 0.065, P, 0.0, 0.9, 1, 1.9, 0, 0.09); part(wp, 0.04, 0.12, 0.055, P, 0, -0.08, -0.01); part(wp, 0.03, 0.025, 0.15, P2, 0, 0.05, 0.22); part(wp, 0.03, 0.025, 0.15, P2, 0, -0.04, 0.22);
      rig.muzzle = part(wp, 0.07, 0.07, 0.08, glow(0x9ffff0), 0, 0, 0.3);
      const see = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false });
      const disc = new THREE.CylinderGeometry(0.47, 0.47, 0.015, 28); disc.rotateX && disc.rotateX(Math.PI / 2);
      const sh = new THREE.Mesh(disc, see(0x2f8cff, 0.3)); sh.position.set(0.12, 0.05, 0.5); wp.add(sh); rig.shield = sh;
      const ring = (r0, r1, c, o, z) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 28), see(c, o)); m.position.z = z; sh.add(m); };
      ring(0.43, 0.48, 0x9fe4ff, 0.95, 0.012); ring(0.27, 0.285, 0x8fd4ff, 0.7, 0.012); ring(0.08, 0.13, 0xd8f6ff, 0.85, 0.012);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, l = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.15), see(0x8fd4ff, 0.7)); l.position.set(Math.cos(a) * 0.355, Math.sin(a) * 0.355, 0.012); l.rotation.z = a + Math.PI / 2; sh.add(l); }
    },
    extra(rig, to, hd, bm, A2, SK) {
      const SKD = mat(0x6a6646), BK = mat(0xc9b27a), BKD = mat(0x8a7648), Q = mat(0x9a3f2e), Q2 = mat(0xc9622f), DK = mat(0x2c3a46), AR = mat(0x55788f), AR2 = mat(0x38505f), EY = glow(0xffd23a), BL = mat(0x140e08), G = glow(0x8fe8ff);
      // head: long skull, hooked beak with teeth, hard brow, quill crest
      ball(hd, 0.105, SK, 0.2, 0.9, 1, 1.3, 0, 0.0); part(hd, 0.1, 0.08, 0.16, SK, 0, 0.17, 0.14); part(hd, 0.075, 0.055, 0.2, BK, 0, 0.175, 0.29); part(hd, 0.045, 0.05, 0.07, BKD, 0, 0.14, 0.4); part(hd, 0.03, 0.035, 0.03, BL, 0, 0.11, 0.425);
      const jaw = part(hd, 0.06, 0.035, 0.24, BKD, 0, 0.095, 0.21); jaw.rotation.x = 0.16;
      for (const s of [-1, 1]) { part(hd, 0.012, 0.025, 0.012, mat(0xf0e8d0), s * 0.028, 0.135, 0.33); part(hd, 0.012, 0.025, 0.012, mat(0xf0e8d0), s * 0.03, 0.135, 0.26);
        ball(hd, 0.026, EY, 0.225, 1, 1, 0.8, s * 0.082, 0.095); part(hd, 0.008, 0.035, 0.008, BL, s * 0.09, 0.225, 0.119); const br = part(hd, 0.05, 0.03, 0.14, SKD, s * 0.075, 0.268, 0.09); br.rotation.x = 0.22; br.rotation.z = -s * 0.25; }
      for (let i = 0; i < 6; i++) { const q = part(hd, 0.022, 0.2 - i * 0.012, 0.028, i % 2 ? Q2 : Q, 0, 0.35 - i * 0.034, -0.03 - i * 0.052); q.rotation.x = -0.5 - i * 0.2; }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = part(hd, 0.014, 0.13, 0.018, Q, s * 0.085, 0.26 - i * 0.05, -0.09 - i * 0.02); q.rotation.x = -1.0 - i * 0.25; q.rotation.z = -s * 0.4; }
      // harness and light armour
      ball(to, 0.16, AR, 0.37, 1.15, 1.05, 0.72, 0, 0.04); part(to, 0.022, 0.18, 0.02, DK, 0, 0.36, 0.158); ball(to, 0.028, G, 0.42, 1, 1, 0.5, 0.075, 0.15);
      for (const s of [-1, 1]) { const st = part(to, 0.045, 0.4, 0.03, DK, s * 0.09, 0.27, 0.125); st.rotation.z = s * 0.35; ball(to, 0.06, AR2, 0.5, 1.2, 0.7, 1.2, s * 0.17); }
      part(to, 0.3, 0.07, 0.26, DK, 0, 0.08, 0); part(to, 0.09, 0.2, 0.025, AR2, 0, -0.03, 0.145); for (const x of [-0.12, 0.12]) part(to, 0.07, 0.09, 0.07, BKD, x, 0.07, 0.14);
      part(to, 0.16, 0.24, 0.09, AR2, 0, 0.33, -0.15); part(to, 0.06, 0.06, 0.02, G, 0, 0.38, -0.2);
      for (const s of [-1, 1]) {
        const T = s < 0 ? rig.lT : rig.rT, S = s < 0 ? rig.lS : rig.rS, U = s < 0 ? rig.lU : rig.rU, L = s < 0 ? rig.lL : rig.rL;
        ball(U, 0.072, AR, 0.01, 1.1, 0.9, 1.2, s * 0.022); part(L, 0.1, 0.13, 0.1, AR, 0, -0.14, 0); part(L, 0.105, 0.025, 0.105, DK, 0, -0.09, 0);
        ball(T, 0.07, AR2, -0.12, 1, 1.5, 0.8, 0, 0.045); ball(S, 0.06, AR, -0.02, 1, 1.2, 0.8, 0, 0.055); const sp = part(S, 0.022, 0.1, 0.03, BK, 0, -0.04, -0.075); sp.rotation.x = -0.7;
      }
    } });
  b.rig.shield.visible = true; return b;
};
for (const k of ['spartan', 'marine', 'elite', 'grunt', 'jackal']) { const f = BUILD[k]; BUILD[k] = a => { const b = f(a); b.rig.sp = k; return b; }; }
BUILD.flamer = () => { const b = BUILD.marine(), r = b.rig; part(r.torso, 0.24, 0.5, 0.2, mat(0xb03a1a), 0, 0.36, -0.38); part(r.torso, 0.1, 0.1, 0.1, mat(0x555555), 0, 0.66, -0.38); part(r.wp, 0.08, 0.08, 0.5, mat(0x555555), 0, -0.02, 0.9); part(r.wp, 0.05, 0.05, 0.16, glow(0xff8a2a), 0, -0.02, 1.2); part(r.head, 0.29, 0.05, 0.32, mat(0xb03a1a), 0, 0.3, 0); return b; };
BUILD.sniper = () => { const b = BUILD.marine(), r = b.rig; part(r.wp, 0.04, 0.04, 0.95, mat(0x111111), 0, 0.02, 1.2); part(r.wp, 0.07, 0.07, 0.34, mat(0x222222), 0, 0.12, 0.35); part(r.torso, 0.4, 0.05, 0.3, mat(0x2a3320), 0, 0.64, -0.1); part(r.head, 0.3, 0.05, 0.34, mat(0x1d2a16), 0, 0.4, 0); return b; };
BUILD.medic = () => { const b = BUILD.marine(), r = b.rig; part(r.torso, 0.36, 0.38, 0.14, mat(0xeeeeee), 0, 0.38, -0.4); part(r.torso, 0.2, 0.06, 0.02, mat(0xcc2222), 0, 0.38, -0.48); part(r.torso, 0.06, 0.2, 0.02, mat(0xcc2222), 0, 0.38, -0.48); part(r.head, 0.29, 0.06, 0.32, mat(0xeeeeee), 0, 0.28, 0); part(r.torso, 0.5, 0.05, 0.3, mat(0xeeeeee), 0, 0.6, 0.03); return b; };
function tintBlue(reg) {   // allied forces get blue armour so they are not mistaken for your own squads
  for (const s of reg.soldiers) {
    if (!s.g || !s.g.traverse) continue;
    s.g.traverse(o => {
      if (!o.material || !o.material.color || o.material.emissive && o.material.emissive.getHex && o.material.emissive.getHex() > 0) return;
      const c = o.material.color; if (!(c.g > c.r * 1.05 && c.g >= c.b)) return;   // only the green armour and cloth
      o.material = o.material.clone(); const m = o.material.color; const r0 = m.r, g0 = m.g; m.setRGB(r0 * 0.55, g0 * 0.8, Math.min(1, g0 * 1.25 + 0.06));
    });
  }
}
BUILD.troop = () => {   // Warthog with the gun taken off and a canvas-covered troop bed
  const b = BUILD.hog(), r = b.rig, ch = r.ch, cv = mat(0xa8a38a), fr = mat(0x3a3f2a);
  r.tur.visible = false;
  part(ch, 2.05, 0.1, 2.1, cv, 0, 2.25, -0.85);
  for (const sx of [-1, 1]) { part(ch, 0.08, 1.0, 2.1, cv, sx * 1.02, 1.7, -0.85); part(ch, 0.12, 1.2, 0.12, fr, sx * 1.0, 1.7, 0.2); part(ch, 0.12, 1.2, 0.12, fr, sx * 1.0, 1.7, -1.9); }
  part(ch, 2.05, 0.9, 0.08, cv, 0, 1.75, -1.9);
  part(ch, 0.5, 0.18, 0.5, glow(0x6bff9a), 0, 2.4, -0.85);
  return b;
};
function makeReg(key, x, z, dOver, roles) {
  const d = upgraded(dOver || DEFS[key]);
  const look = key === 'elite' || (roles && roles.includes('elite')) ? ELOOKS[(dOver && dOver.look) || eliteRank()] : undefined;   // a whole squad shares a rank
  const reg = { key, def: d, side: d.side, x, z, facing: d.side === 'U' ? Math.PI / 2 : -Math.PI / 2, order: null, morale: 100,
    soldiers: [], alive: [], wide: false, boost: 0, boostMul: 1, crush: false, abCd: 0, lastCas: -99, fireT: -99, conceal: false, spotU: false, routing: false, gone: false,
    downed: false, fort: null, routT: 0, deaths: 0, ai: { t: 0.5 + rnd(), until: 0, side: 0, fT: 0 } };
  for (let i = 0; i < d.n; i++) {
    const sd = roles ? upgraded(DEFS[roles[i]]) : d, b = BUILD[roles ? roles[i] : (dOver && dOver.model) || key](look);
    b.g.scale.setScalar(sd.scale || 1);
    if (sd.struct) { const kp = new Set([b.body]); if (b.rig) for (const k in b.rig) { if (k === 'ch') continue; const v = b.rig[k]; if (v && v.isObject3D) kp.add(v); else if (Array.isArray(v)) v.forEach(w => w && w.isObject3D && kp.add(w)); } mergeStatic(b.g, kp); }
    battle.add(b.g); shade(b.g, true);
    const s = { shE: sd.shield || 0, shT: 0, reg, def: sd, hp: sd.hp, sh: sd.sh || 0, maxSh: sd.sh || 0, x, z, slotX: x, slotZ: z, cd: rnd() * sd.cd, tgt: null, near: null,
      tT: rnd() * 0.4, dead: false, fall: 0, flash: 0, fc: [1, 1, 1], lastHit: -99, g: b.g, body: b.body, ang: reg.facing, crushed: null, id: i + rnd() * 6, px: x, pz: z, vx: 0, vz: 0, moving: false, slide: (i % 2) ? 1 : -1, stuck: 0, cr: 0, aimT: 0, aimTg: null, bloom: 0, shots: 0, mag: sd.mag || 0, reloadT: 0, rl: 0, flinch: 0, flinchDir: 1, rig: b.rig, ph: rnd() * 6, aim: 0, rec: 0, swing: 0, mz: 0, turErr: 0 };
    reg.soldiers.push(s); army[d.side].push(s);
  }
  reg.alive = reg.soldiers.slice();
  layout(reg);
  for (const s of reg.alive) { s.x = s.slotX; s.z = s.slotZ; s.g.position.set(s.x, H(s.x, s.z) + (s.def.fly ? 9 : 0), s.z); s.g.rotation.y = reg.facing; }
  // banner
  const bn = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 8, 6), mat(0xdddddd)); pole.position.y = 4; bn.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ color: d.side === 'U' ? 0x35c77a : key === 'rebel' ? 0xff9a3c : 0xb04cff, side: THREE.DoubleSide }));
  flag.position.set(1.6, 7.1, 0);
  const fg = new THREE.Group(); fg.add(flag); bn.add(fg);
  if ((d.name || '').startsWith('Allied')) { reg.allied = true; flag.material.color.setHex(0x4aa8ff); tintBlue(reg); }
  battle.add(bn); reg.banner = bn; reg.flagG = fg; reg.flag = flag;
  const rr = 3 + d.sp * Math.sqrt(d.n) * 0.6;
  reg.ring = new THREE.Mesh(new THREE.RingGeometry(rr, rr + 0.35, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6bff9a, transparent: true, opacity: 0.9 }));
  reg.ring.position.y = 0.15; reg.ring.visible = false; battle.add(reg.ring);
  reg.mark = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.8, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
  reg.mark.position.y = 0.2; reg.mark.visible = false; battle.add(reg.mark);
  regs.push(reg);
  return reg;
}


// ---------------------------------------------------------------- campaign: save data, ranks, missions, loadout
const SAVE_KEY = 'zetaFront.save.v1';
let save = { xp: 0, credits: 0, tier: 0, war: 0, done: {}, up: {}, owned: {} };
try { if (typeof localStorage !== 'undefined') { const j = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (j && typeof j === 'object') save = Object.assign(save, j); } } catch (e) { /* storage unavailable: play without saving */ }
if (!Array.isArray(save.squads) || !save.squads.length) save.squads = [{ id: 'a', name: 'Alpha', kind: 'inf', roles: Array(5).fill('marine') }, { id: 'b', name: 'Bravo', kind: 'inf', roles: Array(5).fill('marine') }, { id: 'h', name: 'Warthogs', kind: 'hog' }];
for (const q of save.squads) if (q.kind === 'inf') { const cnt = {}; let b = q.roles[0]; for (const x of q.roles) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > (cnt[b] || 0)) b = x; } q.roles = q.roles.map(() => b); }
function fixMed(q) {   // one Medic may replace the last Rifleman once 'Field medic' is bought
  if (!q.roles) return; const b = q.roles[0]; q.roles = q.roles.map(() => b);
  if (q.med && b === 'marine' && (save.up.field || 0) && q.roles.length >= 3) q.roles[q.roles.length - 1] = 'medic'; else q.med = false;
}
for (const q of save.squads) if (q.kind === 'inf') fixMed(q);   // squads are single-role
save.done = save.done || {}; save.up = save.up || {}; save.owned = save.owned || {}; if (save.done.zeta) save.owned.sc = true;
function writeSave() { try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }
const RANKS = [[0, 'Private'], [150, 'Corporal'], [400, 'Sergeant'], [800, 'Lieutenant'], [1400, 'Captain'], [2200, 'Major']];
function rankOf(xp) { let i = 0; for (let k = 0; k < RANKS.length; k++) if (xp >= RANKS[k][0]) i = k; return { i, name: RANKS[i][1], from: RANKS[i][0], to: RANKS[i + 1] ? RANKS[i + 1][0] : RANKS[i][0] }; }
const MISSIONS = [
  { hide: 1, id: 'drop', name: 'First Drop', desc: 'Tutorial: command a Pelican, drop three Marine squads and back up an ODST team. Win it for a promotion and your first ship.', xp: 150, cr: 150, war: 2, unlockTier: 1, btn: 'Start' },
  { hide: 1, id: 'zeta', name: 'Zeta Front', desc: 'Covenant push on the ridge. Break their assault at the passes.', xp: 120, cr: 200, war: 6, req: 'drop' },
  { id: 'clash', map: 'plains', name: 'Clash', desc: 'A few squads each side. Break the Covenant and watch out for the rebels, who shoot everyone. Call in reinforcements as you go.', xp: 150, cr: 150, war: 4 },
  { hide: 1, id: 'castle', name: 'Castle Front', desc: 'A large map. Build your base on pads, capture the neutral castle in the middle, and take the Covenant strongholds. No waves, no drop-in.', xp: 300, cr: 400, war: 10, map: 'castle' },
  { hide: 1, id: 'highland', name: 'Highland Crossing', desc: 'A river splits a big map. Start in your castle, hold the two fords and the wide bridge, and push across to take the Covenant strongholds. No waves, no drop-in.', xp: 320, cr: 420, war: 10, req: 'drop', map: 'highland' },
  { hide: 1, id: 'ruins', name: 'Ashfall Ruins', desc: 'Street fighting through a shattered town. Walls and rubble force close ranges.', xp: 160, cr: 230, war: 7, req: 'drop', map: 'ruins' },
  { hide: 1, id: 'river', name: 'Highland Crossing', desc: 'A river splits the field. Hold the ford and the bridge, and take the hills for the high ground.', xp: 170, cr: 250, war: 7, req: 'drop', map: 'river' },
  { hide: 1, id: 'rescue', name: 'Pinned Down', desc: 'Allied Marines are surrounded at the rock ring. Break the siege before they fall.', xp: 180, cr: 260, war: 8, req: 'drop' },
  { hide: 1, id: 'hunt', name: 'Armor Hunt', desc: 'Two Wraiths are shelling our lines from behind their screen. Find and destroy them.', xp: 200, cr: 280, war: 8, req: 'drop' }
];
const isSkirm = () => { const m = MISSIONS.find(q => q.id === LO.mission); return !!(m && m.map && MAPS[m.map] && MAPS[m.map].skirm); };   // a skirmish mission = its map is a skirmish map
const SPECIAL = [{ id: 'sp', key: 'spartan', name: 'Spartans', req: 2 }, { id: 'sc', key: 'scorpion', name: 'Scorpion', buy: 400 }, { id: 'od', key: 'odst', name: 'ODST', buy: 350 }, { id: 'fa', key: 'falcon', name: 'Falcon', buy: 450 }, { id: 'tr', key: 'troop', name: 'Troop Hog', buy: 250 }];
let SQUADS = [];
const POP_UNIT = { troop: 2, marine: 1, hog: 2, spartan: 3, scorpion: 4, odst: 2, falcon: 3 };   // population cost per soldier or vehicle
const popCap = () => 16 + 4 * (save.up.pop || 0);
const popCost = q => (POP_UNIT[q.key] || 1) * (q.roles ? q.roles.length : DEFS[q.key].n);
const popUsed = () => SQUADS.filter(q => LO.squads.includes(q.id) && owned(q)).reduce((n, q) => n + popCost(q), 0);
const SQ_MAX = [5, 5, 6, 7, 7, 8], squadMax = () => SQ_MAX[Math.min(SQ_MAX.length - 1, rankOf(save.xp).i)];
// ---- squad tech tree (Marine squads): +1 soldier, then one of three branches (Heavy, Support, Assault)
const TREE = {
  root: { name: '+1 Soldier', desc: 'One more Marine in the squad', cost: 300 },
  br: {
    heavy: { name: 'Heavy', col: '#ff9a3a', nodes: [
      { name: 'Rockets', desc: 'Rockets replace grenades: fewer, much bigger', cost: 350 },
      { name: 'Plating', desc: '+30% health', cost: 400 },
      { name: 'Rocket salvo', desc: 'Five rockets a volley, longer range', cost: 550 }] },
    support: { name: 'Support', col: '#6bff9a', nodes: [
      { name: 'Medic', desc: 'A medic joins and slowly heals one soldier at a time', cost: 350 },
      { name: 'Shields', desc: 'Every Marine gets a small shield', cost: 400 },
      { name: 'Stims', desc: '+10% speed, the medic heals twice as fast', cost: 550 }] },
    assault: { name: 'Assault', col: '#ff5a5a', nodes: [
      { name: 'Shotguns', desc: 'Short range, hits very hard', cost: 350 },
      { name: 'Sprint', desc: '+20% speed', cost: 400 },
      { name: 'Adrenaline', desc: '+30% fire rate', cost: 550 }] }
  }
};
function addGear(b, br, lv, role) {   // visible kit for each tree step
  const to = b.rig.torso, hd = b.rig.head; if (!to || !hd) return;
  const col = { heavy: 0xc87820, support: 0x3ca55a, assault: 0xb03030 }[br], C = mat(col), D = mat(0x1d1d1d);
  if (role === 'medic') { part(to, 0.34, 0.4, 0.16, mat(0xeeeeee), 0, 0.36, -0.24); part(to, 0.22, 0.06, 0.04, mat(0xd02020), 0, 0.38, -0.33); part(to, 0.06, 0.22, 0.04, mat(0xd02020), 0, 0.38, -0.33); return; }
  if (br === 'heavy') {
    if (lv >= 1) part(to, 0.08, 0.7, 0.08, D, 0.2, 0.5, -0.28), part(to, 0.1, 0.1, 0.1, C, 0.2, 0.86, -0.28);                       // rocket tube
    if (lv >= 2) { part(to, 0.24, 0.1, 0.3, C, -0.34, 0.6, 0); part(to, 0.24, 0.1, 0.3, C, 0.34, 0.6, 0); part(to, 0.4, 0.3, 0.06, mat(0x4a4a3a), 0, 0.34, 0.2); }
    if (lv >= 3) { part(to, 0.08, 0.7, 0.08, D, -0.2, 0.5, -0.28); part(to, 0.1, 0.1, 0.1, C, -0.2, 0.86, -0.28); part(hd, 0.06, 0.1, 0.3, C, 0, 0.4, 0); }
  } else if (br === 'support') {
    if (lv >= 1) part(to, 0.1, 0.1, 0.34, C, -0.3, 0.55, 0);                                                                         // green arm band
    if (lv >= 2) { part(to, 0.3, 0.2, 0.08, mat(0x2a4a6a), 0, 0.5, -0.27); part(to, 0.2, 0.06, 0.04, glow(0x6ab4ff), 0, 0.5, -0.32); }  // shield emitter
    if (lv >= 3) { part(to, 0.08, 0.2, 0.08, mat(0xe0c030), 0.3, 0.1, 0.05); part(to, 0.08, 0.2, 0.08, mat(0xe0c030), -0.3, 0.1, 0.05); }
  } else if (br === 'assault') {
    if (lv >= 1) part(b.rig.wp, 0.14, 0.14, 0.5, D, 0, -0.02, 0.5);                                                                  // fat shotgun barrel
    if (lv >= 2) part(hd, 0.3, 0.04, 0.34, C, 0, 0.3, 0);                                                                            // red helmet band
    if (lv >= 3) { part(to, 0.24, 0.1, 0.3, C, -0.34, 0.6, 0); part(to, 0.24, 0.1, 0.3, C, 0.34, 0.6, 0); part(hd, 0.08, 0.06, 0.04, glow(0xff3030), 0, 0.22, 0.14); }
  }
}
function mkVariant(role, br, lv) {   // a Marine or Medic with the squad's tree upgrades baked in
  const key = role + '~' + br + lv; if (DEFS[key]) return key;
  const d = Object.assign({}, DEFS[role]);
  if (role === 'marine') {
    if (br === 'heavy' && lv >= 2) d.hp *= 1.3;
    if (br === 'support') { if (lv >= 2) d.sh = 30; if (lv >= 3) d.spd *= 1.1; }
    if (br === 'assault') { if (lv >= 1) Object.assign(d, { range: 15, dmg: 11, cd: 0.8, burst: 1, acc: 0.65, spread: 0.09, mag: 8, reload: 1.6, kick: 0.5 }); if (lv >= 2) d.spd *= 1.2; if (lv >= 3) d.cd *= 0.77; }
  } else { d.heal = DEFS.medic.heal * 0.5 * (br === 'support' && lv >= 3 ? 2 : 1); d.healR = 16; }
  d.key = key; d.base = role; d.hr = 0.5 * (d.scale || 1); d.hh = 1.9 * (d.scale || 1); d.aimY = 1.0 * (d.scale || 1);
  DEFS[key] = d; BUILD[key] = () => { const b = BUILD[role](); addGear(b, br, lv, role); return b; }; return key;
}
function effRoles(q) {   // the soldiers that really deploy: the saved roles plus whatever the tree adds
  const t = q.tree; if (!q.roles || q.roles[0] !== 'marine' || !t || !t.root) return q.roles;
  const m = t.br && t.lv ? mkVariant('marine', t.br, t.lv) : 'marine', r = q.roles.map(x => (x === 'marine' ? m : x)); r.push(m);
  if (t.br === 'support' && t.lv >= 1) r.push(mkVariant('medic', t.br, t.lv));
  return r;
}
function buyTree(q, id) {   // id: 'root' or 'heavy:0'
  const t = q.tree = q.tree || { root: false, br: null, lv: 0 }; let cost, ok = false;
  if (id === 'root') { cost = TREE.root.cost; if (!t.root && save.credits >= cost) { t.root = true; ok = true; } }
  else { const [br, i] = id.split(':'), n = TREE.br[br].nodes[+i]; cost = n.cost; if (t.root && (!t.br || t.br === br) && t.lv === +i && save.credits >= cost) { t.br = br; t.lv++; ok = true; } }
  if (ok) { save.credits -= cost; writeSave(); syncSquads(); hubStats(); renderRoster(); }
}
function treeHTML(q) {
  const t = q.tree || { root: false, br: null, lv: 0 }, cr = save.credits;
  const nodeB = (id, name, desc, cost, st, col) => '<button class="b" data-tree="' + id + '"' + (st === 'avail' && cr >= cost ? '' : ' disabled') + ' style="display:block;width:100%;margin:4px 0;text-align:left;padding:6px 8px;border-left:4px solid ' + col + ';opacity:' + (st === 'owned' ? 1 : st === 'avail' ? (cr >= cost ? 1 : 0.7) : 0.4) + ';' + (st === 'out' ? 'text-decoration:line-through;' : '') + (st === 'owned' ? 'background:#1d4a2c;' : '') + '"><b>' + (st === 'owned' ? '&#10003; ' : '') + name + '</b><small style="display:block;font-weight:400;opacity:.85">' + desc + (st === 'owned' ? '' : ' &middot; ' + cost + ' cr') + '</small></button>';
  let h = '<div style="margin-top:14px"><b>Tech tree</b> <small style="opacity:.7">pick one branch per squad</small>' + nodeB('root', TREE.root.name, TREE.root.desc, TREE.root.cost, t.root ? 'owned' : 'avail', '#ffffff') + '<div style="text-align:center;opacity:.5;line-height:1">&#9474;<br>&#9660;</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">';
  for (const k in TREE.br) {
    const B = TREE.br[k]; h += '<div><div style="text-align:center;font-weight:700;color:' + B.col + '">' + B.name + '</div>';
    B.nodes.forEach((n, i) => { const st = t.br === k && t.lv > i ? 'owned' : t.br && t.br !== k ? 'out' : t.root && t.lv === i ? 'avail' : 'lock'; h += nodeB(k + ':' + i, n.name, n.desc, n.cost, st, B.col); });
    h += '</div>';
  }
  return h + '</div></div>';
}
function syncSquads0() { SQUADS = save.squads.map(q => ({ id: q.id, key: q.kind === 'hog' ? 'hog' : 'marine', name: q.name, roles: q.kind === 'hog' ? null : effRoles(q), tree: q.tree })).concat(SPECIAL); }
function syncSquads() { syncSquads0(); }
syncSquads0();
const ROLES = [['marine', 'Rifleman', 'All-round, medium range', 0], ['medic', 'Medic', 'Heals nearby soldiers', 1], ['flamer', 'Flamethrower', 'Short range, burns, rushes in', 2], ['sniper', 'Sniper', 'Long range, slow, big hit', 3]];
const squadSlots = () => 2 + Math.min(5, rankOf(save.xp).i);   // one more slot per rank, up to 7
function squadDef(q) {
  const n = q.roles.length, d = Object.assign({}, DEFS.marine, { name: q.name, n, mLoss: 130 / n, range: Math.round(q.roles.reduce((a, r) => a + DEFS[r].range, 0) / n) }), t = q.tree;
  if (t && t.root && t.br === 'support' && t.lv >= 3) d.spd *= 1.1;
  if (t && t.root && t.br === 'assault' && t.lv >= 2) d.spd *= 1.2;
  if (t && t.root && t.br === 'heavy' && t.lv >= 1) Object.assign(d, { ab: 'rocket', abName: 'Rockets', abCd: t.lv >= 3 ? 22 : 26, abRange: t.lv >= 3 ? 70 : 60, rk: t.lv >= 3 ? 5 : 2 });
  return d;
}
function mixCov(x, z, g0, e0, nm) {   // mixed Covenant squad of random size: Elites and Jackals leading Grunts
  const tot = clamp(Math.round(g0 + e0 + (rnd() - 0.5) * 6), 3, 10), e = tot >= 5 ? Math.max(1, Math.round(tot * (0.15 + rnd() * 0.25))) : (rnd() < 0.5 ? 1 : 0), j = tot >= 4 && rnd() < 0.65 ? 1 + (tot >= 8 && rnd() < 0.5 ? 1 : 0) : 0, g = Math.max(1, tot - e - j), n = g + e + j;
  const roles = [].concat(Array(e).fill('elite'), Array(j).fill('jackal'), Array(g).fill('grunt'));
  return makeReg('grunt', x, z, Object.assign({}, DEFS.grunt, { n, mLoss: 130 / n, name: nm || 'Covenant Patrol' }), roles);
}
function deploySquads() {
  const list = SQUADS.filter(q => LO.squads.includes(q.id) && owned(q)), n = list.length;
  list.forEach((q, i) => { const z = (i - (n - 1) / 2) * 17, x = q.key === 'scorpion' ? -100 : q.key === 'hog' ? -80 : q.key === 'falcon' ? -90 : -85; makeReg(q.key, x, z, q.roles ? squadDef(q) : undefined, q.roles || undefined); });
}
const SHIPS = ['PELICAN DROPSHIP', 'UNSC HALCYON DAWN', 'HALCYON DAWN: CRUISER', 'HALCYON DAWN: BATTLECRUISER'];
const unlocked = m => !m.req || save.done[m.req] || save.done[m.id];
let tut = null, mis = null;
const squadCap = () => 5 + save.tier, supCap = () => 2 + (save.tier >= 1 ? 1 : 0) + (save.tier >= 3 ? 1 : 0);
const owned = q => (!q.buy || save.owned[q.id]) && (!q.req || rankOf(save.xp).i >= q.req);
const UPG = [
  { id: 'armor', name: 'Body armor', desc: '+10% health and shields for infantry', max: 3, cost: l => 150 * (l + 1) },
  { id: 'weap', name: 'Weapons', desc: '+8% damage for all your units', max: 3, cost: l => 200 * (l + 1) },
  { id: 'pop', name: 'Command capacity', desc: '+4 population: a bigger army you can deploy', max: 6, cost: l => 250 * (l + 1) },
  { id: 'scope', name: 'Sniper scope', desc: '+15% damage and +8% range for every Sniper', max: 3, cost: l => 220 * (l + 1) },
  { id: 'fuel', name: 'Flamethrower fuel', desc: '+15% damage and +10% range for every Flamethrower', max: 3, cost: l => 200 * (l + 1) },
  { id: 'kit', name: 'Medic kit', desc: '+25% healing and +10% health for every Medic', max: 3, cost: l => 200 * (l + 1) },
  { id: 'field', name: 'Field medic', desc: 'Rifleman squads can swap one Rifleman for a Medic', max: 1, cost: l => 300 },
  { id: 'plate', name: 'Vehicle plating', desc: '+12% health for vehicles', max: 3, cost: l => 180 * (l + 1) },
  { id: 'ship', name: 'Ship systems', desc: '-10% cooldown on ship support', max: 3, cost: l => 220 * (l + 1) },
  { id: 'pods', name: 'Pod bay', desc: '+1 drop pod each mission', max: 2, cost: l => 300 * (l + 1) }
];
const TIERS = [null, null, { cost: 600, rank: 2 }, { cost: 1200, rank: 3 }];
const WARB = [[25, '+10% credits'], [50, '+1 drop pod'], [75, '+10% XP'], [100, 'ship cooldowns -15%']];
const cdMul = () => (1 - 0.1 * (save.up.ship || 0)) * (save.war >= 100 ? 0.85 : 1);
function upgraded(d) {
  if (d.side !== 'U' || tut || (d.name || '').startsWith('Allied')) return d;
  const fh = base && d.veh ? base.frgHp || 0 : 0, a = save.up.armor || 0, w = save.up.weap || 0, v = save.up.plate || 0, ro = { sniper: save.up.scope || 0, flamer: save.up.fuel || 0, medic: save.up.kit || 0 }[d.base || d.key] || 0; if (!a && !w && !v && !ro && !fh) return d;
  const o = Object.assign({}, d); o.hp = d.hp * (d.veh ? (1 + 0.12 * v) * (1 + 0.1 * fh) : 1 + 0.1 * a); if (d.sh && !d.veh) o.sh = d.sh * (1 + 0.1 * a); o.dmg = d.dmg * (1 + 0.08 * w);
  if (ro) { if (d.key === 'sniper') { o.dmg *= 1 + 0.15 * ro; o.range = d.range * (1 + 0.08 * ro); } else if (d.key === 'flamer') { o.dmg *= 1 + 0.15 * ro; o.range = d.range * (1 + 0.1 * ro); } else { o.heal = d.heal * (1 + 0.25 * ro); o.hp *= 1 + 0.1 * ro; } }
  return o;
}
function buyItem(kind, id) {
  let cost = 0, ok = false;
  if (kind === 'up') { const u = UPG.find(x => x.id === id), l = save.up[id] || 0; if (u && l < u.max) { cost = u.cost(l); if (save.credits >= cost) { save.up[id] = l + 1; ok = true; } } }
  else if (kind === 'unit') { const q = SQUADS.find(x => x.id === id); if (q && !save.owned[id]) { cost = q.buy; if (save.credits >= cost) { save.owned[id] = true; ok = true; } } }
  else if (kind === 'ship') { const t = TIERS[save.tier + 1]; if (t) { cost = t.cost; if (save.credits >= cost && rankOf(save.xp).i >= t.rank) { save.tier++; ok = true; } } }
  if (ok) { save.credits -= cost; writeSave(); hubStats(); renderArmory(); }
}
function renderArmory() {
  const row = (name, desc, right) => '<div class="mis"><b>' + name + '</b><span>' + desc + '</span>' + right + '</div>';
  const btn = (k, id, cost, can, label) => '<button class="b" data-buy="' + k + ':' + id + '"' + (can ? '' : ' disabled style="opacity:.45"') + '>' + label + ' &middot; ' + cost + ' cr</button>';
  let h = '<div class="panel"><h3>UPGRADES</h3>' + UPG.map(u => {
    const l = save.up[u.id] || 0, pips = '&#9679;'.repeat(l) + '&#9675;'.repeat(u.max - l);
    return row(u.name + ' <span style="color:#6bff9a;font-weight:400">' + pips + '</span>', u.desc, l >= u.max ? '<em>Maxed</em>' : btn('up', u.id, u.cost(l), save.credits >= u.cost(l), 'Upgrade'));
  }).join('') + '</div><div class="panel"><h3>UNITS</h3>' + SQUADS.filter(q => q.buy).map(q =>
    row(q.name, DEFS[q.key].n + (DEFS[q.key].veh ? ' vehicle' : ' soldiers') + ' for your loadout', save.owned[q.id] ? '<em>Owned</em>' : btn('unit', q.id, q.buy, save.credits >= q.buy, 'Buy'))).join('') + '</div>';
  const nt = TIERS[save.tier + 1], names = ['', '', 'Cruiser', 'Battlecruiser'];
  h += '<div class="panel"><h3>SHIP</h3>' + (nt ? row('Refit to ' + names[save.tier + 1], '+1 squad slot' + (save.tier + 1 >= 3 ? ', +1 ship support slot' : '') + '. Needs rank ' + RANKS[nt.rank][1] + '.', btn('ship', 'x', nt.cost, save.credits >= nt.cost && rankOf(save.xp).i >= nt.rank, 'Refit')) : row('Ship', 'Fully refitted.', '')) + '</div>';
  h += '<div class="panel"><h3>WAR EFFORT ' + Math.round(save.war) + '%</h3>' + WARB.map(w => '<div style="font-size:13px;margin:3px 0;opacity:' + (save.war >= w[0] ? 1 : 0.5) + '">' + (save.war >= w[0] ? '&#10003; ' : '') + w[0] + '%: ' + w[1] + '</div>').join('') + '<div style="font-size:12px;opacity:.7;margin-top:6px">Win to push it up. A defeat loses 4%.</div></div>';
  $('armList').innerHTML = h;
  $('armList').querySelectorAll('button[data-buy]').forEach(b => { b.onclick = () => { const [k, id] = b.dataset.buy.split(':'); buyItem(k, id); }; });
}
const adm = { on: false, god: false, frz: false, map: 'plains', tier: 0, cov: 4, wr: 1, reb: true, solo: false, us: ['marines', 'marines', 'medics', 'snipers', 'spartan'], snap: null };   // admin test mode
let LO = { squads: ['a', 'b', 'h'], sup: ['strike', 'pod'], mission: 'clash' };
function initBattle() {
  deployClear(); raid = null; raidHud(''); intro = null; { const sk = $('skipIntro'); if (sk) sk.style.display = 'none'; }
  if (battle) { scene.remove(battle); if (battle.traverse) battle.traverse(o => { if (o.geometry && o.geometry.dispose && !(o.userData && o.userData.hi)) o.geometry.dispose(); }); }   // free the old battle's memory
  battle = new THREE.Group(); scene.add(battle); for (const k in pool) delete pool[k]; LIMBS.length = 0; DECALS.length = 0;
  for (let i = OBS.length - 1; i >= 0; i--) if (OBS[i].dug || OBS[i].wall) OBS.splice(i, 1); for (let i = POSTS.length - 1; i >= 0; i--) if (POSTS[i].dug || POSTS[i].bld) POSTS.splice(i, 1); base = null; armedDig = 0; digA = null; digLineM = null; digRing = null;
  omode = null; oq = false; boxMode = false; cgrp = [[], [], [], [], []]; AIP.length = 0; NODES.length = 0; regs = []; army = { U: [], C: [] }; projs = []; fxs = []; corpses = []; sel = []; simT = 0; armed = false; over = false; timers = []; armedShip = null;
  ship = { strike: 0, pod: 0, supply: 0, patrol: 0, pods: soloRun ? 0 : LO.mission === 'clash' ? (fleetRes === 'lose' ? 2 : fleetRes === 'inv' ? 3 : 4) : 3 + (save.up.pods || 0) + (save.war >= 50 ? 1 : 0), pn: 0 };
  tut = LO.mission === 'drop' ? { left: 3, dropped: 0, pel: null, marks: [], odst: null, objT: 0 } : null;
  rw = null; mis = LO.mission === 'rescue' || LO.mission === 'hunt' || LO.mission === 'clash' ? { type: LO.mission, allies: [], marks: [], mk: [], objT: 0 } : null;
  const sup = soloRun ? LO.sup.filter(x => x !== 'pod' && x !== 'strike') : tut ? ['pod'] : isSkirm() ? LO.sup.filter(x => x !== 'pod') : LO.mission === 'clash' && fleetRes === 'lose' ? LO.sup.filter(x => x !== 'strike') : LO.sup;
  for (const n of ['strike', 'pod', 'supply', 'patrol']) { const b = $('s_' + n); if (b) b.style.display = sup.includes(n) && !offCall(n) ? '' : 'none'; }
  { const t0 = $('s_pod').firstChild; if (t0) t0.nodeValue = tut ? 'Pelican Drop' : LO.mission === 'clash' ? 'Reinforce' : 'Drop Pods'; }
  $('obj').style.display = tut || mis || OBJ[LO.mission] ? 'block' : 'none';
  stats = { U: 0, C: 0 }; objs = null; cmd = null; for (const a of airs) battle.remove(a.g); airs.length = 0;
  if (tut) tutSetup();
  else if (mis) misSetup();
  else {
    if (!isSkirm()) deploySquads();
    if (!isSkirm()) { mixCov(85, -20, 5, 2); mixCov(85, 0, 5, 1); mixCov(88, 20, 5, 2); } if (LO.mission !== 'zeta' && !isSkirm()) makeReg('wraith', 118, 2);   // Zeta Front: infantry only, no Wraith
  }
  if (!tut) initObjs();
  initCmd(); initBase();
  rangeRings.length = 0; CKNOW.clear(); CON.U.clear(); CON.C.clear(); resetCam(); if (base && base.skirm) { cam.x = base.cp.x + 14; cam.z = base.cp.z; cam.dist = 80; } if (tut) { cam.x = -50; cam.z = -24; cam.dist = 85; } if (mis && mis.type === 'rescue') { cam.x = -62; cam.z = 20; cam.dist = 85; } buildCards(); refreshButtons(); resetVision();
}

// ---------------------------------------------------------------- tutorial: First Drop
const deadReg = r => r.gone || !r.alive.length;
function tutSetup() {
  const mk = (key, x, z, n) => makeReg(key, x, z, n ? Object.assign({}, DEFS[key], { n, mLoss: 130 / n }) : undefined);
  const od = mk('odst', -40, -42); tut.odst = od;
  const post = POSTS.find(q => q.name === 'Ruins W'); if (post) occupyPost(od, post);
  mk('grunt', -22, -10, 5);
  const el = mk('elite', -12, -24, 2);
  const wr = makeReg('wraith', -8, -4, Object.assign({}, DEFS.wraith, { hp: 200, dmg: 24, cd: 6, splash: 5 }));
  tut.marks = [el, wr];
  tut.mk = tut.marks.map(() => { const m = new THREE.Mesh(geo(1.6, 1.6, 1.6), new THREE.MeshBasicMaterial({ color: 0xff3030 })); m.rotation.x = 0.6; battle.add(m); return m; });
  const g = buildPelican(); shade(g, true); battle.add(g);
  tut.pel = { g, x: -135, z: -45, y: 24, st: 'idle', tx: 0, tz: 0, t: 0, hdg: Math.PI / 2, did: false };
}
function markRegs(list) {
  return list.map(() => { const m = new THREE.Mesh(geo(1.6, 1.6, 1.6), new THREE.MeshBasicMaterial({ color: 0xff3030 })); m.rotation.x = 0.6; battle.add(m); return m; });
}
// ---- wave battles on Reach: both armies are the real numbers from the map; about 30 a side fight at once and the rest drop in
let rw = null; const RWCAP = 30;
const rwAlive = side => regs.reduce((n, r) => n + (r.side === side && !r.gone && !r.routing && !r.struct && !r.rebel && !r.def.veh ? r.alive.length : 0), 0);
const rwLeft = side => (side === 'U' ? rw.u : rw.c) + rw.pend[side];   // still to come
function rwSquad(side, x, z, n) {
  if (side === 'U') { const r = makeReg('marine', x, z, Object.assign({}, DEFS.marine, { name: 'Allied Marines', n, mLoss: 130 / n })); r.rwAlly = true; return r; }
  const e = n >= 5 ? 1 + (rnd() < 0.35 ? 1 : 0) : (rnd() < 0.5 ? 1 : 0), j = n >= 4 && rnd() < 0.6 ? 1 : 0, g = Math.max(0, n - e - j);
  return makeReg('grunt', x, z, Object.assign({}, DEFS.grunt, { n, mLoss: 130 / n, name: 'Covenant Lance' }), [].concat(Array(Math.min(e, n)).fill('elite'), Array(j).fill('jackal'), Array(g).fill('grunt')));
}
function rwStart(u, c, spots) {   // the first wave is already on the field
  rw = { u, c, u0: u, c0: c, t: 6, pend: { U: 0, C: 0 }, way: { U: 0, C: 0 } };
  for (let i = 0; i < 6 && rw.u > 0 && rwAlive('U') <= RWCAP - 4; i++) { const n = Math.min(5, rw.u, RWCAP - rwAlive('U')); rw.u -= n; rwSquad('U', -38, -48 + i * 19, n); }
  for (let i = 0; i < spots.length && rw.c > 0 && rwAlive('C') < RWCAP; i++) { const n = Math.min(6, rw.c, RWCAP - rwAlive('C')); rw.c -= n; rwSquad('C', spots[i][0], spots[i][1], n); }
  rwNamed(spots);
}
function rwNamed(spots) {   // a named Covenant commander in this area takes the field himself, in his own armour
  const at = RAB[camp.site.area]; if (!at || !camp.reach) return; let k = 0;
  for (const b of camp.reach.bands) { if (!ELOOKS[b.id] || !(b.troops > 0) || Math.hypot(b.x - at.x, b.z - at.z) > 15) continue;
    const sp = spots[k % spots.length] || [40, 0], r = makeReg('elite', sp[0] + 4, sp[1] + (k++ ? 8 : -8), Object.assign({}, DEFS.elite, { look: b.id, n: 1, name: b.n })); r.boss = true; say(b.n + ' is on the field'); }
}
function rwSpot(side) {   // open ground: your side lands behind your line, theirs out in front of it
  const mine = regs.filter(r => r.side === 'U' && !r.gone && !r.struct), ux = mine.length ? mine.reduce((a, r) => a + r.x, 0) / mine.length : -50, uz = mine.length ? mine.reduce((a, r) => a + r.z, 0) / mine.length : 0;
  let x = clamp(side === 'U' ? ux - 20 : ux + 58 + rnd() * 18, -HALF + 12, HALF - 12), z = clamp(uz + (rnd() - 0.5) * (side === 'U' ? 44 : 70), -HALF + 12, HALF - 12);
  if (!navReady) buildNav(); if (nblocked(navI, x, z)) { const q = nearestFree(navI, x, z); if (q >= 0) { x = (q % NN) * NC + NC / 2 - HALF; z = ((q / NN) | 0) * NC + NC / 2 - HALF; } }
  return [x, z];
}
function rwLand(side, x, z, n) {
  if (!rw) return; rw.pend[side] -= n; const r = rwSquad(side, x, z, n);
  if (side === 'U') { r.role = VW.cmdr && VW.cmdr.cmOut ? 'assault' : 'follow'; r.roleT = 0; } else r.ai.alert = true;
  buildCards();
}
function rwDrop(side, n) {   // drop pods and dropships take turns
  const [x, z] = rwSpot(side), pods = rw.way[side]++ % 2 === 0, U = side === 'U'; rw.pend[side] += n;
  const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: U ? 0x4fd0ff : 0xd07cff, transparent: true, opacity: 0.9 }));
  ring.position.set(x, H(x, z) + 0.3, z); battle.add(ring); fxs.push({ m: ring, t: 0, life: 3, r: 0, upd: f => { f.m.material.opacity = 0.35 + 0.5 * Math.abs(Math.sin(f.t * 6)); } });
  if (pods) {
    for (let k = 0; k < Math.min(4, n); k++) { const px = x + (k % 2 - 0.5) * 6, pz = z + ((k >> 1) - 0.5) * 6, fall = 2 + k * 0.18, y0 = H(px, pz);
      const pod = new THREE.Mesh(geo(1.6, 3.2, 1.6), new THREE.MeshBasicMaterial({ color: U ? 0x9aa7ad : 0x9a5cff })); pod.position.set(px, y0 + 90, pz); battle.add(pod);
      fxs.push({ m: pod, t: 0, life: fall, r: 0, upd: (f, u) => { f.m.position.y = y0 + 1.6 + 90 * (1 - u * u); f.m.material.opacity = 1; } });
      timers.push({ t: fall, fn: () => explode(px, pz, 3, U ? 0xffd080 : 0xb080ff) }); }
    timers.push({ t: 2.7, fn: () => rwLand(side, x, z, n) });
  } else {
    const g = U ? buildPelican() : buildPhantom(), from = U ? -HALF - 45 : HALF + 45; g.scale.setScalar(U ? 0.8 : 0.75); shade(g, true); g.position.set(from, 40, z); battle.add(g);
    fxs.push({ m: g, t: 0, life: 6, r: 0, shared: true, upd: f => { const t = f.t, inn = clamp(t / 2.6, 0, 1), out = clamp((t - 3.8) / 2.2, 0, 1), e = 1 - (1 - inn) * (1 - inn), px = from + (x - from) * e + (from - x) * out * out;
      g.position.set(px, H(x, z) + 24 - 15 * e + 20 * out, z); g.rotation.y = Math.atan2((out > 0 ? from - x : x - from), 0); } });
    timers.push({ t: 3.3, fn: () => rwLand(side, x, z, n) });
  }
}
function rwStep(dt) {
  if (!rw || over) return; rw.t -= dt; if (rw.t > 0) return; rw.t = 3.5;
  {   // nobody has fallen for a while: they are trading shots into walls, so the lances push right up to your people
    const dead = regs.reduce((n, r) => n + (r.deaths || 0), 0); if (dead !== rw.dead) { rw.dead = dead; rw.deadT = simT; } rw.stall = simT - (rw.deadT || 0) > 18;
    if (rw.stall) { const us = regs.filter(r => r.side === 'U' && !r.gone && !r.struct && r.alive.length);
      for (const r of regs) { if (r.side !== 'C' || r.rebel || r.gone || r.struct || !us.length) continue; const e = us.reduce((b, q) => Math.hypot(q.x - r.x, q.z - r.z) < Math.hypot(b.x - r.x, b.z - r.z) ? q : b);
        if (Math.hypot(e.x - r.x, e.z - r.z) > 6) { r.order = { type: 'move', x: e.x, z: e.z }; r.ai.until = simT + 4; } } } }
  if (rw.stall && rw.c === 0 && !rw.pend.C && rwAlive('C') > 0 && rwAlive('C') <= 4) { say('The last of the Covenant are running'); for (const r of regs.slice()) if (r.side === 'C' && !r.rebel && !r.gone && !r.routing && !r.struct && !r.def.veh) startRout(r); }   // no hunting hidden stragglers
  if (rw.c > 0 && rwAlive('C') + rw.pend.C <= RWCAP - 6) { const n = Math.min(6, rw.c); rw.c -= n; rwDrop('C', n); }
  if (rw.u > 0 && rwAlive('U') + rw.pend.U <= RWCAP - 5) { const n = Math.min(5, rw.u); rw.u -= n; rwDrop('U', n); }
  const mine = regs.filter(r => r.side === 'U' && !r.gone && !r.struct);   // the lances left on the field come looking for you
  if (mine.length) for (const r of regs) if (r.side === 'C' && !r.rebel && !r.gone && !r.struct) r.ai.alert = true;
}
function rwSettle(win) {   // what's left of both armies goes back onto the Reach map
  const id = camp.site.area, left = (side, f) => rwLeft(side) + regs.reduce((n, r) => n + (f(r) && !r.gone ? r.alive.length : 0), 0);
  const c = win ? 0 : left('C', r => r.side === 'C' && !r.rebel && !r.boss && !r.struct && !r.def.veh), u = left('U', r => r.rwAlly);
  const lostC = Math.max(0, rw.c0 - c), lostU = Math.max(0, rw.u0 - u); rw = null;
  rHurt(id, 'C', win ? 1e6 : lostC); rHurt(id, 'U', lostU);
}
function misSetup() {
  const mk = (key, x, z, n, o) => makeReg(key, x, z, n || o ? Object.assign({}, DEFS[key], n ? { n, mLoss: 130 / n } : {}, o || {}) : undefined);
  if (mis.type === 'clash') {   // the simple mode: a few squads each side, no base, no buildings
    clashTune(campP + (fleetRes === 'inv' ? 1 : 0) + (soloRun ? 2 : 0));
    const team = (b, roles, nm, x, z) => makeReg(b, x, z, Object.assign({}, DEFS[b], { name: nm, n: roles.length, mLoss: 130 / roles.length, range: Math.round(roles.reduce((a, r) => a + DEFS[r].range, 0) / roles.length) }), roles);
    const nR = camp.roster.length; if (!soloRun) camp.roster.forEach((id, i) => { const q = SQ[id], rg = team(q.b, q.r, q.n, -90 + (i % 2) * 6, (i - (nR - 1) / 2) * 13); rg.ri = i; rg.sqId = id; rg.def0 = rg.def; if (squadGear()[id]) applyGear(rg); rg.vet = (camp.vet || [])[i] || 0; const rk = vetRank(rg.vet); if (rk && rg.flagG) { rg.rank = rk; setChev(rg); } });
    { const tk = 1 + 0.08 * skv('tough'), cd0 = Object.assign({}, DEFS.spartan, { name: 'You (Spartan)', hp: Math.round((soloRun ? 150 : 110) * tk), sh: Math.round((soloRun ? 240 : 170) * tk) }); cd0.dmg = +(cd0.dmg * (1 + 0.06 * skv('sharp'))).toFixed(2); cd0.reload = +(cd0.reload * (1 - 0.08 * skv('hands'))).toFixed(2); cd0.hp += 20 * modLv('plt'); cd0.sh += 25 * modLv('shb'); cd0.dmg = +(cd0.dmg * (1 + 0.1 * modLv('brl'))).toFixed(2); if (modLv('grip')) cd0.reload = +(cd0.reload * 0.8).toFixed(2); if (modLv('mag')) cd0.mag = Math.round(cd0.mag * 1.5); stageBody(cd0); const cm = makeReg('spartan', -98, 0, cd0); { const s0 = cm.soldiers[0], ap = armorPick(); for (const o of applyArmor(s0, cd0.model ? { h: 0, c: 0, s: 0, col: ap.col, gold: 0 } : ap)) shade(o, true); setupLoadout(s0); } cm.cmdr = true; cm.name = 'Commander'; skInit(cm); VW.cmdr = cm; VW.v = 'top'; VW.vb = 0; VW.goal = null; }
    cam.x = -70; cam.z = 0; cam.dist = 95;
    const spots = [[62, -34], [70, 30], [96, 0], [112, -24], [112, 26], [86, -64], [88, 62], [130, 0]], p = campP;
    if (adm.on && adm.mode === 'raid') { raidSetup(); return; }
    const foeR = !adm.on && camp.site && camp.site.foe === 'R';
    const waves = !adm.on && camp.site && camp.site.kind === 'reach';
    if (waves) rwStart(camp.site.u, camp.site.c, spots);
    if (!adm.on && camp.site && camp.site.kind === 'sos') for (const z of [-30, 30]) team('marine', Array(4).fill('marine'), 'Allied militia', -38, z);
    if (foeR) for (let i = 0; i < 4 + p; i++) makeReg('rebel', spots[i][0], spots[i][1], Object.assign({}, DEFS.rebel, { name: 'Rebel fighters', n: 5, mLoss: 26, hp: 46 + 6 * p }));
    else if (!waves) for (let i = 0; i < (adm.on ? adm.cov : (camp.site && camp.site.cn) || COVSQ[p]); i++) mixCov(spots[i][0], spots[i][1], 4 + (p > 1 ? 1 : 0), 1 + (p > 0 ? 1 : 0));
    for (let i = 0; i < (foeR ? 0 : adm.on ? adm.wr : 1 + (p >= 2 ? 1 : 0) + (p >= 4 ? 1 : 0)); i++) makeReg('wraith', 122 + i * 6, (i - 1) * 24, Object.assign({}, DEFS.wraith, { name: 'Wraith' }));
    for (const [x, z] of (foeR || (adm.on && !adm.reb) || (!adm.on && camp.site && camp.site.kind === 'reach') ? [] : [[8, -40], [-6, 44]])) { const r = makeReg('rebel', x, z); r.rebel = true; r.ai.cmd = true; r.ai.alert = true; r.name = 'Rebels'; }
  } else deploySquads();
  if (mis.type === 'clash') { /* nothing else */ } else if (mis.type === 'rescue') {
    const post = POSTS.find(q => q.name === 'Rock ring W');
    for (const [x, z, nm] of [[-50, 38, 'Allied Marines A'], [-46, 43, 'Allied Marines B']]) {
      const a = mk('marine', x, z, 0, { name: nm, hp: 65 }); a.morale = 55; mis.allies.push(a); if (post) occupyPost(a, post);
    }
    mixCov(-16, 24, 5, 2); mixCov(-20, 60, 5, 2); mixCov(-12, 42, 5, 2); mk('wraith', -4, 40, 0, { dmg: 20, cd: 6 });
  } else {
    mixCov(85, -20, 4, 1); mixCov(85, 20, 4, 1); mixCov(98, 0, 2, 2);
    mis.marks = [mk('wraith', 112, -32, 0, { dmg: 45, hp: 300 }), mk('wraith', 112, 32, 0, { dmg: 45, hp: 300 })]; mis.mk = markRegs(mis.marks);
  }
}
// ---------------------------------------------------------------- battle setup: place your squads, then Begin
let deploy = null;
const depSquads = () => regs.filter(r => r.side === 'U' && !r.struct && !r.bgun && !r.gone && !r.ally && !(mis && mis.allies.includes(r)));
function depPlace(r, x, z) {   // move a whole squad and stand its soldiers in formation there
  if (!r.def.veh && !r.def.fly) { if (!navReady) buildNav(); if (nblocked(navI, x, z)) { const c = nearestFree(navI, x, z); if (c >= 0) { x = (c % NN) * NC + NC / 2 - HALF; z = ((c / NN) | 0) * NC + NC / 2 - HALF; } } }
  r.x = x; r.z = z; r.order = null; r.q = []; layout(r);
  for (const s of r.alive) {
    let px = r.alive.length > 1 ? s.slotX : x, pz = r.alive.length > 1 ? s.slotZ : z;
    for (const o of OBS) { if (!o.solid || o.water) continue; const dx = px - o.x, dz = pz - o.z, d = Math.hypot(dx, dz), m = o.r + 0.8; if (d < m) { px = o.x + (d > 0.01 ? dx / d : -1) * m; pz = o.z + (d > 0.01 ? dz / d : 0) * m; } }
    s.x = s.slotX = s.px = px; s.z = s.slotZ = s.pz = pz; s.ang = r.facing; s.vx = s.vz = 0;
    s.g.position.set(px, H(px, pz) + (s.def.fly ? 9 : 0), pz); s.g.rotation.y = r.facing;
  }
}
function depZone(z0, col) {   // a tinted rectangle that follows the ground
  const gr = new THREE.Group();
  try {
    const w = z0.x1 - z0.x0, h = z0.z1 - z0.z0, strip = (x, z, sx, sz, op) => {
      const geom = new THREE.PlaneGeometry(sx, sz, Math.ceil(sx / 4), Math.ceil(sz / 4)); geom.rotateX(-Math.PI / 2); const p = geom.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i) + x, p.getZ(i) + z) + (op > 0.5 ? 0.7 : 0.5));
      const m = new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, 0, z); m.renderOrder = 5; gr.add(m);
    };
    const cx = (z0.x0 + z0.x1) / 2, cz = (z0.z0 + z0.z1) / 2;
    strip(cx, cz, w, h, 0.14); strip(cx, z0.z0, w, 0.9, 0.85); strip(cx, z0.z1, w, 0.9, 0.85); strip(z0.x0, cz, 0.9, h, 0.85); strip(z0.x1, cz, 0.9, h, 0.85);
  } catch (e) {}
  battle.add(gr); return gr;
}
function deployBegin() {
  if (tut) return; const rs = depSquads(); if (!rs.length) return;
  const foes = regs.filter(r => r.side === 'C' && !r.struct && !r.gone && !r.rebel);
  const ux = rs.reduce((a, r) => a + r.x, 0) / rs.length, uz = rs.reduce((a, r) => a + r.z, 0) / rs.length;
  const east = foes.filter(r => r.x > ux), ex0 = east.length ? Math.min(...east.map(r => r.x)) : HALF;
  const mine = { x0: clamp(Math.min(ux - 24, ...rs.map(r => r.x - 4)), -HALF + 4, HALF - 20), x1: clamp(Math.min(ux + 36, ex0 - 30), ux + 8, HALF - 4), z0: clamp(Math.min(uz - 46, ...rs.map(r => r.z - 6)), -HALF + 4, HALF - 4), z1: clamp(Math.max(uz + 46, ...rs.map(r => r.z + 6)), -HALF + 4, HALF - 4) };
  for (const r of regs) if (!r.struct && !r.gone) depPlace(r, r.x, r.z);
  setView('top');
  deploy = { zone: mine, pick: rs[0], meshes: [depZone(mine, 0x4fd0ff)], home: rs.map(r => [r, r.x, r.z, r.facing, !!r.wide]), view: { x: ux + 24, z: uz } };
  if (foes.length) deploy.meshes.push(depZone({ x0: Math.min(...foes.map(r => r.x)) - 8, x1: Math.min(HALF - 2, Math.max(...foes.map(r => r.x)) + 8), z0: Math.max(-HALF + 2, Math.min(...foes.map(r => r.z)) - 10), z1: Math.min(HALF - 2, Math.max(...foes.map(r => r.z)) + 10) }, 0xff5a7a));
  const gap = ex0 < HALF ? ex0 - ux : 100;   // frame your line at the bottom and the enemy front at the top
  VW.goal = null; cam.x = ux + gap * 0.44; cam.z = uz; cam.yaw = -Math.PI / 2; cam.pitch = 1.25; cam.dist = clamp(gap * 1.7, 110, 270);
  paused = true; if (shroudMesh) shroudMesh.visible = false;
  if (scene.fog) { const f = scene.fog; deploy.fog = [f.near, f.far, f.density]; const k = cam.dist / 80; if (f.near !== undefined) { f.near *= k; f.far *= k; } if (f.density !== undefined) f.density /= k; }   // push the haze back for the high view
  document.body.classList.add('deploying'); updateDetection(); updateVision(); depUI(); refreshButtons();
}
function depSay(t) { const el = $('depMsg'); if (el) el.textContent = t; }
function depUI() {
  let el = $('depl');
  if (!el) {
    const st = document.createElement('style'); st.textContent = 'body.deploying > *:not(canvas):not(#depl){visibility:hidden!important}#depl button{font:600 15px system-ui,sans-serif;color:#fff;background:#0b1220ee;border:2px solid #4a5a7a;border-radius:10px;padding:8px 14px;min-height:46px;pointer-events:auto}#depl button.on{border-color:#6bff9a;background:#1d4a44}#depl .row{display:flex;gap:8px;flex-wrap:wrap}';
    document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'depl'; el.style.cssText = 'position:fixed;inset:0;z-index:9000;pointer-events:none;color:#fff;font:600 15px system-ui,sans-serif;text-shadow:0 1px 3px #000';
    el.innerHTML = '<div style="position:absolute;top:12px;left:0;right:0;text-align:center;font-size:20px">DEPLOY YOUR ARMY<div id="depMsg" style="font-size:13px;font-weight:500"></div></div>' +
      '<div style="position:absolute;left:14px;bottom:14px;right:190px;display:flex;flex-direction:column;gap:8px"><div class="row"><button data-dp="line">Line</button><button data-dp="spread">Spread</button><button data-dp="turn">Turn</button><button data-dp="reset">Reset</button></div><div class="row" id="depCards"></div></div>' +
      '<button id="depGo" style="position:absolute;right:14px;bottom:14px;background:#1d7a52;border-color:#6bff9a;font-size:24px;padding:20px 40px">BEGIN</button>';
    document.body.appendChild(el);
    el.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => depAct(b.dataset.dp));
    $('depGo').onclick = deployEnd;
  }
  el.style.display = 'block'; depCards(); depSay('Tap a squad, then tap inside the blue zone to place it');
}
function depCards() {
  const box = $('depCards'); box.innerHTML = ''; sel = deploy.pick ? [deploy.pick] : [];
  for (const r of depSquads()) { const b = document.createElement('button'); b.textContent = r.cmdr ? r.def.name : r.def.name + ' \u00b7 ' + r.alive.length; if (r === deploy.pick) b.className = 'on'; b.onclick = () => { deploy.pick = r; depCards(); }; box.appendChild(b); }
}
function depAct(a) {
  const d = deploy, r = d.pick, z = d.zone;
  if (a === 'reset') { for (const [q, x, zz, f, w] of d.home) { q.facing = f; q.wide = w; depPlace(q, x, zz); } depSay('Back to the starting positions'); }
  else if (a === 'line') {   // every squad side by side in one battle line, facing the enemy
    const rs = depSquads().slice().sort((p, q) => p.z - q.z), gap = Math.min(13, (z.z1 - z.z0 - 8) / Math.max(1, rs.length - 1)), cz = (z.z0 + z.z1) / 2, x = r ? r.x : (z.x0 + z.x1) / 2;
    rs.forEach((q, i) => { q.facing = Math.PI / 2; depPlace(q, x, cz + (i - (rs.length - 1) / 2) * gap); }); depSay('Battle line formed');
  }
  else if (r && a === 'spread') { r.wide = !r.wide; depPlace(r, r.x, r.z); depSay(r.wide ? 'Spread out' : 'Tight formation'); }
  else if (r && a === 'turn') { r.facing += Math.PI / 4; depPlace(r, r.x, r.z); depSay('Turned'); }
  updateDetection(); updateVision();
}
function depTap(p) {
  const z = deploy.zone; let near = null, nd = 5;
  for (const r of depSquads()) for (const s of r.alive) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < nd) { nd = d; near = r; } }
  if (near && near !== deploy.pick) { deploy.pick = near; depCards(); return; }
  if (!deploy.pick) return;
  if (p.x < z.x0 || p.x > z.x1 || p.z < z.z0 || p.z > z.z1) { depSay('Place your squads inside the blue zone'); return; }
  depPlace(deploy.pick, p.x, p.z); updateDetection(); updateVision(); depSay(deploy.pick.def.name + ' placed');
}
function deployClear() {
  if (!deploy) return; if (scene.fog && deploy.fog) [scene.fog.near, scene.fog.far, scene.fog.density] = deploy.fog; for (const m of deploy.meshes) if (battle) battle.remove(m); deploy = null; sel = [];
  document.body.classList.remove('deploying'); if (shroudMesh) shroudMesh.visible = true; const el = $('depl'); if (el) el.style.display = 'none';
}
function deployEnd() {   // Begin: start the clock and drop into your Spartan
  if (!deploy) return; const v = deploy.view; deployClear();
  cam.x = v.x; cam.z = v.z; cam.dist = 85; cam.pitch = 0.95; cam.yaw = -Math.PI / 2;
  for (const r of regs) if (r.side === 'U') r.order = null;
  paused = false; if (cmdrSoldier()) setView('fp'); refreshButtons();
}
// ---------------------------------------------------------------- Pelican start (switched off for now, kept for later): your squads are flown in and unloaded, then you get control
let intro = null;
function introBegin() {
  if (tut) return;
  const rs = regs.filter(r => r.side === 'U' && !(mis && mis.allies.includes(r))); if (!rs.length) return;
  const groups = []; for (let i = 0; i < rs.length; i += 2) groups.push(rs.slice(i, i + 2));
  intro = { t: 0, pels: groups.map((g, i) => {
    const tx = g.reduce((a, r) => a + r.x, 0) / g.length, tz = g.reduce((a, r) => a + r.z, 0) / g.length, pg = buildPelican(); shade(pg, true); battle.add(pg);
    return { g: pg, regs: g, tx, tz, x: -190, z: tz - 30, y: 26, st: 'wait', w: i * 0.9, t: 0, hdg: Math.PI / 2, did: false };
  }) };
  intro.cam = { x: cam.x, z: cam.z, dist: cam.dist }; cam.x = -78; cam.z = 0; cam.dist = 105;
  for (const r of rs) { r.aboard = true; for (const q of r.soldiers) q.g.visible = false; }
  const sk = $('skipIntro'); if (sk) sk.style.display = 'block';
}
function introDrop(pl) {
  if (pl.did) return; pl.did = true;
  for (const r of pl.regs) { r.aboard = false; for (const q of r.soldiers) q.g.visible = true; }
  explode(pl.tx, pl.tz, 3, 0xc8b890); updateVision();
}
function introEnd() {
  for (const pl of intro.pels) { introDrop(pl); battle.remove(pl.g); }
  Object.assign(cam, intro.cam); intro = null; const sk = $('skipIntro'); if (sk) sk.style.display = 'none';
}
function introStep(dt) {
  intro.t += dt; let live = 0; const k = Math.min(1, dt * 2.2);
  for (const pl of intro.pels) {
    if (pl.st === 'done') continue; live++;
    if (pl.st === 'wait') { pl.w -= dt; if (pl.w <= 0) pl.st = 'fly'; }
    else if (pl.st === 'fly') {
      const dx = pl.tx - pl.x, dz = pl.tz - pl.z, d = Math.hypot(dx, dz);
      if (d < 2) { pl.st = 'land'; pl.t = 0; } else { const m = Math.min(d, 48 * dt); pl.x += dx / d * m; pl.z += dz / d * m; pl.hdg = turnToward(pl.hdg, Math.atan2(dx, dz), 2 * dt); }
      pl.y += ((d < 30 ? 7 : 24) - pl.y) * k;
    } else if (pl.st === 'land') { pl.t += dt; pl.y += (7 - pl.y) * k; if (pl.t > 1.4) introDrop(pl); if (pl.t > 2.8) pl.st = 'leave'; }
    else if (pl.st === 'leave') { pl.y += (26 - pl.y) * k; pl.x -= 45 * dt; pl.hdg = turnToward(pl.hdg, -Math.PI / 2, 2 * dt); if (pl.x < -200) { pl.st = 'done'; pl.g.visible = false; } }
    pl.g.position.set(pl.x, H(pl.x, pl.z) + pl.y + Math.sin(intro.t * 2) * 0.3, pl.z); pl.g.rotation.y = pl.hdg; pl.g.rotation.x = pl.st === 'fly' ? 0.07 : 0;
  }
  updateFx(dt); if (!live) introEnd();
}
// ---------------------------------------------------------------- Task Force Hammer: an allied AI commander with its own squads and plans
let cmd = null;
const CMD_MAPS = ['zeta', 'ruins', 'river'];
function initCmd() {
  cmd = null; if (tut || !CMD_MAPS.includes(LO.mission)) return;
  const mk = (key, x, z, name) => { const q = makeReg(key, x, z, Object.assign({}, DEFS[key], { name: 'Allied ' + name })); q.ally = true; q.bn = name; q.facing = Math.PI / 2; return q; };
  cmd = { t: 4, units: [mk('marine', -96, -62, 'Hammer-1'), mk('marine', -96, 62, 'Hammer-2'), mk('hog', -92, -88, 'Hammer Hogs')], ev: {}, last: '' };
  setTimeout(() => say('Task Force Hammer is deploying on your flanks'), 600);
}
function radio(t) { if (t !== cmd.last) { cmd.last = t; say('Hammer: ' + t); } }
function cmdStep(dt) {
  if (!cmd) return; cmd.t -= dt; if (cmd.t > 0) return; cmd.t = 2;
  const cov = regs.filter(q => q.side === 'C' && !q.rebel && !q.gone && !q.routing), seen = q => q.spotU || Math.hypot(q.x, q.z) < 0;
  const mine = regs.filter(q => q.side === 'U' && !q.ally && !q.gone);
  const trouble = mine.find(q => !q.def.veh && (q.alive.length < q.def.n * 0.5 || q.routing) && cov.some(c => Math.hypot(c.x - q.x, c.z - q.z) < 45));
  const taken = new Set();
  cmd.units.forEach((u, i) => {
    if (u.gone || u.routing) return;
    const c = u.cm || (u.cm = {});
    const near = cov.filter(e => Math.hypot(e.x - u.x, e.z - u.z) < 55 && (e.spotU || Math.hypot(e.x - u.x, e.z - u.z) < 34));
    if (u.def.veh) {   // Hogs: hunt vehicles and weak squads that are known, otherwise shadow your front line
      const tgt = cov.filter(e => e.spotU && Math.hypot(e.x - u.x, e.z - u.z) < 110).sort((a, b) => (b.def.veh ? 1 : 0) - (a.def.veh ? 1 : 0) || Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z))[0];
      if (tgt) { if (!u.order || u.order.target !== tgt) { u.order = { type: 'attack', target: tgt }; radio('Hogs engaging ' + tgt.def.name.toLowerCase()); } }
      else if (mine.length && (!u.order || simT - (c.t || 0) > 12)) { const f = mine.reduce((a, b) => b.x > a.x ? b : a); c.t = simT; u.order = { type: 'move', x: clamp(f.x - 8, -HALF + 6, HALF - 6), z: clamp(f.z + (i % 2 ? 22 : -22), -HALF + 6, HALF - 6) }; }
      return;
    }
    if (trouble && i === 1 && c.k !== 'help') { c.k = 'help'; u.postTo = null; u.order = { type: 'move', x: trouble.x, z: trouble.z }; radio('moving to cover ' + trouble.def.name.split(' ')[0]); return; }
    if (c.k === 'help' && !trouble) { c.k = null; u.order = null; }
    if (c.k === 'help') { const e = near[0]; if (e) u.order = { type: 'attack', target: e }; return; }
    if (near.length && u.order && u.order.type !== 'attack') { u.order = { type: 'attack', target: near.sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z))[0] }; u.postTo = null; c.k = 'fight'; return; }
    if (c.k === 'fight' && !near.length) { c.k = null; u.order = null; }
    c.done = c.done || new Set();
    if (c.k === 'post' && c.post && c.post.occ !== 'U' && c.post.occ !== 'both') { taken.add(c.post); return; }   // still heading there
    if (c.k === 'post' && c.post) { c.held = (c.held || 0) + 2; if (c.held < 25) { taken.add(c.post); return; } c.done.add(c.post); c.k = null; c.held = 0; radio(u.bn + ' pushing on'); }   // held it long enough: move on
    // pick a position: nearest one that nobody on our side holds or is heading for
    let best = null, bd = 1e9; const fx = mine.length ? Math.max(...mine.map(m => m.x)) + 30 : -60;   // never run far ahead of your own front line
    for (const p of POSTS) { if (!p.slots.length || p.bld || p.x > fx || taken.has(p) || c.done.has(p) || p.occ === 'U' || mine.some(m => m.postTo === p || m.fort === p) || cmd.units.some(o => o !== u && o.cm && o.cm.post === p)) continue; const dd = Math.hypot(p.x - u.x, p.z - u.z) - p.x * 0.6; if (dd < bd) { bd = dd; best = p; } }
    if (best) { c.k = 'post'; c.post = best; taken.add(best); if (best.occ === 'C') { const e = cov.sort((a, b) => Math.hypot(a.x - best.x, a.z - best.z) - Math.hypot(b.x - best.x, b.z - best.z))[0]; if (e) u.order = { type: 'attack', target: e }; } else occupyPost(u, best); radio(u.bn + ' moving on ' + best.name); }
  });
  // mid-battle moments, triggered by your secure objective
  const hold = objs && objs.main.find(m => m.k === 'hold');
  if (hold && hold.done && !cmd.ev.reinf) {
    cmd.ev.reinf = simT; const p = POSTS.find(q => q.name === hold.post) || { x: 20, z: 0 };
    const q = makeReg('marine', -HALF + 10, 0, Object.assign({}, DEFS.marine, { name: 'Allied Hammer-3' })); q.ally = true; q.bn = 'Hammer-3'; q.facing = Math.PI / 2; cmd.units.push(q); occupyPost(q, POSTS.find(x => x.slots.length && x.x < p.x + 5 && x.occ !== 'C') || POSTS[0]);
    say('Hammer-3 inbound: reinforcements are on the way');
    timers.push({ t: 14, fn: () => {
      const a = mixCov(HALF - 12, p.z - 20, 5, 1, 'Covenant Counter-attack'), b = mixCov(HALF - 8, p.z + 10, 3, 2, 'Covenant Counter-attack');
      for (const g of [a, b]) { g.ai.alert = true; g.order = { type: 'move', x: p.x, z: p.z }; g.ai.until = simT + 20; }
      say('Contact! A Covenant counter-attack is hitting ' + hold.post); if (objs) objs.cv.push(...[a, b].filter(g => g.def.veh));
    } });
  }
}
// ---------------------------------------------------------------- objectives: milestones, bonus goals and a star rating
const OBJ = {
  clash: { main: [{ k: 'win', t: 'Destroy the Covenant' }], bonus: [{ k: 'nolost', v: 10, t: 'Lose no more than 10 soldiers' }, { k: 'fast', v: 600, t: 'Win in under 10 minutes' }, { k: 'norout', t: 'No squad routs' }] },
  zeta: { main: [{ k: 'hold', opt: 1, t: 'Secure the east pass trench', post: 'Pass trench E', secs: 30 }, { k: 'camp', opt: 1, t: 'Destroy the Covenant stronghold (east): generator, then drop pad' }, { k: 'saved', opt: 1, t: 'Rescue the stranded Marines (north-east)' }, { k: 'win', t: 'Break the Covenant assault' }],
    bonus: [{ k: 'nolost', v: 8, t: 'Lose no more than 8 soldiers' }, { k: 'fast', v: 480, t: 'Win in under 8 minutes' }, { k: 'norout', t: 'No squad routs' }] },
  highland: { main: [{ k: 'camp', opt: 1, t: 'Destroy the Covenant strongholds: generator, then drop pad' }, { k: 'win', t: 'Take the Covenant strongholds' }],
    bonus: [{ k: 'nolost', v: 40, t: 'Lose no more than 40 soldiers' }, { k: 'fast', v: 1500, t: 'Win in under 25 minutes' }, { k: 'norout', t: 'No squad routs' }] },
  castle: { main: [{ k: 'camp', opt: 1, t: 'Destroy the Covenant stronghold: generator, then drop pad' }, { k: 'win', t: 'Take the Covenant stronghold' }],
    bonus: [{ k: 'nolost', v: 40, t: 'Lose no more than 40 soldiers' }, { k: 'fast', v: 1500, t: 'Win in under 25 minutes' }, { k: 'norout', t: 'No squad routs' }] },
  ruins: { main: [{ k: 'hold', opt: 1, t: 'Secure the eastern ruins', post: 'Ruins E', secs: 30 }, { k: 'win', t: 'Clear the town of Covenant' }],
    bonus: [{ k: 'nolost', v: 8, t: 'Lose no more than 8 soldiers' }, { k: 'fast', v: 360, t: 'Win in under 6 minutes' }, { k: 'norout', t: 'No squad routs' }] },
  river: { main: [{ k: 'hold', opt: 1, t: 'Secure the east bridge', post: 'Bridge E', secs: 30 }, { k: 'win', t: 'Break the Covenant line' }],
    bonus: [{ k: 'nolost', v: 10, t: 'Lose no more than 10 soldiers' }, { k: 'fast', v: 360, t: 'Win in under 6 minutes' }, { k: 'veh', t: 'Destroy or capture the Wraith' }] },
  rescue: { main: [{ k: 'reach', t: 'Reach the besieged Marines' }, { k: 'win', t: 'Break the siege' }],
    bonus: [{ k: 'allies', t: 'Save every allied Marine' }, { k: 'fast', v: 240, t: 'Win in under 4 minutes' }, { k: 'norout', t: 'No squad routs' }] },
  hunt: { main: [{ k: 'mark', i: 0, t: 'Destroy the first Wraith' }, { k: 'mark', i: 1, t: 'Destroy the second Wraith' }],
    bonus: [{ k: 'nolost', v: 8, t: 'Lose no more than 8 soldiers' }, { k: 'fast', v: 300, t: 'Win in under 5 minutes' }, { k: 'noveh', t: 'Lose no vehicles' }] }
};
let objs = null;
function initObjs() {
  const d = OBJ[LO.mission]; if (!d) { objs = null; return; }
  objs = { id: LO.mission, main: d.main.map(o => Object.assign({ done: false, p: 0 }, o)), bonus: d.bonus.map(o => Object.assign({ failed: false, done: false }, o)), routed: false, vehLost: false, rt: 0,
    cv: regs.filter(q => q.side === 'C' && q.def.veh), allyN: mis && mis.allies ? mis.allies.reduce((n, q) => n + q.def.n, 0) : 0 };
}
function bonusState(b, win) {   // true = achieved, false = failed, null = still open
  const o = objs;
  if (b.k === 'nolost') return stats.U > b.v ? false : win ? true : null;
  if (b.k === 'fast') return simT > b.v ? false : win ? true : null;
  if (b.k === 'norout') return o.routed ? false : win ? true : null;
  if (b.k === 'noveh') return o.vehLost ? false : win ? true : null;
  if (b.k === 'veh') return o.cv.every(q => q.gone || q.side === 'U') ? true : null;
  if (b.k === 'allies') { const a = mis && mis.allies ? mis.allies.reduce((n, q) => n + q.alive.length, 0) : 0; return a < o.allyN ? false : win ? true : null; }
  return null;
}
function objStep(dt) {
  const o = objs; if (!o) return;
  for (const m of o.main) {
    if (m.done) continue;
    if (m.k === 'hold') { const p = POSTS.find(q => q.name === m.post); if (p && p.occ === 'U') m.p += dt; if (m.p >= m.secs) { m.done = true; say('Objective complete: ' + m.t); } }
    else if (m.k === 'reach') { if (mis && mis.allies.some(a => !a.gone && army.U.some(s => s.reg.side === 'U' && !mis.allies.includes(s.reg) && Math.hypot(s.x - a.x, s.z - a.z) < 24))) { m.done = true; say('Objective complete: ' + m.t); } }
    else if (m.k === 'mark') { if (mis && deadReg(mis.marks[m.i])) { m.done = true; say('Objective complete: ' + m.t); } }
  }
  o.rt -= dt; if (o.rt > 0) return; o.rt = 0.5;
  for (const b of o.bonus) { if (b.failed || b.done) continue; const st = bonusState(b, false); if (st === false) b.failed = true; else if (st === true) { b.done = true; say('Bonus complete: ' + b.t); } }
  const mk = (done, failed, txt, extra) => '<div style="color:' + (done ? '#6bff9a' : failed ? '#ff8a8a' : '#e6f4ff') + (failed ? ';text-decoration:line-through;opacity:.7' : '') + '">' + (done ? '&#10004; ' : failed ? '&#10008; ' : '&#9744; ') + txt + (extra || '') + '</div>';
  let h = '<b>' + (MISSIONS.find(x => x.id === o.id) || {}).name + '</b>';
  for (const m of o.main) h += mk(m.done, false, !adm.on && camp.site && camp.site.foe === 'R' ? m.t.replace('the Covenant', 'the rebels') : m.t, m.k === 'hold' && !m.done ? ' <small>(' + Math.floor(m.p) + '/' + m.secs + 's)</small>' : m.k === 'win' ? ' <small>(' + regs.filter(q => q.side === 'C' && !q.rebel && !deadReg(q) && !q.routing).length + ' squads left)</small>' : '');
  h += '<div style="margin-top:4px;opacity:.75;font-size:11px;letter-spacing:.08em">BONUS</div>';
  for (const b of o.bonus) h += mk(b.done, b.failed, b.t, b.k === 'nolost' && !b.failed ? ' <small>(' + stats.U + '/' + b.v + ')</small>' : b.k === 'fast' && !b.failed ? ' <small>(' + Math.max(0, Math.ceil(b.v - simT)) + 's)</small>' : '');
  if (base && base.skirm && !base.guideDone) {   // a short getting-started list that ticks itself off, then goes away
    const has = t => base.blds.some(b => !b.dead && b.type === t), st = [[has('depot'), 'Build a Supply depot'], [base.blds.some(b => b.type === 'barracks' && b.done && !b.dead), 'Build a Barracks'], [!!base.trained, 'Train a Marine squad'], [!!base.didDig, 'Build a sandbag line (select troops, Sandbags)'], [has('auto'), 'Place an Auto turret'], [NODES.some(n => !n.home && !n.castle && n.owner === 'U'), 'Capture a supply node']];
    if (st.every(x => x[0])) base.guideDone = true; else { let g = '<b>Getting started</b>'; for (const [d, t] of st) g += mk(d, false, t, ''); h = g + '<div style="height:6px"></div>' + h; }
  }
  $('obj').innerHTML = h;
}
function objResult(win, m) {
  const o = objs, out = { items: [], xp: 0, cr: 0, stars: 0 }; if (!o) return out;
  for (const mm of o.main) if (mm.k === 'win' || mm.k === 'reach' || mm.k === 'mark') { if (win) mm.done = true; }
  let n = 0, got = 0;
  for (const mm of o.main) if (mm.opt) { n++; if (mm.done) got++; out.items.push([mm.t, mm.done]); }
  for (const b of o.bonus) { n++; const st = win ? bonusState(b, true) === true || b.done : false; if (st) got++; out.items.push([b.t, st]); }
  if (win) { out.xp = got * 25; out.cr = got * 60; out.stars = 1 + (got >= Math.ceil(n / 2) ? 1 : 0) + (got === n ? 1 : 0); }
  out.got = got; out.n = n; return out;
}
function misStep(dt) {
  mis.marks.forEach((r, i) => { const m = mis.mk[i]; m.visible = !deadReg(r); m.position.set(r.x, H(r.x, r.z) + 8 + Math.sin(simT * 3) * 0.5, r.z); m.rotation.y = simT * 2; });
}
function pelicanDrop(p) {
  const pl = tut.pel;
  if (tut.left <= 0) { say('No more Marines to drop'); return false; }
  if (pl.st !== 'idle') { say('Pelican is busy'); return false; }
  pl.tx = clamp(p.x, -HALF + 8, -6); pl.tz = clamp(p.z, -HALF + 8, HALF - 8); pl.st = 'fly'; pl.did = false; tut.left--;
  const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6bff9a, transparent: true, opacity: 0.9 }));
  ring.position.set(pl.tx, H(pl.tx, pl.tz) + 0.3, pl.tz); battle.add(ring);
  fxs.push({ m: ring, t: 0, life: 12, r: 0, upd: (f, u) => { f.m.material.opacity = tut.pel.did ? 0 : 0.35 + 0.5 * Math.abs(Math.sin(f.t * 5)); } });
  return true;
}
function tutStep(dt) {
  const pl = tut.pel, k = Math.min(1, dt * 2.2); ship.pods = tut.left; ship.pod = 0;
  if (pl.st === 'fly') {
    const dx = pl.tx - pl.x, dz = pl.tz - pl.z, d = Math.hypot(dx, dz);
    if (d < 2) { pl.st = 'land'; pl.t = 0; }
    else { const m = Math.min(d, 42 * dt); pl.x += dx / d * m; pl.z += dz / d * m; pl.hdg = turnToward(pl.hdg, Math.atan2(dx, dz), 2 * dt); }
    pl.y += (24 - pl.y) * k;
  } else if (pl.st === 'land') {
    pl.t += dt; pl.y += (7 - pl.y) * k;
    if (pl.t > 1.8 && !pl.did) {
      pl.did = true;
      const d = Object.assign({}, DEFS.marine, { name: 'Marines ' + 'ABC'[tut.dropped], mLoss: 130 / 6 }); tut.dropped++;
      makeReg('marine', pl.x, pl.z, d); explode(pl.x, pl.z, 3, 0xc8b890); buildCards();
    }
    if (pl.t > 3.4) { pl.st = 'climb'; }
  } else if (pl.st === 'climb') { pl.y += (24 - pl.y) * k; if (pl.y > 22) pl.st = 'idle'; }
  pl.g.position.set(pl.x, H(pl.x, pl.z) + pl.y + Math.sin(simT * 2) * 0.3, pl.z);
  pl.g.rotation.y = pl.hdg; pl.g.rotation.x = pl.st === 'fly' ? 0.07 : 0;
  tut.marks.forEach((r, i) => { const m = tut.mk[i]; m.visible = !deadReg(r); m.position.set(r.x, H(r.x, r.z) + (r.def.veh ? 8 : 6.5) + Math.sin(simT * 3) * 0.5, r.z); m.rotation.y = simT * 2; });
  tut.objT -= dt; if (tut.objT > 0) return; tut.objT = 0.4;
  const left = tut.marks.filter(r => !deadReg(r)).length, od = tut.odst && !deadReg(tut.odst) ? 'ODST alive' : 'ODST lost';
  $('obj').innerHTML = '<b>First Drop</b><br>' + (tut.left > 0
    ? 'Tap <b>Pelican Drop</b>, then tap the ground near the ODST team to land Marines there. Squads left: ' + tut.left + '.'
    : 'Tap a Marine squad, then tap the ground to move or tap an enemy to attack. Destroy the <span style="color:#ff6a6a">marked</span> Elites and Wraith: ' + left + ' left.') + '<br><small style="opacity:.8">' + od + '</small>';
}

// ---------------------------------------------------------------- formation
function postedIndex(reg) { const q = reg.fort; let k = 0; for (const r of regs) { if (r === reg) break; if (!r.gone && r.fort === q && r.posted) k++; } return k; }
function coverSpots(reg, R = 17) {   // places close by where a rifleman can crouch behind something solid, away from the threat
  const f = reg.facing, fx = Math.sin(f), fz = Math.cos(f), out = [];
  for (const o of OBS) {
    if (!o.solid || o.cliff || o.tree || o.water || o.h - H(o.x, o.z) < 0.8) continue;
    if ((o.x - reg.x) ** 2 + (o.z - reg.z) ** 2 > R * R) continue;
    const x = o.x - fx * (o.r + 1.2), z = o.z - fz * (o.r + 1.2);
    let ok = true;
    for (const q of OBS) { if (q.solid && !q.water && Math.hypot(q.x - x, q.z - z) < q.r + 0.7 && q.h - H(q.x, q.z) > 0.5) { ok = false; break; } }
    if (!ok) continue;
    for (const p of out) if (Math.hypot(p[0] - x, p[1] - z) < 1.9) { ok = false; break; }
    if (ok) out.push([x, z]);
  }
  return out;
}
function layout(reg) {
  const al = reg.alive, n = al.length; if (!n) return;
  if (reg.struct) { for (const q of al) { q.slotX = reg.x; q.slotZ = reg.z; q.cov = false; } return; }   // buildings never take cover or form up: the slot is their own spot
  if (reg.posted && reg.fort && reg.fort.slots.length) {   // behind the cover, one soldier per slot
    if (reg.fort.bk) { bunkAssign(reg, reg.fort); return; }
    const q = reg.fort, k = postedIndex(reg);
    for (let i = 0; i < n; i++) { const pt = q.slots[(k * 6 + i) % q.slots.length]; al[i].slotX = pt[0]; al[i].slotZ = pt[1]; al[i].cov = false; }
    return;
  }
  const d = reg.def, f = reg.facing, fx = Math.sin(f), fz = Math.cos(f), rx = Math.cos(f), rz = -Math.sin(f);
  if (d.veh || d.melee) {   // vehicles and sword units keep a block
    const cols = clamp(Math.ceil(Math.sqrt(n * (reg.wide ? 3 : 1))), 1, n), rows = Math.ceil(n / cols), sp = d.sp * (reg.wide ? 1.15 : 1) * (d.melee ? 1.3 : 1);
    for (let i = 0; i < n; i++) {
      const r = (i / cols) | 0, c = i % cols, lx = (c - (cols - 1) / 2) * sp, lz = -(r - (rows - 1) / 2) * sp * 0.9;
      al[i].slotX = reg.x + rx * lx + fx * lz; al[i].slotZ = reg.z + rz * lx + fz * lz; al[i].cov = false;
    }
    return;
  }
  // gun-fight spread: a staggered, open line instead of a block
  const k = reg.wide ? 3.4 : 2.3, cols = clamp(Math.ceil(Math.sqrt(n * (reg.wide ? 3 : 1.8))), 1, n), rows = Math.ceil(n / cols), sp = d.sp * k;
  for (let i = 0; i < n; i++) {
    const r = (i / cols) | 0, c = i % cols, lx = (c - (cols - 1) / 2 + (r % 2 ? 0.5 : 0)) * sp, lz = -(r - (rows - 1) / 2) * sp * 0.65 + (c % 2 ? 0.5 : -0.5) * d.sp * 0.8;
    al[i].slotX = reg.x + rx * lx + fx * lz; al[i].slotZ = reg.z + rz * lx + fz * lz; al[i].cov = false;
  }
  if (reg.still && !reg.routing) {   // standing in open ground: each rifleman takes the nearest cover, away from the threat
    if (!reg.cv || reg.cvN !== n || simT - reg.cvT > 3 || Math.abs(reg.cvF - f) > 0.5 || Math.hypot(reg.cvX - reg.x, reg.cvZ - reg.z) > 2.5) {
      const sp2 = coverSpots(reg), used = new Set(); reg.cv = [];
      for (let i = 0; i < n; i++) {
        let bj = -1, bd = 10 * 10;
        for (let j = 0; j < sp2.length; j++) { if (used.has(j)) continue; const q = (sp2[j][0] - al[i].slotX) ** 2 + (sp2[j][1] - al[i].slotZ) ** 2; if (q < bd) { bd = q; bj = j; } }
        if (bj >= 0) used.add(bj); reg.cv.push(bj >= 0 ? sp2[bj] : null);
      }
      reg.cvN = n; reg.cvT = simT; reg.cvF = f; reg.cvX = reg.x; reg.cvZ = reg.z;
    }
    for (let i = 0; i < n; i++) { const c = reg.cv[i]; if (c) { al[i].slotX = c[0]; al[i].slotZ = c[1]; al[i].cov = true; } }
  } else reg.cv = null;
  openSlots(reg);
}
function openSlots(reg) {   // a place in the formation that lands inside a building or rock is pulled back toward the squad's centre
  if (!navReady) buildNav(); if (nblocked(navI, reg.x, reg.z)) return;
  for (const q of reg.alive) { if (q.cov) continue; if (!nblocked(navI, q.slotX, q.slotZ) && !(q.pk < 1)) continue; let k = nblocked(navI, q.slotX, q.slotZ) ? 0.6 : 1; while (k < 1 && k > 0 && nblocked(navI, reg.x + (q.slotX - reg.x) * k, reg.z + (q.slotZ - reg.z) * k)) k -= 0.3; k = Math.max(0, k); q.pk = k = q.pk === undefined ? k : q.pk + clamp(k - q.pk, -0.06, 0.015); q.slotX = reg.x + (q.slotX - reg.x) * k; q.slotZ = reg.z + (q.slotZ - reg.z) * k; }
}
function turnToward(a, b, m) {
  let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  return a + clamp(d, -m, m);
}
function nearestReg(reg, maxD) {
  let best = null, bd = (maxD || 1e9) ** 2;
  for (const r of regs) { if (!hostile(r, reg) || r.gone || r.aboard) continue; const q = (r.x - reg.x) ** 2 + (r.z - reg.z) ** 2; if (q < bd) { bd = q; best = r; } }
  return best;
}
let hasRebels = false, FOE_R = [], FOE_C = [];   // rebels sit in army.C (so sight, drawing and targeting work) but fight everyone
function foeRefresh() { hasRebels = regs.some(r => r.rebel && !r.gone); if (!hasRebels) return; FOE_R = army.U.concat(army.C.filter(q => !q.reg.rebel)); FOE_C = army.U.concat(army.C.filter(q => q.reg.rebel)); }
function enemiesOf(side, reg) { if (!hasRebels) return army[side === 'U' ? 'C' : 'U']; if (side === 'U') return army.C; return reg && reg.rebel ? FOE_R : FOE_C; }
const hostile = (a, b) => a.side !== b.side || !!a.rebel !== !!b.rebel;

// ---------------------------------------------------------------- regiments
function startRout(reg) {
  if (reg.side === 'U' && objs) objs.routed = true;
  reg.routing = true; reg.routT = 14; reg.order = null; reg.flag.material.color.setHex(0x777777);
  sel = sel.filter(r => r !== reg);
  for (const r of regs) if (r.side === reg.side && r !== reg && !r.gone && !r.routing && (r.x - reg.x) ** 2 + (r.z - reg.z) ** 2 < 45 * 45) { r.morale -= 8; }
  regDown(reg);
}
// ---------------------------------------------------------------- Troop Hogs: infantry climb in, ride, and are dropped off
function boardHog(inf, hog) {
  if (hog.cargo && !hog.cargo.gone) { say('That Troop Hog is full'); return; }
  inf.boardT = hog; inf.follow = null; inf.postTo = null; inf.order = null; say(inf.def.name + ' heading for the Troop Hog');
}
function loadIn(r, h) {
  r.boardT = null; r.aboard = true; r.inHog = h; h.cargo = r; r.order = null;
  for (const q of r.soldiers) q.g.visible = false;
  army.U = army.U.filter(x => x.reg !== r); sel = sel.filter(x => x !== r); select(sel); say(r.def.name + ' loaded: drive the Troop Hog, then Unload');
}
function unloadHog(h, hurtF) {
  const r = h.cargo; if (!r) return; h.cargo = null; r.aboard = false; r.inHog = null; r.order = null;
  let i = 0; const n = r.soldiers.filter(q => !q.dead).length || 1;
  for (const q of r.soldiers) { if (q.dead) continue; const a = (i++ / n) * Math.PI * 2; q.x = h.x + Math.cos(a) * 3.2; q.z = h.z + Math.sin(a) * 3.2; q.g.visible = true; if (hurtF) q.hp = Math.max(1, q.hp * hurtF); army.U.push(q); }
  r.x = h.x; r.z = h.z; updateVision();
}
function boardStep(dt) {
  for (const r of regs) {
    if (r.boardT) {
      const h = r.boardT; if (h.gone || h.cargo || r.gone || r.aboard || (r.order && !r.order.bd)) { r.boardT = null; continue; }
      if (Math.hypot(h.x - r.x, h.z - r.z) < 6.5) { loadIn(r, h); continue; }
      r.bt = (r.bt || 0) - dt; if (r.bt <= 0 || !r.order) { r.bt = 0.5; r.order = { type: 'move', x: h.x, z: h.z, bd: true }; }
    }
    if (r.cargo && r.gone) unloadHog(r, 0.6);   // the hog was destroyed: the squad tumbles out hurt
  }
}
function unloadBtn() { for (const q of sel) if (q.cargo) { unloadHog(q); say('Squad unloaded'); } refreshButtons(); }
function regDown(reg) {
  if (reg.side === 'U' && reg.def.veh && !reg.struct && objs) objs.vehLost = true;
  if (reg.downed) return; reg.downed = true;
  sel = sel.filter(r => r !== reg);
  if (reg.key === 'elite') for (const r of regs) if (r.side === reg.side && r.key === 'grunt' && !r.gone) r.morale -= 30;
}
function updateReg(reg, dt) {
  if (reg.gone) return;
  if (reg.aboard) { const h = reg.inHog; if (h) { reg.x = h.x; reg.z = h.z; for (const q of reg.soldiers) { q.x = h.x; q.z = h.z; } } return; }   // riding in a Troop Hog
  const d = reg.def;
  if (reg.struct) { if (reg.fx === undefined) { reg.fx = reg.x; reg.fz = reg.z; } reg.x = reg.fx; reg.z = reg.fz; reg.order = null; reg.routing = false; reg.morale = 100; }   // buildings never move: no orders, no routing, position pinned
  reg.alive = reg.soldiers.filter(s => !s.dead);
  if (reg.cmdr && reg.act) cmdrSkillTick(reg, dt);
  if (!reg.order && reg.q && reg.q.length && !reg.routing) { reg.order = reg.q.shift(); reg.fdir = reg.order.fd; openGoal(reg); }
  if (!reg.alive.length && reg.cmdr && reg.cmDown && !reg.cmOut) { cmdrDownTick(reg, dt); return; }
  if (!reg.alive.length) { reg.gone = true; clearPatrol(reg); regDown(reg); return; }
  if (reg.order && reg.order.type === 'move' && !reg.amEng && !reg.struct && !d.fly) {   // stuck watchdog: no progress for ~6s on a move order -> re-plan, then free the squad and snap the goal to open ground
    reg.wdT = (reg.wdT || 0) + dt;
    if (reg.wdT >= 3) {
      const mv = Math.hypot(reg.x - (reg.wdX === undefined ? reg.x : reg.wdX), reg.z - (reg.wdZ === undefined ? reg.z : reg.wdZ)); reg.wdX = reg.x; reg.wdZ = reg.z; reg.wdT = 0;
      if (mv < 1.5 && Math.hypot(reg.order.x - reg.x, reg.order.z - reg.z) > 6) {
        reg.path = null; reg.wdN = (reg.wdN || 0) + 1;
        if (reg.wdN >= 2) {
          reg.wdN = 0; const g = d.veh ? navV : navI, cell = (c) => [(c % NN) * NC + NC / 2 - HALF, ((c / NN) | 0) * NC + NC / 2 - HALF];
          const c = nearestFree(g, reg.order.x, reg.order.z); if (c >= 0) { const q = cell(c); reg.order.x = q[0]; reg.order.z = q[1]; }
          const f = nearestFree(g, reg.x, reg.z); if (f >= 0) { const q = cell(f); for (const m of reg.alive) { m.x += (q[0] - m.x) * 0.6; m.z += (q[1] - m.z) * 0.6; } }
        }
      } else reg.wdN = 0;
    }
  } else reg.wdT = 0;
  if (reg.patrol) patrolTick(reg, dt); if (reg.follow) followTick(reg, dt); roleTick(reg, dt); if (reg.boardCd > 0) reg.boardCd -= dt; if (reg.jam > 0) reg.jam -= dt; if (reg.board) boardTick(reg, dt);
  reg.abCd = Math.max(0, reg.abCd - dt); if (reg.supp > 0) reg.supp = Math.max(0, reg.supp - 0.5 * dt);
  if (reg.boost > 0) { reg.boost -= dt; if (reg.boost <= 0) { reg.boostMul = 1; reg.crush = false; } }
  if (!reg.routing) {
    if (reg.led) reg.morale = Math.min(100, reg.morale + 2 * dt);
    if (simT - reg.lastCas > 6) reg.morale = Math.min(100, reg.morale + 2 * dt * (reg.side === 'U' && !reg.ally ? 1 + 0.25 * skv('insp') : 1));
    if (reg.morale <= 0) startRout(reg);
  }
  let moving = false, desired = reg.facing;
  if (reg.routing) {
    reg.routT -= dt;
    const e = nearestReg(reg);
    let ax = e ? reg.x - e.x : (reg.side === 'U' ? -1 : 1), az = e ? reg.z - e.z : 0; const l = Math.hypot(ax, az) || 1;
    const st = d.spd * 1.15 * dt; reg.x += ax / l * st; reg.z += az / l * st; desired = Math.atan2(ax, az); moving = true;
    if (reg.routT <= 0 || Math.abs(reg.x) > HALF + 5 || Math.abs(reg.z) > HALF + 5) {
      reg.gone = true;
      for (const s of reg.alive) { battle.remove(s.g); if (s.gDrop) battle.remove(s.gDrop); }
      army[reg.side] = army[reg.side].filter(s => s.reg !== reg);
      return;
    }
  } else {
    if (reg.repo && (reg.order && reg.order.type === 'move' && !reg.postTo)) reg.repo = null;
    const o = reg.repo ? { type: 'move', x: reg.repo.x, z: reg.repo.z, repo: true } : reg.order; let tgtReg = null, dx = 0, dz = 0, stop = 0, go = false;
    if (o && o.type === 'attack') { if (o.target.gone) reg.order = null; else tgtReg = o.target; }
    reg.amEng = false;
    if (o && o.type === 'move' && o.am && !o.repo) { reg.amT = (reg.amT || 0) - dt; if (reg.amT <= 0) { reg.amT = 0.25; let hit = false; const R = d.range * 1.1; for (const e of regs) { if (e.gone || e.struct || e.aboard || !hostile(e, reg)) continue; if (reg.side === 'U' && !(visAt(e.x, e.z) && e.spotU)) continue; if ((e.x - reg.x) ** 2 + (e.z - reg.z) ** 2 < R * R) { hit = true; break; } } reg.amHit = hit; } reg.amEng = reg.amHit; }
    if (o && o.type === 'move' && !reg.amEng) { dx = o.x - reg.x; dz = o.z - reg.z; go = true; }
    else if (tgtReg) { dx = tgtReg.x - reg.x; dz = tgtReg.z - reg.z; go = true; stop = d.melee ? 5 : d.range * 0.8; }
    let viaGap = false;
    if (go) {
      const tx0 = reg.x + dx, tz0 = reg.z + dz, wp = navNext(reg, tx0, tz0);
      if (wp) { dx = wp[0] - reg.x; dz = wp[1] - reg.z; stop = 0; viaGap = true; }
      const dist = Math.hypot(dx, dz);
      let mx = 0, mz = 0; for (const q of reg.alive) { mx += q.x; mz += q.z; } mx /= reg.alive.length; mz /= reg.alive.length;
      const slow = Math.hypot(reg.x - mx, reg.z - mz) > 8 ? 0.15 : 1;     // let stragglers (stuck behind cover) catch up
      if (dist > stop + 0.4) {
        const st = Math.min(d.spd * reg.boostMul * (reg.wide ? 0.9 : 1) * slow * dt, dist - stop);
        reg.x += dx / dist * st; reg.z += dz / dist * st; moving = true; desired = Math.atan2(dx, dz);
      } else if (o && o.type === 'move' && !viaGap && !o.repo) reg.order = null;
    }
    if (!moving && !reg.struct) { const a = tgtReg || nearestReg(reg, d.range * 1.3) || (reg.side === 'U' || !reg.ai.alert ? sharedContact(reg) : null); if (a) desired = Math.atan2(a.x - reg.x, a.z - reg.z); else if (reg.fdir != null) desired = reg.fdir; }
    if (!moving && !tgtReg && reg.look != null && !reg.ai.alert) desired = reg.look;   // idle Covenant scan the area
  }
  tactics(reg, dt);
  reg.x = clamp(reg.x, -HALF, HALF); reg.z = clamp(reg.z, -HALF, HALF);
  reg.facing = turnToward(reg.facing, desired, 2.6 * dt);
  reg.fort = (!d.veh && !reg.routing) ? (POSTS.find(q => !q.marker && (!q.bld || reg.side === 'U') && Math.hypot(reg.x - q.x, reg.z - q.z) < q.r) || null) : null;
  reg.zone = (!d.veh && !reg.routing) ? (POSTS.find(q => q.marker && Math.hypot(reg.x - q.x, reg.z - q.z) < q.r) || null) : null;
  reg.still = !moving && !d.veh && !(reg.order && reg.order.type === 'move');
  reg.posted = !!reg.fort && !moving && !d.veh && !reg.routing && !(reg.order && reg.order.type === 'move');   // settled in a position: takes up the covered line and crouches
  if (reg.posted && reg.fort.dir) reg.facing = turnToward(reg.facing, reg.fort.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 3 * dt);
  layout(reg);
}

// ---------------------------------------------------------------- soldiers
function pick(s) {   // best enemy in range that this soldier can actually hit; remembers a blocked one so the squad can move for a shot
  const reg = s.reg, d = s.def, en = enemiesOf(reg.side, reg), ot = reg.order && reg.order.type === 'attack' ? reg.order.target : null, R2 = d.range * d.range;
  let near = null, nd = 14 * 14; const c = [];
  for (const e of en) {
    const dx = e.x - s.x, dz = e.z - s.z, q = dx * dx + dz * dz;
    if (q < nd) { nd = q; near = e; }
    if (q < R2) c.push([q * (ot && e.reg === ot ? 0.25 : 1), e]);
  }
  s.near = near; s.blk = null; if (!c.length) return null;
  c.sort((a, b) => a[0] - b[0]);
  if (d.melee || (d.proj && d.proj !== 'bullet' && d.proj !== 'shell' && d.proj !== 'plasma' && d.proj !== 'flame')) return c[0][1];       // swords and lobbed shots do not need a straight line
  for (let i = 0; i < c.length && i < 4; i++) if (d.fly || c[i][1].def.fly || shotClear(s.x, s.z, c[i][1].x, c[i][1].z, s.lv === 1, c[i][1].lv === 1)) return c[i][1];
  s.blk = c[0][1]; return null;
}
function downPose(s, dt) {   // your Spartan is down: kneels, slumps, breathes, and reaches up as help gets closer
  const r = s.rig, c = r.c, reg = s.reg; s.dn = Math.min(1, (s.dn || 0) + dt * 2.2); const e = s.dn * s.dn * (3 - 2 * s.dn), p = clamp(reg.cmP || 0, 0, 1), br = Math.sin(simT * 2.3);
  s.g.rotation.x = 0; s.g.position.y = H(s.x, s.z) + (s.elv || 0); r.muzzle.visible = false; if (r.shield) r.shield.visible = false;
  r.hips.position.y = r.baseY * (1 - 0.5 * e); r.hips.rotation.set(0, 0, 0.06 * e);
  r.lT.rotation.set(-1.45 * e, 0, 0.12 * e); r.lS.rotation.set(1.5 * e, 0, 0); r.rT.rotation.set(-0.25 * e, 0, -0.1 * e); r.rS.rotation.set(1.95 * e, 0, 0);
  r.torso.rotation.set((0.55 + br * 0.03) * e, Math.sin(simT * 0.7) * 0.08 * e, 0.12 * e);
  r.head.rotation.set((0.55 - 0.45 * p) * e + br * 0.02, Math.sin(simT * 0.9) * 0.3 * (1 - p), 0.1 * e);
  r.wp.position.set(0.1, 0.05, 0.25); r.wp.rotation.set(1.2, 0, 0.3);   // rifle hangs loose
  r.lU.rotation.set(0.3 * e, 0, 0.2 * e); r.lL.rotation.set(-1.7 * e, 0, 0);   // off hand on the wounded side
  r.rU.rotation.set(lerp(-0.7, -2.3, p) * e, 0, lerp(-0.2, -0.5, p) * e); r.rL.rotation.set(lerp(-0.5, -0.2, p) * e, 0, 0);   // free hand braces, then reaches up
}
// ---------------------------------------------------------------- your Spartan: melee and boarding enemy vehicles
function meleeStrike() {
  const s = cmdrSoldier(); if (!VW.man || !s || s.onVeh || s.meleeCd > 0 || over) return;
  s.meleeCd = 0.8; s.meleeT = 0.4; s.ang = VW.hd; const fx = Math.sin(VW.hd), fz = Math.cos(VW.hd); let best = null, bd = 1e9;
  for (const e of army.C) { if (e.dead || e.def.struct) continue; const dx = e.x - s.x, dz = e.z - s.z, d = Math.hypot(dx, dz), reach = e.def.veh ? 6 : 4.2; if (d < reach && d < bd && (d < 1.5 || (dx * fx + dz * fz) / d > 0.25)) { bd = d; best = e; } }
  snd('die', s.x, s.z, 0.25); if (!best) return;
  const dx = best.x - s.x, dz = best.z - s.z, l = Math.hypot(dx, dz) || 1;
  if (!best.def.veh) { if (l > 1.6) { s.x += dx / l * (l - 1.6); s.z += dz / l * (l - 1.6); } best.ddx = dx / l * 14; best.ddz = dz / l * 14; best.dodgeT = 0.18; best.cd = Math.max(best.cd, 1.4); }
  if (raidQuiet() && !best.def.veh) { const gd = raid.guards.find(q => q.r === best.reg); if (gd) { gd.taken = true; puff(best.x, best.z); best.sh = 0; best.hp = 0; kill(best); say('Silent takedown'); return; } }
  puff(best.x, best.z); hurt(best, best.def.veh ? 14 : 70, s.x, s.z, s);
}
function boardTarget() {
  const s = cmdrSoldier(); if (!s || s.onVeh) return null; let best = null, bd = 8;
  for (const e of army.C) { if (e.dead || !e.def.veh || e.def.struct || e.def.fly) continue; const d = Math.hypot(e.x - s.x, e.z - s.z); if (d < bd) { bd = d; best = e; } }
  return best;
}
function boardPress() {
  const s = cmdrSoldier(); if (!VW.man || !s || over) return false;
  if (s.onVeh === 'ride') { dismount(s, 0); return true; }
  const w = boardTarget(); if (!w) return false;
  s.onVeh = 'climb'; s.ride = w; s.boardT = 1.6; s.hijack = w.hp <= w.def.hp * 0.5; say(s.hijack ? 'Hijacking it!' : 'Planting a grenade!'); return true;
}
function dismount(s, dmg) {
  const w = s.ride; s.onVeh = null; s.ride = null; VW.ride = null; s.g.visible = true;
  if (w) { s.x = w.x - Math.sin(w.ang) * 5; s.z = w.z - Math.cos(w.ang) * 5; }
  s.slotX = s.reg.x = s.x; s.slotZ = s.reg.z = s.z; s.g.position.set(s.x, H(s.x, s.z), s.z);
  if (dmg) hurt(s, dmg, s.x + 1, s.z);
}
function capture(w) {   // the vehicle changes sides
  const r = w.reg; army.C = army.C.filter(q => q !== w); army.U.push(w);
  r.side = 'U'; r.def = w.def = Object.assign({}, w.def, { spd: w.def.spd * 1.6, turn: (w.def.turn || 1) * 1.8, acc2: (w.def.acc2 || 2) * 1.8, side: 'U', tag: 'UNSC', name: 'Captured ' + w.def.name.replace(/s$/, '') });
  r.order = null; r.routing = false; r.morale = 100; r.hijacked = true; w.tgt = null; w.lastBy = null; w.hp = Math.max(w.hp, w.def.hp * 0.6);
  if (r.flag) r.flag.material.color.setHex(0x35c77a); for (const q of army.U) if (q.tgt === w) q.tgt = null;
}
function vehRide(s, dt) {   // climbing onto a vehicle, or driving a captured one
  const w = s.ride;
  if (!w || w.dead || !VW.man) { dismount(s, w && w.dead && s.onVeh === 'ride' ? 40 : 0); return; }
  s.x = w.x; s.z = w.z; s.reg.x = w.x; s.reg.z = w.z;
  if (s.onVeh === 'ride') { s.g.visible = false; return; }
  s.boardT -= dt; s.ang = w.ang; s.g.position.set(w.x, H(w.x, w.z) + 2.4, w.z); s.g.rotation.y = w.ang; if (!(s.meleeT > 0)) s.meleeT = 0.4; animHuman(s, dt, false); w.cd = Math.max(w.cd, 0.6);
  if (s.boardT > 0) return;
  if (s.hijack) { capture(w); s.onVeh = 'ride'; VW.ride = w; s.g.visible = false; say('It\'s yours. You drive, the gun fires by itself.'); }
  else { w.lastBy = s; w.hp = 0; dismount(s, 0); kill(w); say('Vehicle destroyed'); }
}
// ---------------------------------------------------------------- reactions: blast throws, grenade dives, getting back up
const canReact = s => !s.def.veh && !s.def.struct && !s.def.fly && !s.elv && !s.onVeh && !(s.reg.cmdr && VW.man);
function blastThrow(s, x, z, rad) {
  if (!canReact(s) || s.air) return; const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz) || 0.5; if (d > rad) return;
  const k = (1 - d / rad * 0.6) / (s.def.scale || 1), a = d < 0.6 ? rnd() * 6.28 : Math.atan2(dx, dz);
  s.air = { vx: Math.sin(a) * 11 * k, vz: Math.cos(a) * 11 * k, vy: 9 * k + 2, y: 0.1, spin: (rnd() < 0.5 ? -1 : 1) * (5 + rnd() * 4), t: 0 }; s.diveIn = s.diveT = s.getUp = 0; s.g.rotation.order = 'YXZ';
}
function diveWarn(o) {   // a grenade or mortar shell is on its way: some of the men under it dive clear
  const side = o.from && o.from.reg.side; if (!side) return;
  for (const s of enemiesOf(side, o.from.reg)) {
    if (s.dead || s.reg.cmdr || !canReact(s) || s.air || s.diveT > 0 || s.diveIn > 0 || s.reg.posted || s.reg.fort) continue;
    const dx = s.x - o.tx, dz = s.z - o.tz, d = Math.hypot(dx, dz); if (d > (o.splash || 5) || rnd() > ((s.def.scale || 1) > 1.2 ? 0.65 : 0.5)) continue;
    const a = d < 0.6 ? rnd() * 6.28 : Math.atan2(dx, dz); s.diveIn = 0.2 + rnd() * 0.3; s.dvx = Math.sin(a) * 7.5; s.dvz = Math.cos(a) * 7.5;
  }
}
function reactStep(s, dt) {   // true while he is in the air, diving or getting up
  const base0 = H(s.x, s.z);
  if (s.air) {
    const A = s.air; A.t += dt; A.vy -= 24 * dt; A.y += A.vy * dt; s.x += A.vx * dt; s.z += A.vz * dt;
    if (A.y <= 0 && A.vy < 0) { s.air = null; puff(s.x, s.z); s.g.rotation.x = -1.57; s.g.position.set(s.x, base0 + 0.25, s.z); if (s.dead) { s.fall = 1; s.dStyle = 0; if (s.dp) { s.dp.kx = s.dp.kz = 0; s.dp.x = s.x; s.dp.z = s.z; deathBlend(s, 1); } } else { s.getUp = 0.9; } return true; }
    s.g.position.set(s.x, base0 + A.y, s.z); s.g.rotation.x = -Math.min(1.57, A.t * Math.abs(A.spin)); if (s.rig.lU) { s.rig.lU.rotation.z = 1.6; s.rig.rU.rotation.z = -1.6; s.rig.lT.rotation.x = -0.7; s.rig.rT.rotation.x = 0.5; }
    return true;
  }
  if (s.dead) return false;
  if (s.diveIn > 0) { s.diveIn -= dt; if (s.diveIn <= 0) { s.diveT = 0.6; s.ang = Math.atan2(s.dvx, s.dvz); s.g.rotation.order = 'YXZ'; } return false; }
  if (s.diveT > 0) {
    s.diveT -= dt; const k = 1 - clamp(s.diveT / 0.6, 0, 1); if (k < 0.75) { s.x += s.dvx * dt; s.z += s.dvz * dt; }
    s.g.rotation.y = s.ang; s.g.rotation.x = Math.min(1.45, k * 2.6); s.g.position.set(s.x, base0 + Math.sin(Math.min(1, k / 0.75) * Math.PI) * 0.8 + 0.2 * Math.min(1, k * 2), s.z);
    if (s.rig.rU) { s.rig.rU.rotation.x = -2.6; s.rig.lU.rotation.x = -2.6; }
    s.cd = Math.max(s.cd, 0.4); if (s.diveT <= 0) { s.getUp = 0.8; s.fromFront = true; } return true;
  }
  if (s.getUp > 0) {   // lie a beat, then push up off the ground
    s.getUp -= dt; const k = clamp(s.getUp / 0.55, 0, 1), dir = s.fromFront ? 1.45 : -1.5;
    s.g.rotation.x = dir * k; s.g.position.set(s.x, base0 + 0.22 * k, s.z); if (s.rig.rU) { s.rig.rU.rotation.x = -1.2 * k; s.rig.lU.rotation.x = -1.2 * k; }
    s.cd = Math.max(s.cd, 0.3); if (s.getUp <= 0) { s.g.rotation.x = 0; s.fromFront = false; } return true;
  }
  return false;
}
function updateSoldier(s, dt) {
  if (s.reg.aboard) return;
  if (s.rig && s.rig.head && !s.def.veh) { const c = VW.man ? cmdrSoldier() : null; const near = c ? Math.hypot(s.x - c.x, s.z - c.z) < (s.lod ? 34 : 30) : cam.dist < (s.lod ? 24 : 20); lodSoldier(s, near); }
  if (s.dead && s.rag) { ragStep(s, dt); return; }
  if (s.dead && s.fall >= 1 && s.air) s.air = null;
  if (s.air || ((s.diveIn > 0 || s.diveT > 0 || s.getUp > 0) && !s.dead)) { if (reactStep(s, dt)) return; }
  if (s.reg.cmdr && !s.dead) { if (s.meleeCd > 0) s.meleeCd -= dt; if (s.onVeh) { vehRide(s, dt); return; } }
  const reg = s.reg, d = s.def;
  if (s.dead) {
    if (d.veh && s.burn > 0) {   // burning wreck: turret blown off, smoke and flames for a while
      vehicleFx(s, dt);
      if (s.rig.tur && s.turV !== undefined) { s.turV -= 22 * dt; s.rig.tur.position.y = Math.max(s.turY0 - 1.2, s.rig.tur.position.y + s.turV * dt); s.rig.tur.rotation.z += s.turSpin * dt * (s.rig.tur.position.y > s.turY0 - 1.2 ? 1 : 0); }
    }
    if (d.fly && s.fall < 1) { s.fall = Math.min(1, s.fall + dt * 0.7); s.g.position.y = H(s.x, s.z) + 9 * (1 - s.fall * s.fall); s.g.rotation.z += dt * 2.2; s.g.rotation.x += dt * 0.8; if (s.fall >= 1) explode(s.x, s.z, 6, 0xff8030); return; }
    if (s.fall >= 1 && !d.veh && !reg.cmdr) return;
    if (reg.cmdr && reg.cmDown && !d.veh) { downPose(s, dt); return; }
    if (s.fall < 1) { s.fall = Math.min(1, s.fall + dt * (s.dStyle === 3 ? 1.5 : 2.2)); if (!d.veh) { const f = s.fall, st = s.dStyle || 0, u = st === 3 ? clamp((f - 0.45) / 0.55, 0, 1) : f, q = u < 0.78 ? (u / 0.78) ** 2 : 1 - Math.sin((u - 0.78) / 0.22 * Math.PI) * 0.07;
      deathBlend(s, f); if (f >= 1 && s.g.traverse) s.g.traverse(o => { if (o.isMesh) o.castShadow = false; });   // settled bodies stop casting shadows
      if (st === 2) { s.g.rotation.z = (s.dSide || 1) * q * 1.55; s.g.rotation.x = -q * 0.15; } else s.g.rotation.x = (st === 0 ? -1 : 1) * q * 1.57;
      if (st === 3 && s.rig.lS) { const kn = Math.min(1, f / 0.45) * (1 - q * 0.6); s.rig.lS.rotation.x = 1.7 * kn; s.rig.rS.rotation.x = 1.7 * kn; s.rig.lT.rotation.x = -0.5 * kn; s.rig.rT.rotation.x = -0.4 * kn; }
      s.g.position.y = q * 0.25 + (s.dp ? Math.sin(Math.min(1, u / 0.78) * Math.PI) * s.dp.hop : 0) + H(s.x, s.z) + (s.elv || 0) - (st === 3 ? Math.min(1, f / 0.45) * (1 - q) * 0.5 : 0); } }
    return;
  }
  if (reg.gone) return;
  if (reg.bld && !reg.bld.done) return;   // still being built
  if (d.veh) vehicleFx(s, dt);
  if (s.flash > 0) { s.flash -= dt; const k = Math.max(0, s.flash) * 6; s.body.material.emissive.setRGB(s.fc[0] * k, s.fc[1] * k, s.fc[2] * k); }
  if (s.maxSh && s.sh < s.maxSh && simT - s.lastHit > (reg.shDelay || 4)) s.sh = Math.min(s.maxSh, s.sh + s.maxSh * 0.4 * (reg.shRate || 1) * dt);
  if (s.burnT > 0) { s.burnT -= dt; s.burnTick = (s.burnTick || 0) - dt; if (s.burnTick <= 0) { s.burnTick = 0.5; s.hp -= 1.4; s.flash = 0.15; s.fc = [1, 0.5, 0.1]; if (s.hp <= 0) { kill(s); return; } } }
  if (d.heal && !reg.routing) { s.healT = (s.healT || 0) - dt; if (s.healT <= 0) { s.healT = 0.5; let w = null, wr = 0.97; for (const a of army[reg.side]) { if (a.dead || (a.x - s.x) ** 2 + (a.z - s.z) ** 2 > d.healR * d.healR) continue; const r2 = a.hp / a.def.hp; if (r2 < wr) { wr = r2; w = a; } } if (w) { w.hp = Math.min(w.def.hp, w.hp + d.heal * 0.5); w.flash = 0.3; w.fc = [0.2, 1, 0.4]; } } }
  s.tT -= dt;
  if (s.tT <= 0) { s.tT = 0.3 + rnd() * 0.25; s.tgt = reg.routing ? null : pick(s);
    if (d.rush) { s.rushT = null; if (!reg.routing && !reg.posted) { const e = nearestSoldier(enemiesOf(reg.side, reg).filter(q => reg.side === 'C' || (visAt(q.x, q.z) && q.reg.spotU)), s, 42); if (e) s.rushT = e; } } }
  let tg = s.tgt; if (tg && (tg.dead || tg.reg.gone)) tg = s.tgt = null;
  const man = !!(reg.cmdr && VW.man && !reg.routing); if (man) tg = s.tgt = null;
  if ((reg.board && reg.board.st === 'hack') || reg.jam > 0) tg = s.tgt = null;
  if (raid && !raid.alarm) { tg = s.tgt = null; s.rushT = null; }
  if (d.melee) { const nr = s.near ? Math.hypot(s.near.x - s.x, s.near.z - s.z) : 99; s.swordOn = !reg.routing && !raidQuiet() && (reg.charge > simT || nr < 5.5); }
  let tx = s.slotX, tz = s.slotZ, sp = d.spd * 1.3 * reg.boostMul, stopD = 0.25;
  if (reg.jam > 0) sp = 0;
  if (reg.routing) sp = d.spd * 1.2;
  else if (d.melee && s.swordOn && s.near && !s.near.dead) { tx = s.near.x; tz = s.near.z; sp = d.spd * reg.boostMul * 1.1; stopD = 1.8; }
  else if (d.rush && s.rushT && !s.rushT.dead) { const ex = s.rushT.x - s.x, ez = s.rushT.z - s.z, el = Math.hypot(ex, ez); if (el > d.range * 0.7) { tx = s.rushT.x - ex / el * d.range * 0.6; tz = s.rushT.z - ez / el * d.range * 0.6; sp = d.spd * 1.15 * reg.boostMul; stopD = 0.6; } }
  if (base && base.wall && !d.veh && !d.fly && !reg.routing && !(d.melee && s.swordOn)) { const w = wallRoute(s, tx, tz); if (w) { tx = w[0]; tz = w[1]; } }
  if (!d.veh && !d.fly && !reg.struct && !reg.posted && !s.cov && !(d.melee && s.swordOn) && (tx - s.x) ** 2 + (tz - s.z) ** 2 > 16 && (reg.x - s.x) ** 2 + (reg.z - s.z) ** 2 > 4) { if (!navReady) buildNav(); if (!(simT < s.viaT) || (s.via && (s.via[0] - s.x) ** 2 + (s.via[1] - s.z) ** 2 < 2.5)) { s.viaT = simT + 0.9; s.via = lineFree(navI, s.x, s.z, tx, tz) ? null : navWaypoint(s.x, s.z, reg.x, reg.z, false) || [reg.x, reg.z]; } if (s.via) { tx = s.via[0]; tz = s.via[1]; } }
  const drv = VW.man && s === VW.ride; if (man || drv) { let m = VW.mv; if (man) {   // your Spartan builds up speed and eases to a stop
    const sm = s.sm || (s.sm = [0, 0]), k = Math.min(1, dt * (Math.hypot(m[0], m[1]) > 0.12 ? 8 : 12)); sm[0] += (m[0] - sm[0]) * k; sm[1] += (m[1] - sm[1]) * k; m = sm; }
    const mg = Math.min(1, Math.hypot(m[0], m[1])); if (mg > (man ? 0.07 : 0.12)) { const f = VW.hd, fx = Math.sin(f), fz = Math.cos(f), rx = -Math.cos(f), rz = Math.sin(f); tx = s.x + (fx * m[1] + rx * m[0]) * 10; tz = s.z + (fz * m[1] + rz * m[0]) * 10; sp = d.spd * 1.3 * mg * (VW.st === 2 ? 0.25 : VW.st === 1 ? 0.55 : 1) * (1 - 0.3 * VW.ads); stopD = 0.25; if (VW.spr && !VW.st && VW.ads < 0.3 && reg.stamMax && !reg.stamLock && reg.stam > 0) { sp *= 1.5; reg.sprT = simT; } } else { tx = s.x; tz = s.z; } reg.order = null; reg.q = []; reg.postTo = null; }
  const dx = tx - s.x, dz = tz - s.z, dist = Math.hypot(dx, dz);
  let moving = false, want = s.ang;
  s.px = s.x; s.pz = s.z;
  if (d.struct) { s.x = tx; s.z = tz; s.vs = 0; }   // buildings never drive, slide or turn: they stay exactly where and how they were placed
  if (s.dodgeCd > 0) s.dodgeCd -= dt;
  if (s.kbT > 0) { s.kbT -= dt; s.x += s.kbx * dt; s.z += s.kbz * dt; }   // shoved by a hit
  if (s.stagT > 0) s.stagT -= dt;
  if (s.dodgeT > 0) { s.dodgeT -= dt; s.x += s.ddx * dt; s.z += s.ddz * dt; }
  if (s.lunge > 0) { s.lunge -= dt; if (s.swTg && !s.swTg.dead) { const lx = s.swTg.x - s.x, lz = s.swTg.z - s.z, ll = Math.hypot(lx, lz) || 1; if (ll > 1.4) { s.x += lx / ll * 3.5 * dt; s.z += lz / ll * 3.5 * dt; } } }
  if (s.swHit && s.swing < 0.55) { const t = s.swHit; s.swHit = null; if (!t.dead && Math.hypot(t.x - s.x, t.z - s.z) < d.melee.r + 1.4) hurt(t, d.melee.dmg, s.x, s.z, s); }
  if (d.veh) {   // vehicles: turn first, then drive along their heading; they speed up and brake gradually
    s.vs = s.vs || 0;
    if (dist > stopD && !d.struct) {
      const wa = Math.atan2(dx, dz); let er = wa - s.ang; er = Math.atan2(Math.sin(er), Math.cos(er)); want = wa; moving = true;
      const tgt = dist < 6 ? Math.min(sp, 1.5 + dist * 0.5) : sp, fac = Math.max(0, Math.cos(Math.min(Math.abs(er), 1.6)));
      const goal = Math.abs(er) > 0.9 ? 0 : tgt * fac;
      s.vs += Math.max(-(d.acc2 || 3) * 2 * dt, Math.min((d.acc2 || 3) * dt, goal - s.vs));
      const st = Math.min(Math.max(s.vs, 0) * dt, dist - stopD), ca = Math.cos(s.ang), sa = Math.sin(s.ang);
      s.x += sa * st; s.z += ca * st;
    } else s.vs = Math.max(0, s.vs - (d.acc2 || 3) * 2 * dt);
  } else
  if (man || drv || (d.melee && s.swordOn)) { s.ws = sp; if (dist > stopD) { const st = Math.min(sp * dt, dist - stopD); s.x += dx / dist * st; s.z += dz / dist * st; moving = true; want = Math.atan2(dx, dz); } }
  else {   // AI on foot: a short reaction beat, speed up, ease into the stop; each soldier a touch faster or slower than the next
    const u = (s.id * 0.618) % 1, go = dist > stopD + 0.3 || (s.ws > 0.1 && dist > stopD);
    if (!go) s.wait = 0.04 + u * 0.3; else if (s.wait > 0) s.wait -= dt * (reg.routing ? 4 : 1);
    const since = reg.boundT === undefined ? 99 : simT - reg.boundT, hold = !reg.routing && since < 6 && reg.soldiers.indexOf(s) % 2 === 1;   // the second half of a bounding squad
    const goal = go && !(s.wait > 0) && !(hold && since < 1.5) ? Math.min(sp * (0.92 + u * 0.16) * (hold && dist > 3 ? 1.3 : 1), 1.1 + (dist - stopD) * 3.2) : 0;
    s.ws = (s.ws || 0) + clamp(goal - (s.ws || 0), -20 * dt, 11 * dt);
    if (dist > stopD && s.ws > 0.05) { const st = Math.min(s.ws * dt * (s.stagT > 0 ? 0.2 : 1), dist - stopD); s.x += dx / dist * st; s.z += dz / dist * st; moving = true; want = Math.atan2(dx, dz); }
  }
  let hitSolid = false;
  if (s.ghost > 0) s.ghost -= dt;
  if (!reg.gone && !d.fly) for (const o of OBS) {
    if (!o.solid || (s.ghost > 0 && !o.water && !o.hard && !o.tall) || (o.wall && s.lv === 1)) continue; const ox = s.x - o.x, oz = s.z - o.z, rr = o.r + (d.veh ? 1.8 : 0.4);
    if (Math.abs(ox) < rr && Math.abs(oz) < rr) { const dd = ox * ox + oz * oz; if (dd < rr * rr && dd > 1e-6) {
      const l = Math.sqrt(dd), nx = ox / l, nz = oz / l; s.x = o.x + nx * rr; s.z = o.z + nz * rr; hitSolid = true;
      const dm = dist > 1e-6 ? (-nz * dx + nx * dz) / dist : 0; let sg;
      if (s.stuck < 0.05 && Math.abs(dm) > 0.02) s.slide = dm > 0 ? 1 : -1;   // pick a side once, then stay committed along the whole rock line
      sg = s.slide;
      s.x += -nz * sg * sp * dt * 0.9; s.z += nx * sg * sp * dt * 0.9;
    } }
  }
  if (MAP.boxes && !d.fly) { const pad = d.veh ? 1.8 : 0.45;   // buildings are solid boxes: whatever got inside is put back out of the nearest face
    for (const q of MAP.boxes) { const a = s.x - (q[0] - pad), b = q[1] + pad - s.x, c = s.z - (q[2] - pad), e = q[3] + pad - s.z; if (a <= 0 || b <= 0 || c <= 0 || e <= 0) continue; const m = Math.min(a, b, c, e);
      if (m === a) s.x = q[0] - pad; else if (m === b) s.x = q[1] + pad; else if (m === c) s.z = q[2] - pad; else s.z = q[3] + pad; hitSolid = true; } }
  if (base && base.wall && !d.veh && !d.fly) wallMove(s, dt);
  if (hitSolid) { s.stuck += dt; if (s.stuck > 1.5) { s.slide = -s.slide; s.stuck = 0; s.ghost = 1.6; } } else s.stuck = Math.max(0, s.stuck - dt);
  s.vx = dt > 0 ? (s.x - s.px) / dt : 0; s.vz = dt > 0 ? (s.z - s.pz) / dt : 0;
  s.moving = Math.hypot(s.vx, s.vz) > 0.8;
  if (d.veh) { if (!moving) want = reg.facing; }
  else if (tg) want = Math.atan2(tg.x - s.x, tg.z - s.z);
  else if (reg.posted && reg.fort && reg.fort.bk) want = s.slotAng === undefined ? s.ang : s.slotAng;   // bunker: face outwards from the wall
  else if (reg.posted && reg.fort && reg.fort.dir) want = reg.fort.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  s.ang = d.struct ? reg.facing : turnToward(s.ang, want, (d.veh ? (d.turn || 1.5) : man ? 8 : Math.min(7.5, 0.8 + Math.abs(angDiff(s.ang, want)) * 7)) * dt);   // turns start quick and settle softly
  if (man) { s.ang = VW.hd; reg.x = s.x; reg.z = s.z; reg.facing = VW.hd; }
  if (d.struct) { s.x = reg.x; s.z = reg.z; }   // nothing (dodges, shoves, knockback) may move a building off its spot
  s.g.position.x = s.x - Math.sin(s.ang) * 1.05 * (s.stp || 0); s.g.position.z = s.z - Math.cos(s.ang) * 1.05 * (s.stp || 0); s.g.position.y = H(s.x, s.z) + (s.elv || 0) + (d.fly ? 9 : 0); s.g.rotation.y = s.ang;
  { // lean with the slope: pitch along the facing, roll across it (vehicles follow the ground more than infantry)
    const sa = Math.sin(s.ang), ca = Math.cos(s.ang), L = d.veh ? 2.2 : 0.9, k = d.struct ? 0 : d.veh ? 1 : 0.55;
    const tp = -Math.atan((H(s.x + sa * L, s.z + ca * L) - H(s.x - sa * L, s.z - ca * L)) / (2 * L)) * k;
    const tr2 = Math.atan((H(s.x + ca * L, s.z - sa * L) - H(s.x - ca * L, s.z + sa * L)) / (2 * L)) * k;
    s.pitch = (s.pitch || 0) + (tp - (s.pitch || 0)) * Math.min(1, dt * 6); s.roll = (s.roll || 0) + (tr2 - (s.roll || 0)) * Math.min(1, dt * 6);
    s.g.rotation.order = 'YXZ'; s.g.rotation.x = d.fly ? Math.min(0.2, (s.vs || 0) * 0.03) : s.pitch + 1.45 * (s.stp || 0); s.g.rotation.z = d.fly ? (s.roll = (s.roll || 0) + (clamp(angDiff(s.ang, want), -1, 1) * -0.35 * Math.min(1, (s.vs || 0) / 3) - (s.roll || 0)) * Math.min(1, dt * 3)) : s.roll;
  }
  const ddT = tg ? Math.hypot(tg.x - s.x, tg.z - s.z) : 1e9;
  if (d.veh) animVeh(s, dt, tg); else if (!s.off) animHuman(s, dt, (man && (VW.aim || VW.fire || VW.tfire || simT - reg.fireT < 1.5)) || (tg && !reg.routing && ddT <= d.range * 1.1) || (reg.posted && !reg.routing && (simT - reg.fireT < 3 || simT - (reg.alertT || -99) < 1.5)));   // a posted squad keeps the gun up only while it is shooting, then relaxes behind cover and scans
  if (s.lost) woundPose(s);
  if (reg.crush && reg.boost > 0 && moving) {
    for (const e of enemiesOf(reg.side, reg)) {
      if (!s.crushed || s.crushed.has(e)) continue;
      if ((e.x - s.x) ** 2 + (e.z - s.z) ** 2 < 2.4 * 2.4) { s.crushed.add(e); hurt(e, 55, s.x, s.z); }
    }
  }
  if (d.shield) { s.shT += dt; if (s.shE <= 0 && s.shT > 5) s.shE = d.shield * 0.6; else if (s.shE > 0 && s.shE < d.shield && s.shT > 3) s.shE = Math.min(d.shield, s.shE + 12 * dt); }
  if (s.crack > 0) { s.crack -= dt; if (s.cd < 0.25) s.cd = 0.25; }
  s.cd -= dt * (base && base.pf < 1 && s.reg.struct && s.reg.bld && POWER_USE[s.reg.bld.type] ? base.pf : 1); s.bloom = Math.max(0, s.bloom - 1.8 * dt); if (s.reloadT > 0) s.reloadT -= dt;
if (d.veh) { if (tg && s.turErr < 0.12 && tg === s.vAimTg) s.vAim = (s.vAim || 0) + dt; else { s.vAim = 0; s.vAimTg = tg; } }
  if (!d.veh) {   // aiming: a fresh target needs settling time; walking slows it, long aim tightens the shot
    if (tg !== s.aimTg) { s.aimTg = tg; s.aimT = Math.min(s.aimT, d.aim * 0.4); s.shots = 0; }
    if (tg && ddT <= d.range) s.aimT += dt * (s.moving ? 0.35 : 1); else s.aimT = Math.max(0, s.aimT - dt * 2);
  }
  if (man) { if (VW.rl) { VW.rl = false; if (d.mag && !(s.reloadT > 0) && s.mag < d.mag) { s.reloadT = s.rlDur = d.reload; s.mag = d.mag; } } if ((VW.fire || VW.tfire || (s.wpn === 'br' && s.shots > 0)) && s.cd <= 0 && s.reloadT <= 0) manualShot(s); }
  else if (tg && !reg.routing && s.cd <= 0 && s.reloadT <= 0 && (d.veh || s.aimT >= d.aim)) {
    const dd = ddT;
    if (d.melee && dd < d.melee.r) { s.cd = d.melee.cd; s.swing = 1; s.swAlt = -(s.swAlt || 1); s.swHit = tg; s.swTg = tg; s.lunge = 0.28; }
    else if (!(d.melee && s.swordOn) && dd <= d.range && dd >= (d.minR || 0) && (!d.veh || (s.turErr < 0.22 && (s.vAim || 0) >= (d.settle || 0)))) shoot(s, tg, dd);
  }
}
function hurt(s, amt, fx, fz, by) {
  if (s.dead || s.onVeh === 'ride') return;
  if (raid && s.reg === raid.core) return;
  if (adm.on && adm.god && s.reg.side === 'U') return;   // admin: god mode
  if (by && by.reg && by.reg.led && by.reg.side === 'U') amt *= 1.15;   // fighting near you, your squads shoot better
  if (by && by.reg && by.reg.side !== s.reg.side) { s.lastBy = by; if (by.reg.rank) amt *= 1 + 0.06 * by.reg.rank; }   // veterans hit harder
  if (s.reg.rank && !s.reg.struct) amt *= 1 - 0.05 * s.reg.rank;   // ...and take less
  const reg = s.reg, dx = fx - reg.x, dz = fz - reg.z, l = Math.hypot(dx, dz) || 1;
  if (s.def.key === 'cvpad') { const gn = s.reg.gen || (base && base.tg && base.tg.gen); if (gn && !deadReg(gn)) { if (base && base.tg) base.tg.flash = 0.25; return; } }   // the shield holds until the generator is down
  reg.supp = Math.min(14, (reg.supp || 0) + 1);               // under fire
  const dot = dx / l * Math.sin(reg.facing) + dz / l * Math.cos(reg.facing);
  if (dot < -0.4 && !reg.struct) { amt *= 1.35; reg.morale -= 0.04; }       // flanked / hit from behind
  if (reg.fort) amt *= reg.fort.bk ? 0.5 : 0.65;              // dug in (a bunker is sturdier)
  if (base && base.fu && base.fu.armor && reg.side === 'U' && !reg.struct && !s.def.veh) amt *= 1 - 0.12 * base.fu.armor;   // forge plating
  s.lastHit = simT; s.flash = 0.14; s.flinch = 1; s.hitA = Math.atan2(fx - s.x, fz - s.z); s.flinchBk = Math.cos(s.hitA - s.ang) < 0; s.flinchDir = rnd() < 0.5 ? 1 : -1; s.flinchA = clamp(0.6 + amt / 60, 0.6, 1.4); s.flinchV = (rnd() * 3) | 0; s.lastAmt = amt; if (!s.def.veh) s.cd = Math.max(s.cd, 0.3);
  if (VW.man && by && by.reg && by.reg.cmdr && amt > 0 && s.reg.side !== by.reg.side) {
    s.flinchA = Math.min(1.8, s.flinchA * 1.35); const h = (s.def.hh || 1.8) * 0.65, l = Math.hypot(by.x - s.x, by.z - s.z) || 1;
    fpSparks(s.x + (by.x - s.x) / l * 0.4, H(s.x, s.z) + (s.elv || 0) + h, s.z + (by.z - s.z) / l * 0.4, s.sh > 0 ? 0x7fd8ff : s.def.veh ? 0xffc070 : 0xb070ff, s.sh > 0 ? 6 : 8);
  }
  if (VW.man && s.reg.cmdr && amt > 0) { jolt(Math.min(0.6, 0.2 + amt / 60)); hurtFlash(s.sh > 0); snd('hurt', s.x, s.z); }
  if (s.sh > 0) { s.fc = [0.2, 0.45, 1]; const a = Math.min(s.sh, amt); s.sh -= a; amt -= a; if (!(VW.man && s.reg.cmdr && fpOn) && a > 0) shieldFlare(s, fx, fz, s.sh <= 0); }
  else s.fc = [1, 0.25, 0.15];
  if (amt > 0) { s.hp -= amt; woundHit(s, amt, fx, fz); if (s.hp <= 0) { kill(s); if (by && by.reg && by.reg.cmdr) for (const r of mySquads()) if (r.led) r.morale = Math.min(100, r.morale + 5); } }
}
const VET = [6, 16, 32], VETN = ['Recruit', 'Seasoned', 'Veteran', 'Elite'];
function creditKill(r, v) {   // squads earn ranks from kills: +6% damage and 5% less damage taken per rank
  r.vet = (r.vet || 0) + v * (r.side === 'U' && !r.ally ? 1 + 0.2 * skv('learn') : 1); let rk = 0; for (const t of VET) if (r.vet >= t) rk++;
  if ((r.rank || 0) >= rk) return; r.rank = rk; setChev(r);
  if (r.side === 'U') { say(r.def.name + ' promoted: ' + VETN[rk]); ringFx(r.x, r.z, 5, 1.2, 0xffd25a); }
}
function setChev(r) {
  if (r.chev) r.flagG.remove(r.chev);
  const g = new THREE.Group(), gm = new THREE.MeshBasicMaterial({ color: 0xffd25a });
  for (let k = 0; k < r.rank; k++) for (const sg of [-1, 1]) { const b = new THREE.Mesh(geo(1.5, 0.38, 0.12), gm); b.position.set(1.6 + sg * 0.55, 5.4 - k * 0.62 - 0.35, 0); b.rotation.z = sg * -0.6; g.add(b); }
  r.flagG.add(g); r.chev = g;
}
function kill(s) {
  if (s.dead) return; skinShow(s, false); s.shFx = 0; snd('die', s.x, s.z, 0.6);
  const reg = s.reg; s.dead = true; s.fall = 0;
  { const k = s.lastBy; if (k && k.reg && k.reg.side !== reg.side && !k.reg.struct && !k.reg.ally) creditKill(k.reg, reg.def.veh ? 4 : (s.def.hp || 0) > 150 ? 2 : 1); }
  if (base && reg.side === 'C') addSup(SUPK[s.def.key] || 3);
  army[reg.side] = army[reg.side].filter(x => x !== s);
  if (reg.side === 'C' && !reg.rebel) lastKill = { x: s.x, z: s.z };
  reg.lastCas = simT; reg.morale -= reg.def.mLoss * (reg.fort ? 0.6 : 1) * (reg.side === 'U' && !reg.ally ? 1 - 0.06 * skv('insp') : 1); reg.deaths++; if (!reg.ally) stats[reg.side]++;
  s.body.material.emissive.setRGB(0, 0, 0);
  if (!reg.def.veh && !reg.cmdr && (s.rag = ragNew(s))) { s.dp = null; }
  else if (!reg.def.veh && !reg.cmdr && s.rig.lU) {
    const J = ['lU', 'rU', 'lL', 'rL', 'lT', 'rT', 'lS', 'rS', 'torso', 'head'].map(n => s.rig[n]).filter(j => j && j.rotation), get = () => J.map(j => [j.rotation.x, j.rotation.y, j.rotation.z]), from = get();
    deathPose(s); if (s.rig.head) s.rig.head.rotation.set((rnd() - 0.5) * 0.7, (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 0.6);
    const kp = s.killPush || 0, big = (s.lastAmt || 0) >= 45 || kp >= 2, sp = (big ? 2.2 : 0.5 + rnd() * 0.4) + kp * 0.8;
    s.dp = { J, a: from, b: get(), x: s.g.position.x, z: s.g.position.z, kx: -Math.sin(s.hitA || 0) * sp, kz: -Math.cos(s.hitA || 0) * sp, hop: big ? 0.8 : 0 };
    deathBlend(s, 0);
  } else { deathPose(s); s.dp = null; }
  if (!reg.def.veh && !reg.cmdr) { const front = Math.cos((s.hitA || 0) - s.ang) > 0, r = rnd(); s.dStyle = r < 0.2 ? 3 : r < 0.4 ? 2 : front ? 0 : 1; s.dSide = rnd() < 0.5 ? 1 : -1; s.g.rotation.order = 'YXZ'; }
  if (reg.def.veh) {
    explode(s.x, s.z, reg.key === 'scorpion' ? 6 : 4.5, 0xff8030); s.body.material.color.setHex(0x1b1a18);
    s.burn = 16; s.turV = 9 + rnd() * 3; s.turSpin = (rnd() - 0.5) * 3; s.turY0 = s.rig.tur ? s.rig.tur.position.y : 0;
    s.g.traverse(o => { if (o.isMesh && o.material && !o.material.isMeshBasicMaterial) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.3); } });   // charred
    for (let i = 0; i < 6; i++) vsmoke(s.x + (rnd() - 0.5) * 2, H(s.x, s.z) + 1 + rnd(), s.z + (rnd() - 0.5) * 2, i < 3);
  }
  else { corpses.push(s); if (corpses.length > 70) battle.remove(corpses.shift().g); }   // each body costs drawing time on the iPad
  if (reg.cmdr) { VW.fol = null; reg.cmDown = true; reg.cmT = 20; reg.cmP = 0; if (VW.v === 'fp') { setView('table'); VW.padHold = true; select(regs.filter(r => r.side === 'U' && !r.gone && !r.routing && !r.struct && r !== reg && r.alive.length)); say('You are down! Commanding from above.'); } }
}

// ---------------------------------------------------------------- projectiles + fx
// ---------------------------------------------------------------- vehicle damage: smoke, flames, burning wrecks
function vsmoke(x, y, z, fire) {
  if (fxs.length > 150) return;
  const m = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial(fire ? { color: 0xff9a30, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false } : { color: 0x2c2b2a, transparent: true, opacity: 0.6, depthWrite: false }));
  m.position.set(x + (rnd() - 0.5) * 0.5, y, z + (rnd() - 0.5) * 0.5); battle.add(m);
  const life = fire ? 0.5 : 1.8 + rnd() * 0.8, rise = fire ? 2.2 : 2.6, sz = fire ? 0.55 : 0.5, gr = fire ? -0.3 : 1.6, drift = (rnd() - 0.5) * 0.8, y0 = y;
  fxs.push({ m, t: 0, life, r: 0, upd: (f, u) => { f.m.position.y = y0 + rise * u * life * 0.5; f.m.position.x += drift * 0.01; f.m.scale.setScalar(sz * (1 + gr * u)); f.m.material.opacity = (fire ? 0.9 : 0.55) * (1 - u); } });
}
function vehicleFx(s, dt) {
  const d = s.def; if (!d.veh) return;
  const frac = s.dead ? 0 : s.hp / d.hp, burning = s.dead ? s.burn > 0 : frac < 0.55;
  if (!burning) return;
  if (s.dead) s.burn -= dt;
  if (!visAt(s.x, s.z) && s.reg.side === 'C') return;
  s.smkT = (s.smkT || 0) - dt;
  if (s.smkT > 0) return;
  const lvl = s.dead ? 3 : frac < 0.25 ? 2 : 1;
  s.smkT = lvl === 1 ? 0.22 : lvl === 2 ? 0.13 : 0.1;
  const sa = Math.sin(s.ang), ca = Math.cos(s.ang), off = d.key === 'scorpion' ? 1.6 : d.key === 'wraith' ? -1.5 : 1.3, gy = H(s.x, s.z) + (d.key === 'scorpion' ? 2.0 : 1.7);
  const px = s.x + sa * off, pz = s.z + ca * off;
  vsmoke(px, gy, pz, false);
  if (lvl >= 2) vsmoke(px, gy - 0.2, pz, true);
}

// ---------------------------------------------------------------- sound: everything is made in code (no files); starts on the first tap because iPads block sound before that
const SND = { ctx: null, muted: false, last: {}, live: 0 };
try { SND.muted = localStorage.getItem('zeta.mute') === '1'; } catch (e) {}
function sndInit() {
  if (typeof window === 'undefined') return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // play even with the iPad on silent
  if (SND.ctx) { if (SND.ctx.state !== 'running') SND.ctx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = SND.ctx = new AC();
    SND.master = c.createGain(); SND.master.gain.value = SND.muted ? 0 : 0.55; const comp = c.createDynamicsCompressor(); SND.master.connect(comp); comp.connect(c.destination);
    const nb = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; SND.noise = nb;
    c.resume && c.resume(); { const q = c.createBufferSource(); q.buffer = c.createBuffer(1, 1, c.sampleRate); q.connect(c.destination); q.start(0); }
    // a soft wind bed
    const w = c.createBufferSource(); w.buffer = nb; w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 420; const wg = c.createGain(); wg.gain.value = 0.05;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.08; const lg = c.createGain(); lg.gain.value = 0.03; lfo.connect(lg); lg.connect(wg.gain); lfo.start();
    w.connect(wf); wf.connect(wg); wg.connect(SND.master); w.start();
    SND.musicT = c.currentTime + 1; musicTick();
  } catch (e) { SND.ctx = null; }
}
function musicTick() {   // a slow, low pad that changes chord every few seconds; louder-feeling tension is left to the battle itself
  const c = SND.ctx; if (!c) return; const chords = [[110, 164.8, 220], [98, 146.8, 196], [87.3, 130.8, 174.6], [98, 146.8, 185]];
  while (SND.musicT < c.currentTime + 6) {
    const ch = chords[(SND.mi = ((SND.mi || 0) + 1) % chords.length)], t = SND.musicT;
    for (const f of ch) { const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.012, t + 2.5); g.gain.linearRampToValueAtTime(0, t + 6.5); o.connect(fl); fl.connect(g); g.connect(SND.master); o.start(t); o.stop(t + 7); }
    SND.musicT += 6;
  }
  setTimeout(musicTick, 2000);
}
function snd(kind, x, z, vol) {
  const c = SND.ctx; if (!c || SND.muted || c.state !== 'running') return;
  const now = c.currentTime, gap = { rifle: 0.05, sniper: 0.1, flame: 0.12, plasma: 0.06, shell: 0.15, rocket: 0.15, boom: 0.08, die: 0.12, step: 0.12, hit: 0.05, hurt: 0.12, pistol: 0.05, br: 0.05, smg: 0.05, kick: 0.05, ric: 0.06, head: 0.08, down: 0.08, pop: 0.1, shotgun: 0.2, rail: 0.2, click: 0.05, clack: 0.05, build: 0.2, done: 0.3, ui: 0.05 }[kind] || 0.05;
  if (SND.last[kind] && now - SND.last[kind] < gap) return; if (SND.live > 22) return;
  const me = VW.man && cmdrSoldier(), dist = x === undefined ? 0 : Math.hypot(x - (me ? me.x : cam.x), z - (me ? me.z : cam.z)), att = clamp(1 - dist / 140, 0, 1) ** 1.4 * (vol || 1); if (att < 0.02) return;
  SND.last[kind] = now; SND.live++; setTimeout(() => { SND.live--; }, 400);
  const out = c.createGain(); out.gain.value = att; out.connect(SND.master);
  const nz = (dur, ftype, f0, f1, g0, q) => { const s = c.createBufferSource(); s.buffer = SND.noise; s.playbackRate.value = 0.8 + Math.random() * 0.4; const f = c.createBiquadFilter(); f.type = ftype; f.frequency.setValueAtTime(f0, now); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), now + dur); if (q) f.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(g0, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur); s.connect(f); f.connect(g); g.connect(out); s.start(now, Math.random()); s.stop(now + dur + 0.05); };
  const tone = (type, f0, f1, dur, g0, delay) => { const t = now + (delay || 0), o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05); };
  switch (kind) {
    case 'rifle': nz(0.09, 'bandpass', 2400, 900, 0.5, 0.8); tone('square', 180, 60, 0.06, 0.12); tone('sine', 120, 45, 0.1, 0.35); nz(0.22, 'lowpass', 900, 200, 0.14); break;
    case 'pistol': nz(0.07, 'bandpass', 2000, 800, 0.55, 0.9); tone('square', 320, 90, 0.05, 0.14); tone('sine', 160, 70, 0.07, 0.2); break;
    case 'br': nz(0.08, 'bandpass', 2700, 1000, 0.55, 0.9); tone('square', 210, 70, 0.05, 0.13); tone('sine', 130, 50, 0.09, 0.32); break;
    case 'smg': nz(0.05, 'bandpass', 3400, 1500, 0.4, 1); tone('square', 420, 160, 0.035, 0.08); break;
    case 'shotgun': nz(0.3, 'lowpass', 2200, 150, 1.0); tone('sine', 110, 35, 0.25, 0.6); tone('square', 160, 50, 0.1, 0.15); break;
    case 'rail': tone('sawtooth', 2600, 120, 0.4, 0.22); tone('sine', 90, 30, 0.35, 0.5); nz(0.25, 'highpass', 4000, 900, 0.35); break;
    case 'click': nz(0.03, 'highpass', 3200, 2400, 0.3); tone('square', 1400, 900, 0.025, 0.06); break;
    case 'clack': nz(0.05, 'bandpass', 1500, 700, 0.45, 1.5); tone('square', 420, 200, 0.04, 0.1); break;
    case 'step': nz(0.07, 'lowpass', 420, 120, 0.3); tone('sine', 85, 45, 0.07, 0.18); break;
    case 'hit': tone('square', 900, 500, 0.035, 0.09); nz(0.04, 'highpass', 2600, 2000, 0.16); break;
    case 'hurt': nz(0.14, 'bandpass', 700, 200, 0.6, 1.2); tone('sine', 140, 60, 0.14, 0.3); break;
    case 'sniper': nz(0.35, 'bandpass', 3000, 400, 0.9, 0.6); tone('sawtooth', 220, 40, 0.3, 0.25); break;
    case 'flame': nz(0.22, 'lowpass', 1200, 300, 0.5); break;
    case 'plasma': tone('sawtooth', 1100, 260, 0.16, 0.16); tone('sine', 1650, 400, 0.12, 0.08); break;
    case 'shell': nz(0.5, 'lowpass', 900, 80, 1.0); tone('sine', 90, 30, 0.45, 0.6); break;
    case 'rocket': nz(0.4, 'lowpass', 1600, 200, 0.6); tone('sawtooth', 400, 90, 0.35, 0.1); break;
    case 'boom': nz(0.9, 'lowpass', 700, 50, 1.2); tone('sine', 70, 25, 0.8, 0.8); break;
    case 'die': tone('triangle', 260, 90, 0.18, 0.1); nz(0.12, 'lowpass', 500, 150, 0.2); break;
    case 'build': tone('triangle', 520, 480, 0.06, 0.2); tone('triangle', 390, 360, 0.08, 0.2, 0.09); nz(0.05, 'highpass', 3000, 2500, 0.2); break;
    case 'done': tone('sine', 660, 660, 0.18, 0.18); tone('sine', 880, 880, 0.3, 0.16, 0.14); break;
    case 'kick': tone('sine', 105, 36, 0.14, 0.75); nz(0.05, 'highpass', 3600, 1800, 0.3); nz(0.45, 'lowpass', 520, 90, 0.16); break;
    case 'down': tone('sine', 190, 55, 0.16, 0.5); tone('triangle', 1500, 900, 0.07, 0.16); tone('triangle', 1900, 1300, 0.09, 0.14, 0.07); break;
    case 'pop': tone('sine', 1800, 180, 0.32, 0.35); nz(0.3, 'highpass', 5000, 1200, 0.5); break;
    case 'ric': tone('triangle', 2200, 900, 0.08, 0.14); nz(0.05, 'highpass', 4200, 3000, 0.2); break;
    case 'head': tone('square', 2400, 1500, 0.05, 0.12); tone('sine', 300, 90, 0.09, 0.3); break;
    case 'ui': tone('sine', 700, 700, 0.05, 0.1); break;
  }
}
const SNDK = { bullet: 'rifle', flame: 'flame', plasma: 'plasma', shell: 'shell', mortar: 'shell', grenade: 'boom', rocket: 'rocket' };
function sndToggle() { SND.muted = !SND.muted; try { localStorage.setItem('zeta.mute', SND.muted ? '1' : '0'); } catch (e) {} if (SND.master) SND.master.gain.value = SND.muted ? 0 : 0.55; const b = $('sndBtn'); if (b) b.textContent = SND.muted ? '\u{1F507}' : '\u{1F50A}'; sndInit(); }
if (typeof document !== 'undefined' && document.addEventListener) { for (const ev of ['pointerup', 'touchend', 'mousedown', 'click', 'keydown']) document.addEventListener(ev, () => sndInit(), true); const sb = $('sndBtn'); if (sb && sb.addEventListener) { sb.textContent = SND.muted ? '\u{1F507}' : '\u{1F50A}'; sb.addEventListener('click', e => { e.stopPropagation(); sndToggle(); }); } }
const PK = {
  bullet:  { spd: 130, g: 9.8, hit: true },
  flame:   { spd: 26,  g: 1.5, hit: true },
  plasma:  { spd: 50,  g: 3,   hit: true },
  shell:   { spd: 62,  g: 15,  hit: true },
  mortar:  { spd: 26,  g: 30 },
  grenade: { spd: 22,  g: 25 },
  rocket:  { spd: 46,  g: 6,  hit: true }
};
const LINEAR = { plasma: 1 };   // plasma flies dead straight
const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 2;
const pool = {};
const sphereG = new THREE.SphereGeometry(1, 8, 6);
function projMesh(kind, col) {
  const key = kind + col, arr = pool[key] || (pool[key] = []);
  let m = arr.pop();
  if (!m) {
    const bm = new THREE.MeshBasicMaterial({ color: col });
    if (kind === 'bullet') m = new THREE.Mesh(geo(0.06, 0.06, 2.6), bm);
    else if (kind === 'plasma') {   // a long thin bolt: white-hot line inside a soft coloured streak
      m = new THREE.Group();
      const core = new THREE.Mesh(geo(0.09, 0.09, 2.6), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.add(core);
      const halo = new THREE.Mesh(geo(0.24, 0.24, 3.4), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); halo.position.z = -0.3; m.add(halo);
    }
    else if (kind === 'grenade') {   // frag grenade: dark green body, steel cap, spoon and pin ring
      m = new THREE.Group(); const body = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: 0x3f5a2a })); body.scale.set(0.2, 0.27, 0.2); m.add(body);
      const cap = new THREE.Mesh(geo(0.14, 0.08, 0.14), new THREE.MeshBasicMaterial({ color: 0xaaaaaa })); cap.position.y = 0.3; m.add(cap);
      const spoon = new THREE.Mesh(geo(0.04, 0.3, 0.07), new THREE.MeshBasicMaterial({ color: 0x8a8a80 })); spoon.position.set(0.12, 0.14, 0); m.add(spoon);
      const ring = new THREE.Mesh(geo(0.1, 0.02, 0.1), new THREE.MeshBasicMaterial({ color: 0xd0c070 })); ring.position.set(-0.04, 0.38, 0); m.add(ring);
    } else if (kind === 'rocket') {   // body, orange warhead, fins and a hot exhaust plume; flies nose first
      m = new THREE.Group();
      const body = new THREE.Mesh(geo(0.22, 0.22, 1.3), new THREE.MeshBasicMaterial({ color: 0x9a9a92 })); m.add(body);
      const nose = new THREE.Mesh(geo(0.18, 0.18, 0.35), new THREE.MeshBasicMaterial({ color: 0xe05a20 })); nose.position.z = 0.8; m.add(nose);
      for (const a of [0, 1]) { const f = new THREE.Mesh(geo(a ? 0.7 : 0.05, a ? 0.05 : 0.7, 0.4), new THREE.MeshBasicMaterial({ color: 0x3a3a38 })); f.position.z = -0.5; m.add(f); }
      const fl = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); fl.scale.set(0.22, 0.22, 0.9); fl.position.z = -1.2; fl.userData.flame = true; m.add(fl);
    } else if (kind === 'mortar') {   // finned mortar bomb with a coloured band
      m = new THREE.Group();
      const body = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: 0x4a4a48 })); body.scale.set(0.3, 0.3, 0.6); m.add(body);
      const band = new THREE.Mesh(geo(0.62, 0.62, 0.12), bm); band.position.z = 0.15; m.add(band);
      for (const a of [0, 1]) { const f = new THREE.Mesh(geo(a ? 0.8 : 0.05, a ? 0.05 : 0.8, 0.3), new THREE.MeshBasicMaterial({ color: 0x2a2a2a })); f.position.z = -0.6; m.add(f); }
    } else if (kind === 'shell') {   // tank round: long, glowing tip
      m = new THREE.Group();
      const body = new THREE.Mesh(geo(0.2, 0.2, 1.1), new THREE.MeshBasicMaterial({ color: 0xcfa040 })); m.add(body);
      const tip = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); tip.scale.set(0.3, 0.3, 0.55); tip.position.z = 0.6; m.add(tip);
    } else { m = new THREE.Mesh(sphereG, bm); m.scale.setScalar({ plasma: 0.28, shell: 0.35, mortar: 0.6, grenade: 0.25, flame: 0.4 }[kind]); }
    m.userData.key = key; battle.add(m);
  }
  m.visible = true; return m;
}
function releaseMesh(m) { m.visible = false; pool[m.userData.key].push(m); }
function launch(o) { // o: kind,col,from(soldier),sx,sz,sy,tx,tz,ty,dmg,splash,side,wait
  const p = Object.assign({ wait: 0, ty: 0.9, sy: 1.3 }, o);
  if (o.from && o.from.def.snd) snd(o.from.def.snd, o.sx, o.sz); else if (o.kind !== 'bullet' || !o.from || o.from.def.key !== 'sniper') snd(SNDK[o.kind] || 'rifle', o.sx, o.sz); else snd('sniper', o.sx, o.sz);
  if (VW.man && o.from && o.from.reg && o.from.reg.cmdr) snd('kick', undefined, undefined, feelOf(o.from).thump);
  p.col = o.col || ({ bullet: 0xffe9a0, shell: 0xffa040, mortar: 0xc070ff, grenade: 0xb8ff9a, rocket: 0xffa060 }[o.kind] || 0xffffff);
  p.mesh = projMesh(o.kind, p.col);
  if (p.wait > 0) p.mesh.visible = false; else prep(p);
  projs.push(p);
}
function prep(p) { // work out the real launch velocity so the path arrives at the aim point under gravity
  if (p.from && !p.from.dead) { p.sx = p.from.x; p.sz = p.from.z; }
  const mine = fpOn && VW.man && !VW.ride && p.from && p.from.reg && p.from.reg.cmdr && !p.lob;
  if (mine) { const r = 0.24 * (1 - VW.ads), fx = Math.sin(VW.hd), fz = Math.cos(VW.hd); p.sx += fx * 1.1 - fz * r; p.sz += fz * 1.1 + fx * r; p.sy -= 0.12 * (1 - VW.ads) - 0.1; }
  if (p.mesh && p.mesh.scale && (p.kind === 'bullet' || p.kind === 'plasma')) p.mesh.scale.set(mine ? 1.3 : 1, mine ? 1.3 : 1, mine ? 1.8 : 1);
  const k = p.lob ? { spd: 19, g: 30 } : PK[p.kind], h = Math.hypot(p.tx - p.sx, p.tz - p.sz) || 0.01, T = Math.max(0.05, h / k.spd);
  p.vx = (p.tx - p.sx) / T; p.vz = (p.tz - p.sz) / T; p.vy = (p.ty - p.sy + 0.5 * k.g * T * T) / T; p.g = k.g; if (p.flat || (!p.lob && LINEAR[p.kind])) { p.vy = (p.ty - p.sy) / T; p.g = 0; }   // your own shots fly straight to the crosshair
  p.x = p.sx; p.y = p.sy; p.z = p.sz; p.t = 0; p.ox = p.sx; p.oz = p.sz;
  // shooters fire over the low cover they stand behind (sandbags, walls, rubble within a few steps), never into it
  p.ign = OBS.filter(o => { const d = Math.hypot(p.sx - o.x, p.sz - o.z); if (d < o.r + 0.2) return true; if (o.tree || o.cliff || o.h - H(o.x, o.z) >= 1.7) return false;
    return d < o.r + 3.2 || Math.hypot(p.tx - o.x, p.tz - o.z) < o.r + 2.2; });   // ...and the cover in front of the target only trims damage (fort rule), it does not eat the bullets
  p.mesh.visible = true; p.mesh.position.set(p.x, p.y, p.z);
  if (p.kind === 'grenade' || p.kind === 'mortar') diveWarn(p);
  if ((p.kind === 'grenade' || p.kind === 'rocket') && p.from && !p.from.dead) { p.from.throwT = p.kind === 'rocket' ? 0.5 : 0.38; p.from.rocketT = p.kind === 'rocket'; }
}
// where a round crossing this step meets a body: the first point inside the body's cylinder, and which part that is
function hitZone(e, ox, oy, oz, ex, ey, ez, r) {
  const A = ex * ex + ez * ez, fx = ox - e.x, fz = oz - e.z, C = fx * fx + fz * fz - r * r; let t0 = 0, t1 = 0;
  if (A < 1e-8) { if (C > 0) return null; t1 = 1; }
  else { const B = 2 * (fx * ex + fz * ez), D = B * B - 4 * A * C; if (D < 0) return null; const q = Math.sqrt(D); t0 = (-B - q) / (2 * A); t1 = (-B + q) / (2 * A); if (t1 < 0 || t0 > 1) return null; t0 = Math.max(0, t0); t1 = Math.min(1, t1); }
  const d = e.def, foot = H(e.x, e.z) + (e.elv || 0) + (d.fly ? 5 : 0), tall = d.veh || d.struct ? d.hh : d.hh * (1 - 0.38 * (e.stc || 0)) * (1 - 0.74 * (e.stp || 0)), top = d.fly ? foot + d.hh - 5 : H(e.x, e.z) + (e.elv || 0) + tall;
  const y0 = oy + ey * t0, y1 = oy + ey * t1; if (Math.max(y0, y1) < foot - 0.05 || Math.min(y0, y1) > top + 0.05) return null;
  const tm = clamp(A > 1e-8 ? -(fx * ex + fz * ez) / A : 0.5, t0, t1), y = clamp(oy + ey * tm, foot, top), f = (y - foot) / Math.max(0.1, top - foot);
  const lat = A > 1e-8 ? (fx * ez - fz * ex) / Math.sqrt(A) : 0, q = A > 1e-8 ? (fx * ex + fz * ez) / A : 0, sd = (fx - q * ex) * Math.cos(e.ang || 0) - (fz - q * ez) * Math.sin(e.ang || 0) < 0 ? -1 : 1;   // how far off the centre line the round passes
  return { t: t0, f, lat, sd, z: d.veh || d.struct ? 'body' : f > 0.8 ? 'head' : f > 0.42 && Math.abs(lat) > r * 0.5 ? 'arm' : f < 0.42 && Math.abs(lat) > r * 0.12 ? 'leg' : 'body' };
}
// ---------------------------------------------------------------- energy shields: a skin that flares where it is hit
const SHG = {};
function shieldSkin(s) {   // a second skin: a glowing copy laid over every armour plate and limb (not the gun)
  if (!THREE.ShaderMaterial || !s.g || !s.g.traverse) return null;
  const col = s.reg.side === 'U' ? 0xffc75a : 0x4fb6ff;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { k: { value: 0 }, age: { value: 0 }, col: { value: new THREE.Color(col) }, org: { value: new THREE.Vector3() }, hit: { value: new THREE.Vector3(0, 1, 0) } },
    vertexShader: 'uniform vec3 org; varying vec3 vN; varying vec3 vP; varying vec3 vV; void main(){ vP = (modelMatrix * vec4(position,1.0)).xyz - org; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float k; uniform float age; uniform vec3 col; uniform vec3 hit; varying vec3 vN; varying vec3 vP; varying vec3 vV;' +
      'float hex(vec2 p){ p.x *= 1.1547; p.y += mod(floor(p.x),2.0)*0.5; p = abs(fract(p)-0.5); return abs(max(p.x*1.5+p.y, p.y*2.0)-1.0); }' +
      'void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); float line = 1.0 - smoothstep(0.03, 0.16, hex(vec2(vP.x + vP.z, vP.y) * 11.0));' +
      'float d = distance(vP, hit); float ring = exp(-pow((d - age * 4.5) * 5.0, 2.0)); float spot = exp(-d * d * 9.0) * (1.0 - smoothstep(0.0, 0.35, age));' +
      'float a = 0.07 + rim * 0.7 + line * (0.12 + ring * 0.8 + spot * 0.7) + ring * 0.45 + spot * 0.8; gl_FragColor = vec4(mix(col, vec3(1.0), clamp(spot * 0.6 + ring * 0.25, 0.0, 1.0)), clamp(a * k, 0.0, 1.0)); }' });
  const skip = new Set(), list = [], meshes = [];
  for (const o of [s.rig && s.rig.wp, s.rig && s.rig.shield]) if (o && o.traverse) o.traverse(c => skip.add(c));
  s.g.traverse(o => { if (o.isMesh && o.visible && !skip.has(o) && o.geometry && o.material && !o.material.transparent) meshes.push(o); });
  for (const o of meshes) {
    const geo0 = o.geometry; if (!geo0.boundingBox) geo0.computeBoundingBox(); const bb = geo0.boundingBox; if (!bb) continue;
    const sz = bb.getSize(new THREE.Vector3()); if (Math.max(sz.x, sz.y, sz.z) < 0.09) continue;   // rivets and lights are too small to matter
    const c = bb.getCenter(new THREE.Vector3()), q = new THREE.Mesh(geo0, m), g = 1.07; q.scale.set(g, g, g); q.position.set(c.x * (1 - g), c.y * (1 - g), c.z * (1 - g)); q.visible = false; o.add(q); list.push(q);
  }
  return { material: m, list, on: false };
}
function skinShow(s, on) { const k = s.skin; if (k && k.list && k.on !== on) { k.on = on; for (const q of k.list) q.visible = on; } }
function shieldFlare(s, fx, fz, broke) {
  s.shFx = broke ? 0.7 : 0.45; s.shDur = s.shFx; s.shBroke = broke;
  if (!s.skin) s.skin = shieldSkin(s); if (!s.skin || !s.skin.material || !s.skin.material.uniforms) return;
  const a = Math.atan2(fx - s.x, fz - s.z), k = s.def.scale || 1;
  s.skin.material.uniforms.hit.value.set(Math.sin(a) * 0.4 * k, (s.hitY || 0.6) * 1.9 * k, Math.cos(a) * 0.4 * k);
}
function shieldTick(s, dt) {
  if (s.discFx > 0) { s.discFx -= dt; const d = s.rig && s.rig.shield; if (d && d.material) { const q = Math.max(0, s.discFx) / 0.3; d.material.opacity = 0.3 + 0.6 * q; d.scale.setScalar(1 + 0.14 * q); } }
  if (!(s.shFx > 0) || !s.skin || !s.skin.material || !s.skin.material.uniforms) return;
  s.shFx -= dt; const u = s.skin.material.uniforms, left = Math.max(0, s.shFx), age = s.shDur - left;
  u.age.value = age; u.org.value.copy(s.g.position); u.k.value = Math.min(1, left / (s.shDur * 0.6)) * (s.shBroke ? 0.75 + 0.25 * Math.sin(age * 60) : 1); skinShow(s, left > 0 && !s.dead);
}
function updateProjs(dt) {
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i];
    if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) prep(p); continue; }
    const ox = p.x, oy = p.y, oz = p.z;
    p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.t += dt;
    let done = false;
    if (PK[p.kind].hit) {  // swept hit test against every enemy along this step
      const ex = p.x - ox, ez = p.z - oz, L2 = ex * ex + ez * ez; let best = null, bt = 2, zone = null;
      for (const e of enemiesOf(p.side, p.from && p.from.reg)) {
        if (e === p.dg) continue;
        const t = L2 > 1e-6 ? clamp(((e.x - ox) * ex + (e.z - oz) * ez) / L2, 0, 1) : 0;
        const dx = e.x - (ox + ex * t), dz = e.z - (oz + ez * t), r = e.def.hr;
        if (p.kind === 'bullet' && !e.def.veh && !(e.crack > 0.1) && dx * dx + dz * dz < 6 && dx * dx + dz * dz >= r * r) { e.crack = e.def.key === 'grunt' ? 0.9 : 0.5; if (e.def.key === 'grunt' && rnd() < 0.3) { e.dodgeT = 0.25; e.dodgeSide = rnd() < 0.5 ? 1 : -1; e.ddx = (rnd() - 0.5) * 5; e.ddz = (rnd() - 0.5) * 5; } e.aimT = Math.max(0, (e.aimT || 0) - 0.15); }   // a round cracks past: duck and lose the aim
        const mine = !!(VW.man && p.from && p.from.reg && p.from.reg.cmdr), hz = hitZone(e, ox, oy, oz, ex, p.y - oy, ez, r + (mine && !e.def.veh && !e.def.struct ? 0.14 : 0));
        if (hz && hz.t < bt) { bt = hz.t; best = e; zone = hz; }
      }
      if (best && !p.splash && p.kind !== 'flame' && best.def.dodge && !(best.dodgeCd > 0) && !best.reg.routing && rnd() < 0.45) {   // elites sidestep incoming fire
        const el = Math.sqrt(L2) || 1, sg = rnd() < 0.5 ? 1 : -1; best.dodgeT = 0.3; best.dodgeCd = 3.5; best.dodgeSide = sg; best.ddx = -ez / el * sg * 9; best.ddz = ex / el * sg * 9; best.flash = 0.25; best.fc = [0.4, 0.8, 1]; p.dg = best; best = null;
      }
      let ob = null, ot = 2;   // rocks, walls, sandbags and trees stop shots
      for (const o of OBS) {
        if (p.ign.includes(o)) continue; if (o.bb && best && best.reg.bld === o.bb) continue;
        const t = L2 > 1e-6 ? clamp(((o.x - ox) * ex + (o.z - oz) * ez) / L2, 0, 1) : 0, dx = o.x - (ox + ex * t), dz = o.z - (oz + ez * t);
        if (dx * dx + dz * dz < o.r * o.r && oy + (p.y - oy) * t < o.h && t < ot) { ot = t; ob = o; }
      }
      if (ob && ot <= bt) { if (ob.wsec && p.side === 'C') hitWall(ob.wsec, p.dmg * (p.splash ? 0 : 0.7)); if (p.splash) detonate(p, ox + ex * ot, oz + ez * ot); else { puff(ox + ex * ot, oz + ez * ot); nearMiss(p, ox + ex * ot, oz + ez * ot); } done = true; }
      else if (best) { if (p.splash) detonate(p, ox + ex * bt, oz + ez * bt); else if (best.shE > 0 && !p.burn && ex * Math.sin(best.ang) + ez * Math.cos(best.ang) < -0.25 * Math.sqrt(L2)) { best.shE -= p.dmg; best.shT = 0; best.flash = 0.12; best.fc = [0.3, 0.7, 1]; best.discFx = 0.3; const hx = ox + ex * bt, hy = oy + (p.y - oy) * bt, hz2 = oz + ez * bt; fpSparks(hx, hy, hz2, 0x8fe4ff, 9); glowAt(false, hx, hy, hz2, 0x6ad8ff, 0.9, 0.14, 0.9); if (VW.man && p.from && p.from.reg && p.from.reg.cmdr) { VW.hitT = 0.18; VW.hitS = 1; VW.hitK = 0; snd('ric', best.x, best.z); } }   // energy shield soaks frontal shots
      else { const yours = VW.man && p.from && p.from.reg && p.from.reg.cmdr, hadSh = best.sh > 0, was = best.dead; if (yours) best.killPush = feelOf(p.from).push * (HEFT[best.def.key] || 0.5); best.hitY = zone ? zone.f : 0.6; best.hitZone = zone ? zone.z : 'body'; best.limbZone = best.hitZone; best.limbSide = zone ? zone.sd : 0; const head = best.hitZone === 'head' && !best.reg.cmdr; hurt(best, p.dmg * (head ? 1.7 : 1), p.ox, p.oz, p.from); if (head && yours && !was) snd('head'); if (yours && !was) { playerHit(best, p, hadSh); if (best.dead) snd('down'); } if (!best.dead) best.killPush = 0; if (p.burn) best.burnT = 3; if (p.from && p.from.reg && p.from.reg.cmdr) { VW.hitT = best.dead ? 0.42 : 0.22; VW.hitK = best.dead ? 1 : 0; VW.hitS = best.sh > 0 ? 1 : 0; snd('hit'); if (best.dead && !best.counted) { best.counted = true; const o = VW.kill; VW.kill = { hs: best.hitZone === 'head', n: (best.def.name || 'Enemy').replace(/s$/, ''), t: 2.2, c: o && o.t > 0 ? o.c + 1 : 1 }; } } } done = true; }
    }
    if (!done && p.y <= H(p.x, p.z) + 0.25 && p.vy < 0) { if (p.splash) detonate(p, p.x, p.z); else { puff(p.x, p.z); if (VW.man && p.from && p.from.reg && p.from.reg.cmdr) fpSparks(p.x, H(p.x, p.z) + 0.2, p.z, 0xffd27a, 5); nearMiss(p, p.x, p.z); } done = true; }
    if (!done && ((p.lim && p.t > p.lim) || p.t > 5 || Math.abs(p.x) > HALF + 40 || Math.abs(p.z) > HALF + 40)) done = true;
    if (done) { releaseMesh(p.mesh); projs.splice(i, 1); continue; }
    p.mesh.position.set(p.x, p.y, p.z);
    if (p.kind === 'bullet' || p.kind === 'plasma' || p.kind === 'rocket' || p.kind === 'mortar' || p.kind === 'shell') p.mesh.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
    else if (p.kind === 'grenade') { p.mesh.rotation.x += 13 * dt; p.mesh.rotation.z += 7 * dt; }
    if ((p.kind === 'rocket' || p.kind === 'mortar') && simT - (p.trT || 0) > 0.045) { p.trT = simT; trailPuff(p.x - p.vx * 0.02, p.y, p.z - p.vz * 0.02, p.kind === 'rocket'); }
    if (p.kind === 'rocket') { const fl = p.mesh.children[p.mesh.children.length - 1]; if (fl && fl.userData.flame) fl.scale.set(0.2 + rnd() * 0.08, 0.2 + rnd() * 0.08, 0.7 + rnd() * 0.5); }
  }
}
function nearMiss(p, x, z) {   // bullets cracking past keep heads down
  for (const e of enemiesOf(p.side, p.from && p.from.reg)) { const dx = e.x - x, dz = e.z - z; if (dx * dx + dz * dz < 16) e.reg.supp = Math.min(14, (e.reg.supp || 0) + 0.3); }
}
function detonate(p, x, z) {
  explode(x, z, p.splash, p.kind === 'mortar' ? 0xc070ff : 0xffa040);
  if (base && base.wall && p.side === 'C') for (const c of base.wall.secs) { if (c.dead) continue; const wx = clamp(x, base.wall.cx + c.x0, base.wall.cx + c.x1) - x, wz = clamp(z, base.wall.cz + c.z0, base.wall.cz + c.z1) - z; if (Math.hypot(wx, wz) < p.splash) hitWall(c, p.dmg * 0.9); }
  for (const e of enemiesOf(p.side, p.from && p.from.reg).slice()) {
    const dd = Math.hypot(e.x - x, e.z - z); if (dd >= p.splash) continue;
    hurt(e, p.dmg * (1 - dd / p.splash * 0.6) * (e.reg.wide ? 0.65 : 1), p.ox, p.oz, p.from); blastThrow(e, x, z, p.splash);
  }
}
const SPK = {};
function fpSparks(x, y, z, col, n) {   // a spray of chips and light where your round lands
  if (fxs.length > 150) return; const m = SPK[col] || (SPK[col] = new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  for (let i = 0; i < n; i++) { const o = new THREE.Mesh(boxG, m); o.position.set(x, y, z); o.scale.set(0.05, 0.05, 0.05); battle.add(o); const vx = (Math.random() - 0.5) * 7, vz = (Math.random() - 0.5) * 7; let vy = 1 + Math.random() * 4, last = 0;
    fxs.push({ m: o, t: 0, life: 0.22 + Math.random() * 0.16, r: 0, shared: true, upd: (f, u) => { const d = f.t - last; last = f.t; vy -= 14 * d; f.m.position.x += vx * d; f.m.position.y += vy * d; f.m.position.z += vz * d; f.m.scale.setScalar(0.055 * (1 - u) + 0.008); } }); }
}
function puff(x, z) {  // a missed shot hitting the dirt
  if (fxs.length > 50) return;
  const m = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: 0xc8b48a, transparent: true, opacity: 0.7 }));
  m.position.set(x, 0.3 + H(x, z), z); m.scale.setScalar(0.3); battle.add(m);
  fxs.push({ m, t: 0, life: 0.3, r: 0.9 });
}
const boxG = new THREE.BoxGeometry(1, 1, 1), ringG = new THREE.RingGeometry(0.82, 1, 28).rotateX(-Math.PI / 2);
const debrisM = [new THREE.MeshBasicMaterial({ color: 0x3b3226 }), new THREE.MeshBasicMaterial({ color: 0x6b5a3e }), new THREE.MeshBasicMaterial({ color: 0x2a2a2a })];
function trailPuff(x, y, z, hot) {   // smoke behind a rocket or mortar bomb
  if (fxs.length > 130) return;
  const m = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: hot ? 0xd8d4cc : 0x8a8a86, transparent: true, opacity: 0.55, depthWrite: false }));
  m.position.set(x, y, z); battle.add(m); const sz = hot ? 0.3 : 0.22;
  fxs.push({ m, t: 0, life: 0.8, r: 0, upd: (f, u) => { f.m.scale.setScalar(sz * (1 + 2.2 * u)); f.m.material.opacity = 0.5 * (1 - u); } });
}
function explode(x, z, r, col) {
  { const c = VW.man ? cmdrSoldier() : null, d = Math.hypot(x - (c ? c.x : cam.x), z - (c ? c.z : cam.z)); jolt(clamp(r / 6, 0, 1) * clamp(1 - d / (c ? 40 : 60), 0, 1)); }
  lamp(x, H(x, z) + 2.5, z, col, clamp(2 + r * 0.8, 3, 8), clamp(r * 7, 14, 60), 0.55);
  snd('boom', x, z, clamp(r / 6, 0.4, 1.4));
  const gy = H(x, z), n = fxs.length, big = r >= 4, kk = clamp(r, 2, 12);
  const fb = (c, y, life, size, add) => {
    const m = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 1, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false }));
    m.position.set(x, gy + y, z); battle.add(m);
    fxs.push({ m, t: 0, life, r, upd: (f, u) => { const e = 1 - (1 - u) * (1 - u); f.m.scale.set(size * (0.25 + e * 0.95), size * (0.2 + e * 0.8), size * (0.25 + e * 0.95)); f.m.position.y = gy + y + size * 0.35 * e; f.m.material.opacity = (1 - u * u); } });
  };
  fb(col, 0.8, 0.45, r * 0.5, false);                                       // orange fireball
  fb(0xfff0b8, 0.9, 0.22, r * 0.32, true);                                   // white-hot core
  if (n > 160) return;
  if (r >= 2.5) {                                                           // shockwave ring along the ground
    const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(x, gy + 0.2, z); battle.add(m);
    fxs.push({ m, t: 0, life: 0.4, r, upd: (f, u) => { f.m.scale.setScalar(r * (0.3 + 1.5 * u)); f.m.material.opacity = 0.6 * (1 - u); } });
  }
  if (n > 120) return;
  const ns = big ? 2 : 1;                                                   // smoke column
  for (let i = 0; i < ns; i++) {
    const m = new THREE.Mesh(sphereG, new THREE.MeshBasicMaterial({ color: i ? 0x3a3835 : 0x242322, transparent: true, opacity: 0.7, depthWrite: false }));
    const ox = (rnd() - 0.5) * kk * 0.4, oz = (rnd() - 0.5) * kk * 0.4, life = 1.0 + rnd() * 0.7 + kk * 0.04, y0 = 0.8 + i * 0.8, sz = kk * (0.13 + rnd() * 0.06);
    m.position.set(x + ox, gy + y0, z + oz); battle.add(m);
    fxs.push({ m, t: 0, life, r, upd: (f, u) => { f.m.position.y = gy + y0 + (2 + kk * 0.5) * u * life * 0.6; f.m.position.x = x + ox + u * 1.2; f.m.scale.setScalar(sz * (0.6 + 1.3 * Math.sqrt(u))); f.m.material.opacity = 0.5 * (1 - u) * Math.min(1, u * 6); } });
  }
  const nd = Math.round(kk * (big ? 1.2 : 0.8));                            // flying dirt and debris
  for (let i = 0; i < nd; i++) {
    const m = new THREE.Mesh(boxG, debrisM[(rnd() * 3) | 0]), sz = 0.12 + rnd() * 0.22, a = rnd() * 6.283, v = (3 + rnd() * kk * 0.9) * (0.5 + rnd() * 0.7), vy0 = 5 + rnd() * kk * 0.8;
    let px = x, py = gy + 0.6, pz = z, vy = vy0; m.scale.setScalar(sz); m.position.set(px, py, pz); battle.add(m);
    const vx = Math.cos(a) * v, vz = Math.sin(a) * v, sp = (rnd() - 0.5) * 12;
    fxs.push({ m, t: 0, life: 0.95, r: 0, shared: true, upd: (f, u) => { const dt = 0.016; vy -= 22 * dt; px += vx * dt; pz += vz * dt; py = Math.max(H(px, pz) + 0.05, py + vy * dt); f.m.position.set(px, py, pz); f.m.rotation.x += sp * dt; f.m.rotation.z += sp * dt * 0.7; if (u > 0.75) f.m.scale.setScalar(sz * (1 - (u - 0.75) * 4)); } });
  }
  if (r >= 3 && fxs.filter(f => f.scorch).length < 14) {                    // scorch mark that fades slowly
    const sc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.75, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0a0907, transparent: true, opacity: 0.5, depthWrite: false }));
    sc.position.set(x, 0.1 + gy, z); battle.add(sc);
    fxs.push({ m: sc, t: 0, life: 14, r: 0, scorch: true, upd: (f, u) => { f.m.material.opacity = 0.5 * (1 - u); } });
  }
}
function updateFx(dt) {
  lampTick(dt); glowTick(dt);
  for (let i = fxs.length - 1; i >= 0; i--) {
    const f = fxs[i]; f.t += dt; const u = f.t / f.life;
    if (u >= 1) { battle.remove(f.m); if (!f.shared) f.m.material.dispose(); fxs.splice(i, 1); continue; }
    if (f.upd) { f.upd(f, u); continue; }
    f.m.scale.setScalar(0.5 + f.r * u); f.m.material.opacity = 0.8 * (1 - u);
  }
}
function manualShot(s) {   // true aim: the shot goes where the crosshair points, with spread
  aimShot(s);
}
function cmdrDownTick(reg, dt) {   // the commander is incapacitated: squads can revive him, medics faster
  const s = reg.soldiers[0]; if (!s) return;
  reg.cmT -= dt; reg.cmP = reg.cmP || 0;
  const helpers = regs.filter(r => r.side === 'U' && !r.ally && !r.struct && !r.cmdr && !r.gone && !r.routing && !r.def.veh);
  if (!helpers.length) { cmdrOut(reg); return; }
  let rate = 0; for (const r of helpers) for (const q of r.alive) if ((q.x - s.x) ** 2 + (q.z - s.z) ** 2 < 36) { rate = Math.max(rate, q.def.heal ? 0.38 : 0.13); }
  reg.cmP += rate * dt;
  reg.cmCall = (reg.cmCall || 0) - dt; if (reg.cmCall <= 0) { reg.cmCall = 1; let nb = null, nd = 1e9; for (const r of helpers) { const dd = Math.hypot(r.x - s.x, r.z - s.z); if (dd < nd) { nd = dd; nb = r; } } if (nb && nd > 4 && (!nb.order || nb.order.type !== 'attack')) { nb.order = { type: 'move', x: s.x, z: s.z }; nb.postTo = null; } }
  if (reg.cmP >= 1) {   // back on your feet
    reg.cmDown = false; reg.cmP = 0; s.dead = false; s.hp = s.def.hp * 0.5; s.sh = s.maxSh; s.fall = 0; s.lastHit = simT; s.flash = 0;
    s.dn = 0; s.rise = 1; army.U.push(s); const ci = corpses.indexOf(s); if (ci >= 0) corpses.splice(ci, 1); if (!reg.ally) stats.U = Math.max(0, stats.U - 1); s.g.rotation.x = 0; reg.alive = [s]; reg.morale = Math.max(reg.morale, 60);
    say('Back on your feet'); { const hh = $('hint'); if (hh) { hh.textContent = ''; hh.style.opacity = 0; } } return;
  }
  if (reg.cmT <= 0) { cmdrOut(reg); return; }
  const hh = $('hint'); if (hh) { hh.style.opacity = 1; hh.textContent = 'YOU ARE DOWN: ' + Math.ceil(reg.cmT) + 's. Get a squad (medics are faster) to reach you'; }
}
function cmdrOut(reg) {   // nobody got to you in time: you're out, and your troops finish the fight on their own
  reg.cmOut = true; reg.gone = true; regDown(reg);
  for (const r of regs) if (r.side === 'U' && r !== reg && !r.gone && !r.struct && !(mis && mis.allies.includes(r))) { r.role = 'assault'; r.order = null; r.q = []; r.hold = false; r.postTo = null; r.follow = null; r.folA = null; r.ovT = 0; r.roleT = 0; }
  say('You are out of the battle. Your troops fight on.'); const hh = $('hint'); if (hh) { hh.textContent = ''; hh.style.opacity = 0; }
}
function shoot(s, tg, dd) {
  s.reg.fireT = simT;
  if (s.def.mag && --s.mag <= 0) { s.mag = s.def.mag; s.reloadT = s.rlDur = s.def.reload * (0.9 + rnd() * 0.2); s.shots = 0; }   // empty: reload (Covenant: vent the plasma)
  if (s.rig && s.rig.muzzle) { s.rig.muzzle.scale.setScalar(0.8 + rnd() * 1.1); s.rig.muzzle.rotation.z = rnd() * 3; }
  const d = s.def, k = PK[d.proj]; s.rec = 1; s.mz = 0.11; flashAt(s);
  if (d.burst) {   // short bursts, then a pause; same overall rate of fire
    s.shots++;
    if (s.shots >= d.burst) { s.shots = 0; s.cd = d.cd * (d.burst - (d.burst - 1) * 0.4) * (0.85 + rnd() * 0.3); }
    else s.cd = d.cd * 0.4;
  } else s.cd = d.cd * (0.85 + rnd() * 0.3);
  const settle = d.aim ? Math.min(1, s.aimT / (d.aim * 3)) : 1, aimMul = 1.35 - 0.45 * settle, bl = 1 + (s.bloom || 0);
  s.bloom = Math.min(2, (s.bloom || 0) + (d.kick || 0));
  const sy = (d.veh ? 2.0 : 1.35 * (d.scale || 1)) + H(s.x, s.z) + (s.elv || 0) + (d.fly ? 9 : 0), lead = d.splash ? 0.85 : 1;
  let ax = tg.x, az = tg.z, h = dd;
  for (let i = 0; i < 2; i++) { const T = h / k.spd; ax = tg.x + tg.vx * T * lead; az = tg.z + tg.vz * T * lead; h = Math.hypot(ax - s.x, az - s.z) || 0.01; }
  // spread: worse when the shooter is moving, worse at long range, a bit worse vs a moving target
  const sig = d.spread * (s.moving ? 1 + d.movePen : 1) * (1 + 0.5 * dd / d.range) * (tg.moving ? 1.15 : 1) * aimMul * bl * (1 + 0.08 * (s.reg.supp || 0));
  const g1 = gauss(), g2 = gauss();
  let ay;
  if (d.splash) { ax += g1 * h * sig; az += g2 * h * sig; ay = 0.3 + H(ax, az); }
  else {
    const ux = (ax - s.x) / h, uz = (az - s.z) / h;
    ax += -uz * g1 * h * sig; az += ux * g1 * h * sig; ay = tg.def.aimY + H(tg.x, tg.z) + (tg.elv || 0) + g2 * h * sig * 0.8;
  }
  launch({ kind: d.proj, col: d.pcol, from: s, sx: s.x, sz: s.z, sy, tx: ax, tz: az, ty: ay, dmg: d.dmg * (d.pellets ? d.pellets * 0.5 : 1) * (base && base.fu && base.fu.dmg && s.reg.side === 'U' ? 1 + 0.1 * base.fu.dmg : 1) * (base && base.turUp && d.key === 'auto' ? 1 + 0.25 * base.turUp : 1), splash: d.splash || 0, side: s.reg.side, burn: d.burn || 0, lob: d.lob || 0 });
  if (d.lob) { for (let i = 0; i < 4; i++) trailPuff(s.x + (rnd() - 0.5) * 0.8, sy, s.z + (rnd() - 0.5) * 0.8, i < 2); }   // a thump of smoke from the tube
}

// ---------------------------------------------------------------- abilities + orders
let armedBoard = false, armedFollow = false, armedDig = 0, digA = null, digHover = null, digLineM = null, digRing = null, digN = 0;
function digPreview() {   // show where the wall will go: a start marker, and a line to the pointer on a mouse
  const on = armedDig === 2 && digA;
  if (!digLineM) { digLineM = new THREE.Mesh(geo(1, 0.12, 0.7), new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.7, depthTest: false })); digLineM.renderOrder = 7; battle.add(digLineM);
    digRing = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.8, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.9, depthTest: false })); digRing.renderOrder = 7; battle.add(digRing); }
  digRing.visible = !!on; digLineM.visible = !!(on && digHover);
  if (!on) return; digRing.position.set(digA.x, H(digA.x, digA.z) + 0.4, digA.z);
  if (digHover) { const dx = digHover.x - digA.x, dz = digHover.z - digA.z, L = Math.hypot(dx, dz) || 0.01, mx = digA.x + dx / 2, mz = digA.z + dz / 2; digLineM.scale.x = Math.min(L, DIGMAX * Math.max(1, sel.length)); digLineM.position.set(mx, H(mx, mz) + 0.6, mz); digLineM.rotation.y = Math.atan2(-dz, dx); }
}
const DIGMAX = 26;
function digLine(a, b) {   // clamp a drawn line to a sensible length
  let dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz);
  const k = Math.max(1, sel.filter(q => !q.def.veh && !q.routing).length), mx = DIGMAX * k;
  if (L > mx) { b = { x: a.x + dx / L * mx, z: a.z + dz / L * mx }; L = mx; }
  return { b, L };
}
function startDig(a, b0) {
  const inf = sel.filter(q => !q.def.veh && !q.routing && !q.gone); if (!inf.length) { say('Select an infantry squad first'); return; }
  const { b, L } = digLine(a, b0); if (L < 5) { say('Wall too short: pick points further apart'); return; }
  const k = Math.max(1, Math.min(inf.length, Math.floor(L / 6)));
  for (let i = 0; i < inf.length; i++) {
    const q = inf[i]; if (i >= k) break;
    const ax = a.x + (b.x - a.x) * i / k, az = a.z + (b.z - a.z) * i / k, bx = a.x + (b.x - a.x) * (i + 1) / k, bz = a.z + (b.z - a.z) * (i + 1) / k, sl = Math.hypot(bx - ax, bz - az) || 1;
    let nx = -(bz - az) / sl, nz = (bx - ax) / sl; if (nx < -0.01 || (Math.abs(nx) <= 0.01 && nz < 0)) { nx = -nx; nz = -nz; }   // normal points at the enemy
    q.postTo = null; q.follow = null;
    q.dig = { ax, az, bx, bz, L: sl, nx, nz, n: Math.max(3, Math.round(sl / 0.95)), prog: 0, placed: 0, on: false, marks: [], gh: [] };
    { const dd = q.dig, ang = Math.atan2(-(bz - az), bx - ax), gm = new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.45, depthWrite: false });   // see-through bags show the planned wall
      for (let k = 0; k < dd.n; k++) { const t = k / dd.n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, m = new THREE.Mesh(geo(1.0, 0.9, 0.55), gm); m.position.set(x, H(x, z) + 0.45, z); m.rotation.y = ang; battle.add(m); dd.gh.push(m); } }
    q.order = { type: 'move', x: (ax + bx) / 2 - nx * 2.4, z: (az + bz) / 2 - nz * 2.4 }; q._do = q.order;
  }
  if (base) base.didDig = true; say('Building sandbags: ' + Math.round(L) + ' units of wall');
}
function cancelDig(reg, why) { if (!reg.dig) return; for (const m of reg.dig.gh) battle.remove(m); reg.dig = null; reg.digging = false; if (why) say(why); }
// ---- energy barriers: the Covenant's version of a sandbag line (same cover rules, a glowing field between emitter posts)
const energyBars = [];
function makeBarrier(ax, az, bx, bz) {   // low curved alien panels (about knee-high) with a glowing strip along them
  const g = new THREE.Group(); battle.add(g);
  const L = Math.hypot(bx - ax, bz - az) || 1, n = Math.max(2, Math.round(L / 2.4)), ang = Math.atan2(-(bz - az), bx - ax), obs = [];
  const dxn = (bx - ax) / L, dzn = (bz - az) / L, nx = -dzn, nz = dxn, metal = mat(0x4b3f6b), trim = mat(0x8a78b8), dark = mat(0x2f2745), strip = new THREE.MeshBasicMaterial({ color: 0xb070ff });
  const sl = L / n, sub = sl / 3, bow = [0, 0.16, 0], turn = [0.22, 0, -0.22];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const t = (i * 3 + k + 0.5) / (n * 3), x = ax + (bx - ax) * t + nx * bow[k], z = az + (bz - az) * t + nz * bow[k], y = H(x, z);
    const a = part(g, sub + 0.06, 1.0, 0.34, metal, x, y + 0.48, z); a.rotation.y = ang + turn[k];
    const c = part(g, sub + 0.06, 0.09, 0.44, trim, x, y + 1.02, z); c.rotation.y = ang + turn[k];
    const s2 = part(g, sub + 0.02, 0.07, 0.37, strip, x, y + 0.68, z); s2.rotation.y = ang + turn[k];
  }
  for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, y = H(x, z); part(g, 0.24, 1.2, 0.24, dark, x, y + 0.6, z); part(g, 0.16, 0.16, 0.16, strip, x, y + 1.28, z); }
  const no = Math.max(3, Math.round(L / 0.95)); for (let k = 0; k < no; k++) { const t = k / no, x = ax + (bx - ax) * t, z = az + (bz - az) * t; const o = { x, z, r: 0.6, h: 1.1 + H(x, z), solid: false, dug: true }; OBS.push(o); obs.push(o); }
  const e = { g, obs, mats: [strip], ph: rnd() * 6 }; energyBars.push(e); return e;
}
function makeSandLine(ax, az, bx, bz) {   // an instant sandbag line for the AI (same look and cover as the player's)
  const L = Math.hypot(bx - ax, bz - az) || 1, n = Math.max(3, Math.round(L / 0.95)), ang = Math.atan2(-(bz - az), bx - ax);
  for (let k = 0; k < n; k++) {
    const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    part(battle, 1.0, 0.5, 0.55, mat(0xb59e6a), x, H(x, z) + 0.25, z).rotation.y = ang;
    part(battle, 0.9, 0.45, 0.5, mat(0xa08c5c), x + Math.cos(ang) * 0.2, H(x, z) + 0.72, z - Math.sin(ang) * 0.2).rotation.y = ang + 0.1;
    OBS.push({ x, z, r: 0.6, h: 1.1 + H(x, z), solid: false, dug: true });
  }
}
function digStep(dt) {
  for (const e of energyBars) for (const m of e.mats) m.color.setHSL(0.75, 1, 0.64 + 0.1 * Math.sin(simT * 3 + e.ph));
  for (const q of regs) {
    const d = q.dig; if (!d) { q.digging = false; continue; }
    if (q.gone || q.routing || !q.alive.length) { cancelDig(q); continue; }
    if (q.order && q.order !== q._do) { cancelDig(q, 'Digging stopped'); continue; }   // a new order ends the job; the part already built stays
    const mx = (d.ax + d.bx) / 2 - d.nx * 2.4, mz = (d.az + d.bz) / 2 - d.nz * 2.4;
    if (!d.on) {
      if (Math.hypot(q.x - mx, q.z - mz) < 5 + d.L * 0.35) { d.on = true; q.order = null; q.digging = true; }
      else { if (!q.order) { q.order = { type: 'move', x: mx, z: mz }; q._do = q.order; } q.digging = false; continue; }
    }
    q.digging = true; q.facing = turnToward(q.facing, Math.atan2(d.nx, d.nz), 3 * dt);
    d.prog += dt * 0.55 * q.alive.length;
    while (d.placed < d.n && d.placed < d.prog) {
      const t = d.placed / d.n, x = d.ax + (d.bx - d.ax) * t, z = d.az + (d.bz - d.az) * t, ang = Math.atan2(-(d.bz - d.az), d.bx - d.ax);
      const m = part(battle, 1.0, 0.5, 0.55, mat(0xb59e6a), x, H(x, z) + 0.25, z); m.rotation.y = ang;
      const m2 = part(battle, 0.9, 0.45, 0.5, mat(0xa08c5c), x + Math.cos(ang) * 0.2, H(x, z) + 0.72, z - Math.sin(ang) * 0.2); m2.rotation.y = ang + 0.1;
      OBS.push({ x, z, r: 0.6, h: 1.1 + H(x, z), solid: false, dug: true }); d.marks.push(m, m2); if (d.gh[d.placed]) battle.remove(d.gh[d.placed]); d.placed++;
    }
    if (d.placed >= d.n) finishDig(q, d);
  }
}
function finishDig(q, d) {
  const cx = (d.ax + d.bx) / 2 - d.nx * 3, cz = (d.az + d.bz) / 2 - d.nz * 3, rad = Math.max(8, d.L / 2 + 3), cnt = Math.max(6, Math.round(d.L / 1.6)), slots = [];
  for (const off of [1.6, 3.4]) for (let i = 0; i < cnt; i++) { const t = (i + 0.5) / cnt; slots.push([d.ax + (d.bx - d.ax) * t - d.nx * off, d.az + (d.bz - d.az) * t - d.nz * off]); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.35, rad, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }));
  ring.position.set(cx, H(cx, cz) + 0.3, cz); battle.add(ring);
  POSTS.push({ name: 'Sandbags ' + (++digN), x: cx, z: cz, r: rad, ring, occ: null, dir: 1, slots, dug: true });
  q.dig = null; q.digging = false; q.order = null; q.postTo = null; say('Sandbags built: tap them to man the line');
}
function digBtn() {
  if (!sel.some(q => !q.def.veh && !q.routing)) { say('Select an infantry squad first'); return; }
  armedDig = armedDig ? 0 : 1; digA = null; armed = false; armedBoard = false; armedFollow = false; armedShip = null;
  $('hint').style.opacity = 1; $('hint').textContent = armedDig ? 'Press and drag where the sandbag wall goes' : ''; refreshButtons();
}
// ---- patrol loops for vehicles and aircraft: tap 2-6 points and they drive the loop forever, shooting as they go
let patrolMode = false, patrolPts = [], patrolDraw = null;
function patrolLine(pts, col) {
  const v = pts.concat([pts[0]]).map(q => new THREE.Vector3(q.x, H(q.x, q.z) + 0.6, q.z));
  const g = new THREE.BufferGeometry().setFromPoints(v), l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.85 }));
  scene.add(l); return l;
}
function clearPatrol(reg) { if (reg.patrolLine) { scene.remove(reg.patrolLine); reg.patrolLine = null; } reg.patrol = null; reg._po = null; }
function patrolTick(reg, dt) {
  const P = reg.patrol; if (!P) return;
  if (reg.routing || (reg.order && reg.order !== reg._po)) { clearPatrol(reg); return; }   // any new order from you ends the patrol
  reg.pT = (reg.pT || 0) - dt; if (reg.pT > 0) return; reg.pT = 0.4;
  const t = P.pts[P.i];
  if (Math.hypot(t.x - reg.x, t.z - reg.z) < 5) { P.i = (P.i + 1) % P.pts.length; reg._po = reg.order = { type: 'move', x: P.pts[P.i].x, z: P.pts[P.i].z }; }
  else if (!reg.order) { reg._po = reg.order = { type: 'move', x: t.x, z: t.z }; }
}
function patrolBtn() {
  if (patrolMode) {
    if (patrolPts.length < 2) { say('Tap at least 2 points first'); return; }
    const vs = sel.filter(q => q.def.veh && !q.routing); patrolMode = false; if (patrolDraw) { scene.remove(patrolDraw); patrolDraw = null; }
    if (!vs.length) { patrolPts = []; refreshButtons(); return; }
    for (const r of vs) {
      clearPatrol(r); r.postTo = null; r.follow = null; let bi = 0, bd = 1e9; patrolPts.forEach((q, i) => { const d = Math.hypot(q.x - r.x, q.z - r.z); if (d < bd) { bd = d; bi = i; } });
      r.patrol = { pts: patrolPts.map(q => ({ x: q.x, z: q.z })), i: bi }; r.patrolLine = patrolLine(r.patrol.pts, r.def.fly ? 0x8ad0ff : 0xffd24a);
      r._po = r.order = { type: 'move', x: r.patrol.pts[bi].x, z: r.patrol.pts[bi].z };
    }
    say('Patrol started: ' + vs.length + ' unit' + (vs.length > 1 ? 's' : '') + ' on a ' + patrolPts.length + '-point loop'); patrolPts = []; $('hint').textContent = ''; refreshButtons(); return;
  }
  if (sel.some(q => q.patrol)) { for (const r of sel) if (r.patrol) { clearPatrol(r); r.order = null; } say('Patrol ended'); refreshButtons(); return; }
  if (!sel.some(q => q.def.veh && !q.routing)) { say('Select a vehicle or Falcon first'); return; }
  patrolMode = true; patrolPts = []; armed = false; armedDig = 0; digA = null; armedBoard = false; armedFollow = false; armedShip = null;
  $('hint').style.opacity = 1; $('hint').textContent = 'Tap 2 to 6 points for the loop, then tap Patrol again to start'; refreshButtons();
}
function patrolAdd(p) {
  if (patrolPts.length >= 6) { say('Six points is the most: tap Patrol to start'); return; }
  patrolPts.push({ x: clamp(p.x, -HALF + 4, HALF - 4), z: clamp(p.z, -HALF + 4, HALF - 4) });
  if (patrolDraw) scene.remove(patrolDraw); patrolDraw = patrolPts.length >= 2 ? patrolLine(patrolPts, 0xffffff) : null; refreshButtons();
}
function followTick(reg, dt) {   // convoy: stay just behind the squad you are attached to
  const t = reg.follow;
  if (!t || t.gone || t.side !== reg.side) { reg.follow = null; return; }
  if (reg.order && reg.order !== reg._fo) { reg.follow = null; return; }   // you gave a new order: the attachment ends
  reg.fT = (reg.fT || 0) - dt; if (reg.fT > 0) return; reg.fT = 0.5;
  const f = t.facing, bx = -Math.sin(f), bz = -Math.cos(f), n = regs.filter(q => q.follow === t).indexOf(reg), side = (n % 2 ? 1 : -1) * (3 + 3 * Math.floor(n / 2));
  const gx = clamp(t.x + bx * 8 + Math.cos(f) * side, -HALF + 4, HALF - 4), gz = clamp(t.z + bz * 8 - Math.sin(f) * side, -HALF + 4, HALF - 4);
  if (Math.hypot(gx - reg.x, gz - reg.z) > 3.5) { reg.postTo = null; reg._fo = reg.order = { type: 'move', x: gx, z: gz }; } else if (reg.order === reg._fo) { reg.order = null; reg._fo = null; }
}
function followBtn() {
  if (sel.some(r => r.follow)) { for (const r of sel) { if (r.follow) { r.follow = null; if (r.order === r._fo) r.order = null; } } say('Convoy ended'); refreshButtons(); return; }
  if (!sel.length) { say('Select a squad first'); return; }
  armedFollow = !armedFollow; armed = false; armedBoard = false; armedShip = null; $('hint').style.opacity = 1; $('hint').textContent = armedFollow ? 'Tap the squad to follow' : ''; refreshButtons();
}
function startBoard(reg, v) {
  if (!reg || reg.key !== 'spartan' || reg.board || (reg.boardCd || 0) > 0 || reg.routing || reg.gone || !v || v.gone || !v.def.veh || v.side === reg.side) return false;
  reg.board = { v, st: 'run', t: 0, fx: 0 }; reg.boardCd = 45; reg.postTo = null; return true;
}
function endBoard(reg, ok) { reg.board = null; reg.order = null; if (!ok) say('Boarding failed'); }
function boardTick(reg, dt) {
  const b = reg.board, v = b.v;
  if (reg.routing || v.gone || v.side === reg.side) { endBoard(reg, false); return; }
  const dist = Math.hypot(v.x - reg.x, v.z - reg.z);
  if (b.st === 'run') {
    reg.order = { type: 'move', x: v.x, z: v.z };
    if (dist < 7) { b.st = 'hack'; b.t = 0; reg.order = { type: 'move', x: reg.x, z: reg.z }; say(reg.def.name + ': breaking into the ' + v.def.name.replace(/s$/, '')); }
  } else {
    v.jam = 0.4; if (dist > 9) reg.order = { type: 'move', x: v.x + 3, z: v.z + 3 };
    b.t += dt * reg.alive.length / reg.def.n; b.fx -= dt;
    if (b.fx <= 0) { b.fx = 0.35; puff(v.x + (rnd() - 0.5) * 2, v.z + (rnd() - 0.5) * 2); }
    if (b.t >= 8) {   // the vehicle is ours
      army[v.side] = army[v.side].filter(q => q.reg !== v);
      v.side = reg.side; v.facing = Math.PI / 2; v.order = null; v.routing = false; v.morale = 100; v.jam = 0; v.captured = true; v.supp = 0;
      for (const q of v.alive) { q.tgt = null; q.flash = 0.5; q.fc = [0.3, 1, 0.5]; army[v.side].push(q); }
      endBoard(reg, true); buildCards(); select([v]); say(v.def.name.replace(/s$/, '') + ' captured!');
    }
  }
}
function useAbility(reg, pt) {
  const d = reg.def;
  if (!d.ab || reg.abCd > 0 || reg.routing || reg.gone) return false;
  if (d.targeted && pt) {
    const dx = pt.x - reg.x, dz = pt.z - reg.z, l = Math.hypot(dx, dz) || 1;
    if (l > d.abRange) pt = { x: reg.x + dx / l * d.abRange, z: reg.z + dz / l * d.abRange };
  }
  if (d.ab === 'grenade') {
    for (let k = 0; k < 2; k++) {
      const src = reg.alive[(rnd() * reg.alive.length) | 0];
      launch({ kind: 'grenade', from: src, sx: src.x, sz: src.z, sy: 1.6, tx: pt.x + (rnd() - 0.5) * 6, tz: pt.z + (rnd() - 0.5) * 6, ty: 0.3,
        tgt: null, dmg: 42, splash: 5.5, side: reg.side, wait: k * 0.22 });
    }
  } else if (d.ab === 'rocket') {
    for (let k = 0; k < (d.rk || 2); k++) {
      const src = reg.alive[(rnd() * reg.alive.length) | 0];
      launch({ kind: 'rocket', from: src, sx: src.x, sz: src.z, sy: 1.6, tx: pt.x + (rnd() - 0.5) * 5, tz: pt.z + (rnd() - 0.5) * 5, ty: 0.3,
        tgt: null, dmg: 95, splash: 6.5, side: reg.side, wait: k * 0.35 });
    }
  } else if (d.ab === 'overshield') {
    for (const s of reg.alive) { s.sh = s.maxSh * 1.6; s.flash = 0.5; s.fc = [0.2, 0.45, 1]; }
  } else if (d.ab === 'charge') {
    const dx = pt.x - reg.x, dz = pt.z - reg.z, l = Math.hypot(dx, dz) || 1;
    reg.order = { type: 'move', x: clamp(pt.x + dx / l * 15, -HALF, HALF), z: clamp(pt.z + dz / l * 15, -HALF, HALF) };
    reg.boost = 3.2; reg.boostMul = 2.1; reg.crush = true;
    for (const s of reg.alive) s.crushed = new Set();
  } else if (d.ab === 'rush') { reg.boost = 3; reg.boostMul = 1.9; reg.charge = simT + 5; }
  reg.abCd = d.abCd; return true;
}
function nearestSoldier(list, p, maxD) {
  let best = null, bd = maxD * maxD;
  for (const s of list) { const q = (s.x - p.x) ** 2 + (s.z - p.z) ** 2; if (q < bd) { bd = q; best = s; } }
  return best;
}
function moveSel(x, z) {
  if (!sel.length) return;
  let cx = 0, cz = 0; for (const r of sel) { cx += r.x; cz += r.z; } cx /= sel.length; cz /= sel.length;
  issueMove({ x, z }, null, false);
}

// ---------------------------------------------------------------- order system
let omode = null, oq = false, ofm = 'keep', cgrp = [[], [], [], [], []], cgrpT = 0, boxMode = false;
const FMS = ['keep', 'line', 'wedge'], FMN = { keep: 'Keep', line: 'Line', wedge: 'Wedge' };
function ordUnits() { return sel.filter(r => !r.struct && !r.routing && !r.gone && !r.aboard); }
function issueMove(p, fv, am) {   // p: ground point; fv: drag vector {x,z} for facing (or null)
  VW.fol = null;
  const us = ordUnits(); if (!us.length) return;
  let cx = 0, cz = 0; for (const r of us) { cx += r.x; cz += r.z; } cx /= us.length; cz /= us.length;
  let f = fv && Math.hypot(fv.x, fv.z) > 2 ? Math.atan2(fv.x, fv.z) : Math.atan2(p.x - cx, p.z - cz);
  const fm = fv && ofm === 'keep' && us.length > 1 ? 'line' : ofm, n = us.length, fx = Math.sin(f), fz = Math.cos(f), rx = Math.cos(f), rz = -Math.sin(f);
  let spots = null;
  if (n > 1 && fm !== 'keep') {
    const sorted = us.slice().sort((a, b) => (a.x * rx + a.z * rz) - (b.x * rx + b.z * rz)); spots = new Map();
    sorted.forEach((r, i) => { let lat, back = 0; if (fm === 'line') lat = (i - (n - 1) / 2) * 9; else { const k = Math.ceil(i / 2), sd = i % 2 ? 1 : -1; lat = i === 0 ? 0 : sd * k * 8; back = k * 7; } spots.set(r, [p.x + rx * lat - fx * back, p.z + rz * lat - fz * back]); });
  }
  for (const r of us) {
    let x, z; if (spots) { const s = spots.get(r); x = s[0]; z = s[1]; } else { x = p.x + (n > 1 ? r.x - cx : 0); z = p.z + (n > 1 ? r.z - cz : 0); }
    const o = { type: 'move', x: clamp(x, -HALF, HALF), z: clamp(z, -HALF, HALF), am: !!am, fd: fv ? f : null };
    r.hold = false; r.postTo = null; r.follow = null;
    if (oq && r.order && r.order.type === 'move') { (r.q = r.q || []).push(o); }
    else { r.q = []; r.order = o; r.fdir = o.fd; openGoal(r); }
  }
  if (!oq) omode = null; refreshButtons();
}
function ordHold() {
  VW.fol = null;
  const us = ordUnits(), on = !us.every(r => r.hold);
  for (const r of us) { r.hold = on; if (on) { r.order = null; r.q = []; r.postTo = null; r.repo = null; r.follow = null; } }
  say(on ? 'Holding position' : 'Hold released'); refreshButtons();
}
function ordRetreat() {
  VW.fol = null;
  const us = ordUnits(); if (!us.length) return;
  for (const r of us) {
    let e = null, bd = 1e9; for (const q of regs) { if (!hostile(q, r) || q.gone || q.struct) continue; const dd = Math.hypot(q.x - r.x, q.z - r.z); if (dd < bd) { bd = dd; e = q; } }
    let tx, tz; if (e) { const l = bd || 1; tx = r.x + (r.x - e.x) / l * 45; tz = r.z + (r.z - e.z) / l * 45; } else { tx = -HALF + 10; tz = r.z; }
    r.hold = false; r.postTo = null; r.follow = null; r.q = []; r.fdir = null; r.order = { type: 'move', x: clamp(tx, -HALF + 4, HALF - 4), z: clamp(tz, -HALF + 4, HALF - 4), am: false, fd: null }; openGoal(r);
  }
  say('Falling back'); refreshButtons();
}
function ordStop() { for (const r of sel) { r.order = null; r.postTo = null; r.q = []; r.hold = false; r.follow = null; } say('Stopped'); refreshButtons(); }
function boxSelect(x0, y0, x1, y1) {
  const l = Math.min(x0, x1), rr = Math.max(x0, x1), t = Math.min(y0, y1), b = Math.max(y0, y1), v = new THREE.Vector3(), W = window.innerWidth, Hh = window.innerHeight, out = [];
  for (const r of regs) {
    if (r.side !== 'U' || r.ally || r.gone || r.routing || r.struct || r.aboard) continue;
    v.set(r.x, H(r.x, r.z) + 1, r.z).project(camera); const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * Hh;
    if (v.z < 1 && sx >= l && sx <= rr && sy >= t && sy <= b) out.push(r);
  }
  if (out.length) { select(out); say(out.length + ' squad' + (out.length > 1 ? 's' : '') + ' selected'); } else say('Nothing in the box');
}
function cgrpTap(i) {
  const now = performance.now(), live = cgrp[i].filter(r => !r.gone && !r.routing);
  if (live.length) { select(live); if (now - cgrpT < 400 && cgrp.last === i) { let x = 0, z = 0; for (const r of live) { x += r.x; z += r.z; } cam.x = x / live.length; cam.z = z / live.length; } cgrpT = now; cgrp.last = i; }
  else if (sel.length) cgrpSave(i);
  else say('Group ' + (i + 1) + ' is empty: select squads, then tap it');
}
function cgrpSave(i) { cgrp[i] = sel.slice(); say('Group ' + (i + 1) + ' saved (' + sel.length + ')'); refreshButtons(); }
function ordUI() {
  const bar = $('obar'); if (!bar || !bar.classList || !$('ogrp') || !$('ogrp').children) return; bar.classList.toggle('has', sel.length > 0);
  $('oBox').classList.toggle('on', boxMode); $('oMove').classList.toggle('on', omode === 'mv'); $('oAm').classList.toggle('on', omode === 'am'); $('oQ').classList.toggle('on', oq);
  const us = ordUnits(); $('oHold').classList.toggle('on', us.length > 0 && us.every(r => r.hold)); $('oFm').textContent = 'Form: ' + FMN[ofm];
  const g = $('ogrp'); if (!g.children.length) for (let i = 0; i < 5; i++) { const b = document.createElement('button'); b.className = 'b'; b.dataset.i = i; let t = null, held = false; b.onpointerdown = () => { held = false; t = setTimeout(() => { held = true; if (sel.length) cgrpSave(i); }, 650); }; b.onpointerup = b.onpointerleave = () => { clearTimeout(t); }; b.onclick = () => { if (held) { held = false; return; } cgrpTap(i); }; g.appendChild(b); }
  for (let i = 0; i < 5; i++) { const n = cgrp[i].filter(r => !r.gone).length, b = g.children[i]; b.textContent = n ? (i + 1) + '\u00b7' + n : String(i + 1); b.classList.toggle('on', n > 0 && sel.length === n && cgrp[i].every(r => sel.includes(r))); }
}
function ordHint() { const h = $('hint'); h.style.opacity = 1; h.textContent = omode === 'mv' ? 'Tap to move, or drag to set which way they face' : omode === 'am' ? 'Tap or drag: they advance and stop to fight anything they see' : boxMode ? 'Drag on the ground to box-select squads' : ''; if (!omode && !boxMode) h.style.opacity = 0; }
function ordInit() {
  if ($('oOrders')) $('oOrders').onclick = () => { const open = $('obar').classList.toggle('open'); $('oOrders').classList.toggle('on', open); };
  $('oBox').onclick = () => { boxMode = !boxMode; omode = null; ordHint(); refreshButtons(); };
  $('oMove').onclick = () => { if (!sel.length) return; omode = omode === 'mv' ? null : 'mv'; boxMode = false; armed = false; armedShip = null; ordHint(); refreshButtons(); };
  $('oAm').onclick = () => { if (!sel.length) return; omode = omode === 'am' ? null : 'am'; boxMode = false; armed = false; armedShip = null; ordHint(); refreshButtons(); };
  $('oHold').onclick = ordHold; $('oRet').onclick = ordRetreat; $('oStop').onclick = ordStop;
  $('oQ').onclick = () => { oq = !oq; say(oq ? 'Queue on: each order adds a waypoint' : 'Queue off'); refreshButtons(); };
  $('oFm').onclick = () => { ofm = FMS[(FMS.indexOf(ofm) + 1) % 3]; refreshButtons(); };
}
if (typeof document !== 'undefined' && $('obar')) ordInit();
function ordQueueMarks() {
  if (!ordQueueMarks.pool) ordQueueMarks.pool = [];
  const pool = ordQueueMarks.pool; let k = 0;
  for (const r of sel) if (r.q) for (const o of r.q) {
    let m = pool[k]; if (!m) { m = pool[k] = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.3, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6bff9a, transparent: true, opacity: 0.8 })); battle.add(m); }
    m.visible = true; m.position.set(o.x, 0.2 + H(o.x, o.z), o.z); k++;
  }
  for (let i = k; i < pool.length; i++) pool[i].visible = false;
}
function select(list) { sel = list.filter(r => r.side === 'U' && !r.ally && !r.gone && !r.routing); armed = false; refreshButtons(); }
function tapWorld(p) {
  if (!started || over || !p) return;
  if (deploy) { depTap(p); return; }
  if (armedShip) { const n = armedShip; armedShip = null; shipCall(n, p); refreshButtons(); return; }
  if (patrolMode) { patrolAdd(p); return; }
  if (base && base.armed && !armedDig && !armed && !armedFollow && !armedBoard) { setGhost(p.x, p.z); return; }
  if (armedDig) {
    if (armedDig === 1) { digA = { x: p.x, z: p.z }; armedDig = 2; $('hint').textContent = 'Tap where the wall ends'; refreshButtons(); return; }
    armedDig = 0; const a = digA; digA = null; startDig(a, p); refreshButtons(); return;
  }
  if (armedFollow) {
    armedFollow = false; const fr = nearestSoldier(army.U.filter(q => !q.reg.ally && !q.reg.gone), p, 5); let n = 0;
    if (fr) for (const q of sel) if (q !== fr.reg && !(fr.reg.follow === q)) { q.follow = fr.reg; n++; }
    say(n ? 'Convoy: following ' + fr.reg.def.name : 'No squad there to follow'); refreshButtons(); return;
  }
  if (armedBoard) {
    armedBoard = false; const sv = nearestSoldier(army.C.filter(q => q.def.veh && visAt(q.x, q.z) && q.reg.spotU), p, 9); let n = 0;
    if (sv) for (const r of sel) if (startBoard(r, sv.reg)) n++;
    say(n ? 'Spartans: boarding the ' + sv.reg.def.name.replace(/s$/, '') : sv ? 'Boarding is not ready' : 'No enemy vehicle there'); refreshButtons(); return;
  }
  if (armed) { armed = false; for (const r of sel) useAbility(r, p); refreshButtons(); return; }
  const en = nearestSoldier(army.C.filter(s => visAt(s.x, s.z) && s.reg.spotU), p, 4), fr = nearestSoldier(army.U.filter(q => !q.reg.struct), p, 3.5);
  if (!en && base && !base.armed) { const bb = bldAt(p); if (bb) { openBldPanel(bb); return; } }   // tap a building: its panel
  if (en && sel.length) { for (const r of sel) { r.order = { type: 'attack', target: en.reg }; r.hold = false; r.q = []; r.fdir = null; } return; }
  if (sel.length && sel.some(r => !r.def.veh)) { const pb = POSTS.find(q => q.bk && Math.abs(p.x - q.x) < q.b.cells * GR / 2 + 0.5 && Math.abs(p.z - q.z) < q.b.cells * GR / 2 + 0.5); if (pb) { occupySel(pb); return; } }   // tap a building: man it
  if (sel.length && base && base.wall && sel.some(r => !r.def.veh)) { const wc = wallTapPost(p); if (wc) { occupySel(wc); return; } }   // tap a wall, tower or stairs: man it
  if (fr && fr.reg.key === 'troop') { const inf = sel.filter(q => !q.def.veh && !q.struct && !q.aboard && !q.gone); if (inf.length) { boardHog(inf[0], fr.reg); return; } }   // infantry selected, tap a Troop Hog: climb in
  if (fr) { if (sel.includes(fr.reg)) { select(sel.filter(r => r !== fr.reg)); say('Deselected'); } else select([fr.reg]); return; }   // tap a selected squad again: deselect it
  if (sel.length) { const pst = POSTS.find(q => q.slots.length && Math.hypot(p.x - q.x, p.z - q.z) < Math.min(q.r, 12)); if (pst && sel.some(r => !r.def.veh)) occupySel(pst); else moveSel(p.x, p.z); }
}
function postFree(q, reg) {   // room for one more squad? (enemy-held posts are not free)
  if (q.occ === 'C' || q.occ === 'both') return false;
  let n = 0; for (const r of regs) if (!r.gone && r !== reg && r.side === 'U' && (r.postTo === q || r.fort === q && r.posted)) n++;
  if (q.bk) { let m = 0; for (const r of regs) if (!r.gone && r !== reg && r.side === 'U' && (r.postTo === q || r.fort === q && r.posted)) m += r.alive.length; return m + reg.alive.length <= Math.max(q.slots.length, q.wall ? 6 : 0); }
  return n < Math.floor(q.slots.length / 6);
}
function occupyPost(reg, q) {
  if (q.bk) { reg.postTo = q; reg.order = { type: 'move', x: q.x, z: q.z }; return; }
  let k = 0; for (const r of regs) if (!r.gone && r !== reg && r.side === 'U' && r.postTo === q) k++;
  let sx = 0, sz = 0; for (let i = 0; i < 6; i++) { const pt = q.slots[(k * 6 + i) % q.slots.length]; sx += pt[0]; sz += pt[1]; }
  reg.postTo = q; reg.order = { type: 'move', x: sx / 6, z: sz / 6 };
}
function wallTapPost(p) {
  const W = base.wall; if (!W) return null; const lx = p.x - W.cx, lz = p.z - W.cz;
  for (const c of W.secs) if (!c.dead && c.post && lx > c.x0 - 0.8 && lx < c.x1 + 0.8 && lz > c.z0 - 0.8 && lz < c.z1 + 0.8) return c.post;
  for (const a of W.stairs) if (inStair(a, p.x, p.z)) { const s0 = ringParam(a.tx - W.cx, a.tz - W.cz); let best = null, bd = 1e9; for (const c of W.secs) { if (c.dead || !c.post) continue; const d = Math.abs(ringParam(c.x - W.cx, c.z - W.cz) - s0); if (d < bd) { bd = d; best = c.post; } } return best; }
  return null;
}
function occupySel(q) {
  const inf = sel.filter(r => !r.def.veh && !r.routing);
  if (!inf.length) { say('Only infantry can occupy a position'); return; }
  let used = 0;
  for (const r of inf) {
    let best = q, bd = 1e9;
    if (!q) for (const p of POSTS) { if (!p.slots.length || !postFree(p, r)) continue; const dd = Math.hypot(p.x - r.x, p.z - r.z); if (dd < bd && dd < 90) { bd = dd; best = p; } }
    if (best && postFree(best, r)) { occupyPost(r, best); used++; say('Occupying: ' + best.name); }
  }
  if (!used) say('No free position nearby');
}

function stopSel() { for (const r of sel) { r.order = null; r.postTo = null; r.q = []; r.hold = false; } }
function toggleForm() { const w = !(sel[0] && sel[0].wide); for (const r of sel) r.wide = w; refreshButtons(); }
function boardBtn() {
  const rs = sel.filter(r => r.key === 'spartan' && !r.board && !(r.boardCd > 0)); if (!rs.length) { say('Boarding is not ready'); return; }
  armedBoard = !armedBoard; armed = false; armedShip = null; $('hint').style.opacity = 1; $('hint').textContent = armedBoard ? 'Tap an enemy vehicle to board it' : ''; refreshButtons();
}
function abilityBtn() {
  const rs = sel.filter(r => r.def.ab && r.abCd <= 0); if (!rs.length) return;
  if (rs.some(r => r.def.targeted)) { armed = !armed; armedShip = null; $('hint').style.opacity = 1; $('hint').textContent = armed ? 'Tap the target point for the ability' : ''; }
  else for (const r of rs) useAbility(r, null);
  refreshButtons();
}

// ---------------------------------------------------------------- ship support (commander)
const SHIP = {
  strike: { name: 'Orbital Strike', cd: 40 },
  pod: { name: 'Reinforcements', cd: 60 },
  supply: { name: 'Supply Drop', cd: 35 },
  patrol: { name: 'Pelican Patrol', cd: 70 }
};
const airs = [];
function airStep(dt) {   // support Pelicans: fly in, circle the marked area for 30s shooting anything in range, then leave
  for (let i = airs.length - 1; i >= 0; i--) {
    const a = airs[i]; a.t += dt;
    const IN = 4, OUT = 3.5, L = a.life, R = 20, ang = a.a0 + a.t * 0.3, ox = a.cx + Math.cos(ang) * R, oz = a.cz + Math.sin(ang) * R;
    let nx = ox, nz = oz;
    if (a.t < IN) { const k = a.t / IN, e = k * k * (3 - 2 * k); nx = lerp(a.ex, ox, e); nz = lerp(a.ez, oz, e); }
    else if (a.t > L - OUT) { const k = clamp((a.t - (L - OUT)) / OUT, 0, 1); nx = lerp(ox, a.ex, k * k); nz = lerp(oz, a.ez, k * k); }
    const dx = nx - a.x, dz = nz - a.z; if (dx * dx + dz * dz > 1e-6) a.hd = Math.atan2(dx, dz);
    a.x = nx; a.z = nz; a.y = H(a.x, a.z) + 15 + Math.sin(a.t * 1.7) * 0.4;
    a.g.position.set(a.x, a.y, a.z); a.g.rotation.y = a.hd; a.g.rotation.z = (a.t > IN && a.t < L - OUT) ? 0.22 : 0;
    a.cd -= dt; a.mc -= dt;
    if (a.t > 2.5 && a.t < L - 1.5 && (a.cd <= 0 || a.mc <= 0)) {
      let tg = null, bd = 55 * 55, vh = null, vd = 70 * 70;
      for (const e of army.C) { if (e.dead) continue; const d2 = (e.x - a.x) ** 2 + (e.z - a.z) ** 2; if (d2 < bd) { bd = d2; tg = e; } if (e.def.veh && d2 < vd) { vd = d2; vh = e; } }
      if (tg && a.cd <= 0) { a.cd = 0.16; launch({ kind: 'bullet', col: 0xffd890, sx: a.x, sz: a.z, sy: a.y - 1.2, tx: tg.x + gauss() * 1.3, tz: tg.z + gauss() * 1.3, ty: tg.def.aimY + H(tg.x, tg.z), dmg: 5.5, splash: 0, side: 'U' }); }
      if ((vh || tg) && a.mc <= 0) { const m = vh || tg; a.mc = 4.5; launch({ kind: 'shell', col: 0xffa040, sx: a.x, sz: a.z, sy: a.y - 1.4, tx: m.x, tz: m.z, ty: H(m.x, m.z) + 0.5, dmg: 60, splash: 3.5, side: 'U' }); }
    }
    if (a.t >= L) { battle.remove(a.g); airs.splice(i, 1); }
  }
}
const offCall = n => n === 'strike' || (n === 'pod' && !tut);   // taken out of the game's controls for now (the tutorial's Pelican Drop stays)
function shipCall(n, p) {
  if (offCall(n)) return false;
  if (tut && n === 'pod') return !!p && !over && pelicanDrop(p);
  if (!p || over || ship[n] > 0 || !(LO.sup.includes(n) || (base && base.blds.some(b => b.type === 'air' && b.done && !b.dead) && (n === 'patrol' || n === 'supply')))) return false;
  if (n === 'pod' && ship.pods <= 0) return false;
  p = { x: clamp(p.x, -HALF + 5, HALF - 5), z: clamp(p.z, -HALF + 5, HALF - 5) };
  ship[n] = SHIP[n].cd * cdMul();
  if (n === 'strike') {
    const warn = new THREE.Mesh(new THREE.RingGeometry(8, 9, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.9 }));
    warn.position.set(p.x, 0.25, p.z); battle.add(warn);
    fxs.push({ m: warn, t: 0, life: 2.5, r: 0, upd: (f, u) => { f.m.material.opacity = 0.4 + 0.5 * Math.abs(Math.sin(f.t * 8)); } });
    timers.push({ t: 2.5, fn: () => {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 140, 12), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.95 }));
      beam.position.set(p.x, 70, p.z); battle.add(beam);
      fxs.push({ m: beam, t: 0, life: 0.6, r: 0, upd: (f, u) => { f.m.material.opacity = 0.95 * (1 - u); f.m.scale.x = f.m.scale.z = 1 + u * 1.5; } });
      explode(p.x, p.z, 11, 0xffffff);
      for (const e of army.C.slice()) {
        const dd = Math.hypot(e.x - p.x, e.z - p.z); if (dd < 9) hurt(e, 260 * (1 - dd / 9 * 0.5), p.x, p.z);
      }
    } });
  } else if (n === 'pod') {
    ship.pods--;
    const RF = [['Marines', 'marine', Array(5).fill('marine')], ['Medics', 'marine', ['medic', 'medic', 'marine', 'marine']], ['Snipers', 'marine', ['sniper', 'sniper']], ['Spartan', 'spartan', ['spartan']], ['Flame scouts', 'marine', ['flamer', 'flamer']]], rf = mis && mis.type === 'clash' ? RF[ship.pn++ % RF.length] : null;
    const d = rf ? Object.assign({}, DEFS[rf[1]], { name: rf[0], n: rf[2].length, mLoss: 130 / rf[2].length, range: Math.round(rf[2].reduce((a, r) => a + DEFS[r].range, 0) / rf[2].length) }) : Object.assign({}, DEFS.marine, { n: DEFS.marine.n, mLoss: 130 / DEFS.marine.n, name: 'Drop Marines' });
    for (let k = 0; k < 4; k++) {
      const pod = new THREE.Mesh(geo(1.6, 3, 1.6), new THREE.MeshBasicMaterial({ color: 0x9aa7ad }));
      const px = p.x + (k % 2 - 0.5) * 7, pz = p.z + ((k >> 1) - 0.5) * 7;
      pod.position.set(px, 90, pz); battle.add(pod);
      fxs.push({ m: pod, t: 0, life: 1.8, r: 0, upd: (f, u) => { f.m.position.y = 90 * (1 - u * u) + 1.5; } });
      timers.push({ t: 1.8, fn: () => explode(px, pz, 3, 0xffd080) });
    }
    timers.push({ t: 2.0, fn: () => { makeReg(rf ? rf[1] : 'marine', p.x, p.z, d, rf ? rf[2] : undefined); buildCards(); } });
  } else if (n === 'patrol') {
    const g = buildPelican(); g.scale.setScalar(0.8); shade(g, true); battle.add(g);
    airs.push({ g, cx: p.x, cz: p.z, ex: -HALF - 40, ez: p.z, x: -HALF - 40, z: p.z, y: 20, t: 0, life: 30, a0: Math.PI, cd: 1, mc: 3, hd: Math.PI / 2 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(19, 20.5, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.4 }));
    ring.position.set(p.x, H(p.x, p.z) + 0.3, p.z); battle.add(ring);
    fxs.push({ m: ring, t: 0, life: 30, r: 0, upd: (f, u) => { f.m.material.opacity = 0.25 + 0.15 * Math.sin(f.t * 3); } });
    say('Pelican on station: patrolling for 30 seconds');
  } else if (n === 'supply') {
    explode(p.x, p.z, 25, 0x6bff9a);
    for (const r of regs) {
      if (r.side !== 'U' || r.gone || r.routing || (r.x - p.x) ** 2 + (r.z - p.z) ** 2 > 25 * 25) continue;
      r.morale = Math.min(100, r.morale + 35);
      for (const s of r.alive) { s.hp = Math.min(s.def.hp, s.hp + s.def.hp * 0.3); s.sh = s.maxSh * 1.2; s.flash = 0.4; s.fc = [0.2, 1, 0.4]; }
    }
  }
  return true;
}
function armShip(n) {
  if (offCall(n) || !started || over || ship[n] > 0 || (n === 'pod' && ship.pods <= 0)) return;
  armedShip = armedShip === n ? null : n; armed = false;
  $('hint').style.opacity = 1; $('hint').textContent = armedShip ? 'Tap where to call: ' + SHIP[n].name : '';
  refreshButtons();
}

// ---------------------------------------------------------------- enemy AI

// ---------------------------------------------------------------- detection: concealment, firing gives you away, the Covenant only know what they have spotted
const CSIGHT = { grunt: 40, elite: 46, wraith: 56 };
const CKNOW = new Map();   // UNSC regiment -> { x, z, t } last place a Covenant squad saw it
let TREES = null;
function updateDetection() {
  if (!TREES) TREES = OBS.filter(o => o.tree);
  for (const r of regs) {
    if (r.gone) { r.conceal = false; continue; }
    let inTrees = false;
    if (!r.def.veh) for (const t of TREES) if ((t.x - r.x) ** 2 + (t.z - r.z) ** 2 < 6.5 * 6.5) { inTrees = true; break; }
    r.conceal = !r.def.veh && !r.routing && (!!r.fort || inTrees);
  }
  // can you see this Covenant squad? concealed ones are only spotted at close range, unless they fired lately
  for (const c of regs) {
    if (c.side !== 'C') continue;
    if (c.gone) { c.spotU = false; continue; }
    if (!c.conceal || simT - c.fireT < 4) { c.spotU = true; continue; }
    let close = false;
    for (const s of army.U) { const lim = (SIGHT[s.reg.key] || 45) * 0.45; if ((s.x - c.x) ** 2 + (s.z - c.z) ** 2 < lim * lim) { close = true; break; } }
    c.spotU = close;
  }
  // what do the Covenant see?
  for (const u of regs) {
    if (u.side !== 'U' || u.gone) continue;
    const reveal = u.conceal && simT - u.fireT >= 4 ? 0.45 : 1; let seen = false;
    for (const c of regs) {
      if (c.side !== 'C' || c.gone || seen) continue;
      const lim = (CSIGHT[c.key] || 40) * reveal, ls = c.alive.length > 3 ? [c.alive[0], c.alive[c.alive.length - 1]] : c.alive;
      for (const q of ls) {
        if ((q.x - u.x) ** 2 + (q.z - u.z) ** 2 > lim * lim) continue;
        if (losClear(q.x, q.z, u.x, u.z)) { seen = true; break; }
      }
    }
    if (seen) CKNOW.set(u, { x: u.x, z: u.z, t: simT });
  }
}
function knownTarget(reg) {   // the nearest UNSC squad the Covenant know about (live position if spotted just now, else last known)
  let best = null, bd = 1e18;
  for (const [u, k] of CKNOW) {
    if (u.gone || simT - k.t > 40) continue;
    const fresh = simT - k.t < 1.2, x = fresh ? u.x : k.x, z = fresh ? u.z : k.z, q = ((x - reg.x) ** 2 + (z - reg.z) ** 2) * (0.55 + 0.45 * (u.alive || u.soldiers).length / u.def.n) * (u.fort ? 1.25 : 1);   // finish the wounded, avoid the dug-in
    if (q < bd) { bd = q; best = { reg: u, x, z, facing: u.facing, fresh }; }
  }
  return best;
}

// ---------------------------------------------------------------- auto specials: your squads use their own special when it clearly pays off (movement is still only what you order)
let autoSp = true, autoT = 0;
function say(t) { const h = $('hint'); if (!h) return; h.textContent = t; h.style.opacity = 1; h.style.top = VW.man ? '134px' : ''; clearTimeout(say.t); say.t = setTimeout(() => { h.style.opacity = 0; }, 2200); }
function autoSpecials() {
  for (const r of regs) {
    if (r.side !== 'U' || r.gone || r.routing || !r.def.ab || r.abCd > 0) continue;
    const key = r.key;
    const seen = regs.filter(e => e.side === 'C' && !e.gone && !e.routing && e.spotU && visAt(e.x, e.z));
    if (key === 'spartan') {   // shields getting chewed up while enemies are close
      let hit = 0, low = 0; for (const q of r.alive) { if (simT - q.lastHit < 2) hit++; if (q.maxSh && q.sh < q.maxSh * 0.5) low++; }
      if (hit >= 1 && low >= 1 && seen.some(e => Math.hypot(e.x - r.x, e.z - r.z) < 45) && useAbility(r, null)) say('Spartans: overshield');
    } else if (key === 'marine' || key === 'odst') {   // grenades on a clump that is in range but not right on top of us
      let best = null, bs = 0;
      for (const e of seen) {
        const dd = Math.hypot(e.x - r.x, e.z - r.z); if (dd < 14 || dd > r.def.abRange * 0.95) continue;
        const sc = e.alive.length + (e.fort ? 3 : 0) + (e.def.veh ? 0 : 1); if (e.alive.length >= 3 && sc > bs) { bs = sc; best = e; }
      }
      if (best && useAbility(r, { x: best.x, z: best.z })) say('Marines: grenades');
    } else if (key === 'hog') {      // boost-charge an exposed squad that is close, only when the Warthogs are free to move
      if (!r.ally) continue;       // the player's own Warthogs never charge by themselves; the Ability button still does it
      if (r.order && r.order.type === 'move') continue;
      let best = null, bd = 1e9;
      for (const e of seen) { if (e.fort || e.def.veh) continue; const dd = Math.hypot(e.x - r.x, e.z - r.z); if (dd > 18 && dd < 50 && dd < bd && r.alive.length >= 1) { bd = dd; best = e; } }
      if (best && useAbility(r, { x: best.x, z: best.z })) say('Warthogs: boost charge');
    }
  }
}
function idleTick(reg, a) {   // Covenant who haven't found you: some stand guard and scan, the rest walk a loop and stop to look around
  if (!a.home) {
    a.home = { x: reg.x, z: reg.z, f: reg.facing }; a.ph = rnd() * 6; a.i = 0; a.wait = 0; a.tp = null;
    a.role = reg.key === 'wraith' || regs.indexOf(reg) % 3 === 0 ? 'guard' : 'patrol';
    const S = reg.key === 'elite' ? 46 : 30, hx = a.home.x, hz = a.home.z, cx = v => clamp(v, 22, HALF - 8), cz = v => clamp(v, -HALF + 10, HALF - 10);
    a.route = [[hx, hz], [cx(hx - S * 0.9), cz(hz + S * 0.7)], [cx(hx - S * 1.3), cz(hz - S * 0.4)], [cx(hx - S * 0.4), cz(hz - S * 0.9)]].map(p => ({ x: p[0], z: p[1] }));
  }
  if (a.role === 'guard') { reg.order = null; reg.look = a.home.f + Math.sin(simT * 0.5 + a.ph) * 1.1; return; }
  if (a.tp && Math.hypot(a.tp.x - reg.x, a.tp.z - reg.z) > 5 && simT - a.ordT < 25) { if (!reg.order) reg.order = { type: 'move', x: a.tp.x, z: a.tp.z }; return; }
  if (!a.wait) { a.wait = simT + 3 + rnd() * 4; a.pf = reg.facing; }
  if (simT < a.wait) { reg.look = a.pf + Math.sin(simT * 0.9 + a.ph) * 1.1; return; }
  a.wait = 0; a.i = (a.i + 1) % a.route.length; a.tp = a.route[a.i]; a.ordT = simT; reg.order = { type: 'move', x: a.tp.x, z: a.tp.z };
}
let clashT = 0;
function clashDir(dt) {   // the Covenant come at you in a steady stream, one squad after another, aimed at your nearest squad
  if (!mis || mis.type !== 'clash' || raid) return; clashT += dt; if (clashT < 2) return; clashT = 0;
  const mine = regs.filter(r => r.side === 'U' && !r.gone && !r.ally), cov = regs.filter(r => r.side === 'C' && !r.rebel && !r.gone && !r.struct);
  if (!mine.length || !cov.length) return;
  const cx = cov.reduce((a, r) => a + r.x, 0) / cov.length, cz = cov.reduce((a, r) => a + r.z, 0) / cov.length;
  const t = mine.reduce((a, r) => Math.hypot(r.x - cx, r.z - cz) < Math.hypot(a.x - cx, a.z - cz) ? r : a);
  MAP.hold = [clamp(t.x + 18, -HALF + 8, HALF - 8), clamp(t.z, -HALF + 8, HALF - 8)];
  cov.forEach((r, i) => { if (!r.ai.alert && simT > 18 + i * 9) r.ai.alert = true; });
}
function aiTick(dt) {
  for (const reg of regs) {
    if (reg.side !== 'C' || reg.gone || reg.routing || reg.struct) continue;
    if ((tut && simT < 25) || (mis && mis.type === 'rescue' && simT < 18)) continue;                // tutorial: the Covenant wait until the player has had a moment
    if (reg.ai.cmd) continue;   // an AI player commands this squad
    if (adm.on && adm.frz) continue;   // admin: enemy AI off
    const a = reg.ai; a.t -= dt; if (a.t > 0) continue; a.t = 0.4 + rnd() * 0.3;
    let e = knownTarget(reg);
    if (!reg.def.melee && !reg.def.veh && reg.alive.length <= reg.def.n * 0.4 && !a.ret && simT > (a.rallyAt || 0)) a.ret = simT + 14;   // badly hurt: fall back and regroup
    if (a.ret) {
      if (simT < a.ret) { const ax = e ? reg.x - e.x : 1, az = e ? reg.z - e.z : 0, l = Math.hypot(ax, az) || 1; reg.order = { type: 'move', x: clamp(reg.x + ax / l * 26, -HALF + 4, HALF - 4), z: clamp(reg.z + az / l * 26, -HALF + 4, HALF - 4) }; a.until = 0; continue; }
      a.ret = 0; a.rallyAt = simT + 40; reg.morale = Math.max(reg.morale, 55); reg.order = null;
    }
    if (reg.supp > 7 && !reg.fort && !reg.def.veh && !reg.def.melee && simT > (a.coverAt || 0)) {   // pinned down: dive for the nearest position, else hold and return fire
      let bp = null, bd = 24; for (const q of POSTS) { if (q.occ === 'C' || q.occ === 'both' || !q.slots.length || q.bld) continue; const dq = Math.hypot(q.x - reg.x, q.z - reg.z); if (dq < bd) { bd = dq; bp = q; } }
      a.coverAt = simT + 6; if (bp) { reg.order = { type: 'move', x: bp.x, z: bp.z }; a.until = simT + 4; } else { reg.order = null; a.until = simT + 2.5; }
      continue;
    }
    if (a.fl === undefined && reg.key === 'grunt' && !tut && !mis && RIDGE.gaps.length > 1) { const gr = regs.filter(r => r.side === 'C' && !r.gone && r.key === 'grunt'); a.fl = gr.length >= 2 && gr[gr.length - 1] === reg ? 1 : 2; a.flT = simT; }   // the last Grunt squad takes the far gap
    if (e && a.fl === 1) {   // ...and swings round through it once the enemy is found
      {
        const g2 = RIDGE.gaps.reduce((b, q) => Math.abs(q.z - e.z) > Math.abs(b.z - e.z) ? q : b), px = -22, pz = g2.z;
        if (Math.hypot(reg.x - px, reg.z - pz) < 14 || simT - a.flT > 45) a.fl = 2; else { reg.order = { type: 'move', x: px, z: pz }; a.until = simT + 2; continue; }
      }
    }
    const idleOK = !tut && !(mis && mis.type === 'rescue');   // the besiegers in Pinned Down are already on the attack
    if (e && !a.alert) { a.alert = true; for (const o of regs) if (o.side === 'C' && !o.gone && !o.ai.alert && Math.hypot(o.x - reg.x, o.z - reg.z) < 45) o.ai.alert = true; }   // a spotted squad shouts: its neighbours join in
    if (!e && idleOK && !a.alert) { if (simT - reg.lastCas < 6 || simT > 150) a.alert = true; else { idleTick(reg, a); continue; } }   // nothing known: patrol, guard, look around
    if (!e) {   // nothing spotted: take up the pass, then probe forward later
      let px = MAP.hold[0], pz = MAP.hold[1];
      if (tut) { const o = tut.odst && !deadReg(tut.odst) ? tut.odst : nearestReg(reg); px = o ? o.x : -60; pz = o ? o.z : 0; } else if (mis && mis.type === 'rescue') { const o = mis.allies.find(r => !deadReg(r)) || nearestReg(reg); px = o ? o.x : -60; pz = o ? o.z : 0; } else if (a.fl === 1 && simT < 90) { px = -12; pz = 80; } else if (simT >= 90) { const n = nearestReg(reg); if (n) { px = n.x; pz = n.z; } else px = -70; }   // late on, squads sweep toward where the enemy probably is
      e = { reg: null, x: px, z: pz, facing: 0, fresh: false };
      if (reg.key === 'elite' && !tut && !(mis && mis.type === 'rescue')) continue;
    }
    let dx = e.x - reg.x, dz = e.z - reg.z, dist = Math.hypot(dx, dz); const d = reg.def, realDist = dist;
    const wpt = navWaypoint(reg.x, reg.z, e.x, e.z, d.veh), viaGap = !!wpt;
    if (wpt) { dx = wpt[0] - reg.x; dz = wpt[1] - reg.z; dist = Math.hypot(dx, dz); }
    if (reg.key === 'grunt' && simT < 4) continue;
    if (reg.key === 'elite') {                    // elites swing around the side, then charge in
      if (simT < 8 && dist > 55) continue;
      if (!a.side) { a.side = rnd() < 0.5 ? 1 : -1; a.fT = simT; }
      const fx = Math.sin(e.facing), fz = Math.cos(e.facing), rx = Math.cos(e.facing), rz = -Math.sin(e.facing);
      const wx = clamp(e.x - fx * 10 + rx * a.side * 32, -HALF, HALF), wz = clamp(e.z - fz * 10 + rz * a.side * 32, -HALF, HALF);
      const dw = Math.hypot(wx - reg.x, wz - reg.z);
      if (dist > 30 && dw > 12 && simT - a.fT < 22) reg.order = { type: 'move', x: wx, z: wz };
      else {   // in range: stand and shoot; only close in with swords when the enemy is hurt, very close, or now and then
        const weak = e.reg && (e.reg.alive.length <= e.reg.def.n * 0.5 || e.reg.routing);
        if (e.fresh && (reg.charge > simT || weak || dist < 14 || (reg.abCd <= 0 && dist < 32 && rnd() < 0.1))) {
          if (!(reg.charge > simT)) reg.charge = simT + 7;
          if (!reg.order || reg.order.type !== 'attack' || reg.order.target.gone || reg.order.target.routing) reg.order = { type: 'attack', target: e.reg };
          if (dist < 40 && reg.abCd <= 0) useAbility(reg, null);
          continue;
        }
        if (reg.order && reg.order.type === 'attack') reg.order = null;
      }
    }
    if (simT < a.until) continue;                 // still moving up or holding to fire
    if (reg.fort && realDist < d.range * 1.1 && (!viaGap || RIDGE.gaps.some(q => Math.hypot(reg.x, reg.z - q.z) < 30))) { reg.order = null; a.until = simT + 1.5; continue; }   // dug in: hold and fire
    const stopD = viaGap ? 0 : d.range * 0.95;
    if (dist > stopD + 3) {                       // advance in a short bound, then stop and shoot
      const bound = reg.key === 'wraith' ? 16 : 12, step = Math.min(bound, dist - stopD), l = dist || 1;
      let mx = reg.x + dx / l * step, mz = reg.z + dz / l * step;
      let bp = null, bd = 20;                      // prefer a defensive position near the next bound
      for (const q of POSTS) {
        if (q.occ === 'C' || q.occ === 'both' || q.bld) continue;
        const dq = Math.hypot(q.x - mx, q.z - mz); if (dq >= bd) continue;
        const dqe = Math.hypot(q.x - e.x, q.z - e.z); if (dqe > dist - 4 || dqe < 12) continue;   // only posts that are closer to the enemy
        bd = dq; bp = q;
      }
      if (bp) { mx = bp.x + (rnd() - 0.5) * 3; mz = bp.z + (rnd() - 0.5) * 3; }
      else if (!d.veh && !d.melee && e.reg) { const c = coverNear(mx, mz, e, reg.alive.length); if (c && Math.hypot(c[0] - e.x, c[1] - e.z) < realDist - 3) { mx = c[0]; mz = c[1]; } }   // cover to cover
      if (!d.veh && !d.melee && e.reg && realDist < d.range * 1.8) reg.boundT = simT;   // under the guns: move by halves
      reg.order = { type: 'move', x: mx, z: mz };
      a.until = simT + Math.hypot(mx - reg.x, mz - reg.z) / d.spd + (reg.boundT === simT ? 3.4 : 2.2) + rnd() * 1.2;
    } else { reg.order = null; a.until = simT + 1; }
  }
}
// ---------------------------------------------------------------- outpost raid (admin for now): sneak in, stay unseen, plant a charge on the core
let raid = null;
const raidQuiet = () => !!raid && !raid.alarm;
const STORED = { raid: true };   // missions on the shelf for later: set to false to bring one back
function raidSetup() {
  let ox = 45, oz = 0, bad = 1e9;   // build where the ground is clearest
  for (let x = 30; x <= 65; x += 7) for (let z = -35; z <= 35; z += 7) { let n = Math.abs(x - 48) * 0.05 + Math.abs(z) * 0.05; for (const o of OBS) if (o.solid && (o.x - x) ** 2 + (o.z - z) ** 2 < 22 * 22) n += o.water ? 5 : 1; if (n < bad) { bad = n; ox = x; oz = z; } }
  raid = { x: ox, z: oz, alarm: false, sus: 0, plant: 0, fuse: -1, done: 0, guards: [], core: null, t0: 0 };
  raid.core = mkStruct('cvpost', ox, oz);
  for (const s of [-1, 1]) raid.guards.push({ r: mkStruct('cvturret', ox + s * 11, oz + s * 11), turret: true });
  for (const [ax, az, bx, bz] of [[-17, -17, -4, -17], [4, -17, 17, -17], [-17, 17, -4, 17], [4, 17, 17, 17], [-17, -13, -17, -4], [-17, 4, -17, 13], [17, -13, 17, -4], [17, 4, 17, 13]]) makeBarrier(ox + ax, oz + az, ox + bx, oz + bz);
  const guard = (key, x, z, face, route) => {
    const r = makeReg(key, clamp(ox + x, -HALF + 4, HALF - 4), clamp(oz + z, -HALF + 4, HALF - 4), Object.assign({}, DEFS[key], { n: 1, mLoss: 130, name: route ? 'Patrol' : 'Sentry' }));
    r.ai.cmd = true; r.facing = face; if (r.soldiers[0]) r.soldiers[0].ang = face;
    raid.guards.push({ r, face, route: route && route.map(p => [clamp(ox + p[0], -HALF + 4, HALF - 4), clamp(oz + p[1], -HALF + 4, HALF - 4)]), i: 0, wait: 2 + raid.guards.length % 4 });
  };
  const W = -Math.PI / 2, E = Math.PI / 2, N = Math.PI, S = 0, more = Math.min(3, Math.floor(adm.tier / 1.5));
  guard('grunt', -20, 0, W); guard('grunt', 0, -20, N); guard('grunt', 0, 20, S); guard('grunt', 20, 0, E);
  guard('elite', -4, 7, S); guard('elite', 4, -7, N);
  guard('grunt', -27, -20, W, [[-27, -20], [-27, 20]]); guard('grunt', 24, 26, S, [[24, 26], [-22, 26]]); guard('grunt', 26, -26, N, [[-20, -26], [26, -26]]);
  for (let i = 0; i < more; i++) guard(i % 2 ? 'elite' : 'grunt', [-10, 10, 10][i], [-9, 9, -9][i], W, [[-10, -9], [10, -9], [10, 9], [-10, 9]]);
}
function raidBegin() {   // straight into third person at your sneak-in point, squads with you
  const side = adm.from || 'w', d = 68, sx = clamp(raid.x + (side === 'w' ? -d : 0), -HALF + 6, HALF - 6), sz = clamp(raid.z + (side === 'n' ? -d : side === 's' ? d : 0), -HALF + 6, HALF - 6);
  const face = Math.atan2(raid.x - sx, raid.z - sz), fx = Math.sin(face), fz = Math.cos(face); let k = 0;
  for (const r of depSquads()) { const i = r.cmdr ? 0 : ++k; r.facing = face; depPlace(r, clamp(sx - fx * 7 * (i ? 1 : 0) + fz * (i ? (i % 2 ? 6 : -6) : 0), -HALF + 4, HALF - 4), clamp(sz - fz * 7 * (i ? 1 : 0) - fx * (i ? (i % 2 ? 6 : -6) : 0), -HALF + 4, HALF - 4)); }
  for (const r of depSquads()) if (!r.cmdr) { r.role = 'defend'; r.anchor = { x: r.x, z: r.z }; }
  cam.x = sx; cam.z = sz; { const ob = $('obj'); if (ob) ob.style.display = 'none'; } raid.t0 = simT + 0.01; paused = false;
  if (cmdrSoldier()) { setView('fp'); VW.hd = face; }
  updateDetection(); updateVision(); refreshButtons(); raidHud('UNSEEN \u00b7 get to the outpost core');
}
function raidHud(t, col) {
  let el = $('raidHud');
  if (!el) { if (!t) return; el = document.createElement('div'); el.id = 'raidHud'; el.style.cssText = 'position:fixed;left:50%;top:146px;transform:translateX(-50%);z-index:8;pointer-events:none;font:700 15px system-ui,sans-serif;background:#0b1220cc;border:2px solid;border-radius:10px;padding:6px 14px;white-space:nowrap'; document.body.appendChild(el); }
  el.style.display = t && !over ? 'block' : 'none'; if (t) { el.textContent = t; el.style.color = el.style.borderColor = col || '#9fe0ff'; }
}
function raidAlarm(why) {
  if (!raid || raid.alarm) return; raid.alarm = true; say('ALARM! ' + why);
  const seen = depSquads();
  for (const g of raid.guards) { const r = g.r; if (r.gone) continue; r.ai.alert = true; r.look = null; if (!g.turret) { r.ai.cmd = false; r.order = null; r.ai.t = rnd() * 0.5; } }
  for (const u of seen) CKNOW.set(u, { x: u.x, z: u.z, t: simT });
  snd('die', raid.x, raid.z, 0.5);
}
function raidStep(dt) {
  if (!raid || over) return;
  const sp = cmdrSoldier(), core = raid.core;
  if (!raid.alarm) {
    for (const u of depSquads()) if (u.fireT > raid.t0) { raidAlarm('Gunfire heard'); break; }
    let worst = 0;
    for (const g of raid.guards) {
      const r = g.r, q = r.alive[0];
      if (!q || r.gone) { if (!g.taken) { raidAlarm('A guard went down loudly'); } continue; }
      if (q.lastHit > raid.t0) { raidAlarm('A guard was hit'); continue; }
      if (g.turret) continue;
      if (g.route) {   // walk the loop, pausing at each end to look around
        const p = g.route[g.i];
        if (g.wait > 0) { g.wait -= dt; r.order = null; r.look = g.face + Math.sin(simT * 0.8 + g.i) * 0.9; }
        else if (Math.hypot(r.x - p[0], r.z - p[1]) < 3) { g.i = (g.i + 1) % g.route.length; g.wait = 3; const n = g.route[g.i]; g.face = Math.atan2(n[0] - r.x, n[1] - r.z); }
        else if (!r.order) r.order = { type: 'move', x: p[0], z: p[1] };
      } else r.look = g.face + Math.sin(simT * 0.35 + g.face) * 0.7;
      let see = 0;
      for (const u of depSquads()) for (const t of u.alive) {
        const dx = t.x - q.x, dz = t.z - q.z, d = Math.hypot(dx, dz); if (d > 26) continue;
        const low = u.cmdr && VW.man ? (VW.st === 2 ? 0.35 : VW.st === 1 ? 0.6 : 1) : 1, range = 24 * low * (u.conceal ? 0.55 : 1), near = 3.2 * (low < 1 ? 0.6 : 1);
        const front = Math.abs(angDiff(q.ang, Math.atan2(dx, dz))) < 1.15;
        if (!(d < near || (front && d < range && losClear(q.x, q.z, t.x, t.z)))) continue;
        see = Math.max(see, d < near ? 2 : 0.45 + 1.4 * (1 - d / range));
      }
      g.sus = clamp((g.sus || 0) + (see ? see : -0.5) * dt, 0, 1.2);
      worst = Math.max(worst, g.sus / 1.2);
      if (g.sus >= 1.2) raidAlarm('You were spotted');
    }
    raid.sus = worst;
  }
  if (raid.fuse < 0 && sp && !core.gone) {
    const near = Math.hypot(sp.x - core.x, sp.z - core.z) < 6.5 && !sp.onVeh;
    raid.plant = clamp(raid.plant + (near ? dt / 3 : -dt), 0, 1);
    if (raid.plant >= 1) { raid.fuse = 8; say('Charge set. Get clear!'); }
  } else if (raid.fuse > 0) {
    raid.fuse -= dt;
    if (raid.fuse <= 0) {
      raid.fuse = 0; raid.done = simT + 2.5; raidAlarm('The core is gone');
      explode(core.x, core.z, 9, 0xb070ff); explode(core.x + 3, core.z - 2, 6, 0xffa040);
      for (const sd of ['U', 'C']) for (const s of army[sd].slice()) if (!s.dead && s.reg !== core && Math.hypot(s.x - core.x, s.z - core.z) < 12) hurt(s, 220, core.x, core.z);
      for (const s of core.alive.slice()) { s.hp = 0; kill(s); }
    }
  }
  const dist = sp ? Math.round(Math.hypot(sp.x - core.x, sp.z - core.z)) : 0;
  if (raid.fuse > 0) raidHud('CHARGE SET \u00b7 ' + Math.ceil(raid.fuse) + 's \u00b7 get clear', '#ffb040');
  else if (raid.fuse === 0) raidHud('OUTPOST DESTROYED', '#6bff9a');
  else if (raid.plant > 0) raidHud('PLANTING ' + Math.round(raid.plant * 100) + '% \u00b7 stay close', '#ffb040');
  else if (raid.alarm) raidHud('ALARM \u00b7 plant the charge \u00b7 ' + dist + 'm', '#ff5a7a');
  else if (raid.sus > 0.05) raidHud('BEING SEEN ' + Math.round(raid.sus * 100) + '%', '#ffd24a');
  else raidHud('UNSEEN \u00b7 core ' + dist + 'm');
}
function raidEnd() {
  if (raid.done && simT >= raid.done) return 1;
  const cm = VW.cmdr, up = depSquads().some(r => !r.routing && !(r.cmdr && r.cmDown));
  if (!raid.done && (!up || !cm || cm.gone)) return -1;   // only your Spartan can plant the charge
  return 0;
}
function checkEnd() {
  if (over) return;
  if (raid) { const e = raidEnd(); if (e) { over = true; raidHud(''); admEnd(e > 0); } return; }
  const u = regs.some(r => r.side === 'U' && !r.ally && !r.gone && !r.routing && !(r.cmdr && r.cmDown)), c = regs.some(r => r.side === 'C' && !r.rebel && !r.gone && !r.routing);
  if (tut) { if (!tut.marks.every(deadReg) && (u || tut.left > 0)) return; }
  let mw = false;
  const uw = u || (!!rw && rwLeft('U') > 0), cw = c || (!!rw && rwLeft('C') > 0);
  if (mis) { const ad = mis.type === 'rescue' && mis.allies.every(deadReg), dn = mis.type === 'rescue' || mis.type === 'clash' ? !cw : mis.marks.every(deadReg); if (!dn && !ad && uw) return; mw = dn && !ad; }
  const cpDown = !!(base && base.cp.bld && base.cp.bld.dead);
  const skWin = !!(base && base.skirm && aipCovDown());
  if (!mis && !tut && u && !skWin && (base && base.skirm ? true : (c || (base && !base.wavesDone))) && !cpDown) return;
  over = true;
  const win = cpDown ? false : tut ? tut.marks.every(deadReg) : mis ? mw : u, m = MISSIONS.find(x => x.id === LO.mission) || MISSIONS[0], before = rankOf(save.xp);
  if (LO.mission === 'clash') { if (win && !fleetSkip) { cineStart('end'); cineBars(true, ''); } else campEnd(win); return; }
  const warB = save.war, surv = army.U.filter(q => !q.reg.ally).length, saved = mis && mis.type === 'rescue' ? mis.allies.reduce((n, r) => n + r.alive.length, 0) : 0, xp = Math.round(((win ? m.xp : m.xp * 0.3) + stats.C * 1.5 + saved * 3) * (save.war >= 75 ? 1.1 : 1)), cr = Math.round(((win ? m.cr : m.cr * 0.25) + stats.C * 2 + surv * 0.5) * (save.war >= 25 ? 1.1 : 1));
  const ob = objResult(win, m), xpF = xp + ob.xp, bsc = base ? Math.round(base.earned * 0.3 * (win ? 1 : 0.5)) : 0, crF = cr + ob.cr + bsc; save.stars = save.stars || {}; const oldSt = save.stars[m.id] || 0;
  if (win && ob.stars > oldSt) { save.stars[m.id] = ob.stars; if (!tut) save.war = Math.min(100, save.war + Math.max(0, ob.stars - Math.max(1, oldSt)) * 2); }
  save.xp += xpF; save.credits += crF; save.last = { name: m.name, win, xp: xpF, cr: crF, stars: ob.stars, kills: stats.C, surv }; let shipUp = false; if (win && m.unlockTier && save.tier < m.unlockTier) { save.tier = m.unlockTier; shipUp = true; } if (win) { save.done[m.id] = true; save.war = Math.min(100, save.war + (m.war || 0)); } else if (!tut) save.war = Math.max(0, save.war - 4); writeSave();
  const after = rankOf(save.xp);
  $('ovb').innerHTML = '<h1 style="color:' + (win ? '#6bff9a' : '#ff5a7a') + '">' + (win ? 'VICTORY' : 'DEFEAT') + '</h1><p>UNSC losses: ' + stats.U + ' &nbsp; Covenant losses: ' + stats.C + '</p>' +
    '<p style="font-size:18px">+' + xpF + ' XP &nbsp; <span style="color:#ffd9a0">+' + crF + ' credits</span></p>' + (bsc ? '<p style="font-size:13px;opacity:.85;margin:0 0 6px">Supplies earned: ' + Math.round(base.earned) + ' &rarr; +' + bsc + ' credits for upgrades</p>' : '') +
    (win && ob.n ? '<p style="font-size:26px;margin:2px 0;color:#ffd24a">' + '&#9733;'.repeat(ob.stars) + '<span style="opacity:.3">' + '&#9733;'.repeat(3 - ob.stars) + '</span></p>' : '') +
    (ob.items.length ? '<div style="font-size:13px;text-align:left;display:inline-block;margin:4px 0">' + ob.items.map(i => '<div style="color:' + (i[1] ? '#6bff9a' : '#9aa8b0') + '">' + (i[1] ? '&#10004; ' : '&#10008; ') + i[0] + '</div>').join('') + (ob.xp ? '<div style="color:#ffd9a0;margin-top:3px">Objective bonus: +' + ob.xp + ' XP, +' + ob.cr + ' credits</div>' : '') + '</div>' : '') +
    (after.i > before.i ? '<p style="color:#ffd9a0;font-size:18px">PROMOTED: ' + after.name + '</p>' : '<p style="opacity:.8">' + after.name + ' &middot; ' + save.xp + ' XP</p>') +
    (save.war !== warB ? '<p style="font-size:13px;opacity:.85">War effort ' + (save.war > warB ? '+' : '') + Math.round(save.war - warB) + '%</p>' : '') +
    (shipUp ? '<p style="color:#6bff9a;font-size:16px">SHIP UNLOCKED: ' + SHIPS[save.tier] + '<br><small>+1 squad slot, +1 ship support slot</small></p>' : '') +
    '<button class="b" id="again">' + (tut ? 'Replay' : 'Fight again') + '</button> <button class="b" id="toShip">Back to the map</button>';
  $('ov').style.display = 'flex';
  $('again').onclick = showHub; $('toShip').onclick = showHub;
}

// ---------------------------------------------------------------- sim step
// ---------------------------------------------------------------- base building (Zeta Front): supplies, a square build grid, bunkers, Gatling nests, auto turrets, depots
// Buildings are static "structure" squads on the UNSC side (flagged ally + struct) so the enemy can see, shoot and destroy them with the normal combat code.
let base = null;
const WALLS_ON = false, CASTLE_WALLS = true;   // walls are hidden for now (sandbags and turrets only); set both to true to bring them back
const WALLT = { wallx: { w: 6, d: 1.2, h: 2.2 }, wallz: { w: 1.2, d: 6, h: 2.2 }, wtow: { w: 2.6, d: 2.6, h: 3.6 }, gate: { w: 6, d: 1.6, h: 3.4 } };   // wall pieces: footprint and height in metres
const GR = 3, BR = 45, MAXDEP = 4;                                   // grid cell, build radius round the command post, depot limit
const SUPK = { grunt: 3, jackal: 5, elite: 10, wraith: 60 };         // supplies earned per Covenant kill
const BLD = {
  bunker: { name: 'Bunker', cost: 150, cells: 2, T: 8, info: 'Holds 12' },
  gat: { name: 'Gatling nest', cost: 120, cells: 2, T: 5, info: 'Own gunner' },
  mortar: { name: 'Mortar pit', cost: 180, cells: 2, T: 8, info: 'Long range, wild aim' },
  auto: { name: 'Auto turret', cost: 130, cells: 1, T: 6, info: 'No crew' },
  depot: { name: 'Supply depot', cost: 100, cells: 2, T: 6, info: '+1.5 per sec', either: true },
  barracks: { name: 'Barracks', cost: 200, cells: 2, T: 8, info: 'Trains Marines and ODSTs', inner: true, max: 2 },
  forge: { name: 'Forge', cost: 220, cells: 2, T: 8, info: 'Trains vehicles', inner: true, max: 1 },
  air: { name: 'Air Depot', cost: 260, cells: 2, T: 10, info: 'Trains Falcons', inner: true, max: 1 },
  tower: { name: 'Watchtower', cost: 90, cells: 1, T: 6, info: 'Sees far, over buildings', max: 3 },
  cache: { name: 'Supply Cache', cost: 160, cells: 2, T: 8, info: '+1.2 per sec, inside the walls', inner: true, max: 2 },
  wallx: { name: 'Wall', cost: 10, cells: 1, T: 2, info: '6 m of wall' },
  wallz: { name: 'Wall', cost: 10, cells: 1, T: 2, info: '6 m of wall' },
  wtow: { name: 'Corner wall', cost: 40, cells: 1, T: 4, info: 'Tall post: snaps to wall ends, holds an auto turret' },
  gate: { name: 'Gate', cost: 25, cells: 1, T: 4, info: 'Open way through a wall' },
  trap: { name: 'Tank Trap', cost: 35, cells: 1, T: 3, info: 'Blocks vehicles, troops slip past', max: 24 },
  cannon: { name: 'Cannon Turret', cost: 260, cells: 2, T: 10, info: 'Anti-vehicle shells', max: 6, req: 2 },
  flame: { name: 'Flame Turret', cost: 210, cells: 1, T: 8, info: 'Short range, burns troops', max: 6, req: 2 },
  refinery: { name: 'Refinery', cost: 280, cells: 2, T: 12, info: '+2.5 per sec, outside the walls', max: 2, req: 2 },
  gen: { name: 'Generator', cost: 120, cells: 1, T: 6, info: '+4 power', max: 6 },
  reactor: { name: 'Reactor', cost: 560, cells: 2, T: 16, info: '+5 per sec and +10 power, inside the walls', inner: true, max: 1, req: 3 },
  fbar: { name: 'Forward Barracks', cost: 230, cells: 2, T: 10, info: 'Trains Marines and Medics at an outpost', max: 3, req: 2 },
  armory: { name: 'Armory', cost: 240, cells: 2, T: 10, info: 'Armor and ammo upgrades', inner: true, max: 1, req: 2 },
  clinic: { name: 'Field Hospital', cost: 220, cells: 2, T: 10, info: 'Troops inside the walls slowly heal', inner: true, max: 1, req: 2 },
  hall: { name: 'Spartan Hall', cost: 320, cells: 2, T: 12, info: 'Trains Spartans', inner: true, max: 1, req: 3 },
  cp: { name: 'Command post', cost: 0, cells: 2, T: 0, info: '' }
};
BLD.bunker.req = 2; BLD.gat.req = 2; BLD.mortar.req = 2; BLD.air.req = 3;
const TIER_COST = [200, 450, 800], TIER_T = [20, 30, 45];   // upgrading the command post: Tier 1 to 2, 2 to 3, 3 to 4
const tierOf = () => base ? base.tier : 4, sqCap = () => base && base.skirm ? [0, 12, 16, 18, 22][base.tier] : 12, vehCap = () => base && base.skirm ? [0, 8, 10, 12, 14][base.tier] : 8;
{
  const ST = { tag: 'UNSC', side: 'U', n: 1, sh: 0, spd: 0, turn: 1, acc2: 1, range: 0.01, dmg: 0, cd: 99, acc: 0, sp: 6, veh: true, struct: true, proj: 'bullet', spread: 0, movePen: 0 };
  DEFS.cp = Object.assign({ name: 'Command post', hp: 1100, hr: 4.0, hh: 3.0 }, ST);
  DEFS.bunker = Object.assign({ name: 'Bunker', hp: 700, hr: 3.4, hh: 2.4 }, ST);
  DEFS.gat = Object.assign({ name: 'Gatling nest', hp: 320, hr: 3.2, hh: 2.0 }, ST);
  DEFS.depot = Object.assign({ name: 'Supply depot', hp: 420, hr: 3.4, hh: 2.4 }, ST);
  DEFS.barracks = Object.assign({ name: 'Barracks', hp: 800, hr: 3.4, hh: 3.0 }, ST);
  DEFS.forge = Object.assign({ name: 'Forge', hp: 700, hr: 3.4, hh: 3.0 }, ST);
  DEFS.air = Object.assign({ name: 'Air Depot', hp: 600, hr: 3.4, hh: 2.4 }, ST);
  DEFS.hall = Object.assign({ name: 'Spartan Hall', hp: 900, hr: 3.4, hh: 3.2 }, ST);
  DEFS.trap = Object.assign({ name: 'Tank Trap', hp: 260, hr: 1.2, hh: 0.9 }, ST);
  DEFS.cannon = Object.assign({ name: 'Cannon Turret', hp: 520, hr: 2.6, hh: 1.8, range: 56, dmg: 85, cd: 3.4, acc: 0.88, spread: 0.012, tspd: 2.2, settle: 0.5, splash: 4 }, ST, { proj: 'shell', range: 56, dmg: 85, cd: 3.4, acc: 0.88, spread: 0.012, splash: 4 });
  DEFS.flame = Object.assign({ name: 'Flame Turret', hp: 320, hr: 1.5, hh: 1.5, range: 15, dmg: 2.6, cd: 0.12, acc: 0.9, spread: 0.07, tspd: 3.5, settle: 0.1 }, ST, { proj: 'flame', pcol: 0xff8a2a, burn: 1, range: 15, dmg: 2.6, cd: 0.12, acc: 0.9, spread: 0.07 });
  DEFS.refinery = Object.assign({ name: 'Refinery', hp: 600, hr: 3.4, hh: 3.2 }, ST);
  DEFS.reactor = Object.assign({ name: 'Reactor', hp: 800, hr: 3.4, hh: 3.4 }, ST);
  DEFS.gen = Object.assign({ name: 'Generator', hp: 420, hr: 1.8, hh: 2.2 }, ST);
  DEFS.fbar = Object.assign({ name: 'Forward Barracks', hp: 650, hr: 3.4, hh: 3.0 }, ST);
  DEFS.armory = Object.assign({ name: 'Armory', hp: 800, hr: 3.4, hh: 3.0 }, ST);
  DEFS.clinic = Object.assign({ name: 'Field Hospital', hp: 650, hr: 3.4, hh: 2.6 }, ST);
  DEFS.wallx = Object.assign({ name: 'Wall', hp: 500, hr: 3.0, hh: 2.2 }, ST); DEFS.wallz = Object.assign({ name: 'Wall', hp: 500, hr: 3.0, hh: 2.2 }, ST);
  DEFS.wtow = Object.assign({ name: 'Wall tower', hp: 800, hr: 1.8, hh: 3.6 }, ST); DEFS.gate = Object.assign({ name: 'Gate', hp: 600, hr: 3.0, hh: 3.2 }, ST);
  DEFS.tower = Object.assign({ name: 'Watchtower', hp: 420, hr: 1.6, hh: 3.4 }, ST);
  DEFS.cache = Object.assign({ name: 'Supply Cache', hp: 1000, hr: 3.4, hh: 2.2 }, ST);
  DEFS.mortar = Object.assign({ name: 'Mortar pit', hp: 340, hr: 3.0, hh: 1.6, range: 85, minR: 24, dmg: 42, cd: 4.6, acc: 0.5, spread: 0.12, tspd: 1.4, settle: 0.4, splash: 3.4, lob: 1 }, ST, { proj: 'mortar', range: 85, dmg: 42, cd: 4.6, acc: 0.5, spread: 0.12, splash: 3.4 });
  DEFS.auto = Object.assign({ name: 'Auto turret', hp: 360, hr: 1.7, hh: 2.4, range: 40, dmg: 3.6, cd: 0.13, mag: 200, reload: 3, acc: 0.7, spread: 0.04, tspd: 3.2, settle: 0.15 }, ST, { range: 40, dmg: 3.6, cd: 0.13, acc: 0.7, spread: 0.04 });
  for (const k of ['cp', 'bunker', 'gat', 'depot', 'auto', 'mortar', 'barracks', 'forge', 'air', 'hall', 'tower', 'cache', 'armory', 'clinic', 'trap', 'cannon', 'flame', 'refinery', 'reactor', 'gen', 'fbar', 'wallx', 'wallz', 'wtow', 'gate']) { const d = DEFS[k]; d.key = k; d.mLoss = 0; d.aimY = 1.2; }
}

// ---- models (all axis-aligned squares on the grid)
const CONC = 0x8c897f, CONC2 = 0x6f6d66, BAG = 0xb59e6a, BAG2 = 0xa08c5c;
function strucBase(w, col) {   // the pieces the vehicle code expects: chassis group, turret group, muzzle, a slab to tint on hits
  const g = new THREE.Group(), rig = { wheels: [] }, ch = grp(g, 0, 0, 0); rig.ch = ch;
  const body = part(ch, w + 0.4, 0.55, w + 0.4, bmat(col || CONC), 0, -0.05, 0);
  part(ch, w + 0.4, 1.2, w + 0.4, mat(0x5b5a52), 0, -0.9, 0);      // plinth: hides the gap on slopes
  if (w >= 6) {   // stepped foundation and corner floodlights, so the larger buildings read as built, not dropped
    part(ch, w + 1.2, 0.2, w + 1.2, mat(0x8a8a80), 0, 0.05, 0); part(ch, w + 0.7, 0.12, w + 0.7, mat(0x3a3d38), 0, 0.2, 0);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { part(ch, 0.16, 1.5, 0.16, mat(0x2b2e2a), a * (w / 2 + 0.25), 0.9, b * (w / 2 + 0.25)); part(ch, 0.34, 0.2, 0.34, glow(0xfff2c0), a * (w / 2 + 0.25), 1.72, b * (w / 2 + 0.25)); }
  }
  rig.muzzle = part(ch, 0.12, 0.12, 0.12, glow(0xffe08a), 0, 1, 0); rig.muzzle.visible = false;
  return { g, ch, rig, body };
}
function sandRow(ch, x0, z0, x1, z1, y, n) {   // a row of sandbags along a line
  const ang = Math.atan2(-(z1 - z0), x1 - x0);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, m = part(ch, (Math.hypot(x1 - x0, z1 - z0) / n) * 0.95, 0.42, 0.62, mat(i % 2 ? BAG : BAG2), x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t); m.rotation.y = ang; }
}
BUILD.bunker = () => {
  const { g, ch, rig, body } = strucBase(6);
  part(ch, 5.4, 0.06, 5.4, mat(0x4a4a44), 0, 0.25, 0);                              // floor
  for (const s of [-1, 1]) { part(ch, 6.0, 1.25, 0.7, mat(CONC2), 0, 0.88, s * 2.65); part(ch, 0.7, 1.25, 5.0, mat(CONC2), s * 2.65, 0.88, 0); }
  for (const s of [-1, 1]) { sandRow(ch, -3, s * 2.65, 3, s * 2.65, 1.72, 7); sandRow(ch, s * 2.65, -2.5, s * 2.65, 2.5, 1.72, 6); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { part(ch, 0.95, 2.2, 0.95, mat(0x56564f), sx * 2.8, 1.1, sz * 2.8); part(ch, 1.05, 0.12, 1.05, mat(0x33332e), sx * 2.8, 2.25, sz * 2.8); }
  for (const s of [-1, 1]) { part(ch, 2.4, 0.22, 0.05, mat(0x3f8a4a), 0, 1.0, s * 3.03); part(ch, 0.05, 0.22, 2.4, mat(0x3f8a4a), s * 3.03, 1.0, 0); }   // UNSC stripe
  part(ch, 0.9, 0.5, 0.7, mat(0x3a4a28), -1.2, 0.55, 0.2); part(ch, 0.7, 0.4, 0.7, mat(0x4a5a30), -0.3, 0.5, -0.5);   // ammo crates
  const tur = grp(ch, 2.8, 2.3, -2.8); rig.tur = tur; part(tur, 0.07, 2.0, 0.07, mat(0x222222), 0, 1.0, 0); part(tur, 0.5, 0.05, 0.05, mat(0x222222), 0, 1.7, 0);
  return { g, body, rig };
};
BUILD.mortar = () => {
  const { g, ch, rig, body } = strucBase(5.4, 0x6b6a5e);
  part(ch, 5.6, 0.3, 5.6, mat(0x4a4a40), 0, 0.3, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; part(ch, 1.1, 0.9, 0.7, mat(i % 2 ? 0x8a7a55 : 0x7a6c4a), Math.cos(a) * 2.5, 0.7, Math.sin(a) * 2.5).rotation.y = -a; }
  part(ch, 1.9, 0.25, 1.9, mat(0x3a3a34), 0, 0.5, 0);
  for (const sx of [-1, 1]) part(ch, 0.5, 0.35, 0.5, mat(0x2f2f2a), sx * 0.9, 0.7, 0.9);
  for (const k of [0, 1, 2]) part(ch, 0.7, 0.5, 0.5, mat(0x9a8a50), -1.8 + k * 0.45, 0.45, -1.7);
  const tur = grp(ch, 0, 0.7, 0); rig.tur = tur; const brl = grp(tur, 0, 0.5, 0); rig.brl = brl; brl.rotation.x = -1.05;
  part(brl, 0.95, 0.95, 3.2, mat(0x3c3c36), 0, 0, 1.4); part(brl, 1.15, 1.15, 0.5, mat(0x24241f), 0, 0, 3.05);
  rig.muzzle.parent.remove(rig.muzzle); rig.muzzle = part(brl, 0.9, 0.9, 0.5, glow(0xffd070), 0, 0, 3.4); rig.muzzle.visible = false;
  return { g, body, rig };
};
BUILD.gat = () => {
  const { g, ch, rig, body } = strucBase(6, 0x6a5a3c);
  for (const [x0, z0, x1, z1] of [[-3, -2.8, 3, -2.8], [-3, 2.8, 3, 2.8], [-2.8, -3, -2.8, 3], [2.8, -3, 2.8, 3]]) { sandRow(ch, x0, z0, x1, z1, 0.5, 7); sandRow(ch, x0 * 0.97, z0 * 0.97, x1 * 0.97, z1 * 0.97, 0.93, 6); }
  part(ch, 0.9, 0.5, 0.9, mat(0x4a4a44), 0, 0.5, 0);                                  // gun pit block
  for (const [x, z] of [[0.5, 0.5], [-0.5, 0.5], [0, -0.6]]) { const l = part(ch, 0.1, 1.0, 0.1, mat(0x222222), x * 1.2, 0.95, z * 1.2); l.rotation.set(z * 0.5, 0, -x * 0.5); }   // tripod
  const gun = grp(ch, 0, 1.45, 0); rig.gun = gun; rig.tur = gun;
  part(gun, 0.5, 0.45, 0.8, mat(0x3a3f36), 0, 0, -0.1); part(gun, 0.9, 0.8, 0.07, mat(0x4d5b3a), 0, 0.15, 0.62);     // receiver and gun shield
  part(gun, 0.42, 0.3, 0.5, mat(0x3a4a28), 0.5, -0.15, -0.1);                                                           // ammo box
  const spin = grp(gun, 0, 0.02, 0.9); rig.spin = spin;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part(spin, 0.085, 0.085, 1.4, mat(0x1d1d1d), Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.3); }
  part(gun, 0.5, 0.5, 0.12, mat(0x2b2b2b), 0, 0.02, 1.0);
  rig.muzzle = part(gun, 0.22, 0.22, 0.2, glow(0xffe08a), 0, 0.02, 1.75); rig.muzzle.visible = false;
  return { g, body, rig };
};
BUILD.spartanM = () => BUILD.spartan(); BUILD.spartanH = () => BUILD.spartan();
// ---------------------------------------------------------------- your armor: our own helmet, chest, shoulder and color options (looks only)
const ARM = {
  h: ['Helmet', [['Standard', 0], ['Recon', 1], ['Breacher', 5]]],
  c: ['Chest', [['Standard', 0], ['Ammo rig', 3], ['Heavy plate', 5]]],
  s: ['Shoulders', [['Standard', 0], ['Rounded', 3], ['Tall guard', 3]]],
  col: ['Color', [['Olive', 0, null], ['Steel', 0, 0x6f7b86], ['Desert', 0, 0xa58a5c], ['Navy', 0, 0x34507a]]],
  gold: ['Trim', [['Plain', 0], ['Gold', 9]]]
};
const armorPick = () => Object.assign({ h: 0, c: 0, s: 0, col: 0, gold: 0 }, camp.armor);
function applyArmor(sol, a) {
  const rig = sol.rig, hd = rig.head, to = rig.torso, base = mat(0x35552e), A2 = mat(0x24391f), DK = mat(0x15191a), MT = mat(0x4a5048), V = mat(0xe0b030), LT = glow(0x6ab4ff), added = [];
  const P = (g0, w, h, d, m, x, y, z, rx, rz) => { const o = part(g0, w, h, d, m, x, y, z); o.rotation.set(rx || 0, 0, rz || 0); added.push(o); return o; };
  const ball = (g0, r, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), m); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); g0.add(o); added.push(o); return o; };
  if (a.h) for (const o of hd.children.slice()) hd.remove(o);
  if (a.h === 1) {   // Recon: rounded shell, narrow visor band, side sensor and whip antenna
    ball(hd, 0.215, base, 0, 0.25, 0, 1, 1.05, 1.08); P(hd, 0.33, 0.07, 0.08, V, 0, 0.26, 0.2); P(hd, 0.36, 0.035, 0.1, A2, 0, 0.32, 0.19); P(hd, 0.2, 0.13, 0.14, A2, 0, 0.1, 0.13);
    P(hd, 0.1, 0.16, 0.2, A2, -0.22, 0.22, 0); P(hd, 0.05, 0.05, 0.14, DK, -0.27, 0.27, 0.08); P(hd, 0.03, 0.03, 0.02, LT, -0.27, 0.27, 0.16); P(hd, 0.018, 0.42, 0.018, DK, -0.23, 0.5, -0.08); P(hd, 0.07, 0.05, 0.34, A2, 0, 0.47, -0.02);
  } else if (a.h === 2) {   // Breacher: heavy flat-topped shell, slit visor, rebreather and filters
    P(hd, 0.44, 0.38, 0.42, base, 0, 0.24, -0.01); P(hd, 0.48, 0.09, 0.46, A2, 0, 0.45, -0.01); P(hd, 0.3, 0.06, 0.04, V, 0, 0.28, 0.215); P(hd, 0.42, 0.07, 0.1, A2, 0, 0.35, 0.21);
    P(hd, 0.22, 0.14, 0.12, DK, 0, 0.11, 0.22); for (const sd of [-1, 1]) { P(hd, 0.09, 0.09, 0.09, MT, sd * 0.14, 0.09, 0.22); P(hd, 0.07, 0.24, 0.3, A2, sd * 0.24, 0.2, 0.03); } P(hd, 0.12, 0.07, 0.1, DK, 0.13, 0.52, 0.08); P(hd, 0.06, 0.04, 0.02, LT, 0.13, 0.52, 0.14);
  }
  if (a.c === 1) {   // Ammo rig: crossed straps, a row of pouches, knife and radio
    for (const sd of [-1, 1]) P(to, 0.08, 0.66, 0.03, DK, 0, 0.4, 0.262, 0, sd * 0.72);
    for (let i = -1; i <= 1; i++) { P(to, 0.15, 0.17, 0.11, MT, i * 0.18, 0.2, 0.27); P(to, 0.16, 0.05, 0.12, DK, i * 0.18, 0.29, 0.27); }
    P(to, 0.04, 0.24, 0.03, V, -0.2, 0.5, 0.29, 0, 0.72); P(to, 0.11, 0.18, 0.08, DK, 0.22, 0.54, 0.27); P(to, 0.016, 0.24, 0.016, DK, 0.25, 0.73, 0.27);
  } else if (a.c === 2) {   // Heavy plate: thick slab, raised collar, side guards
    P(to, 0.66, 0.34, 0.14, base, 0, 0.47, 0.24, -0.08); P(to, 0.44, 0.2, 0.12, A2, 0, 0.21, 0.24, 0.1); P(to, 0.3, 0.05, 0.04, DK, 0, 0.52, 0.32); P(to, 0.08, 0.04, 0.02, LT, 0, 0.42, 0.325);
    P(to, 0.56, 0.12, 0.1, A2, 0, 0.73, 0.16, -0.25); for (const sd of [-1, 1]) { P(to, 0.1, 0.3, 0.38, A2, sd * 0.35, 0.34, 0.02); for (const y of [0.57, 0.36]) P(to, 0.035, 0.035, 0.02, MT, sd * 0.27, y, 0.32); }
  }
  if (a.s) for (const sd of [-1, 1]) {
    if (a.s === 1) { ball(to, 0.21, base, sd * 0.49, 0.64, 0, 0.95, 0.85, 1.05); P(to, 0.3, 0.05, 0.36, A2, sd * 0.51, 0.55, 0, 0, -sd * 0.18); P(to, 0.06, 0.06, 0.02, MT, sd * 0.5, 0.66, 0.225); }
    else { P(to, 0.3, 0.22, 0.4, base, sd * 0.49, 0.66, 0, 0, -sd * 0.15); P(to, 0.07, 0.34, 0.34, A2, sd * 0.62, 0.84, 0, 0, -sd * 0.2); P(to, 0.09, 0.05, 0.36, MT, sd * 0.655, 1.01, 0); }
  }
  if (a.gold) { const G = mat(0xd8a930); P(to, 0.3, 0.035, 0.03, G, 0, 0.67, a.c === 2 ? 0.33 : 0.22); for (const sd of [-1, 1]) P(to, 0.24, 0.04, 0.05, G, sd * 0.48, 0.75, 0.2); P(hd, 0.05, 0.035, 0.36, G, 0, a.h === 2 ? 0.51 : 0.49, 0); }
  const hex = ARM.col[1][a.col] && ARM.col[1][a.col][2];
  if (hex) {
    const tc = new THREE.Color(hex), done = new Map();
    sol.g.traverse(o => {
      const m = o.material; if (!m || !m.color || m.isMeshBasicMaterial) return;
      const c = m.color; if (!(c.g > c.r * 1.05 && c.g >= c.b)) return;   // only the green armor and cloth
      let n = done.get(m); if (!n) { n = m.clone(); const f = c.g / 0.333; n.color.setRGB(Math.min(1, tc.r * f), Math.min(1, tc.g * f), Math.min(1, tc.b * f)); done.set(m, n); }
      o.material = n;
    });
  }
  return added;
}
// ---------------------------------------------------------------- your weapons: a primary and a heavy slot (stat changes are relative to the battle rifle)
const WPN = {
  br: { n: 'BR-7 battle rifle', rank: 0, d: 'Three-round burst, scope, medium to long range', bar: [3, 4, 4], mz: 1.18, range: 1.2, spread: 0.6, tight: 0.22, zoom: 5, recoil: 0.008, snd: 'br', well: -0.17 },
  dmr: { n: 'Marksman rifle', rank: 2, d: 'Scope, hard single shots', bar: [4, 5, 2], mz: 1.5, dmg: 3.2, range: 1.35, cd: 0.6, burst: 0, mag: 12, reload: 1.7, kick: 0.6, spread: 0.4, recoil: 0.018, snd: 'sniper' },
  pistol: { n: 'Sidearm', rank: 0, d: 'Quick to draw, quick to reload, short range', bar: [2, 2, 5], mz: 0.5, dmg: 0.9, range: 0.65, cd: 0.28, burst: 0, mag: 12, reload: 1.1, kick: 0.25, spread: 1.1, recoil: 0.012, snd: 'pistol' },
  smg: { n: 'Viper SMG', rank: 1, d: 'Very fast fire, big magazine, close range', bar: [2, 1, 5], mz: 0.78, dmg: 0.3, range: 0.6, cd: 0.07, burst: 0, mag: 48, reload: 1.5, kick: 0.1, spread: 2.2, recoil: 0.004, snd: 'smg', col: 0x9dff7a, well: 0.2 },
  shotgun: { n: 'Breacher shotgun', rank: 3, d: 'Eight plasma-cored pellets, deadly up close', bar: [5, 1, 2], mz: 1.0, dmg: 0.6, range: 0.45, cd: 0.85, burst: 0, mag: 6, reload: 2.4, kick: 1.1, spread: 2, recoil: 0.05, pellets: 8, snd: 'shotgun', col: 0xffb050, well: 0.14 },
  rail: { n: 'Lancer railgun', rank: 6, d: 'Charged slug with a light trail, very long range', bar: [5, 5, 1], mz: 1.62, dmg: 8.5, range: 1.7, cd: 1.5, burst: 0, mag: 4, reload: 2.8, kick: 1.3, spread: 0.1, recoil: 0.06, zoom: 14, beam: true, snd: 'rail', col: 0x6ae8ff, well: 0.05 },
  rl: { n: 'Rocket launcher', rank: 4, d: 'Blows up vehicles and groups', bar: [5, 4, 1], mz: 0.95, dmg: 11, range: 1.1, cd: 1.6, burst: 0, mag: 2, reload: 3.4, kick: 1.6, spread: 1, recoil: 0.07, proj: 'rocket', splash: 5 },
  mg: { n: 'Machine gun', rank: 7, d: 'Holds back a rush', bar: [3, 2, 5], mz: 1.3, dmg: 0.85, range: 0.9, cd: 0.11, burst: 0, mag: 90, reload: 3.6, kick: 0.12, spread: 2, recoil: 0.004 }
};
const WSLOT = { p: ['Primary', ['br', 'smg', 'shotgun', 'dmr', 'rail']], s: ['Secondary', ['pistol']], h: ['Heavy', ['none', 'rl', 'mg']] };
const loadPick = () => Object.assign({ p: 'br', s: 'pistol', h: 'none' }, camp.load);
function gunModel(k) {
  const G = new THREE.Group(), DK = mat(0x15191a), MT = mat(0x3a403a), OD = mat(0x4b5238), P = (w, h, d, m, x, y, z) => part(G, w, h, d, m, x, y, z);
  if (k === 'br') {   // long bullpup: magazine behind the grip, raised scope, shrouded barrel
    P(0.14, 0.17, 0.82, OD, 0, 0.01, 0.06); P(0.12, 0.06, 0.6, MT, 0, 0.12, 0.12); P(0.145, 0.03, 0.34, DK, 0, -0.02, 0.36);
    P(0.11, 0.12, 0.3, MT, 0, 0.02, 0.62); P(0.05, 0.05, 0.36, DK, 0, 0.03, 0.93); P(0.085, 0.085, 0.1, DK, 0, 0.03, 1.13); for (let i = 0; i < 3; i++) P(0.116, 0.03, 0.04, DK, 0, 0.045, 0.53 + i * 0.09);
    P(0.04, 0.07, 0.05, DK, 0, 0.18, -0.02); P(0.04, 0.07, 0.05, DK, 0, 0.18, 0.28); P(0.085, 0.085, 0.42, DK, 0, 0.25, 0.13); P(0.105, 0.105, 0.07, DK, 0, 0.25, 0.37); P(0.072, 0.072, 0.015, glow(0x6ab4ff), 0, 0.25, 0.412);
    P(0.08, 0.2, 0.1, DK, 0, -0.14, 0.08).rotation.x = 0.2; P(0.09, 0.1, 0.16, MT, 0, -0.11, 0.33); P(0.09, 0.22, 0.14, DK, 0, -0.16, -0.17); P(0.094, 0.02, 0.144, glow(0x48e0d0), 0, -0.12, -0.17);
    P(0.15, 0.24, 0.12, DK, 0, -0.02, -0.4); P(0.142, 0.05, 0.2, MT, 0, 0.11, -0.28);
  } else if (k === 'smg') {   // compact, top-fed coil housing with a green charge strip
    P(0.13, 0.15, 0.46, MT, 0, 0, 0.16); P(0.1, 0.07, 0.4, DK, 0, 0.11, 0.14); P(0.134, 0.022, 0.3, glow(0x9dff7a), 0, 0.03, 0.18); P(0.06, 0.06, 0.24, DK, 0, 0.01, 0.5); P(0.1, 0.1, 0.14, DK, 0, 0.01, 0.66);
    P(0.08, 0.2, 0.1, DK, 0, -0.14, 0.07).rotation.x = 0.2; P(0.075, 0.34, 0.09, OD, 0, -0.22, 0.22); P(0.04, 0.04, 0.28, MT, 0, 0.04, -0.2); P(0.1, 0.18, 0.05, DK, 0, -0.01, -0.34); P(0.03, 0.05, 0.03, DK, 0, 0.17, 0.3);
  } else if (k === 'shotgun') {   // twin stacked tubes, pump grip, orange core
    P(0.16, 0.18, 0.44, MT, 0, 0, 0.06); P(0.09, 0.09, 0.62, DK, 0, 0.045, 0.62); P(0.08, 0.08, 0.54, MT, 0, -0.055, 0.58); P(0.12, 0.11, 0.24, OD, 0, -0.06, 0.5); for (let i = 0; i < 4; i++) P(0.126, 0.116, 0.018, DK, 0, -0.06, 0.41 + i * 0.06);
    P(0.13, 0.13, 0.09, DK, 0, 0.045, 0.94); P(0.165, 0.05, 0.2, glow(0xffb050), 0, 0.02, 0.1); P(0.08, 0.2, 0.1, DK, 0, -0.15, 0.06).rotation.x = 0.25; P(0.11, 0.15, 0.3, OD, 0, -0.04, -0.3); P(0.12, 0.22, 0.05, DK, 0, -0.05, -0.47);
  } else if (k === 'rail') {   // two long rails with cyan coils between them
    P(0.17, 0.2, 0.6, MT, 0, 0, 0.1); for (const y of [0.085, -0.035]) P(0.07, 0.04, 1.2, DK, 0, y, 0.98); for (let i = 0; i < 6; i++) { P(0.1, 0.07, 0.05, glow(0x6ae8ff), 0, 0.025, 0.52 + i * 0.17); P(0.13, 0.18, 0.03, OD, 0, 0.025, 0.6 + i * 0.17); }
    P(0.09, 0.09, 0.36, DK, 0, 0.21, 0.12); P(0.07, 0.07, 0.015, glow(0x6ae8ff), 0, 0.21, 0.31); P(0.04, 0.07, 0.1, DK, 0, 0.13, 0.12); P(0.08, 0.2, 0.1, DK, 0, -0.16, 0.07).rotation.x = 0.2; P(0.12, 0.14, 0.2, DK, 0, -0.15, -0.05); P(0.13, 0.19, 0.34, OD, 0, -0.01, -0.36);
  } else if (k === 'pistol') {
    P(0.1, 0.11, 0.42, MT, 0, 0.02, 0.2); P(0.085, 0.05, 0.36, OD, 0, -0.06, 0.19); P(0.05, 0.05, 0.08, DK, 0, 0.02, 0.45); P(0.102, 0.02, 0.2, glow(0x48e0d0), 0, 0.03, 0.22);
    P(0.025, 0.035, 0.03, DK, 0, 0.095, 0.37); P(0.06, 0.035, 0.035, DK, 0, 0.095, 0.03); for (let i = 0; i < 3; i++) P(0.106, 0.09, 0.014, DK, 0, 0.02, 0.03 + i * 0.03);
    const gr = P(0.08, 0.22, 0.11, DK, 0, -0.15, 0.06); gr.rotation.x = 0.25; P(0.03, 0.015, 0.11, DK, 0, -0.14, 0.17); P(0.03, 0.07, 0.015, DK, 0, -0.11, 0.22); P(0.09, 0.025, 0.12, MT, 0, -0.27, 0.03);
  } else if (k === 'dmr') {
    P(0.1, 0.14, 0.8, MT, 0, 0, 0.2); P(0.045, 0.045, 0.75, DK, 0, 0.015, 0.98); P(0.09, 0.09, 0.14, DK, 0, 0.015, 1.34); P(0.1, 0.1, 0.34, OD, 0, -0.01, 0.55);
    P(0.09, 0.09, 0.46, DK, 0, 0.19, 0.22); P(0.12, 0.12, 0.08, DK, 0, 0.19, 0.47); P(0.08, 0.08, 0.02, glow(0x6ab4ff), 0, 0.19, 0.52); P(0.03, 0.08, 0.04, DK, 0, 0.11, 0.1); P(0.03, 0.08, 0.04, DK, 0, 0.11, 0.34);
    P(0.07, 0.2, 0.11, DK, 0, -0.16, 0.18); P(0.09, 0.14, 0.32, OD, 0, -0.03, -0.36); P(0.1, 0.22, 0.05, DK, 0, -0.04, -0.54);
    for (const s of [-1, 1]) P(0.02, 0.2, 0.02, MT, s * 0.06, -0.14, 0.82);
  } else if (k === 'rl') {
    P(0.24, 0.24, 1.25, OD, 0, 0.14, 0.2); for (const z of [-0.36, 0.14, 0.76]) P(0.28, 0.28, 0.08, DK, 0, 0.14, z);
    P(0.32, 0.32, 0.14, DK, 0, 0.14, -0.48); P(0.16, 0.16, 0.02, mat(0x8a3a20), 0, 0.14, 0.835); P(0.08, 0.12, 0.2, MT, 0.18, 0.26, 0.3); P(0.05, 0.05, 0.02, glow(0x6ab4ff), 0.18, 0.28, 0.41);
    P(0.08, 0.2, 0.09, DK, 0, -0.08, 0.34); P(0.08, 0.16, 0.09, DK, 0, -0.06, -0.02);
  } else {
    P(0.18, 0.2, 0.7, MT, 0, 0, 0.14); P(0.09, 0.09, 0.62, DK, 0, 0.03, 0.8); for (let i = 0; i < 4; i++) P(0.13, 0.13, 0.035, DK, 0, 0.03, 0.62 + i * 0.11); P(0.11, 0.11, 0.1, DK, 0, 0.03, 1.14);
    P(0.26, 0.24, 0.24, OD, -0.02, -0.2, 0.22); P(0.28, 0.05, 0.26, DK, -0.02, -0.09, 0.22); P(0.05, 0.1, 0.36, DK, 0, 0.17, 0.2); P(0.11, 0.18, 0.26, DK, 0, -0.02, -0.34);
    for (const s of [-1, 1]) P(0.025, 0.26, 0.025, MT, s * 0.09, -0.15, 0.9);
  }
  return G;
}
function equip(s, k) {   // swap the model in his hands and the numbers behind it; each gun keeps its own ammo
  const rig = s.rig, w = WPN[k], B = s.wBase;
  if (s.wpn) s.wAmmo[s.wpn] = [s.mag, s.reloadT || 0, s.rlDur || 0];
  for (const o of rig.wp.children) if (o !== rig.muzzle) o.visible = false;
  { let m = s.wMod[k]; if (!m) { m = s.wMod[k] = gunModel(k); shade(m, true); rig.wp.add(m); } m.visible = true; }
  rig.muzzle.position.z = w.mz; s.wpn = k;
  const d = s.def; Object.assign(d, B);
  if (k !== 'br') { d.dmg = +(B.dmg * w.dmg).toFixed(2); d.range = Math.round(B.range * w.range); d.cd = w.cd; d.burst = w.burst; d.mag = modLv('mag') ? Math.ceil(w.mag * 1.5) : w.mag; d.reload = +(w.reload * B.reload / 1.6).toFixed(2); d.kick = w.kick; d.spread = B.spread * w.spread; if (w.proj) d.proj = w.proj; if (w.splash) d.splash = w.splash; }
  if (d.boom && d.splash) { d.splash = +(d.splash * 1.3).toFixed(2); d.dmg = +(d.dmg * 1.15).toFixed(2); }
  if (k === 'br') { d.range = Math.round(B.range * w.range); d.spread = B.spread * w.spread; }
  d.recoil = w.recoil || 0; d.snd = w.snd || ''; d.pellets = w.pellets || 0; d.beam = !!w.beam; d.tight = w.tight || 0.4; d.pcol = w.col || B.pcol; VW.zm = w.zoom || 0;
  const a = s.wAmmo[k] || [d.mag, 0, 0]; s.mag = a[0]; s.reloadT = a[1]; s.rlDur = a[2]; s.shots = 0;
  const b = $('fpSwap'); if (b) b.textContent = w.n.split(' ')[0].toUpperCase();
}
function setupLoadout(s) {
  s.wBase = { pcol: s.def.pcol, dmg: s.def.dmg, range: s.def.range, cd: s.def.cd, burst: s.def.burst, mag: s.def.mag, reload: s.def.reload, kick: s.def.kick, spread: s.def.spread, proj: s.def.proj, splash: s.def.splash || 0 };
  s.wBR = s.rig.wp.children.filter(o => o !== s.rig.muzzle); s.wMod = {}; s.wAmmo = {}; s.wpn = null; equip(s, loadPick().p);
}
function swapWeapon() {
  const s = cmdrSoldier(); if (!s || !s.wBase) return; const l = loadPick(), ring = adm.on ? Object.keys(WPN) : [l.p, l.s, l.h].filter(k => k && k !== 'none');   // admin: every gun, for testing
  equip(s, ring[(ring.indexOf(s.wpn) + 1) % ring.length]); s.cd = Math.max(s.cd || 0, s.wpn === l.s ? 0.25 : 0.5); s.drawT = 1; say(WPN[s.wpn].n); snd('clack');
}
// ---------------------------------------------------------------- pause menu: your squads and their gear, inventory, quests and player in one place
const SQW = ['smg', 'shotgun', 'dmr', 'rail', 'mg'];   // what a squad can carry instead of its default weapons
const squadGear = () => camp.gear || (camp.gear = {});
function gunTemplate(k) { const c = gunTemplate.c || (gunTemplate.c = {}); if (!c[k]) { const m = gunModel(k); mergeStatic(m); shade(m, true); c[k] = m; } return c[k].clone(); }
function applyGear(reg) {   // swap the guns (model and numbers) of every soldier in a squad; no choice means the default kit
  const k = squadGear()[reg.sqId], w = SQW.includes(k) ? WPN[k] : null;
  for (const s of reg.soldiers) {
    if (!s.rig || !s.rig.wp) continue; const B = s.gBase || (s.gBase = s.def);
    if (s.gGun) { s.rig.wp.remove(s.gGun); s.gGun = null; for (const o of s.gHid) o.visible = true; s.gHid = null; }
    if (!w) { s.def = B; s.mag = B.mag; continue; }
    const d = Object.assign({}, B), R = DEFS[B.key === 'spartan' || B.base === 'spartan' ? 'spartan' : 'marine'], up = B.dmg / ((DEFS[B.base || B.key] || R).dmg || B.dmg);   // every gun is measured from the rifle, keeping this squad's upgrades
    d.dmg = +(R.dmg * up * w.dmg * (w.pellets ? w.pellets * 0.5 : 1)).toFixed(2); d.range = Math.round(R.range * w.range); d.cd = w.cd; d.burst = 0; d.mag = w.mag; d.reload = w.reload; d.spread = R.spread * w.spread; d.proj = w.proj || R.proj; d.splash = w.splash || 0; if (w.col) d.pcol = w.col; d.snd = w.snd || '';
    s.def = d; s.mag = d.mag; s.reloadT = 0;
    s.gHid = s.rig.wp.children.filter(o => o !== s.rig.muzzle && o.visible); for (const o of s.gHid) o.visible = false;
    s.gGun = gunTemplate(k); s.rig.wp.add(s.gGun);
  }
  reg.def = w ? Object.assign({}, reg.def0, { range: Math.round(DEFS[reg.def0.base === 'spartan' ? 'spartan' : 'marine'].range * w.range) }) : reg.def0;
}
let pm = null;
function pmOpen(from) {
  let el = $('pmenu');
  if (!el) {
    if (!document.head) return;
    el = document.createElement('div'); el.id = 'pmenu'; el.style.cssText = 'position:fixed;inset:0;z-index:9050;background:#070c16ee;color:#e6f4ff;font:15px system-ui,sans-serif;overflow:auto;padding:max(12px,env(safe-area-inset-top)) 14px 14px';
    const st = document.createElement('style'); st.textContent = '#pmenu .w{max-width:760px;margin:0 auto}#pmenu button{font:inherit;color:#fff;background:#111a2b;border:2px solid #2b3a5a;border-radius:10px;padding:9px 14px;min-height:46px;text-align:left}#pmenu button.on{border-color:#4fd0ff;background:#16324a}#pmenu .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}#pmenu .tabs button{text-align:center}#pmenu .col{display:flex;flex-direction:column;gap:6px}#pmenu .two{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:10px}#pmenu .box{background:#0d1524;border-radius:10px;padding:12px}#pmenu small{display:block;opacity:.7}';
    document.head.appendChild(st); document.body.appendChild(el);
  }
  pm = { from, tab: (pm && pm.tab) || 'squads', pick: pm && pm.pick }; el.style.display = 'block'; pmDraw();
}
function pmBattleBar(el) {   // speed, retreat and ship calls live here when you're on a controller
  if (!(navigator.getGamepads && [...navigator.getGamepads()].some(Boolean))) return;
  const d = document.createElement('div'); d.className = 'w'; d.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px';
  const add = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => fn(b); d.appendChild(b); };
  for (const v of SPEEDS) add(v + 'x speed', () => { speed = v; refreshButtons(); });
  add('Retreat', b => { const r = $('bRetreat'); r.click(); if (r.textContent === 'Sure?') b.textContent = 'Sure?'; else el.style.display = 'none'; });
  for (const [id, n] of [['s_supply', 'Supply drop'], ['s_patrol', 'Pelican patrol']]) add(n, () => { pmClose(true); $(id).click(); });
  add('Controller settings (Y)', () => padSettings());
  add(VW.allBtns ? 'Screen buttons: shown' : 'Screen buttons: hidden', b => { VW.allBtns = !VW.allBtns; b.textContent = VW.allBtns ? 'Screen buttons: shown' : 'Screen buttons: hidden'; });
  el.insertBefore(d, el.firstChild);
}
function pmClose(resume) {
  const el = $('pmenu'); if (el) el.style.display = 'none'; if (!pm) return;
  if (pm.from === 'gal') { gal.pause = !resume; galHud(); } else if (resume && started && !over) paused = false;
  if (pm.from !== 'gal') refreshButtons();
}
function pmDraw() { pmBody(); if (pm.from === 'battle') pmBattleBar($('pmenu')); }
function pmBody() {
  const el = $('pmenu'), tab = pm.tab, box = h => '<div class="box">' + h + '</div>';
  const roster = camp.roster || [], types = [...new Set(roster)].filter(id => SQ[id]), gearable = id => SQ[id].b === 'marine' || SQ[id].b === 'spartan';
  let body = '';
  if (tab === 'squads') {
    if (pm.pick !== 'me' && !types.includes(pm.pick)) pm.pick = types[0] || 'me';
    const list = types.map(id => { const n = roster.filter(x => x === id).length; return '<button data-sq="' + id + '"' + (pm.pick === id ? ' class="on"' : '') + '>' + SQ[id].n + (n > 1 ? ' \u00d7' + n : '') + '<small>' + SQ[id].r.length * n + (SQ[id].r.length * n === 1 ? ' troop' : ' troops') + '</small></button>'; }).join('') +
      '<button data-sq="me"' + (pm.pick === 'me' ? ' class="on"' : '') + '>You<small>' + STAGE[stageIx()].n + '</small></button>';
    let right;
    if (pm.pick === 'me') right = '<b>Your gear</b><div class="col" style="margin-top:8px"><button data-go="load">Weapons</button><button data-go="armor">Armor' + (stageIx() < 4 ? '<small>Only the color shows until you are a Spartan</small>' : '') + '</button></div><small style="margin-top:8px">Weapon changes apply from your next battle.</small>';
    else if (!gearable(pm.pick)) right = '<b>' + SQ[pm.pick].n + '</b><small style="margin-top:8px">Vehicles use their built-in weapons.</small>';
    else {
      const cur = squadGear()[pm.pick] || '', opts = [['', 'Default weapons', 'Standard issue for this troop type', true]].concat(SQW.map(k => { const w = WPN[k], open = adm.on || canUse(k); return [k, w.n, open ? w.d : rankIx() < w.rank ? 'Unlocks at ' + CRANK[w.rank][0] : 'Buy it at a port shop', open]; }));
      right = '<b>' + SQ[pm.pick].n + ' weapon</b><div class="col" style="margin-top:8px">' + opts.map(o => '<button data-w="' + o[0] + '"' + (cur === o[0] ? ' class="on"' : '') + (o[3] ? '' : ' style="opacity:.45"') + '>' + o[1] + '<small>' + o[2] + '</small></button>').join('') + '</div>';
    }
    body = '<div class="two"><div class="col">' + list + '</div>' + box(right) + '</div>';
  } else if (tab === 'inv') {
    const guns = Object.keys(WPN).filter(canUse).map(k => WPN[k].n), cargo = GOODS.filter(gd => (camp.cargo || {})[gd[0]] > 0).map(gd => gd[1] + ' \u00d7 ' + camp.cargo[gd[0]]);
    body = box('<b>Credits</b><small>' + camp.cr + '</small>') + '<div style="height:8px"></div>' + box('<b>Ships &middot; room for ' + campSlots() + ' squads</b><small>' + fleetText() + '</small>') + '<div style="height:8px"></div>' + box('<b>Weapons you own</b><small>' + guns.join('<br>') + '</small>') + '<div style="height:8px"></div>' + box('<b>Cargo hold</b><small>' + (cargo.join('<br>') || 'Empty') + '</small>');
  } else if (tab === 'quests') {
    const s = camp.sos, n = s && WNB[s.id];
    body = (onReach() ? box('<b>Liberate Reach</b><small>Hold 90% of the troops on the planet. You are at ' + Math.round(rTotals().share * 100) + '%.' + rFights().map(id => '<br>\u2694 ' + RAB[id].n + ' is under attack').join('') + '</small>') + '<div style="height:8px"></div>' : '') + (fleeing() ? box('<b>Escape to UNSC space</b><small>Fly your transport to any UNSC port' + (WNB[camp.escape.to] ? '. Closest when you broke out: ' + WNB[camp.escape.to].n : '') + '.</small>') + '<div style="height:8px"></div>' : '') + box(s ? '<b>Distress signal' + (n ? ': ' + n.n : '') + '</b><small>Help fight off the ' + (s.foe === 'R' ? 'rebel raiders' : 'Covenant raiding party') + '.</small>' : '<b>No active quests</b><small>Story quests and major orders will show here.</small>');
  } else {
    const i = rankIx(), next = CRANK[i + 1];
    body = box('<b>' + CRANK[i][0] + '</b><small>Level ' + campLvl() + ' \u00b7 ' + camp.xp + ' XP' + (next ? ' \u00b7 ' + next[0] + ' at ' + next[1] : '') + '</small><div class="col" style="margin-top:10px"><button data-go="skills">Skill trees<small>Changes apply from your next battle</small></button></div>') + (clsSlot() ? '<div style="height:8px"></div>' + box('<b>' + STAGE[stageIx()].n.replace(' Specialist', '') + ' specialty</b><div class="col" style="margin-top:8px">' + CLS.map(c => '<button data-cls="' + c[0] + '"' + (clsNow() === c[0] ? ' class="on"' : '') + '>' + c[1] + '<small>' + c[2] + '</small></button>').join('') + '</div><small style="margin-top:8px">Applies from your next battle.</small>') : '');
  }
  el.innerHTML = '<div class="w"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><div><b style="font-size:20px">Paused</b><small>' + CRANK[rankIx()][0] + ' \u00b7 ' + camp.cr + ' credits \u00b7 Day ' + clockDay() + ' ' + clockText() + '</small></div><div style="display:flex;gap:6px"><button data-go="look">' + (pm.from === 'gal' ? 'Close' : 'Look around') + '</button><button data-go="resume" class="on">Resume</button></div></div>' +
    '<div class="tabs">' + [['squads', 'Squads'], ['inv', 'Inventory'], ['quests', 'Quests'], ['player', 'Player']].map(t => '<button data-tab="' + t[0] + '"' + (tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('') + '</div>' + body + '</div>';
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { pm.tab = b.dataset.tab; pmDraw(); });
  el.querySelectorAll('[data-cls]').forEach(b => b.onclick = () => { (camp.cls || (camp.cls = {}))[clsSlot()] = b.dataset.cls; if (!adm.on) campSave(); pmDraw(); });
  el.querySelectorAll('[data-sq]').forEach(b => b.onclick = () => { pm.pick = b.dataset.sq; pmDraw(); });
  el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
    const k = b.dataset.w; if (k && !(adm.on || canUse(k))) return;
    if (k) squadGear()[pm.pick] = k; else delete squadGear()[pm.pick]; if (!adm.on) campSave();
    if (started && !over) for (const r of regs) if (r.sqId === pm.pick && !r.gone) applyGear(r);
    pmDraw();
  });
  el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const a = b.dataset.go; if (a === 'resume') pmClose(true); else if (a === 'look') pmClose(false); else if (a === 'load') loadShow(); else if (a === 'armor') armShow(); else skShow(); });
}
function loadShow() {
  let el = $('loadout'); if (!el) { el = document.createElement('div'); el.id = 'loadout'; el.style.cssText = 'position:fixed;inset:0;z-index:9100;background:#0a0f18f5;color:#e6f4ff;overflow:auto;font:14px system-ui,sans-serif;padding:14px'; document.body.appendChild(el); }
  const l = loadPick(), rk = rankIx();
  el.innerHTML = '<div style="max-width:560px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">Loadout</b><button id="ldX" style="background:#16233c;color:#e6f4ff;border:1px solid #2b3a5a;border-radius:8px;padding:10px 18px;font:14px system-ui">Close</button></div>' +
    Object.keys(WSLOT).map(sl => '<div style="opacity:.7;margin:12px 0 6px">' + WSLOT[sl][0] + ' weapon</div>' + WSLOT[sl][1].map(k => { const w = WPN[k] || { n: 'None', rank: 0, d: 'Travel light' }, open = k === 'none' || canUse(k), on = l[sl] === k;
      return '<button data-ws="' + sl + '" data-wk="' + k + '"' + (open ? '' : ' disabled') + ' style="display:block;width:100%;text-align:left;margin-bottom:6px;padding:10px 12px;border-radius:8px;font:14px system-ui;color:#e6f4ff;background:#111a2b;opacity:' + (open ? 1 : 0.5) + ';border:' + (on ? '2px solid #4aa8ff' : '1px solid #24324f') + '"><b>' + w.n + '</b>' + (open ? '' : rk >= w.rank ? ' &#128274; Buy at a port' : ' &#128274; ' + CRANK[w.rank][0]) + '<br><span style="opacity:.7">' + w.d + '</span>' +
        (on && w.bar ? ['Power', 'Range', 'Speed'].map((n, i) => '<div style="display:flex;align-items:center;gap:8px"><span style="width:48px;opacity:.7;font-size:12px">' + n + '</span><div style="flex:1;height:5px;background:#24324f;border-radius:3px"><div style="height:5px;width:' + w.bar[i] * 20 + '%;background:#4aa8ff;border-radius:3px"></div></div></div>').join('') : '') + '</button>'; }).join('')).join('') +
    '<div style="opacity:.7;font-size:12px;margin-top:8px">In third person, swap with SWAP, holding X, or the T key. Reload with X, R, or by tapping the ammo counter.</div></div>';
  el.style.display = 'block'; $('ldX').onclick = () => { el.style.display = 'none'; };
  el.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { camp.load = loadPick(); camp.load[b.dataset.ws] = b.dataset.wk; campSave(); loadShow(); });
}
let armPv = null;
function armShow() {
  let el = $('armor');
  if (!el) {
    el = document.createElement('div'); el.id = 'armor'; el.style.cssText = 'position:fixed;inset:0;z-index:9100;background:#0a0f18;color:#e6f4ff;overflow:auto;font:14px system-ui,sans-serif;padding:14px';
    el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;max-width:860px;margin:0 auto"><canvas id="armC" style="width:340px;height:460px;max-width:100%;border-radius:12px;background:#121c30;touch-action:none"></canvas><div style="flex:1;min-width:280px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:20px">Armor</b><button id="armX" style="background:#16233c;color:#e6f4ff;border:1px solid #2b3a5a;border-radius:8px;padding:10px 18px;font:14px system-ui">Close</button></div><div id="armL"></div></div></div>';
    document.body.appendChild(el);
    const R = new THREE.WebGLRenderer({ canvas: $('armC'), antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(340, 460, false);
    const sc = new THREE.Scene(), cm = new THREE.PerspectiveCamera(32, 340 / 460, 0.1, 30); cm.position.set(0, 1.45, 5); cm.lookAt(0, 1.12, 0);
    sc.add(new THREE.HemisphereLight(0xdde8ff, 0x26303a, 0.85)); const dl = new THREE.DirectionalLight(0xffffff, 0.75); dl.position.set(2, 3, 4); sc.add(dl);
    armPv = { R, sc, cm, man: null, ang: 0.5, drag: null };
    const cv = $('armC'); cv.onpointerdown = e => { armPv.drag = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (armPv.drag !== null) { armPv.ang += (e.clientX - armPv.drag) * 0.012; armPv.drag = e.clientX; } }; cv.onpointerup = cv.onpointercancel = () => { armPv.drag = null; };
    $('armX').onclick = () => { el.style.display = 'none'; };
  }
  el.style.display = 'block'; armDraw();
  const loop = () => { if (el.style.display === 'none' || !armPv.man) { armPv.on = false; return; } if (armPv.drag === null) armPv.ang += 0.006; armPv.man.rotation.y = armPv.ang; armPv.R.render(armPv.sc, armPv.cm); requestAnimationFrame(loop); };
  if (!armPv.on) { armPv.on = true; loop(); }
}
function armDraw() {
  const a = armorPick(), rk = rankIx();
  if (armPv.man) armPv.sc.remove(armPv.man);
  const b = BUILD.spartan(); applyArmor({ g: b.g, rig: b.rig }, a); if (b.rig.muzzle) b.rig.muzzle.parent.visible = false; armPv.man = b.g; b.g.rotation.y = armPv.ang; armPv.sc.add(b.g);
  $('armL').innerHTML = Object.keys(ARM).map(k => '<div style="opacity:.7;margin:12px 0 6px">' + ARM[k][0] + '</div><div style="display:flex;flex-wrap:wrap;gap:8px">' + ARM[k][1].map((o, i) => { const open = rk >= o[1] && armHas(k, i); return '<button data-ak="' + k + '" data-ai="' + i + '"' + (open ? '' : ' disabled') + ' style="padding:10px 14px;border-radius:8px;font:14px system-ui;color:#e6f4ff;background:#16233c;opacity:' + (open ? 1 : 0.45) + ';border:' + (a[k] === i ? '2px solid #4aa8ff' : '1px solid #2b3a5a') + '">' + o[0] + (open ? '' : rk >= o[1] ? ' &#128274; Buy at a port' : ' &#128274; ' + CRANK[o[1]][0]) + '</button>'; }).join('') + '</div>').join('');
  $('armL').querySelectorAll('[data-ak]').forEach(x => x.onclick = () => { camp.armor = armorPick(); camp.armor[x.dataset.ak] = +x.dataset.ai; campSave(); armDraw(); });
}
BUILD.barracks = () => {
  const { g, ch, rig, body } = strucBase(6, 0x5d6150);
  part(ch, 5.2, 2.3, 4.4, mat(0x66705a), 0, 1.4, 0.2); part(ch, 5.6, 0.3, 4.9, mat(0x3c4332), 0, 2.7, 0.2); part(ch, 5.4, 0.2, 0.5, mat(0x2f3527), 0, 2.95, 0.2);
  part(ch, 1.3, 1.7, 0.1, mat(0x24281e), 0, 1.0, 2.45); part(ch, 1.5, 0.15, 0.3, mat(0x44483a), 0, 1.9, 2.55);
  for (const x of [-1.9, 1.9]) { part(ch, 0.9, 0.6, 0.1, glow(0xffe08a), x, 1.7, 2.43); part(ch, 0.1, 0.6, 0.9, glow(0xffe08a), x * 1.4, 1.7, 0.2); }
  part(ch, 5.0, 0.4, 0.06, mat(0x3f8a4a), 0, 0.9, -2.03);
  for (const [x, z] of [[-2.2, -2.0], [2.2, -2.0]]) part(ch, 0.9, 0.6, 0.7, mat(0x3a4a28), x, 0.55, z);
  part(ch, 0.06, 3.2, 0.06, mat(0x222222), 2.6, 2.7, 2.2); part(ch, 1.2, 0.7, 0.04, mat(0x3f8a4a), 3.2, 4.0, 2.2);
  rig.tur = grp(ch, 0, 1, 0);
  return { g, body, rig };
};
BUILD.tower = () => {   // Watchtower: a lattice mast with a lookout cab, rails and a searchlight
  const { g, ch, rig, body } = strucBase(3, 0x6a6c64);
  const st = mat(0x4a4e46), tr = mat(0x8a8d82);
  for (const [a, b] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) part(ch, 0.18, 6.4, 0.18, st, a * 0.85, 3.4, b * 0.85);
  for (const y of [1.2, 2.6, 4.0, 5.4]) { part(ch, 1.6, 0.1, 0.1, tr, 0, y, 0.78); part(ch, 1.6, 0.1, 0.1, tr, 0, y, -0.78); part(ch, 0.1, 0.1, 1.6, tr, 0.78, y, 0); part(ch, 0.1, 0.1, 1.6, tr, -0.78, y, 0); }
  part(ch, 2.5, 0.25, 2.5, mat(0x3a3d38), 0, 6.65, 0); part(ch, 2.1, 1.0, 2.1, mat(0x5b6256), 0, 7.3, 0); part(ch, 2.5, 0.16, 2.5, mat(0x30352f), 0, 7.9, 0);
  for (const a of [-1, 1]) { part(ch, 2.1, 0.4, 0.06, glow(0x9fe0ff), 0, 7.4, a * 1.06); part(ch, 0.06, 0.4, 2.1, glow(0x9fe0ff), a * 1.06, 7.4, 0); }
  part(ch, 0.1, 1.2, 0.1, st, 0.9, 8.5, 0.9); part(ch, 0.3, 0.3, 0.3, glow(0xff5a3a), 0.9, 9.2, 0.9); part(ch, 0.5, 0.3, 0.5, glow(0xfff2c0), -0.7, 8.2, -0.7);
  part(ch, 0.04, 1.6, 0.04, mat(0x222222), 0, 8.8, 0); part(ch, 0.9, 0.5, 0.04, mat(0x3f8a4a), 0.45, 9.3, 0);
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
BUILD.cache = () => {   // Supply Cache: stacked cargo containers behind a low wall, with a gold marking and a crane arm
  const { g, ch, rig, body } = strucBase(6, 0x5d6150);
  const cols = [0x6a7a4a, 0x7a6a3a, 0x4a5f6e, 0x6a7a4a];
  [[-1.4, -1.0, 0], [1.2, -1.0, 0], [-1.4, 1.2, 0], [1.2, 1.2, 0], [-1.4, -1.0, 1], [1.2, 1.2, 1], [-0.1, 0.1, 1]].forEach(([x, z, l], i) => { part(ch, 2.3, 1.1, 1.9, mat(cols[i % 4]), x, 0.8 + l * 1.15, z); part(ch, 2.35, 0.08, 1.95, mat(0xd8b040), x, 1.0 + l * 1.15, z); for (let k = -0.8; k <= 0.9; k += 0.4) part(ch, 0.05, 0.9, 1.95, mat(0x3a3d38), x + k, 0.8 + l * 1.15, z); });
  part(ch, 5.6, 0.5, 0.25, mat(0x77746c), 0, 0.5, 2.65);
  part(ch, 0.2, 4.2, 0.2, mat(0x2b2e2a), 2.4, 2.2, -2.3); part(ch, 3.4, 0.2, 0.2, mat(0x2b2e2a), 0.8, 4.2, -2.3); part(ch, 0.1, 1.3, 0.1, mat(0x222222), -0.6, 3.5, -2.3); part(ch, 0.5, 0.4, 0.4, mat(0xd8b040), -0.6, 2.8, -2.3);
  part(ch, 0.06, 3.0, 0.06, mat(0x222222), -2.6, 2.4, 2.4); part(ch, 1.0, 0.6, 0.04, mat(0x3f8a4a), -2.1, 3.4, 2.4);
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
function wallModel(kind) {   // wall pieces: stone, a cap with merlons, towers with a flag, a gate with two posts and a lintel
  const W = WALLT[kind], g = new THREE.Group(), rig = { wheels: [] }, ch = grp(g, 0, 0, 0); rig.ch = ch;
  const stone = bmat(0x8c897f), dk = mat(0x5b5a52), cap = mat(0xa09c90); let body;
  part(ch, W.w, 1.4, W.d, dk, 0, -0.5, 0);
  if (kind === 'gate') {
    for (const sg of [-1, 1]) { part(ch, 1.4, W.h, W.d + 0.3, mat(0x7d7a70), sg * 2.8, W.h / 2, 0); part(ch, 1.7, 0.25, W.d + 0.5, cap, sg * 2.8, W.h + 0.12, 0); const l = part(ch, 0.2, 0.3, 0.2, glow(0xfff2c0), sg * 2.8, W.h + 0.5, 0); }
    body = part(ch, W.w, 0.8, W.d, stone, 0, W.h - 0.4, 0); part(ch, W.w - 1.4, 0.16, W.d + 0.1, mat(0xd8b040), 0, W.h - 0.75, 0);
  } else if (kind === 'wtow') {
    body = part(ch, W.w, W.h, W.d, stone, 0, W.h / 2, 0); part(ch, W.w + 0.7, 0.45, W.d + 0.7, cap, 0, W.h + 0.2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(ch, 0.7, 0.6, 0.7, cap, sx * 1.4, W.h + 0.7, sz * 1.4);
    part(ch, 0.08, 1.8, 0.08, mat(0x222222), 0, W.h + 1.2, 0); part(ch, 0.9, 0.45, 0.05, mat(0x3f8a4a), 0.45, W.h + 1.8, 0);
  } else {
    body = part(ch, W.w, W.h, W.d, stone, 0, W.h / 2, 0); const lx = kind === 'wallx';
    const cx = W.w + (lx ? 0.1 : 0.7), cz = W.d + (lx ? 0.7 : 0.1);   // both orientations: long along the wall (north-south pieces used to get their cap turned sideways)
    part(ch, cx, 0.25, cz, cap, 0, W.h + 0.12, 0);
    part(ch, cx - 0.3, 0.18, cz - 0.3, mat(0xb4b0a2), 0, W.h + 0.34, 0);   // a smooth lip so a line of pieces reads as one wall
  }
  rig.muzzle = part(ch, 0.1, 0.1, 0.1, glow(0xffe08a), 0, 1, 0); rig.muzzle.visible = false; rig.tur = grp(ch, 0, W.h, 0);
  return { g, body, rig };
}
for (const k of ['wallx', 'wallz', 'wtow', 'gate']) BUILD[k] = () => wallModel(k);
BUILD.trap = () => {   // Tank Trap: three crossed steel beams (a hedgehog)
  const { g, ch, rig, body } = strucBase(3, 0x6a6c64); const st = mat(0x5a5e56), ed = mat(0x8a8d82);
  for (const [rx, ry, rz] of [[0.78, 0, 0], [0, 0.78, 0.78], [0, -0.78, 0.78]]) { const b = part(ch, 0.3, 0.3, 3.0, st, 0, 0.9, 0); b.rotation.set(rx, ry, rz); const e = part(ch, 0.34, 0.34, 0.2, ed, 0, 0.9, 1.5); e.rotation.set(rx, ry, rz); }
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
BUILD.cannon = () => {   // Cannon Turret: a sandbagged emplacement with a long flat barrel
  const { g, ch, rig, body } = strucBase(5.4, 0x6b6a5e);
  part(ch, 5.6, 0.3, 5.6, mat(0x4a4a40), 0, 0.3, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; part(ch, 1.1, 0.9, 0.7, mat(i % 2 ? 0x8a7a55 : 0x7a6c4a), Math.cos(a) * 2.5, 0.7, Math.sin(a) * 2.5).rotation.y = -a; }
  const tur = grp(ch, 0, 1.0, 0); rig.tur = tur; part(tur, 1.9, 0.9, 1.9, mat(0x4a5040), 0, 0.3, 0); part(tur, 1.3, 0.5, 1.3, mat(0x3a4030), 0, 0.95, 0);
  part(tur, 0.45, 0.45, 3.6, mat(0x30332c), 0, 0.5, 2.3); part(tur, 0.7, 0.7, 0.5, mat(0x24241f), 0, 0.5, 4.0); part(tur, 0.25, 0.25, 1.2, glow(0xffb040), 0.8, 0.95, -0.3);
  rig.muzzle.parent.remove(rig.muzzle); rig.muzzle = part(tur, 0.7, 0.7, 0.4, glow(0xffd070), 0, 0.5, 4.4); rig.muzzle.visible = false;
  return { g, body, rig };
};
BUILD.flame = () => {   // Flame Turret: fuel tank on a swivel with a short nozzle
  const { g, ch, rig, body } = strucBase(3, 0x6b6a5e);
  part(ch, 3.0, 0.3, 3.0, mat(0x4a4a40), 0, 0.3, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; part(ch, 0.9, 0.6, 0.5, mat(i % 2 ? 0x8a7a55 : 0x7a6c4a), Math.cos(a) * 1.3, 0.6, Math.sin(a) * 1.3).rotation.y = -a; }
  const tur = grp(ch, 0, 1.0, 0); rig.tur = tur; part(tur, 0.9, 0.9, 0.9, mat(0x8a3a22), -0.2, 0.2, -0.3); part(tur, 0.5, 0.5, 0.5, mat(0xd8b040), -0.2, 0.8, -0.3);
  part(tur, 0.28, 0.28, 1.4, mat(0x30332c), 0, 0.3, 0.8); part(tur, 0.4, 0.4, 0.3, glow(0xff8a2a), 0, 0.3, 1.6);
  rig.muzzle.parent.remove(rig.muzzle); rig.muzzle = part(tur, 0.4, 0.4, 0.3, glow(0xffb040), 0, 0.3, 1.9); rig.muzzle.visible = false;
  return { g, body, rig };
};
const cyl = (g, r, h, c, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), mat(c)); m.position.set(x, y, z); g.add(m); return m; };
BUILD.refinery = () => {   // Refinery: storage tanks, pipes, a stack with a flare
  const { g, ch, rig, body } = strucBase(6, 0x56524a);
  cyl(ch, 1.3, 2.6, 0xa8aca0, -1.4, 1.5, -1.0); cyl(ch, 1.3, 2.6, 0xa8aca0, 1.4, 1.5, -1.0); cyl(ch, 1.34, 0.12, 0x6a3a22, -1.4, 2.8, -1.0); cyl(ch, 1.34, 0.12, 0x6a3a22, 1.4, 2.8, -1.0);
  part(ch, 3.6, 0.3, 0.3, mat(0xc89a2a), 0, 1.0, 1.0); part(ch, 0.3, 1.4, 0.3, mat(0xc89a2a), -1.7, 1.0, 1.0); part(ch, 0.3, 1.4, 0.3, mat(0xc89a2a), 1.7, 1.0, 1.0);
  part(ch, 1.8, 1.2, 1.5, mat(0x5f6258), 0, 0.8, 1.9); part(ch, 1.9, 0.16, 1.6, mat(0x3a3d36), 0, 1.45, 1.9);
  cyl(ch, 0.35, 4.6, 0x4a4e46, 2.2, 2.6, 1.9); part(ch, 0.4, 0.4, 0.4, glow(0xff8a2a), 2.2, 5.1, 1.9); part(ch, 0.14, 0.9, 0.14, glow(0xffd070), 2.2, 5.5, 1.9);
  part(ch, 0.8, 0.5, 0.06, glow(0x6cd0ff), -2.3, 1.6, 2.45);
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
BUILD.reactor = () => {   // Reactor: a glowing core in a ring of cooling fins
  const { g, ch, rig, body } = strucBase(6, 0x4a4f52);
  part(ch, 5.2, 0.8, 4.8, mat(0x5a6266), 0, 0.8, 0.2); cyl(ch, 1.7, 3.0, 0x6b757a, 0, 2.3, 0.2); cyl(ch, 1.1, 3.3, 0x30363a, 0, 2.35, 0.2);
  const core = cyl(ch, 0.7, 3.5, 0x6cd0ff, 0, 2.4, 0.2); core.material = glow(0x6cd0ff); cyl(ch, 1.9, 0.25, 0x30363a, 0, 4.0, 0.2); cyl(ch, 0.5, 0.2, 0x6cd0ff, 0, 4.2, 0.2).material = glow(0x9fe0ff);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; part(ch, 0.12, 2.0, 0.7, mat(0x8a8d82), Math.cos(a) * 2.1, 1.9, 0.2 + Math.sin(a) * 2.1).rotation.y = -a; }
  for (const x of [-2.2, 2.2]) part(ch, 0.5, 0.5, 0.06, glow(0xffc04a), x, 1.2, 2.65);
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
BUILD.gen = () => {   // Generator: a humming block with a glowing cell stack and a coil
  const { g, ch, rig, body } = strucBase(3, 0x4a4f52);
  part(ch, 2.6, 0.7, 2.4, mat(0x5a6266), 0, 0.55, 0); part(ch, 1.6, 1.3, 1.4, mat(0x6b757a), -0.3, 1.5, 0); cyl(ch, 0.45, 1.8, 0x30363a, 0.7, 1.7, 0.2);
  cyl(ch, 0.3, 1.6, 0x6cd0ff, 0.7, 1.75, 0.2).material = glow(0x6cd0ff); cyl(ch, 0.55, 0.2, 0x30363a, 0.7, 2.65, 0.2); part(ch, 1.2, 0.1, 0.06, glow(0xffc04a), -0.3, 1.2, 0.74);
  for (let k = 0; k < 3; k++) part(ch, 0.12, 0.9, 0.5, mat(0x8a8d82), -1.15, 1.25, -0.6 + k * 0.6);
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
BUILD.fbar = () => BUILD.barracks();
BUILD.armory = () => {   // Armory: a workshop with a loading door, weapon racks outside and a gantry crane
  const { g, ch, rig, body } = strucBase(6, 0x5a5b52);
  part(ch, 5.2, 2.4, 4.4, mat(0x5f6258), 0, 1.4, 0.2); part(ch, 5.6, 0.3, 4.9, mat(0x3a3d36), 0, 2.75, 0.2);
  part(ch, 2.2, 1.9, 0.1, mat(0x24281e), -0.8, 1.05, 2.45); part(ch, 2.4, 0.15, 0.3, mat(0x44483a), -0.8, 2.0, 2.55);
  part(ch, 0.9, 1.5, 0.1, mat(0x30352f), 1.9, 0.95, 2.45); part(ch, 0.7, 0.3, 0.06, glow(0xffb040), 1.9, 1.5, 2.5);
  for (const x of [-1.4, -0.4, 0.6]) { part(ch, 0.06, 0.9, 0.06, mat(0x222222), 0.1 + x, 0.9, 2.9); part(ch, 0.06, 0.9, 0.06, mat(0x222222), 0.1 + x, 0.9, 3.1); part(ch, 0.12, 0.7, 0.1, mat(0x3a4a28), 0.1 + x, 1.0, 3.0); }
  part(ch, 5.0, 0.12, 0.4, mat(0x44483a), 0, 0.4, 3.0);
  part(ch, 0.2, 2.3, 0.2, mat(0x2b2e2a), 2.3, 4.0, -1.4); part(ch, 0.2, 2.3, 0.2, mat(0x2b2e2a), -2.3, 4.0, -1.4); part(ch, 4.8, 0.2, 0.3, mat(0xc89a2a), 0, 5.2, -1.4);
  part(ch, 0.1, 1.0, 0.1, mat(0x222222), 0.5, 4.6, -1.4); part(ch, 0.5, 0.3, 0.4, mat(0xc89a2a), 0.5, 4.0, -1.4);
  part(ch, 0.8, 0.4, 0.8, glow(0xffb040), -2.0, 3.0, -0.5);
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
BUILD.clinic = () => {   // Field Hospital: pale building with a green cross, a canopy and a stretcher bay
  const { g, ch, rig, body } = strucBase(6, 0x8a8d86);
  part(ch, 5.2, 2.2, 4.4, mat(0xcfd3c8), 0, 1.3, 0.2); part(ch, 5.6, 0.3, 4.9, mat(0x9aa095), 0, 2.55, 0.2);
  part(ch, 1.6, 0.5, 0.1, glow(0x3fe08a), 0, 1.7, 2.43); part(ch, 0.5, 1.6, 0.1, glow(0x3fe08a), 0, 1.7, 2.43);
  part(ch, 3.0, 0.14, 1.6, mat(0xe8ebe0), 0, 2.2, 3.1); for (const x of [-1.4, 1.4]) part(ch, 0.1, 2.0, 0.1, mat(0x6f746a), x, 1.1, 3.8);
  part(ch, 1.6, 0.25, 0.6, mat(0x6f9aa8), -0.8, 0.5, 3.1); part(ch, 0.5, 0.25, 0.6, mat(0xe8ebe0), -1.7, 0.7, 3.1);
  for (const x of [-1.9, 1.9]) part(ch, 0.9, 0.6, 0.1, glow(0xbfeaff), x, 1.7, 2.42);
  part(ch, 1.2, 1.2, 0.05, glow(0x3fe08a), 0, 3.4, 0.2); part(ch, 0.4, 1.2, 0.05, glow(0xe8ffe8), 0, 3.4, 0.2);
  part(ch, 0.1, 1.0, 0.1, mat(0x30352f), 2.2, 3.1, -1.4); part(ch, 0.7, 0.4, 0.7, mat(0x30352f), 1.4, 2.95, -1.4);
  rig.tur = grp(ch, 0, 1, 0); return { g, body, rig };
};
BUILD.hall = () => {   // Spartan Hall: a dark armoured block with a gold crest and a tall armour rack
  const { g, ch, rig, body } = strucBase(6, 0x4a4f52);
  part(ch, 5.2, 2.6, 4.4, mat(0x5a6266), 0, 1.5, 0.2); part(ch, 5.7, 0.35, 4.9, mat(0x30363a), 0, 3.0, 0.2); part(ch, 3.2, 0.9, 3.0, mat(0x6b757a), 0, 3.6, 0.2);
  part(ch, 1.4, 1.9, 0.1, mat(0x1c2023), 0, 1.1, 2.45); part(ch, 1.7, 0.18, 0.3, mat(0xc89a2a), 0, 2.15, 2.55);
  for (const x of [-1.9, 1.9]) { part(ch, 0.5, 1.2, 0.1, glow(0x6cd0ff), x, 1.9, 2.43); part(ch, 0.1, 1.2, 0.5, glow(0x6cd0ff), x * 1.4, 1.9, 0.2); }
  part(ch, 0.5, 0.5, 0.06, mat(0xc89a2a), 0, 2.6, 2.42); part(ch, 5.0, 0.3, 0.06, mat(0xc89a2a), 0, 0.8, -2.03);
  part(ch, 0.08, 3.4, 0.08, mat(0x222222), -2.6, 3.0, 2.2); part(ch, 1.2, 0.7, 0.04, mat(0xc89a2a), -3.2, 4.4, 2.2);
  rig.tur = grp(ch, 0, 1, 0);
  return { g, body, rig };
};
BUILD.forge = () => {
  const { g, ch, rig, body } = strucBase(6, 0x56524a);
  part(ch, 5.0, 2.0, 4.2, mat(0x4a4640), 0, 1.3, 0.3); part(ch, 5.4, 0.3, 4.6, mat(0x2f2c28), 0, 2.45, 0.3);
  part(ch, 1.0, 3.4, 1.0, mat(0x37332e), 1.8, 3.4, -1.2); part(ch, 1.2, 0.2, 1.2, mat(0x24211e), 1.8, 5.2, -1.2); part(ch, 0.7, 0.7, 0.7, glow(0xff7a28), 1.8, 5.45, -1.2);
  part(ch, 1.6, 1.0, 0.1, glow(0xff8a30), -1.0, 1.3, 2.43); part(ch, 1.8, 1.2, 0.25, mat(0x24211e), -1.0, 1.3, 2.38);
  part(ch, 1.0, 0.5, 0.6, mat(0x2b2b2b), 1.4, 0.8, 2.7); part(ch, 0.5, 0.35, 0.4, mat(0x3a3a3a), 1.4, 1.25, 2.7); part(ch, 0.9, 0.25, 0.3, mat(0x2b2b2b), 1.4, 1.5, 2.7);
  part(ch, 5.0, 0.35, 0.06, mat(0x3f8a4a), 0, 0.9, -1.83);
  rig.tur = grp(ch, 0, 1, 0);
  return { g, body, rig };
};
BUILD.air = () => {
  const { g, ch, rig, body } = strucBase(6, 0x5a5d60);
  part(ch, 5.6, 0.25, 5.6, mat(0x45494c), 0, 0.35, 0);
  for (const [w, d, x, z] of [[0.5, 3.0, -1.0, 0], [0.5, 3.0, 1.0, 0], [2.5, 0.5, 0, 0]]) part(ch, w, 0.06, d, glow(0xf0d060), x, 0.52, z);
  part(ch, 0.5, 3.4, 0.5, mat(0x3a3d40), -2.4, 2.1, -2.4); const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.15, 0.3, 14), mat(0x9a9d95)); dish.position.set(-2.4, 4.0, -2.4); dish.rotation.x = 0.7; ch.add(dish);
  part(ch, 0.5, 0.5, 0.5, mat(0x35383b), 2.4, 0.7, -2.4); part(ch, 0.5, 0.5, 0.5, mat(0x35383b), 2.4, 0.7, 2.4);
  for (const [x, z] of [[-2.6, 2.6], [2.6, -2.6], [2.6, 2.6]]) part(ch, 0.15, 0.15, 0.15, glow(0xff5a4a), x, 0.55, z);
  part(ch, 0.06, 2.6, 0.06, mat(0x222222), 2.4, 1.8, 0); part(ch, 1.0, 0.6, 0.04, mat(0x3f8a4a), 2.9, 2.8, 0);
  rig.tur = grp(ch, 0, 1, 0);
  return { g, body, rig };
};
BUILD.auto = () => {
  const { g, ch, rig, body } = strucBase(3);
  part(ch, 1.4, 0.5, 1.4, mat(0x4a4a44), 0, 0.5, 0); part(ch, 0.6, 0.5, 0.6, mat(0x2b2b2b), 0, 0.95, 0);
  const tur = grp(ch, 0, 1.45, 0); rig.tur = tur;
  part(tur, 1.1, 0.7, 1.2, mat(0x56605a), 0, 0.1, 0); part(tur, 0.7, 0.18, 0.7, mat(0x3f4742), 0, 0.55, -0.1);        // head and dome
  part(tur, 0.3, 0.16, 0.12, glow(0x4fd0ff), 0, 0.2, 0.62);                                                               // sensor eye
  for (const x of [-0.7, 0.7]) part(tur, 0.28, 0.42, 0.55, mat(0x3a4a28), x, 0.0, -0.15);                                 // ammo drums
  const brl = grp(tur, 0, 0.1, 0.6); rig.brl = brl;
  for (const x of [-0.26, 0.26]) part(brl, 0.13, 0.13, 1.3, mat(0x1d1d1d), x, 0, 0.6);
  rig.muzzle = part(brl, 0.5, 0.2, 0.2, glow(0xffe08a), 0, 0, 1.35); rig.muzzle.visible = false;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(ch, 0.3, 0.35, 0.3, mat(0x3a3a34), sx * 1.2, 0.4, sz * 1.2);   // corner feet
  return { g, body, rig };
};
BUILD.depot = () => {
  const { g, ch, rig, body } = strucBase(6, 0x7a7a70);
  part(ch, 3.8, 1.7, 1.6, mat(0x55663f), -0.9, 1.1, -1.7); part(ch, 3.8, 0.12, 1.7, mat(0x3f4d2e), -0.9, 2.0, -1.7);       // shipping container
  part(ch, 3.4, 0.25, 0.04, mat(0xd8d8c8), -0.9, 1.1, -0.88);
  for (const [x, z, c] of [[1.9, -1.8, 0x7a6a44], [1.9, -0.4, 0x4d5b3a], [-2.0, 1.5, 0x4d5b3a], [-0.7, 1.7, 0x7a6a44]]) { part(ch, 1.2, 1.1, 1.2, mat(c), x, 0.8, z); part(ch, 1.0, 0.9, 1.0, mat(c), x + 0.1, 1.85, z); }   // stacked crates
  for (const [x, z] of [[1.0, 1.6], [1.9, 1.7], [2.3, 0.9]]) { part(ch, 0.6, 0.9, 0.6, mat(0x8a3a22), x, 0.7, z); part(ch, 0.5, 0.06, 0.5, mat(0x333333), x, 1.18, z); }   // fuel drums
  const tur = grp(ch, -2.6, 1.2, 2.6); rig.tur = tur; part(tur, 0.08, 2.4, 0.08, mat(0x222222), 0, 1.2, 0); part(tur, 0.5, 0.3, 0.3, glow(0xfff2b0), 0, 2.4, 0);   // floodlight mast
  part(ch, 1.0, 0.1, 1.0, mat(0x3f8a4a), 2.2, 0.3, 2.2);
  return { g, body, rig };
};
BUILD.cp = () => {
  const { g, ch, rig, body } = strucBase(6, 0x6f736a);
  part(ch, 3.6, 1.9, 2.0, mat(0x4d5b3a), -0.6, 1.2, -1.4); part(ch, 3.8, 0.14, 2.2, mat(0x394528), -0.6, 2.2, -1.4);      // command module
  part(ch, 3.0, 0.45, 0.05, mat(0x6fcfff), -0.6, 1.6, -0.38);                                                              // screens
  part(ch, 1.6, 1.4, 1.4, mat(0x7a6a44), 1.8, 0.95, 1.4); part(ch, 1.3, 1.1, 1.3, mat(0x4d5b3a), -2.0, 0.8, 1.6);
  sandRow(ch, -3, 2.9, 3, 2.9, 0.5, 7);
  const tur = grp(ch, 2.0, 2.3, -2.0); rig.tur = tur; part(tur, 0.12, 1.6, 0.12, mat(0x222222), 0, 0.8, 0);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.12, 0.28, 14), mat(0x8e918a)); dish.position.y = 1.7; dish.rotation.x = 0.6; tur.add(dish);
  const pole = part(ch, 0.08, 4.2, 0.08, mat(0xdddddd), -2.6, 2.4, 2.6); const fl = part(ch, 1.4, 0.8, 0.04, glow(0x35c77a), -1.9, 4.1, 2.6); pole.castShadow = true; fl.castShadow = false;
  return { g, body, rig };
};

// ---- placing buildings
const snapG = (v, cells) => cells % 2 ? Math.floor(v / GR) * GR + GR / 2 : Math.round(v / GR) * GR;
function roofKit(ch, y, k) {   // vents, a dish and a beacon on top of a building: the same kit everywhere, arranged a little differently on each
  const m = mat(0x30352f), l = mat(0x6e7468);
  part(ch, 0.9, 0.4, 0.9, m, -1.5, y + 0.2, 1.0 - k * 0.3); part(ch, 0.9, 0.4, 0.9, m, -0.3, y + 0.2, 1.0 - k * 0.3); part(ch, 0.8, 0.06, 0.8, l, -1.5, y + 0.43, 1.0 - k * 0.3); part(ch, 0.8, 0.06, 0.8, l, -0.3, y + 0.43, 1.0 - k * 0.3);
  part(ch, 0.1, 0.9, 0.1, m, 1.6, y + 0.45, -1.2); part(ch, 0.5, 0.5, 0.05, l, 1.6, y + 1.0, -1.2); part(ch, 0.16, 0.16, 0.16, glow(0xff5a3a), 1.6, y + 1.0 + 0.4, -1.2 + 0.05);
  part(ch, 1.4, 0.18, 0.5, glow(0x9fe0ff), 0, y + 0.1, -1.7);   // roof light strip
}
for (const [k, y] of [['barracks', 3.0], ['forge', 3.0], ['air', 2.9], ['hall', 4.0], ['depot', 2.4]]) if (BUILD[k]) { const o = BUILD[k]; let n = 0; BUILD[k] = () => { const r = o(); roofKit(r.rig.ch, y, (n++ % 3)); return r; }; }
function dressYard(cx, cz) {   // courtyard dressing: paving, a path from the gate, a painted ring round the command post, crates, barrels, lamp posts (all flat or small, nothing solid)
  const Y = new THREE.Group(); battle.add(Y); const y0 = H(cx, cz) + 0.05;
  const P = (w, h, d, c, x, y, z) => part(Y, w, h, d, mat(c), cx + x, y0 + y, cz + z);
  P(2 * (II - 0.5), 0.05, 2 * (II - 0.5), 0x77776c, 0, 0, 0);                 // paved floor
  for (let k = -3; k <= 3; k++) { P(2 * (II - 0.5), 0.02, 0.12, 0x5f5f56, 0, 0.04, k * 7); P(0.12, 0.02, 2 * (II - 0.5), 0x5f5f56, k * 7, 0.04, 0); }   // slab joints
  P(KK - 3, 0.04, 4.2, 0x9a9a8c, -(KK - 3) / 2 - 1, 0.07, 0);                  // path from the gate to the post
  P(0.5, 0.045, 4.2, 0xd8b040, -(II - 1.5), 0.09, 0);                            // threshold stripe
  { const ring = new THREE.Mesh(new THREE.RingGeometry(6.2, 6.8, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfd6c0, transparent: true, opacity: 0.55 })); ring.position.set(cx, y0 + 0.1, cz); Y.add(ring); }
  const crate = (x, z, n, a) => { for (let i = 0; i < n; i++) { const c = P(1.4, 1.0, 1.4, i % 2 ? 0x6a7a4a : 0x5a6a3e, x + (i % 2) * 1.5, 0.5 + (i > 1 ? 1.0 : 0), z + (i > 0 ? 0.3 * i : 0)); c.rotation.y = a + i * 0.12; P(1.45, 0.08, 1.45, 0xd8b040, x + (i % 2) * 1.5, 0.52 + (i > 1 ? 1.0 : 0), z + (i > 0 ? 0.3 * i : 0)).rotation.y = a + i * 0.12; } };
  crate(II - 3.5, -(II - 3.5), 3, 0.2); crate(II - 3.5, II - 5, 4, -0.15); crate(-(II - 5.5), -(II - 3.5), 3, 0.1); crate(-(II - 5.5), II - 4, 2, 0.3);
  for (const [x, z] of [[II - 5, -(II - 7)], [II - 5.4, -(II - 6.2)], [-(II - 7), II - 3], [-(II - 8.2), II - 3.2]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.1, 10), mat(0x7a3b2a)); b.position.set(cx + x, y0 + 0.6, cz + z); Y.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.1, 10), mat(0x3a2a22)); t.position.set(cx + x, y0 + 1.15, cz + z); Y.add(t); }
  for (const [x, z] of [[II - 2.2, 4], [II - 2.2, -4], [4, -(II - 2.2)], [-4, -(II - 2.2)], [4, II - 2.2], [-4, II - 2.2]]) { P(0.18, 3.6, 0.18, 0x2b2e2a, x, 1.8, z); P(0.7, 0.14, 0.45, 0x2b2e2a, x - Math.sign(x) * 0.2, 3.65, z); P(0.5, 0.1, 0.3, 0xfff2c0, x - Math.sign(x) * 0.2, 3.56, z).material = glow(0xfff2c0); }
  mergeStatic(Y);
}
// ---- construction pads: the main base is built on fixed pads round the command post (walls and defences are free)
const PADSZ = { S: 7, M: 10, L: 13 }, PADRANK = { S: 1, M: 2, L: 3 }, PADNAME = { S: 'small', M: 'medium', L: 'large' };
const POWER_USE = { barracks: 2, forge: 3, air: 3, hall: 3, armory: 2, clinic: 2, refinery: 2, cannon: 1, flame: 1, fbar: 1 }, POWER_GEN = { cp: 6, gen: 4, reactor: 10 };   // skirmish maps: a shared power pool; short on power, those buildings run at half speed
for (const k in POWER_USE) if (BLD[k]) BLD[k].info += ' \u00b7 uses ' + POWER_USE[k] + ' power';
function powerOf() {
  let have = 0, use = 0; if (base) for (const b of base.blds) { if (b.dead || !b.done) continue; have += (POWER_GEN[b.type] || 0) + (b.type === 'gen' ? 2 * (base.genUp || 0) : 0); use += POWER_USE[b.type] || 0; }
  return { have, use };
}
const PADCLS = { forge: 'L', hall: 'L', air: 'L', reactor: 'L', barracks: 'M', armory: 'M', clinic: 'M', refinery: 'M', depot: 'S', gen: 'S', cache: 'S', cannon: 'S', flame: 'S', gat: 'S' };
const HOMEPADS = [[-16, 0, 'M', 1], [16, 0, 'M', 1], [0, -15, 'S', 1], [0, 15, 'S', 1], [-22, -22, 'L', 2], [22, -22, 'L', 2], [-22, 22, 'L', 3], [22, 22, 'L', 3], [-38, 0, 'M', 4], [38, 0, 'M', 4]];
const SITEPADS = [[-15, 0, 'M'], [15, 0, 'M'], [0, -14, 'S'], [0, 14, 'S'], [-21, -21, 'L'], [21, 21, 'L']];   // a captured forward base: its own build pads, like a smaller copy of your starting base
const CASTLEPADS = [[10, -12, 'M'], [10, 12, 'M'], [-12, -14, 'S'], [-12, 14, 'S']];
const padOpen = p => p.t <= tierOf() && (!p.node || p.node.owner === 'U'), padTaken = p => !!(p.b && !p.b.dead);
function addPad(x, z, cls, t, node) {
  const p = { x, z, cls, t, node: node || null, b: null, sz: PADSZ[cls], edges: [] }, y = H(x, z) + 0.07;
  p.slab = part(base.padsG, p.sz, 0.1, p.sz, mat(0x77776c), x, y, z);
  for (const [dx, dz, w, d] of [[0, -1, p.sz + 0.5, 0.35], [0, 1, p.sz + 0.5, 0.35], [-1, 0, 0.35, p.sz + 0.5], [1, 0, 0.35, p.sz + 0.5]]) p.edges.push(part(base.padsG, w, 0.12, d, new THREE.MeshBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.9 }), x + dx * p.sz / 2, y + 0.05, z + dz * p.sz / 2));
  base.pads.push(p); return p;
}
function padVis() {
  if (!base || !base.pads) return; const arm = base.armed && PADCLS[base.armed] ? PADRANK[PADCLS[base.armed]] : 0, show = base.open;
  for (const p of base.pads) {
    const open = padOpen(p), taken = padTaken(p); p.slab.visible = open || show; if (p.slab.material.color) p.slab.material.color.setHex(open ? 0x77776c : 0x55554c);
    const col = !open ? 0xe6c36a : arm ? (PADRANK[p.cls] >= arm ? 0x6bff9a : 0x4a7a99) : 0x7fd0ff;
    for (const e of p.edges) { e.visible = show && !taken; if (e.material.color) e.material.color.setHex(col); e.material.opacity = open ? 0.9 : 0.5; }
  }
}
function padCheck(type, x, z) {   // the pad a pad-bound building would go on near (x, z), or why it cannot
  const need = PADRANK[PADCLS[type]]; let best = null, bd = 1e9, locked = null, taken = false, small = false;
  for (const p of base.pads) { const d = Math.hypot(p.x - x, p.z - z); if (d > 16) continue;
    if (PADRANK[p.cls] < need) { small = true; continue; } if (!padOpen(p)) { locked = locked || p; continue; } if (padTaken(p)) { taken = true; continue; }
    if (d < bd) { bd = d; best = p; } }
  if (best) return { pad: best, why: '' };
  return { pad: null, why: locked ? (locked.node ? 'Capture the castle to use its pads' : 'That pad unlocks at Tier ' + locked.t + ': upgrade the base') : taken ? 'That pad already has a building' : small ? 'Too small: ' + BLD[type].name + ' needs a ' + PADNAME[PADCLS[type]] + ' pad' : 'Needs a free ' + PADNAME[PADCLS[type]] + ' pad: move onto one' };
}
function canBuild(type, x, z) {   // '' when the spot is fine, otherwise why not
  if (WALLT[type]) return wallCheck(type, x, z);
  if (base.pads && PADCLS[type] && !(base.skirm && outpostNear(x, z))) return padCheck(type, x, z).why;
  const B = BLD[type], h = B.cells * GR / 2, cp = base.cp;
  { const m = type === 'auto' ? mountAt(x, z, 0.05) : null; if (m) return !m.corner && base.castleNode && base.castleNode.owner !== 'U' ? 'Capture the castle to use its turret mounts' : m.tower.dead ? 'That tower is destroyed' : m.b && !m.b.dead ? 'There is already a turret on that tower' : ''; }
  if (Math.hypot(x - cp.x, z - cp.z) > BR) { const nd = base.skirm ? outpostNear(x, z) : null; if (!nd) return base.skirm ? 'Too far: build near the command post or a captured outpost' : 'Too far from the command post'; if (!OUTPOST_OK.includes(type)) return B.name + ' can only be built at your base'; }
  if (Math.abs(x) > HALF - 8 || Math.abs(z) > HALF - 8) return 'Too close to the map edge';
  const insideW = !!base.wall && Math.max(Math.abs(x - base.wall.cx), Math.abs(z - base.wall.cz)) < KK;
  if (B.inner || (B.either && insideW)) {   // barracks, forge and air depot live inside the walls (a supply depot may too)
    const W = base.wall; if (!W) return 'Needs the walled base';
    const dx = x - W.cx, dz = z - W.cz;
    if (Math.max(Math.abs(dx), Math.abs(dz)) + h > II - 7) return 'Build further in, away from the stairs';
    if (dx < 0 && Math.abs(dz) < h + 2.6) return 'Keep the gate path clear';
    if (B.max && base.blds.filter(b => b.type === type && !b.dead).length >= B.max) return B.name + ' limit reached (' + B.max + ')';
  } else if (base.wall && Math.max(Math.abs(x - base.wall.cx), Math.abs(z - base.wall.cz)) - h < KK + 1.5) return 'Build outside the walls: the inside is for troops';
  if (B.max && base.blds.filter(b => b.type === type && !b.dead).length >= B.max) return B.name + ' limit reached (' + B.max + ')';
  if (type === 'depot' && base.blds.filter(b => b.type === 'depot' && !b.dead).length >= MAXDEP) return 'Depot limit reached (' + MAXDEP + ')';
  return spotOK(x, z, h);
}
function spotOK(x, z, h) {
  for (const b of base.blds) { if (b.dead) continue; const wp = WALLT[b.type], kx = wp ? wp.w / 2 : b.cells * GR / 2, kz = wp ? wp.d / 2 : kx; if (Math.abs(b.x - x) < kx + h - 0.01 && Math.abs(b.z - z) < kz + h - 0.01) return 'Something is already built there';
    if (h > 2 && !wp && BHT[b.type] && b.type !== 'mortar' && Math.abs(b.x - x) < kx + h + GAPB - 0.01 && Math.abs(b.z - z) < kx + h + GAPB - 0.01) return 'Leave a gap so troops can pass'; }
  let lo = 1e9, hi = -1e9; for (const [ox, oz] of [[-h, -h], [h, -h], [-h, h], [h, h], [0, 0]]) { const y = H(x + ox, z + oz); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  if (hi - lo > 1.1) return 'The ground is too steep';
  if (MAP.water && lo < MAP.water + 0.2) return 'Cannot build on water';
  for (const o of OBS) { if (o.solid && !o.bld && Math.abs(o.x - x) < h + o.r + 1.8 && Math.abs(o.z - z) < h + o.r + 1.8) return 'Rocks are in the way'; }
  for (const p of POSTS) if (!p.bld && !p.marker && Math.hypot(p.x - x, p.z - z) < 4 + h) return 'Too close to a position';
  return '';
}
const OUTPOST_Z = 22, OUTPOST_OK = ['bunker', 'gat', 'tower', 'mortar', 'trap', 'cannon', 'flame', 'depot', 'fbar'];   // a captured outpost can be built up within 22 m
const outpostNear = (x, z) => NODES.find(n => !n.home && !n.castle && !n.site && !n.small && n.owner === 'U' && Math.hypot(n.x - x, n.z - z) < OUTPOST_Z);
const GAPB = 3;   // free ground kept between big buildings
const BHT = { wallx: 2.2, wallz: 2.2, wtow: 3.6, gate: 3.4, trap: 0.9, cannon: 1.0, flame: 1.0, refinery: 3.6, reactor: 3.8, gen: 2.6, fbar: 3.4, armory: 3.4, clinic: 3.0, tower: 2.6, cache: 2.4, cp: 3.6, barracks: 3.4, forge: 3.4, air: 3.2, hall: 4.2, depot: 2.6, mortar: 1.0 };   // how tall each building is for shots and sight
function spawnBld(type, x, z, instant) {
  const reg = makeReg(type, x, z); reg.ally = true; reg.struct = true; reg.facing = 0; reg.banner.visible = false;
  const s = reg.soldiers[0]; s.ang = 0; s.g.rotation.y = 0;
  const b = { type, x, z, cells: BLD[type].cells, reg, T: BLD[type].T, t: 0, done: false, dead: false, post: null, bt: 0 };
  { const m = type === 'auto' ? mountAt(x, z, 0.05) : null; if (m) { m.b = b; b.mount = m; s.elv = (m.top || base.wall.top) - H(x, z); s.g.position.y = m.top || base.wall.top; } }
  reg.bld = b; base.blds.push(b);
  if (base.skirm && Math.hypot(x - base.cp.x, z - base.cp.z) > BR) b.node = NODES.find(n => !n.home && Math.hypot(n.x - x, n.z - z) < OUTPOST_Z + 3) || null;   // built at a captured outpost
  if (WALLT[type]) { b.obs = []; for (const o of wallObs(type, x, z)) { o.bb = b; OBS.push(o); b.obs.push(o); } navReady = false; }
  else if (!b.mount && type !== 'bunker' && type !== 'gat') {   // solid for movement and pathing (bunkers and nests are entered, so they stay open)
    b.obs = []; const offs = BLD[type].cells >= 2 ? [-2, 0, 2] : [0], rr = type === 'trap' ? 1.0 : BLD[type].cells >= 2 ? 1.6 : 1.8;
    for (const ox of offs) for (const oz of offs) { const o = { x: x + ox, z: z + oz, r: rr, h: H(x, z) + (BHT[type] || 3), solid: true, bld: true, bb: b, vonly: type === 'trap' }; OBS.push(o); b.obs.push(o); }
    navReady = false;
  }
  if (instant) finishBld(b); else s.g.scale.y = 0.12;
  return b;
}
function placeBld(type, x, z) {
  const B = BLD[type]; if ((B.req || 1) > tierOf()) { say(B.name + ' needs Tier ' + B.req); return null; }
  const why = canBuild(type, x, z); if (why) { say(why); return null; }
  if (base.sup < B.cost) { say('Not enough supplies: ' + B.name + ' costs ' + B.cost); return null; }
  const pc = base.pads && PADCLS[type] && !(base.skirm && outpostNear(x, z)) ? padCheck(type, x, z) : null; if (pc && pc.pad) { x = pc.pad.x; z = pc.pad.z; }
  base.sup -= B.cost; const b = spawnBld(type, x, z, false); if (pc && pc.pad) { pc.pad.b = b; b.pad = pc.pad; padVis(); } say(B.name + ': building (' + B.T + 's)'); return b;
}
function finishBld(b) {
  snd('done'); b.done = true; b.reg.soldiers[0].g.scale.y = 1;
  if (b.type === 'bunker' || b.type === 'gat') mkPost(b);
  if (b.type === 'gat') b.gt = 0;   // a gunner arrives with it
  if (b.type === 'barracks' || b.type === 'forge' || b.type === 'air' || b.type === 'hall' || b.type === 'fbar') b.q = [];
  if (b.type === 'air') { for (const n of ['patrol', 'supply']) { const e = $('s_' + n); if (e) e.style.display = ''; } say('Air Depot ready: train Falcons; Pelican Patrol and Supply Drop unlocked'); }
  if (base.cp.bld && b !== base.cp.bld) say(BLD[b.type].name + ' ready' + (b.post ? ': tap it with a squad selected to man it' : ''));
}
function mkPost(b) {
  const bunker = b.type === 'bunker', slots = [];
  const P = bunker ? [[-2, -2], [-0.7, -2], [0.7, -2], [2, -2], [2, -0.7], [2, 0.7], [2, 2], [0.7, 2], [-0.7, 2], [-2, 2], [-2, 0.7], [-2, -0.7]]
    : [[0, 1.3], [-1.9, 1.9], [1.9, 1.9], [-1.9, -1.9], [1.9, -1.9], [0, -2.1], [2.1, 0], [-2.1, 0]];
  for (const [a, c] of P) slots.push([b.x + a, b.z + c]);
  const rad = b.cells * GR / 2 + 3, ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.35, rad, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }));
  ring.position.set(b.x, H(b.x, b.z) + 0.3, b.z); battle.add(ring);
  const q = { name: BLD[b.type].name, x: b.x, z: b.z, r: rad, ring, occ: null, dir: 0, slots, bk: true, gun: !bunker, own: [], bld: true, b, ang: slots.map(p => Math.atan2(p[0] - b.x, p[1] - b.z)), ord: bunker ? [0, 6, 3, 9, 1, 7, 4, 10, 2, 8, 5, 11] : [0, 5, 1, 4, 2, 3, 6, 7] };
  POSTS.push(q); b.post = q;
}
function destroyBld(b) {
  b.dead = true; const q = b.post;
  if (b.cm && b.cm.b && !b.cm.b.dead) hurt(b.cm.b.reg.soldiers[0], 99999, b.x, b.z);   // a turret on a fallen corner wall goes with it
  if (b.obs) { for (const o of b.obs) { const i = OBS.indexOf(o); if (i >= 0) OBS.splice(i, 1); } b.obs = null; navReady = false; }
  if (q) {
    const i = POSTS.indexOf(q); if (i >= 0) POSTS.splice(i, 1); battle.remove(q.ring);
    for (const o of q.own) if (o && !o.dead) { releaseS(o); o.reg.fort = null; hurt(o, 18, b.x, b.z); }
    q.own.length = 0;
  }
  explode(b.x, b.z, 6, 0xff8030); say(BLD[b.type].name + ' destroyed');
}

// ---- men in a bunker or Gatling nest: spread round the walls, and shift to a wall that can see the enemy
const GATC = new Map();
function gatDef(d0) {   // a Gatling gun: about 6.6 shots a second as a base, +30% on top, lighter rounds than a rifle
  let g = GATC.get(d0); if (g) return g;
  g = Object.assign({}, d0, { dmg: d0.dmg * 0.78, cd: 0.116, burst: 0, kick: 0.15, mag: 160, reload: 3.4, spread: 0.045, aim: 0.2, range: 34, movePen: 3 }); GATC.set(d0, g); return g;
}
function setGat(s, on) {
  if (on && !s.gat) { s.gat = true; s.def0 = s.def; s.def = gatDef(s.def); s.mag = s.def.mag; }
  else if (!on && s.gat) { s.gat = false; s.def = s.def0; s.mag = s.def.mag || 0; }
}
function releaseS(s) { s.bk = undefined; s.bkQ = null; setGat(s, false); }
function bunkAssign(reg, q) {   // called from layout(): one soldier per slot
  const al = reg.alive;
  for (let i = 0; i < al.length; i++) {
    const s = al[i];
    if (s.bkQ !== q || s.bk === undefined || (s.bk >= 0 && q.own[s.bk] !== s)) {
      let j = -1; for (const k of q.ord) if (!q.own[k]) { j = k; break; }
      if (j >= 0) q.own[j] = s; s.bk = j; s.bkQ = q;
    }
    if (s.bk >= 0) { const p = q.slots[s.bk]; s.slotX = p[0]; s.slotZ = p[1]; s.slotAng = q.ang[s.bk]; }
    else { const a = i * 2.4, rr = q.r - 0.8; s.slotX = q.x + Math.sin(a) * rr; s.slotZ = q.z + Math.cos(a) * rr; s.slotAng = a; }
    s.cov = false;
  }
}
function bunkTick(b) {
  const q = b.post; if (!q) return;
  for (let i = 0; i < q.slots.length; i++) { const o = q.own[i]; if (o && (o.dead || o.reg.gone || o.reg.fort !== q)) { releaseS(o); q.own[i] = null; } }
  const occ = []; for (const o of q.own) if (o) occ.push(o);
  for (let j = 0; j < q.slots.length; j++) { const o = q.own[j]; if (o) setGat(o, q.gun && j === 0); }
  let e = null, bd = 75 * 75;
  for (const c of army.C) { if (c.dead || !(visAt(c.x, c.z) && c.reg.spotU)) continue; const dd = (c.x - q.x) ** 2 + (c.z - q.z) ** 2; if (dd < bd) { bd = dd; e = c; } }
  if (!e) return;
  let moves = 0;
  for (const s of occ) {   // no shot from here: take a wall that has one
    if (moves >= 3) break; if (s.bk < 0 || (q.gun && s.bk === 0) || (s.tgt && !s.tgt.dead)) continue;
    const R = s.def.range * 0.92, ok = j => { const p = q.slots[j]; return Math.hypot(p[0] - e.x, p[1] - e.z) < R && (e.def.fly || shotClear(p[0], p[1], e.x, e.z, !!q.wall, e.lv === 1)); };
    if (ok(s.bk)) continue;
    let best = -1, bdist = 1e9;
    for (let j = 0; j < q.slots.length; j++) {
      if (q.gun && j === 0) continue; const o = q.own[j]; if (o && o !== s && o.tgt && !o.tgt.dead) continue; if (!ok(j)) continue;
      const d2 = Math.hypot(q.slots[j][0] - s.x, q.slots[j][1] - s.z); if (d2 < bdist) { bdist = d2; best = j; }
    }
    if (best >= 0) { const o = q.own[best]; q.own[s.bk] = o || null; if (o) o.bk = s.bk; q.own[best] = s; s.bk = best; moves++; }
  }
}
function gunVis(b, bs, dt) {   // the Gatling swings towards its gunner's target and the barrels spin while it fires
  const rg = bs.rig, gn = b.post.own[0]; if (!rg.gun) return;
  let want = 0, firing = false;
  if (gn && !gn.dead) { want = angDiff(bs.ang, gn.ang); firing = !!gn.gat && simT - gn.reg.fireT < 0.25; }
  rg.gun.rotation.y = turnToward(rg.gun.rotation.y, want, 7 * dt);
  rg.spin.rotation.z += (firing ? 36 : 0) * dt; rg.muzzle.visible = firing && rnd() < 0.7;
}

// ---- barracks (marines + upgrades), forge (vehicles), air depot (Falcons)
const RECRUIT = 100, RT = 12, FORGE = { armor: ['Plating', 'Takes 12% less damage', [200, 300, 400]], dmg: ['Ammo', 'UNSC fire does 10% more damage', [200, 300, 400]] };
const TRAIN = {
  marine: { b: 'barracks', name: 'Marines', cost: RECRUIT, t: RT, info: '5 Marines', fw: true },
  medic: { b: 'barracks', name: 'Medic squad', cost: 125, t: 12, info: '2 Medics, 2 Marines', fw: true, base: 'marine', roles: ['medic', 'medic', 'marine', 'marine'] },
  flamer: { b: 'barracks', name: 'Flame scouts', cost: 150, t: 12, info: '2 Flamethrower scouts', req: 2, base: 'marine', roles: ['flamer', 'flamer'] },
  sniper: { b: 'barracks', name: 'Sniper team', cost: 150, t: 12, info: '2 Snipers', req: 2, base: 'marine', roles: ['sniper', 'sniper'] },
  odst: { b: 'barracks', name: 'ODST', cost: 350, t: 20, info: '4 ODSTs', req: 2 },
  spartan: { b: 'hall', name: 'Spartan', cost: 150, t: 20, info: '1 Spartan', req: 3 },
  spartanM: { b: 'hall', name: 'Spartan Marksman', cost: 175, t: 22, info: '1 long-range Spartan', req: 3, base: 'spartan', roles: ['spartanM'] },
  spartanH: { b: 'hall', name: 'Spartan Heavy', cost: 215, t: 26, info: '1 Spartan with rockets', req: 4, base: 'spartan', roles: ['spartanH'], rocket: true },
  hog: { b: 'forge', name: 'Warthogs', cost: 150, t: 12, info: '2 Warthogs' },
  troop: { b: 'forge', name: 'Troop Hog', cost: 140, t: 10, info: 'Carries a squad' },
  mongoose: { b: 'forge', name: 'Mongooses', cost: 90, t: 8, info: '2 fast buggies' },
  scorpion: { b: 'forge', name: 'Scorpion', cost: 260, t: 18, info: 'Tank', req: 2 },
  falcon: { b: 'air', name: 'Falcon', cost: 280, t: 20, info: 'Gunship' }
};
const PANEL = { fbar: ['marine', 'medic'], barracks: ['marine', 'medic', 'flamer', 'sniper', 'odst'], forge: ['hog', 'troop', 'mongoose', 'scorpion'], air: ['falcon'], hall: ['spartan', 'spartanM', 'spartanH'] };
let pmode = null;
function recruitCount() { let n = 0; for (const r of regs) if (!r.gone && r.side === 'U' && !r.ally && !r.struct && r.alive.length && !r.def.veh) n++; return n; }
function vehCount() { let n = 0; for (const r of regs) if (!r.gone && r.side === 'U' && !r.ally && !r.struct && r.alive.length && r.def.veh) n++; return n; }
function hasBld(t) { return base && base.blds.some(b => b.type === t && b.done && !b.dead); }
function startTrain(k, bld) {
  k = k || 'marine'; const T = TRAIN[k], bs = (bld ? [bld] : base.blds).filter(b => (b.type === T.b || (bld && T.fw && b.type === 'fbar')) && b.done && !b.dead && b.q);
  if ((T.req || 1) > tierOf()) { say(T.name + ' need Tier ' + T.req); return; }
  if (!bs.length) { say('Build a ' + BLD[T.b].name + ' first'); return; }
  if (base.sup < T.cost) { say('Not enough supplies: ' + T.name + ' cost ' + T.cost); return; }
  const q = bs.reduce((a, b) => (b.q.length < a.q.length ? b : a)); if (q.q.length >= 3) { say(BLD[T.b].name + ' queue is full'); return; }
  base.trained = true; base.sup -= T.cost; q.q.push({ k, t: 0 }); say('Training ' + T.name + ' (' + T.t + 's)'); baseHud();
}
function freeSpawn(b, x, z) {   // keep the usual spot when it is clear, otherwise the nearest clear one round the building
  const bad = (px, pz) => OBS.some(o => o.solid && Math.hypot(px - o.x, pz - o.z) < o.r + 1.2);
  if (!bad(x, z)) return [x, z];
  for (const R of [6.2, 7.5, 9]) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, px = b.x + Math.sin(a) * R, pz = b.z + Math.cos(a) * R; if (!bad(px, pz)) return [px, pz]; }
  return [x, z];
}
function spawnUnit(b, k) {
  const W = base.wall; let x = b.x, z = b.z + 6.2; if (W && Math.max(Math.abs(b.x - W.cx), Math.abs(b.z - W.cz)) < KK) { const dz = W.cz - b.z; z = b.z + (Math.abs(dz) > 3 ? Math.sign(dz) : 1) * 6.2; }
  [x, z] = freeSpawn(b, x, z);
  if (k === 'marine') {
    if (recruitCount() >= sqCap()) { say('Too many squads on the field: the recruits wait'); return false; }
    const q = { name: 'Recruits ' + (++base.recN), roles: Array(5).fill('marine') };
    makeReg('marine', x, z, squadDef(q), q.roles); buildCards(); refreshButtons(); say(q.name + ' ready'); return true;
  }
  if (TRAIN[k].roles) {   // a mixed squad: roles of marines or Spartans
    if (recruitCount() >= sqCap()) { say('Too many squads on the field: they wait'); return false; }
    const T = TRAIN[k], q = { name: T.name + ' ' + (++base.recN), roles: T.roles }, d = Object.assign({}, DEFS[T.base], { name: q.name, n: q.roles.length, mLoss: 130 / q.roles.length, range: Math.round(q.roles.reduce((a, r) => a + DEFS[r].range, 0) / q.roles.length) });
    if (T.rocket) Object.assign(d, { ab: 'rocket', abName: 'Rockets', abCd: 24, abRange: 62, rk: 3 });
    makeReg(T.base, x, z, d, q.roles); buildCards(); refreshButtons(); say(q.name + ' ready'); return true;
  }
  if (k === 'odst' || k === 'spartan') {
    if (recruitCount() >= sqCap()) { say('Too many squads on the field: the ODSTs wait'); return false; }
    makeReg(k, x, z); buildCards(); refreshButtons(); say(TRAIN[k].name + ' ready'); return true;
  }
  if (vehCount() >= vehCap()) { say('Too many vehicles on the field: it waits'); return false; }
  makeReg(k, x, z); buildCards(); refreshButtons(); say(TRAIN[k].name + ' ready'); return true;
}
// per-building upgrades bought in the battle: depot income and turret damage (unit upgrades live on the ship)
const BUPG = { barracks: { key: 'trnUp', name: 'Faster training', info: 'Barracks train 18% faster per level', cost: [150, 250, 350] }, gen: { key: 'genUp', name: 'Power output', info: '+2 power from every Generator', cost: [150, 250, 350] }, clinic: { key: 'clinUp', name: 'Faster healing', info: 'Troops near a Field Hospital heal 50% faster per level', cost: [150, 250, 350] }, refinery: { key: 'refUp', name: 'Refining', info: '+30% supplies from every Refinery', cost: [150, 250, 350] }, depot: { key: 'depUp', name: 'Income', info: '+30% supplies per second from every depot', cost: [150, 250, 350] }, auto: { key: 'turUp', name: 'Turret damage', info: '+25% damage for every auto turret', cost: [150, 250, 350] } };
const BUPG2 = { forge: [{ key: 'frgUp', name: 'Faster building', info: 'Forge trains vehicles 18% faster per level', cost: [150, 250, 350] }, { key: 'frgHp', name: 'Vehicle armour', info: 'New vehicles have 10% more health per level', cost: [200, 300, 400] }], armory: [{ key: 'fuA', fu: 'armor', name: 'Plating', info: 'Troops take 12% less damage', cost: [200, 300, 400] }, { key: 'fuD', fu: 'dmg', name: 'Ammo', info: 'UNSC fire does 10% more damage', cost: [200, 300, 400] }] };
const bupgList = m => BUPG2[m] || (BUPG[m] ? [BUPG[m]] : []);
function buyBupg(t, i) {
  const U = bupgList(t)[i || 0], lv = base[U.key] || 0; if (lv >= 3) { say(U.name + ' is at maximum'); return; }
  const c = U.cost[lv]; if (base.sup < c) { say('Not enough supplies: ' + U.name + ' costs ' + c); return; }
  base.sup -= c; base[U.key] = lv + 1; if (U.fu) base.fu[U.fu] = base[U.key]; say(U.name + ' level ' + base[U.key]); baseHud();
}
function bldAt(p) {
  let best = null, bd = 1e9; for (const b of base.blds) { if (b.dead || b.type === 'cp') continue; if (WALLT[b.type]) continue; const k = b.cells * GR / 2 + 0.8, d = Math.max(Math.abs(b.x - p.x), Math.abs(b.z - p.z)); if (d < k && d < bd) { bd = d; best = b; } }
  return best;
}
let pbld = null;
function openBldPanel(b) {
  if (!b.done) { say(BLD[b.type].name + ' is still under construction'); return; }
  pbld = b; pmode = (PANEL[b.type] || bupgList(b.type).length) ? b.type : null; if (!pmode) { say(BLD[b.type].name + ': ' + BLD[b.type].info); return; }
  if (base.open) openBuild(false); panelUI();
}
function panelQ(bb) { const out = [], bs = bb ? [bb] : base.blds.filter(b => b.type === pmode && b.done && !b.dead && b.q); for (const b of bs) if (b.q) b.q.forEach((it, i) => out.push({ b, i, it })); return out; }
function panelUI() {
  const P = $('fpanel'); if (!pmode) { P.style.display = 'none'; return; }
  const bb = pbld && !pbld.dead && pbld.type === pmode ? pbld : null, hp = bb ? bb.reg.soldiers[0].hp : 0, mh = bb ? bb.reg.def.hp : 1;
  let h = '<div class="fh"><span>' + BLD[pmode].name + '</span>' + (bb ? '<span class="fhp"><i style="width:' + Math.round(100 * clamp(hp / mh, 0, 1)) + '%"></i></span><span>' + Math.max(0, Math.round(hp)) + ' / ' + mh + ' hp</span>' : '') + '</div>';
  if (PANEL[pmode]) {
    const qs = panelQ(bb); h += '<div class="fl">Queue' + (qs.length ? ' (tap one to cancel and refund)' : '') + '</div><div class="fq">';
    for (let k = 0; k < Math.max(3, qs.length); k++) { const x = qs[k]; h += x ? '<div class="qs" data-bi="' + base.blds.indexOf(x.b) + '" data-i="' + x.i + '"><span>' + TRAIN[x.it.k].name + '</span><div class="qp"><i></i></div></div>' : '<div class="qs e">empty</div>'; }
    h += '</div>';
    h += '<div class="fl">Train</div><div class="ft">';
    for (const k of PANEL[pmode]) { const T = TRAIN[k]; const lk = (T.req || 1) > tierOf(); h += '<button class="b fu' + (lk || base.sup < T.cost ? ' off' : '') + '" data-k="' + k + '">' + T.name + '<small>' + (lk ? 'Needs Tier ' + T.req : T.cost + ' \u00b7 ' + T.t + 's \u00b7 ' + T.info) + '</small></button>'; }
    h += '</div>';
    P.dataset.sig = qs.map(x => x.it.k).join();
  }
  if (bupgList(pmode).length) { h += '<div class="fl">Upgrade</div>'; bupgList(pmode).forEach((U, i) => { const lv = base[U.key] || 0; h += '<button class="b fu' + (lv < 3 && base.sup < U.cost[lv] ? ' off' : '') + '" data-u="' + pmode + '" data-i="' + i + '">' + U.name + ' ' + lv + '/3<small>' + (lv >= 3 ? 'maxed' : U.cost[lv] + ' \u00b7 ' + U.info) + '</small></button>'; }); }
  if (pmode === 'clinic') h += '<div class="fl">Troops standing inside the walls heal about 1 hp per second (Spartan shields too).</div>';
  h += '<button class="b" id="fDone">Done</button>'; P.innerHTML = h; P.style.display = 'flex';
  P.querySelectorAll('.fu').forEach(e => { e.onclick = () => { if (!base) return; if (e.dataset.k) startTrain(e.dataset.k, bb); else buyBupg(e.dataset.u, +e.dataset.i || 0); panelUI(); }; });
  P.querySelectorAll('.qs[data-i]').forEach(e => { e.onclick = () => { const b = base.blds[+e.dataset.bi]; if (!b || !b.q) return; const it = b.q[+e.dataset.i]; if (!it) return; b.q.splice(+e.dataset.i, 1); base.sup += TRAIN[it.k].cost; say('Cancelled ' + TRAIN[it.k].name + ': ' + TRAIN[it.k].cost + ' supplies back'); panelUI(); baseHud(); }; });
  $('fDone').onclick = () => { pmode = null; pbld = null; P.style.display = 'none'; };
}
function panelTick() {   // light refresh: progress bars each call, a rebuild only when the queue or the affordable buttons change
  const P = $('fpanel'); if (!pmode || P.style.display !== 'flex') return;
  const bb = pbld && !pbld.dead && pbld.type === pmode ? pbld : null, qs = PANEL[pmode] ? panelQ(bb) : [];
  const afford = (PANEL[pmode] || []).map(k => (TRAIN[k].req || 1) > tierOf() ? 2 : base.sup >= TRAIN[k].cost ? 1 : 0).join() + bupgList(pmode).map(U => ':' + (base[U.key] || 0) + (base.sup >= U.cost[Math.min(2, base[U.key] || 0)] ? 1 : 0)).join('');
  const sig = qs.map(x => x.it.k).join() + '|' + afford + '|' + (bb ? Math.round(bb.reg.soldiers[0].hp / 20) : 0);
  if (P.dataset.full !== sig) { P.dataset.full = sig; panelUI(); return; }
  P.querySelectorAll('.qs[data-i]').forEach(e => { const b = base.blds[+e.dataset.bi], it = b && b.q && b.q[+e.dataset.i]; if (it) e.querySelector('.qp i').style.width = Math.round(100 * clamp(it.t / TRAIN[it.k].t, 0, 1)) + '%'; });
}
function openPanel(m) { if (!base) return; if (pmode === m && !pbld) { pmode = null; } else { pmode = m; pbld = null; if (base.open) openBuild(false); } panelUI(); }

// ---- economy and per-frame upkeep
function addSup(n) { if (!base) return; base.sup += n; base.earned += n; }
function startTierUp() {
  if (base.tier >= 4) { say('The base is at the highest tier'); return; } if (base.up) { say('Already upgrading'); return; }
  const c = TIER_COST[base.tier - 1]; if (base.sup < c) { say('Not enough supplies: Tier ' + (base.tier + 1) + ' costs ' + c); return; }
  base.sup -= c; base.up = { t: 0, T: TIER_T[base.tier - 1], to: base.tier + 1 }; say('Upgrading the base to Tier ' + base.up.to + ' (' + base.up.T + 's)');
}
function clinicStep(dt) {   // a finished Field Hospital: troops within 26 m of it slowly heal
  const cls = base.blds.filter(b => b.type === 'clinic' && b.done && !b.dead); if (!cls.length) return;
  for (const r of regs) { if (r.gone || r.side !== 'U' || r.ally || r.struct || r.def.veh || r.aboard || r.routing) continue;
    if (!cls.some(c => Math.hypot(c.x - r.x, c.z - r.z) < 26)) continue;
    for (const s of r.alive) { if (s.hp < s.def.hp) s.hp = Math.min(s.def.hp, s.hp + 1.0 * (1 + 0.5 * (base.clinUp || 0)) * dt * (base.pf || 1)); if (s.maxSh && s.sh < s.maxSh) s.sh = Math.min(s.maxSh, s.sh + 3 * dt * (base.pf || 1)); } }
}
function baseStep(dt) {
  if (!base) return; { const pw = powerOf(); base.pw = pw; base.pf = base.skirm && pw.use > pw.have ? 0.5 : 1; }
  clinicStep(dt);
  wallQueueTick();
  if (base.up) { base.up.t += dt; if (base.up.t >= base.up.T) { base.tier = base.up.to; base.up = null; say('Base is now Tier ' + base.tier + ': ' + ['', '', 'Bunker, Gatling nest, Mortar pit, ODST and Scorpion unlocked', 'Spartan Hall and Air Depot unlocked', 'Bigger army limits'][base.tier] + (base.pads && base.pads.some(p => p.t === base.tier) ? '. New build pads unlocked' : '')); padVis(); baseHud(); } }
  const dep = base.blds.filter(b => b.type === 'depot' && b.done && !b.dead && (!b.node || b.node.owner === 'U')).length;   // an outpost depot only pays while you hold the outpost
  base.inc = 1 + 1.5 * dep * (1 + 0.3 * (base.depUp || 0)) + 1.2 * base.blds.filter(b => b.type === 'cache' && b.done && !b.dead).length + 2.5 * (1 + 0.3 * (base.refUp || 0)) * (base.pf || 1) * base.blds.filter(b => b.type === 'refinery' && b.done && !b.dead).length + 5 * base.blds.filter(b => b.type === 'reactor' && b.done && !b.dead).length + (base.skirm ? nodeInc('U', 'player') : 0); addSup(base.inc * dt); waveStep(dt); targetStep(dt);
  if (objs) for (const m of objs.main) if (m.done && !base.seen.has(m)) { base.seen.add(m); addSup(100); }
  if (base.wall) for (const c of base.wall.secs) if (!c.dead && c.post) { c.bt -= dt; if (c.bt <= 0) { c.bt = 0.6; bunkTick(c); } }
  for (const b of base.blds) {
    const s = b.reg.soldiers[0];
    if (b.dead) continue;
    if (!b.done) { b.t += dt; s.g.scale.y = 0.12 + 0.88 * Math.min(1, b.t / b.T); if (b.t >= b.T) finishBld(b); continue; }
    if (b.reg.gone || s.dead) { destroyBld(b); continue; }
    if (b.type === 'gat' && b.post && (!b.gunner || b.gunner.gone || !b.gunner.alive.length)) {   // every Gatling nest comes with its own gunner; a new one arrives 20s after a loss
      if (b.gunner) { b.gunner = null; b.gt = 20; }
      b.gt -= dt; if (b.gt <= 0) { const g = makeReg('marine', b.x, b.z + 4.5, Object.assign({}, DEFS.marine, { name: 'Gunner', n: 1, mLoss: 130 })); g.ally = true; g.bgun = true; b.gunner = g; occupyPost(g, b.post); }
    }
    if (b.q && b.q.length && !b.dead) { const it = b.q[0], T = TRAIN[it.k]; it.t += dt * (base.pf || 1) * (1 + 0.18 * (b.type === 'barracks' ? base.trnUp || 0 : b.type === 'forge' ? base.frgUp || 0 : 0)); if (it.t >= T.t) { if (spawnUnit(b, it.k)) b.q.shift(); else it.t = T.t - 3; } }
    if (b.post) { b.bt -= dt; if (b.bt <= 0) { b.bt = 0.6; bunkTick(b); } if (b.type === 'gat') gunVis(b, s, dt); }
  }
}
// ---------------------------------------------------------------- walled HQ compound (Zeta Front base): walls to stand on, corner towers, a gate, stairs up to the wall walk
// Layout (local to the command post): walls |x| or |z| in 15..18, courtyard inside, the gate gap is in the west wall. Soldiers on the wall (s.lv 1) stand WH above the ground.
const WH = 3.4, KK = 27, RC = KK - 1.5, II = KK - 3, GATEZ = 7.0, PER = 8 * RC;   // outer half-size, wall-walk centreline, inner face
function ringPos(s) {   // a point on the wall-walk centreline from its length along the ring (0 at the gate centre, going north-west round to the south-west)
  s = clamp(s, 0.01, PER - 0.01);
  if (s <= RC) return [-RC, -s]; if (s <= 3 * RC) return [-RC + (s - RC), -RC]; if (s <= 5 * RC) return [RC, -RC + (s - 3 * RC)];
  if (s <= 7 * RC) return [RC - (s - 5 * RC), RC]; return [-RC, RC - (s - 7 * RC)];
}
function ringParam(lx, lz) {
  if (Math.abs(lx) >= Math.abs(lz)) return lx < 0 ? (lz < 0 ? -lz : PER - lz) : 4 * RC + lz;
  return lz < 0 ? 2 * RC + lx : 6 * RC - lx;
}
const inStair = (a, x, z) => { const rx = x - a.bx, rz = z - a.bz, al = rx * a.dx + rz * a.dz; return al >= -0.3 && al <= a.len + 0.3 && Math.abs(rx * a.dz - rz * a.dx) <= a.hw + 0.2; };
const stairT = (a, x, z) => clamp(((x - a.bx) * a.dx + (z - a.bz) * a.dz) / a.len, 0, 1);
function findStair(x, z) { const W = base.wall; for (const a of W.stairs) if (inStair(a, x, z)) return a; return null; }
function wallRoute(s, tx, tz) {   // next point to walk to on the way up to (or down from) the wall; null = just walk straight
  const W = base.wall, q = s.bkQ, goal = !!(q && q.wall && s.bk >= 0), lv = s.lv || 0, lx = s.x - W.cx, lz = s.z - W.cz;
  if (lv === 0 && !goal) return null;
  if (lv === 0 && Math.max(Math.abs(lx), Math.abs(lz)) > KK + 1) return null;   // still outside: the squad's own path takes it in by the gate
  const st = findStair(s.x, s.z);
  if (goal) {
    if (lv === 0) {
      let a = st;
      if (!a) { const ss = ringParam(tx - W.cx, tz - W.cz); let bc = 1e9; for (const b of W.stairs) { const c = Math.abs(ringParam(b.tx - W.cx, b.tz - W.cz) - ss) + 0.05 * Math.hypot(s.x - b.bx, s.z - b.bz); if (c < bc) { bc = c; a = b; } } }
      if (st || Math.hypot(s.x - a.bx, s.z - a.bz) < 1.2) { const p = ringPos(ringParam(a.tx - W.cx, a.tz - W.cz)); return [W.cx + p[0], W.cz + p[1]]; }
      return [a.bx, a.bz];
    }
    if (st) { const p = ringPos(ringParam(st.tx - W.cx, st.tz - W.cz)); return [W.cx + p[0], W.cz + p[1]]; }
    const s0 = ringParam(lx, lz), s1 = ringParam(tx - W.cx, tz - W.cz), d = s1 - s0;   // along the wall walk towards the slot
    if (Math.abs(d) < 3.2) return null;
    const p = ringPos(s0 + Math.sign(d) * 2.6); return [W.cx + p[0], W.cz + p[1]];
  }
  // on the wall with nothing to man: walk to the nearest stairs and down
  if (st) return [st.bx, st.bz];
  const s0 = ringParam(lx, lz); let a = null, bc = 1e9;
  for (const b of W.stairs) { const c = Math.abs(ringParam(b.tx - W.cx, b.tz - W.cz) - s0); if (c < bc) { bc = c; a = b; } }
  if (bc < 1.4) return [a.bx, a.bz];
  const p = ringPos(s0 + Math.sign(ringParam(a.tx - W.cx, a.tz - W.cz) - s0) * Math.min(2.6, bc)); return [W.cx + p[0], W.cz + p[1]];
}
function wallMove(s, dt) {   // height, stair transitions and keeping wall-walkers on the wall
  const W = base.wall, q = s.bkQ, goal = !!(q && q.wall && s.bk >= 0), lv0 = s.lv || 0;
  let lv = lv0, tgt = 0, lx = s.x - W.cx, lz = s.z - W.cz;
  if (lv === 0 && Math.max(Math.abs(lx), Math.abs(lz)) > KK + 1.5) { s.elv = 0; return; }
  const st = findStair(s.x, s.z);
  if (st) {
    const t = stairT(st, s.x, s.z);
    if (lv === 0 && goal && t > 0.5) lv = 1; else if (lv === 1 && !goal && t < 0.5) lv = 0;
    tgt = (lv === 1 || goal) ? st.y0 + (W.top - st.y0) * t - H(s.x, s.z) : 0;
  } else if (lv === 1) {
    tgt = W.top - H(s.x, s.z);
    const m = Math.max(Math.abs(lx), Math.abs(lz)), tw = Math.abs(lx) >= KK - 6.4 && Math.abs(lz) >= KK - 6.4 && m <= KK - 0.3;
    if (!tw && (m < II + 0.3 || m > KK - 0.3)) { const k = (m < II + 0.3 ? II + 0.3 : KK - 0.3) / (m || 1); lx *= k; lz *= k; }
    if (lx < -(II - 0.2) && Math.abs(lz) < GATEZ + 0.4) lz = (lz < 0 ? -1 : 1) * (GATEZ + 0.4);
    s.x = W.cx + lx; s.z = W.cz + lz;
    for (const c of W.secs) if (c.dead && lx > c.x0 && lx < c.x1 && lz > c.z0 && lz < c.z1) { lv = 0; tgt = 0; s.elv = 0; hurt(s, 12, s.x, s.z); break; }   // the wall under them is gone
  }
  s.lv = lv; s.elv = (s.elv || 0) + (tgt - (s.elv || 0)) * Math.min(1, dt * 8);
}
function mountAt(x, z, r) {   // turret mounts: the castle's four towers, and any finished corner wall
  if (!base) return null; let best = null, bd = r * r; const W = base.wall;
  if (W) for (const m of W.mounts) { const d = (m.x - x) ** 2 + (m.z - z) ** 2; if (d < bd) { bd = d; best = m; } }
  for (const b of base.blds) { if (b.dead || !b.done || b.type !== 'wtow') continue; const d = (b.x - x) ** 2 + (b.z - z) ** 2; if (d < bd) { bd = d; best = b.cm || (b.cm = { x: b.x, z: b.z, tower: b, b: null, corner: true, top: H(b.x, b.z) + WALLT.wtow.h }); } }
  return best;
}
function hitWall(c, dmg) {
  if (c.dead || !c.post) return; c.hp -= dmg; c.flash = 0.2;
  if (c.hp <= 0) destroyWall(c);
}
function destroyWall(c) {
  c.dead = true; const q = c.post;
  if (q) {
    const i = POSTS.indexOf(q); if (i >= 0) POSTS.splice(i, 1); battle.remove(q.ring);
    for (const o of q.own) if (o && !o.dead) { releaseS(o); o.reg.fort = null; o.lv = 0; o.elv = 0; hurt(o, 22, c.x, c.z); }
    q.own.length = 0; c.post = null;
  }
  for (const m of base.wall.mounts) if (m.tower === c && m.b && !m.b.dead) hurt(m.b.reg.soldiers[0], 99999, c.x, c.z);   // a turret on a fallen tower goes with it
  for (const o of c.obs) { const i = OBS.indexOf(o); if (i >= 0) OBS.splice(i, 1); }
  navReady = false; battle.remove(c.g);
  const g = grp(battle, c.x, H(c.x, c.z), c.z); c.g = g;   // rubble
  for (let i = 0; i < 9; i++) { const m = part(g, 1 + rnd() * 1.4, 0.5 + rnd() * 0.9, 1 + rnd() * 1.2, mat(i % 2 ? CONC : CONC2), (rnd() - 0.5) * (c.x1 - c.x0), 0.3, (rnd() - 0.5) * (c.z1 - c.z0)); m.rotation.y = rnd() * 3; }
  explode(c.x, c.z, 7, 0xff8030); say(c.name + ' destroyed');
}
function wallMesh(c) {   // local y 0 = the wall walk; the group sits at the level top of the compound
  const g = new THREE.Group(), L = c.L, D = c.D, W = base.wall;
  let lo = 1e9; for (const [a, b] of [[c.x0, c.z0], [c.x1, c.z0], [c.x0, c.z1], [c.x1, c.z1], [(c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2]]) lo = Math.min(lo, H(W.cx + a, W.cz + b));
  const hh = W.top - lo + 0.7;
  part(g, L, hh, D, bmat(CONC), 0, -hh / 2, 0);
  part(g, L - 0.2, 0.1, D - 0.2, mat(0x9d9a8e), 0, 0.05, 0);
  part(g, L, 1.0, 0.45, mat(CONC2), 0, 0.5, -(D / 2 - 0.22));
  for (let x = -L / 2 + 0.7; x < L / 2 - 0.3; x += 1.9) part(g, 0.9, 0.5, 0.5, mat(CONC), x, 1.25, -(D / 2 - 0.25));
  part(g, L * 0.5, 0.4, 0.05, mat(0x3f8a4a), 0, -0.9, -(D / 2 + 0.03));
  if (c.kind === 'tower') {
    for (const sx of [-1, 1]) { part(g, L, 1.0, 0.45, mat(CONC2), 0, 0.5, sx * (D / 2 - 0.22)); part(g, 0.45, 1.0, D, mat(CONC2), sx * (L / 2 - 0.22), 0.5, 0); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { part(g, 0.8, 2.6, 0.8, mat(0x56564f), sx * (L / 2 - 0.4), 1.3, sz * (D / 2 - 0.4)); part(g, 1.0, 0.15, 1.0, mat(0x33332e), sx * (L / 2 - 0.4), 2.65, sz * (D / 2 - 0.4)); }
    part(g, 0.06, 2.6, 0.06, mat(0x222222), 0, 1.3, 0); part(g, 1.1, 0.7, 0.04, mat(0x3f8a4a), 0.55, 2.4, 0);
  }
  return g;
}
function stairMesh(a) {
  const g = new THREE.Group(), n = 6, W = base.wall; a.y0 = H(a.bx, a.bz); const R = Math.max(1.5, W.top - a.y0);
  for (let i = 0; i < n; i++) { const hh = (i + 1) * R / n + 0.3; part(g, a.hw * 2, hh, a.len / n, mat(i % 2 ? 0xa8a595 : 0x9a978a), 0, hh / 2 - 0.3, (i + 0.5) * a.len / n); }
  for (const sx of [-1, 1]) { const rail = part(g, 0.25, 0.25, Math.hypot(a.len, R), mat(CONC2), sx * (a.hw + 0.12), R * 0.5 + 0.9, a.len / 2); rail.rotation.x = -Math.atan2(R, a.len); }
  g.rotation.y = Math.atan2(a.dx, a.dz); g.position.set(a.bx, a.y0, a.bz); return g;
}
function wallPost(c, ex, ez, slots, outs) {
  const q = { name: 'Base ' + c.name.toLowerCase(), x: ex, z: ez, r: 1.8, ring: null, occ: null, dir: 0, slots, bk: true, wall: true, own: [], bld: true, b: c, ang: outs, ord: slots.map((_, i) => i) };
  const n = slots.length, o = []; for (let k = 0; k < n; k++) o.push(k % 2 ? n - 1 - (k >> 1) : k >> 1); q.ord = o;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
  ring.position.set(ex, H(ex, ez) + 0.25, ez); battle.add(ring); q.ring = ring;
  POSTS.push(q); c.post = q; q.ring.visible = true;
}
function levelCompound(cx, cz, second) {   // the courtyard floor is real ground: flatten the hills under it (units, shots and buildings all use the same height), blend out over 12 m
  let hi = -1e9; for (let k = 0; k < 24; k++) { const q = ringPos(k * PER / 24); hi = Math.max(hi, H(cx + q[0], cz + q[1])); } for (const [a, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) hi = Math.max(hi, H(cx + a * RC, cz + b2 * RC));
  hi = Math.max(hi, H(cx, cz)); if (second) FLATC2 = { x: cx, z: cz, y: hi, r0: KK + 1, r1: KK + 10 }; else FLATC = { x: cx, z: cz, y: hi, r0: KK + 1, r1: KK + 10 }; buildGround();
}
function buildCompound(cx, cz) {
  const W = { cx, cz, WH, secs: [], stairs: [], mounts: [] }; base.wall = W;
  { let hi = -1e9; for (let k = 0; k < 24; k++) { const q = ringPos(k * PER / 24); hi = Math.max(hi, H(cx + q[0], cz + q[1])); } for (const [a, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) hi = Math.max(hi, H(cx + a * RC, cz + b2 * RC)); W.top = hi + 2.4; }
  const sg = [[-1, -1], [1, -1], [-1, 1], [1, 1]], F = KK - 6;
  const add = (c, ex, ez, slotsXY) => {
    c.cells = 0; c.x = cx + (c.x0 + c.x1) / 2; c.z = cz + (c.z0 + c.z1) / 2; const ew = c.x1 - c.x0, ed = c.z1 - c.z0; c.L = Math.max(ew, ed); c.D = Math.min(ew, ed); c.alongX = ew >= ed; c.max = c.hp; c.dead = false; c.bt = 0; c.obs = [];
    const slots = [], outs = [];
    for (const [a, b2] of slotsXY) { slots.push([cx + a, cz + b2]); const nx = Math.abs(a) >= Math.abs(b2) ? Math.sign(a) : 0, nz = nx ? 0 : Math.sign(b2); outs.push(Math.atan2(c.kind === 'tower' ? Math.sign(a) : nx, c.kind === 'tower' ? Math.sign(b2) : nz)); }
    const mk = (x, z) => { const o = { x: cx + x, z: cz + z, r: c.kind === 'tower' ? 1.6 : 1.7, h: W.top - 0.3, solid: true, wall: true, wsec: c }; OBS.push(o); c.obs.push(o); };
    if (c.kind === 'tower') { for (const a of [KK - 5, KK - 3, KK - 1]) for (const b2 of [KK - 5, KK - 3, KK - 1]) mk(a * Math.sign(c.x0 + c.x1), b2 * Math.sign(c.z0 + c.z1)); }
    else if (c.alongX) { for (let x = c.x0 + 1.2; x < c.x1; x += 2.4) mk(x, (c.z0 + c.z1) / 2); } else { for (let z = c.z0 + 1.2; z < c.z1; z += 2.4) mk((c.x0 + c.x1) / 2, z); }
    c.g = wallMesh(c); mergeStatic(c.g); c.g.position.set(c.x, W.top, c.z);
    c.g.rotation.y = c.kind === 'tower' ? 0 : c.z1 <= -(KK - 4) ? 0 : c.z0 >= KK - 4 ? Math.PI : c.x0 >= KK - 4 ? -Math.PI / 2 : Math.PI / 2;
    battle.add(c.g); W.secs.push(c); wallPost(c, cx + ex, cz + ez, slots, outs);
  };
  const line = (c0, half, fixed, alongX, n) => { const o = []; for (let k = 0; k < n; k++) { const t = c0 + (k - (n - 1) / 2) * (2 * half / n); o.push(alongX ? [t, fixed] : [fixed, t]); } return o; };
  const sx = F / 2, wz = (F + GATEZ) / 2, wh = (F - GATEZ) / 2;
  add({ name: 'North wall (west)', kind: 'wall', x0: -F, x1: 0, z0: -KK, z1: -II, hp: 1000 }, -sx, -(II - 6), line(-sx, F / 2, -RC, true, 6));
  add({ name: 'North wall (east)', kind: 'wall', x0: 0, x1: F, z0: -KK, z1: -II, hp: 1000 }, sx, -(II - 6), line(sx, F / 2, -RC, true, 6));
  add({ name: 'East wall (north)', kind: 'wall', x0: II, x1: KK, z0: -F, z1: 0, hp: 1000 }, II - 6, -sx, line(-sx, F / 2, RC, false, 6));
  add({ name: 'East wall (south)', kind: 'wall', x0: II, x1: KK, z0: 0, z1: F, hp: 1000 }, II - 6, sx, line(sx, F / 2, RC, false, 6));
  add({ name: 'South wall (east)', kind: 'wall', x0: 0, x1: F, z0: II, z1: KK, hp: 1000 }, sx, II - 6, line(sx, F / 2, RC, true, 6));
  add({ name: 'South wall (west)', kind: 'wall', x0: -F, x1: 0, z0: II, z1: KK, hp: 1000 }, -sx, II - 6, line(-sx, F / 2, RC, true, 6));
  add({ name: 'West wall (south)', kind: 'wall', x0: -KK, x1: -II, z0: GATEZ, z1: F, hp: 900 }, -(II - 6), wz, line(wz, wh, -RC, false, 6));
  add({ name: 'West wall (north)', kind: 'wall', x0: -KK, x1: -II, z0: -F, z1: -GATEZ, hp: 900 }, -(II - 6), -wz, line(-wz, wh, -RC, false, 6));
  const q0 = KK - 5.3, TS = [[q0, q0], [q0 + 1.6, q0], [q0 + 3.3, q0], [q0, q0 + 1.6], [q0, q0 + 3.3], [q0 + 1.6, q0 + 1.6]].map(([a, b2]) => [a - 0.9 * (a === b2 ? 1 : 0), b2 - 0.9 * (a === b2 ? 1 : 0)]);
  const nm = ['North-west tower', 'North-east tower', 'South-west tower', 'South-east tower'];
  sg.forEach(([a, b2], i) => add({ name: nm[i], kind: 'tower', x0: a < 0 ? -KK : KK - 6, x1: a < 0 ? -(KK - 6) : KK, z0: b2 < 0 ? -KK : KK - 6, z1: b2 < 0 ? -(KK - 6) : KK, hp: 1500 }, a * (II - 4.5), b2 * (II - 4.5), TS.map(([x, z]) => [Math.abs(x) * a, Math.abs(z) * b2])));
  for (const [a, b2] of sg) W.mounts.push({ x: cx + a * (KK - 1.7), z: cz + b2 * (KK - 1.7), tower: W.secs.find(c => c.kind === 'tower' && Math.sign(c.x0 + c.x1) === a && Math.sign(c.z0 + c.z1) === b2), b: null });
  const sb = II - 6;   // stair bottoms: 6 in front of the inner wall face
  for (const [x, z, dx, dz] of [[-sx, -sb, 0, -1], [sx, -sb, 0, -1], [-sx, sb, 0, 1], [sx, sb, 0, 1], [sb, -sx, 1, 0], [sb, sx, 1, 0], [-sb, -wz, -1, 0], [-sb, wz, -1, 0]]) {
    const a = { bx: cx + x, bz: cz + z, dx, dz, len: 6, hw: 1.5 }; a.tx = a.bx + dx * 6; a.tz = a.bz + dz * 6; W.stairs.push(a);
    battle.add(stairMesh(a));
  }
  for (const s2 of [-1, 1]) { const gx = cx - RC, gz = cz + s2 * (GATEZ - 0.6), g = grp(battle, gx, H(gx, gz), gz); const hh = W.top - H(gx, gz); part(g, 3.2, hh + 3.2, 1.2, mat(0x56564f), 0, (hh + 3.2) / 2 - 0.6, 0); part(g, 3.4, 0.2, 1.4, mat(0x33332e), 0, hh + 2.9, 0); part(g, 0.06, 1.8, 0.06, mat(0x222222), 0, hh + 3.8, 0); part(g, 0.04, 0.8, 1.0, mat(0x3f8a4a), 0, hh + 4.3, -0.5 * s2); }
  for (let x = -(KK - 1); x <= -4; x += 3) { const px = cx + x, g = grp(battle, px, H(px, cz) + 0.08, cz); part(g, 3.0, 0.06, 4.2, mat(0x7a766a), 0, 0, 0); }
  return W;
}
function clearForCompound(x, z, rad) {   // trees and rocks inside the compound footprint are cleared
  const zero = new THREE.Matrix4(); if (zero.makeScale) zero.makeScale(0, 0, 0);
  for (let i = OBS.length - 1; i >= 0; i--) { const o = OBS[i]; if (!o.solid || o.wall || Math.max(Math.abs(o.x - x), Math.abs(o.z - z)) >= (rad || KK + 10) + o.r) continue;
    if (o.tree && TREEM) { TREEM.cones.setMatrixAt(o.ti, zero); TREEM.trunks.setMatrixAt(o.ti, zero); if (TREEM.cones.instanceMatrix) TREEM.cones.instanceMatrix.needsUpdate = TREEM.trunks.instanceMatrix.needsUpdate = true; }
    else if (o.m) o.m.visible = false; else continue;
    OBS.splice(i, 1); }
  navReady = false; TREES = null;
}
function compoundOK(x, z, lim) {   // flat, dry, clear ground for the walled compound (36 x 36 round the command post)
  let lo = 1e9, hi = -1e9; for (let a = -KK; a <= KK; a += 9) for (let b = -KK; b <= KK; b += 9) { const y = H(x + a, z + b); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  if (hi - lo > lim) return false; if (MAP.water && lo < MAP.water + 0.4) return false;
  for (const o of OBS) if (o.solid && !o.wall && !o.tree && !o.m && Math.max(Math.abs(o.x - x), Math.abs(o.z - z)) < KK + 3 + o.r) return false;   // trees and loose rocks get cleared away; cliffs and the like do not
  return true;
}
function findCP() {   // flat, clear ground close to the drop zone; the last value says whether the walled compound fits there
  const h = GR, want = MAP.start || [-99, 0], xmax = MAP.start ? -HALF * 0.5 : -64;
  for (const lim of [1.6, 2.4, 3.2, 4.2, 0]) for (let r = 0; r <= 72; r += 4) for (let k = 0; k < 16; k++) {
    const walled = lim > 0;
    const a = k / 16 * Math.PI * 2, x = snapG(want[0] + Math.cos(a) * r, 2), z = snapG(want[1] + Math.sin(a) * r, 2);
    if (walled ? (x < -HALF + KK + 7 || x > xmax || Math.abs(z) > HALF - KK - 7) : (x < -HALF + 14 || x > xmax - 6 || Math.abs(z) > HALF - 14)) continue;
    base = { blds: [] }; const bad = spotOK(x, z, h); base = null; if (!bad && (!walled || compoundOK(x, z, lim))) return [x, z, walled];
  }
  return [want[0], want[1], false];
}
function deployAt(cx, cz, maxN) {   // a small garrison round the command post (skirmish start: no drop-in)
  const list = SQUADS.filter(q => LO.squads.includes(q.id) && owned(q)).slice(0, maxN), n = list.length;
  list.forEach((q, i) => { const a = (i + 0.5) / Math.max(1, n) * Math.PI - Math.PI / 2; makeReg(q.key, cx + 8 + Math.cos(a) * 3, cz + Math.sin(a) * 9, q.roles ? squadDef(q) : undefined, q.roles || undefined); });
}
function initBase() {
  Object.assign(SIGHT, { gen: 30, mortar: 30, cp: 48, bunker: 40, gat: 40, depot: 34, auto: 48, barracks: 34, forge: 34, air: 34, hall: 34, tower: 78, cache: 34, armory: 34, clinic: 34, trap: 20, cannon: 56, flame: 30, refinery: 34, reactor: 34, fbar: 34 });
  const skirm = isSkirm();
  base = null; if (tut || mis || (LO.mission !== 'zeta' && !skirm)) { baseUI(); return; }
  const [cx, cz, walled] = skirm && MAP.start ? [MAP.start[0], MAP.start[1], false] : findCP();
  base = { wq: [], tier: skirm ? 1 : 4, up: null, skirm, sup: skirm ? 300 : 250, earned: 0, inc: 1, blds: [], cp: { x: cx, z: cz }, armed: null, gp: null, open: false, ghost: null, grid: null, seen: new Set(), wave: 0, nextW: 60, pend: 0, kT: 0, wavesDone: false, fu: { armor: 0, dmg: 0 }, recN: 0 };
  for (const a of covAir) battle.remove(a.g); covAir.length = 0;
  if (skirm) { clearForCompound(cx, cz, 50); let hi = -1e9; for (const [a, b2] of [[0, 0], [-40, 0], [40, 0], [0, -40], [0, 40], [-30, -30], [30, 30], [-30, 30], [30, -30]]) hi = Math.max(hi, H(cx + a, cz + b2)); FLATC = { x: cx, z: cz, y: hi, r0: 48, r1: 62 }; buildGround(); }   // level, clear ground for the pad base
  base.cp.bld = spawnBld('cp', cx, cz, true); if (walled && !skirm) { clearForCompound(cx, cz); levelCompound(cx, cz); buildCompound(cx, cz); dressYard(cx, cz); } initTargets();
  if (skirm && MAP.castleAt) { const [kx, kz] = MAP.castleAt; clearForCompound(kx, kz); levelCompound(kx, kz, true); if (CASTLE_WALLS) buildCompound(kx, kz); dressYard(kx, kz); }   // the neutral castle in the middle of the map
  MAP.siteAt = []; if (skirm && MAP.sites) for (const [kx, kz] of MAP.sites) { const [fx, fz] = flatSpot(kx, kz, 26, 30); MAP.siteAt.push([fx, fz]); clearForCompound(fx, fz, 40); let hi = -1e9; for (const [a, b2] of [[0, 0], [-24, 0], [24, 0], [0, -24], [0, 24], [-20, -20], [20, 20], [-20, 20], [20, -20]]) hi = Math.max(hi, H(fx + a, fz + b2)); FLATX.push({ x: fx, z: fz, y: hi, r0: 30, r1: 44 }); }
  if (FLATX.length) buildGround();
  if (skirm) { initAIP(); initNodes(); deployAt(cx, cz, 2); cam.x = cx + 14; cam.z = cz; cam.yaw = -Math.PI / 2; cam.dist = 80; base.nextW = 1e9; base.wavesDone = true; }
  if (skirm) { base.pads = []; base.padsG = new THREE.Group(); battle.add(base.padsG); 
    base.castleNode = NODES.find(n => n.castle) || null; for (const [dx, dz, c, t] of HOMEPADS) addPad(cx + dx, cz + dz, c, t); if (MAP.castleAt) for (const [dx, dz, c] of CASTLEPADS) addPad(MAP.castleAt[0] + dx, MAP.castleAt[1] + dz, c, 0, base.castleNode); for (const n of NODES.filter(q => q.site)) for (const [dx, dz, c] of SITEPADS) addPad(n.x + dx, n.z + dz, c, 0, n); padVis(); }
  const gr = new THREE.GridHelper(BR * 2, BR * 2 / GR, 0x7fd0ff, 0x7fd0ff); gr.position.set(cx, H(cx, cz) + 0.45, cz);
  for (const m of [].concat(gr.material)) { m.transparent = true; m.opacity = 0.22; m.depthTest = false; } gr.renderOrder = 6; gr.visible = false; battle.add(gr); base.grid = gr;
  baseUI();
}

// ---- build menu
function baseUI() {
  const on = !!base; $('gBuild').style.display = on ? '' : 'none'; $('sup').style.display = on ? '' : 'none'; $('btray').style.display = 'none'; pmode = null; $('fpanel').style.display = 'none'; if (!on) { $('gTrain').style.display = 'none'; $('gForge').style.display = 'none'; $('gAir').style.display = 'none'; }
}
function baseHud() {
  if (!base) return;
  $('sup').textContent = 'Supplies ' + Math.floor(base.sup) + '  +' + base.inc.toFixed(1) + '/s' + (base.skirm ? '' : base.wave < MAXW ? '  \u00b7  Wave ' + (base.wave + 1) + '/' + MAXW + ' in ' + Math.max(0, Math.ceil(base.nextW)) + 's' : base.wavesDone ? '' : '  \u00b7  Final wave') + '  \u00b7  ' + recruitCount() + '/' + sqCap() + ' sq  \u00b7  ' + vehCount() + '/' + vehCap() + ' veh' + (base.skirm ? '  \u00b7  Tier ' + base.tier + (base.up ? ' (to ' + base.up.to + ': ' + Math.round(100 * base.up.t / base.up.T) + '%)' : '') : '');
  if (base.skirm && base.pw) { const pw = base.pw; $('sup').textContent += '  \u00b7  Power ' + pw.use + '/' + pw.have + (pw.use > pw.have ? ' LOW: half speed' : ''); $('sup').style.color = pw.use > pw.have ? '#ffb15a' : ''; }
  trayRefresh();
  $('bBuild').classList.toggle('on', base.open);
  { const qn = t => base.blds.filter(b => b.type === t && b.q && !b.dead).reduce((a, b) => a + b.q.length, 0);
    $('gTrain').style.display = hasBld('barracks') ? '' : 'none'; $('gForge').style.display = hasBld('forge') ? '' : 'none'; $('gAir').style.display = hasBld('air') ? '' : 'none';
    $('btl').textContent = qn('barracks') ? 'Training ' + qn('barracks') : 'Marines, upgrades'; $('bfl').textContent = qn('forge') ? 'Training ' + qn('forge') : 'Vehicles'; $('bal').textContent = qn('air') ? 'Training ' + qn('air') : 'Falcons';
    if (pmode && PANEL[pmode] && !hasBld(pmode)) { pmode = null; $('fpanel').style.display = 'none'; } if (pmode) panelTick(); }
}
const TRAYCAT = { def: ['auto', 'tower', 'trap', 'bunker', 'gat', 'mortar', 'cannon', 'flame'], troops: ['barracks', 'forge', 'hall', 'air', 'armory', 'clinic', 'fbar'], eco: ['depot', 'gen', 'cache', 'refinery', 'reactor', 'tierup'], walls: ['wtow'] }, TRAYN = { def: 'Defence', troops: 'Troops', eco: 'Economy', walls: 'Walls' };
let trayTab = 'def', trayBuilt = false;
function trayBuild() {
  if (trayBuilt) return; trayBuilt = true;
  $('btabs').querySelectorAll('.tab').forEach(e => { e.onclick = () => { trayTab = e.dataset.tab; trayRefresh(); }; if (!WALLS_ON && e.dataset.tab === 'walls') e.style.display = 'none'; });
  $('bcards').innerHTML = '<div id="wcards" style="display:contents"></div>' + Object.keys(TRAYCAT).map(c => TRAYCAT[c].map(t => '<button class="b bi" data-b="' + t + '" data-c="' + c + '"><b>' + (t === 'tierup' ? 'Upgrade base' : BLD[t].name) + '</b><span class="cc"></span><small>' + (t === 'tierup' ? 'Unlocks new buildings and units' : BLD[t].info) + '</small></button>').join('')).join('');
  document.querySelectorAll('#bcards > .bi').forEach(b => { b.onclick = () => { if (!base) return; const t = b.dataset.b; if (t === 'tierup') { startTierUp(); baseHud(); return; } if (BLD[t].req > tierOf()) { say(BLD[t].name + ' needs Tier ' + BLD[t].req + ': upgrade the base (Economy tab)'); return; } if (b.classList.contains('lim')) { say(BLD[t].name + ' limit reached'); return; } setArm(t); baseHud(); }; });
}
function trayRefresh() {
  trayBuild(); const tr = $('btray'); tr.classList.toggle('placing', !!base.armed);
  $('btabs').querySelectorAll('.tab').forEach(e => e.classList.toggle('on', e.dataset.tab === trayTab));
  $('bsup').textContent = 'Supplies ' + Math.floor(base.sup) + (base.skirm && base.pw ? '  \u00b7  Power ' + base.pw.use + '/' + base.pw.have : '');
  document.querySelectorAll('#bcards > .bi').forEach(b => {
    const t = b.dataset.b; if (t === 'tierup') { b.style.display = b.dataset.c === trayTab ? '' : 'none'; const U = base.up, c = TIER_COST[base.tier - 1]; b.classList.toggle('lim', base.tier >= 4); b.classList.toggle('off', !U && base.tier < 4 && base.sup < c); b.querySelector('b').textContent = base.tier >= 4 ? 'Base at Tier 4' : 'Upgrade to Tier ' + (base.tier + 1); b.querySelector('.cc').textContent = base.tier >= 4 ? 'Maximum' : U ? 'Upgrading ' + Math.round(100 * U.t / U.T) + '%' : c + ' \u00b7 ' + TIER_T[base.tier - 1] + 's'; return; }
    const B = BLD[t], n = base.blds.filter(x => x.type === t && !x.dead).length, mx = B.max || (t === 'depot' ? MAXDEP : 0), full = mx && n >= mx, poor = base.sup < B.cost, lock = (B.req || 1) > tierOf();
    b.style.display = b.dataset.c === trayTab ? '' : 'none'; b.classList.toggle('lim', !!full); b.classList.toggle('off', lock || (!full && poor));
    b.querySelector('.cc').textContent = lock ? 'Needs Tier ' + B.req : full ? 'Limit ' + n + '/' + mx : poor ? B.cost + ' \u00b7 need ' + Math.ceil(B.cost - base.sup) : B.cost + (mx ? ' \u00b7 ' + n + '/' + mx : '');
  });
  wallCards(); padVis();
  if (base.armed && base.armed !== '@wall') { const B = BLD[base.armed]; $('bbn').textContent = B.name + ' \u00b7 ' + B.cost; }
}
function setArm(t) {
  base.armed = t; base.gp = null; base.wpend = false; if (t !== '@wall') wallBtns(false); padVis();
  if (!t) { base.armedP = null; if (base.pgh) base.pgh.visible = false; if (base.ghost) base.ghost.visible = false; const w2 = $('bWhy'); if (w2) w2.style.display = 'none'; return; }
  armed = false; armedDig = 0; digA = null; armedShip = null; armedFollow = false; armedBoard = false; patrolMode = false;
  setGhost(cam.x, cam.z, true); say('Drag or tap to position it, then press Place');
}
function setGhost(x, z, quiet) {
  if (base.armed === '@preset') return setGhostP(x, z, quiet);
  if (base.armed === '@wall') return setGhostW(x, z, quiet);
  if (base.pgh) base.pgh.visible = false;
  const t = base.armed, B = BLD[t], mt = t === 'auto' ? mountAt(x, z, 7) : null, wt = WALLT[t], ws = wt ? wallSnap(t, x, z) : null, pp = base.pads && PADCLS[t] && !(base.skirm && outpostNear(x, z)) ? padCheck(t, x, z).pad : null, sx = mt ? mt.x : pp ? pp.x : ws ? ws.x : snapG(x, B.cells), sz = mt ? mt.z : pp ? pp.z : ws ? ws.z : snapG(z, B.cells), w = B.cells * GR;
  base.gp = { x: sx, z: sz };
  if (!base.ghost) { base.ghost = new THREE.Mesh(geo(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x6bff9a, transparent: true, opacity: 0.4, depthWrite: false })); base.ghost.renderOrder = 7; battle.add(base.ghost); }
  const g = base.ghost, why = canBuild(t, sx, sz); g.visible = true; g.scale.set(wt ? wt.w : w, wt ? wt.h : 2.4, wt ? wt.d : w); g.position.set(sx, (mt ? (mt.top || base.wall.top) : H(sx, sz)) + (wt ? wt.h / 2 : 1.2), sz);
  const poor = !why && base.sup < B.cost ? 'Not enough supplies: ' + B.name + ' costs ' + B.cost : '';
  g.material.color.setHex(why ? 0xff5a5a : poor ? 0xffc04a : 0x6bff9a); base.why = why; if (why && !quiet) say(why);
  const w2 = $('bWhy'); if (w2) { w2.style.display = 'block'; w2.style.color = why ? '#ff8a8a' : poor ? '#ffc04a' : '#8dffb4'; w2.textContent = why || poor || B.name + ': tap Place (' + B.cost + ')' + (base.skirm && (POWER_USE[t] || POWER_GEN[t]) ? (POWER_USE[t] ? ' \u00b7 uses ' + POWER_USE[t] + ' power' : ' \u00b7 +' + POWER_GEN[t] + ' power') : ''); }
}
// ---- wall pieces, presets and saved layouts
function wallObs(type, x, z) {
  const y = H(x, z) + BHT[type], out = [], mk = (ox, oz, r) => out.push({ x: x + ox, z: z + oz, r, h: y, solid: true, bld: true });
  if (type === 'wtow') mk(0, 0, 1.7); else if (type === 'gate') { mk(-2.9, 0, 0.85); mk(2.9, 0, 0.85); }
  else for (let i = -1.5; i <= 1.5; i += 1) mk(type === 'wallx' ? i * 1.5 : 0, type === 'wallx' ? 0 : i * 1.5, 0.85);
  return out;
}
function wallCheck(type, x, z) {   // '' fine, 'Already built' when the same piece stands there, else why not
  const W = WALLT[type], cp = base.cp;
  if (Math.hypot(x - cp.x, z - cp.z) > BR + 22) return base.skirm && outpostNear(x, z) ? 'Walls only go in the base area. At an outpost, troops build sandbags' : 'Too far from the command post';
  if (Math.abs(x) > HALF - 8 || Math.abs(z) > HALF - 8) return 'Too close to the map edge';
  if (base.wall && Math.max(Math.abs(x - base.wall.cx), Math.abs(z - base.wall.cz)) < KK + W.w / 2 + 1) return 'Too close to the castle walls';
  for (const pd of base.pads || []) if (Math.abs(pd.x - x) < pd.sz / 2 + W.w / 2 - 0.3 && Math.abs(pd.z - z) < pd.sz / 2 + W.d / 2 - 0.3) return 'That is a build pad: leave it free for buildings';
  let lo = 1e9, hi = -1e9; for (const f of [-0.5, -0.25, 0, 0.25, 0.5]) { const y = H(x + (W.w > W.d ? f * W.w : 0), z + (W.w > W.d ? 0 : f * W.d)); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  if (hi - lo > 1.6) return 'The ground is too steep';
  if (MAP.water && lo < MAP.water + 0.2) return 'Cannot build on water';
  for (const b of base.blds) { if (b.dead) continue; const wp = WALLT[b.type], kx = wp ? wp.w / 2 : b.cells * GR / 2, kz = wp ? wp.d / 2 : kx;
    if (b.type === type && Math.abs(b.x - x) < 0.6 && Math.abs(b.z - z) < 0.6) return 'Already built';
    if (Math.abs(b.x - x) < kx + W.w / 2 - 0.3 && Math.abs(b.z - z) < kz + W.d / 2 - 0.3) return wp ? 'Pieces overlap' : 'Something is already built there'; }
  for (const q of base.wq || []) if (q.type === type && Math.abs(q.x - x) < 0.6 && Math.abs(q.z - z) < 0.6) return 'Already built';
  for (const o of OBS) { if (o.solid && !o.bld && Math.abs(o.x - x) < W.w / 2 + o.r + 0.3 && Math.abs(o.z - z) < W.d / 2 + o.r + 0.3) return 'Something is in the way'; }
  return '';
}

// ---- tap-drag walls on a grid; a corner wall snaps to wall ends
BLD['@wall'] = { name: 'Wall', cost: 0, cells: 1, T: 1, info: '' };
function wallEnds() {   // free end points of the wall pieces that stand or are queued
  const out = []; for (const b of base.blds) { if (b.dead) continue; const W = WALLT[b.type]; if (!W || b.type === 'wtow') continue; const hz = b.type === 'wallx'; out.push({ x: b.x + (hz ? 3 : 0), z: b.z + (hz ? 0 : 3), ox: hz ? 1 : 0, oz: hz ? 0 : 1 }, { x: b.x - (hz ? 3 : 0), z: b.z - (hz ? 0 : 3), ox: hz ? -1 : 0, oz: hz ? 0 : -1 }); }
  return out.filter(e => !base.blds.some(b => !b.dead && WALLT[b.type] && b.type !== 'wtow' && Math.hypot(b.x - (e.x + e.ox * 3), b.z - (e.z + e.oz * 3)) < 0.8));   // only real free ends
}
function wallSnap(type, x, z) {   // grid snap; a corner wall jumps to the nearest wall end
  let sx = Math.round(x / 3) * 3, sz = Math.round(z / 3) * 3;
  if (type === 'wtow') { let bd = 5 * 5; for (const e of wallEnds()) { const d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d < bd) { bd = d; sx = e.x + e.ox * 1.3; sz = e.z + e.oz * 1.3; } } }
  return { x: sx, z: sz };
}
function wallPlan(a, b) {   // a straight line of wall pieces from a toward b: east-west or north-south, 6 m each; corner walls are added where it joins another wall
  const ends = wallEnds(), nearTower = (x, z, r) => base.blds.some(bl => !bl.dead && bl.type === 'wtow' && Math.hypot(bl.x - x, bl.z - z) < r);
  let ax = Math.round(a.x / 3) * 3, az = Math.round(a.z / 3) * 3, st = 0, startT = null;
  const dx0 = b.x - ax, dz0 = b.z - az, hz = Math.abs(dx0) >= Math.abs(dz0), sg = Math.sign(hz ? dx0 : dz0) || 1;
  for (const bl of base.blds) if (!bl.dead && bl.type === 'wtow' && Math.hypot(bl.x - a.x, bl.z - a.z) < 3.2) { ax = bl.x; az = bl.z; st = 4.3; break; }   // starting at a corner wall: the first piece meets its edge
  if (!st) { let bd = 5 * 5, be = null; for (const e of ends) { const d = (e.x - a.x) ** 2 + (e.z - a.z) ** 2; if (d < bd && !nearTower(e.x, e.z, 3)) { bd = d; be = e; } }
    if (be) { const along = hz ? be.ox === sg && be.oz === 0 : be.oz === sg && be.ox === 0;
      if (along) { ax = be.x; az = be.z; st = 3; }   // carrying on the same wall: no corner needed
      else { startT = { x: be.x + be.ox * 1.3, z: be.z + be.oz * 1.3 }; ax = startT.x; az = startT.z; st = 4.3; } } }   // joining a wall's end: a corner wall goes there
  const dx = b.x - ax, dz = b.z - az, L = Math.abs(hz ? dx : dz) - st, n = Math.max(1, Math.min(12, Math.floor(Math.max(0, L) / 6 + 0.5) + 1)), type = hz ? 'wallx' : 'wallz', out = [];
  for (let i = 0; i < n; i++) { const o = st + 6 * i, x = hz ? ax + sg * o : ax, z = hz ? az : az + sg * o; out.push({ type, x, z, why: wallCheck(type, x, z) }); }
  const last = out[out.length - 1], ex = hz ? last.x + sg * 3 : last.x, ez = hz ? last.z : last.z + sg * 3;   // outer end of the line
  let endT = null; { let bd = 5.5 * 5.5; for (const e of ends) { const d = (e.x - ex) ** 2 + (e.z - ez) ** 2; if (d < bd && d > 0.5 && !nearTower(e.x, e.z, 3) && !out.some(q => Math.hypot(q.x - e.x, q.z - e.z) < 3.5)) { bd = d; endT = e; } } }
  if (endT) endT = { x: ex + (hz ? sg * 1.3 : 0), z: ez + (hz ? 0 : sg * 1.3) };
  for (const T of [startT, endT]) if (T && !nearTower(T.x, T.z, 1)) out.push({ type: 'wtow', x: T.x, z: T.z, why: wallCheck('wtow', T.x, T.z) });
  return out;
}
function wallBtns(pend) {   // while a drawn wall waits for a yes: a green check and a red X
  const bp = $('bPlace'), bc = $('bCancel'); if (!bp || !bc) return;
  bp.textContent = pend ? '\u2713 Build' : 'Place'; bp.style.borderColor = pend ? '#2bff6a' : '#6bff9a'; bp.style.color = pend ? '#8dffb4' : '';
  bc.textContent = pend ? '\u2717' : 'Cancel'; bc.style.borderColor = pend ? '#ff4a4a' : ''; bc.style.color = pend ? '#ff7a7a' : '';
}
function setGhostW(x, z, quiet, b, pend) {
  if (base.wpend && !b) return;   // keep showing the wall that is waiting for a yes
  base.wpend = !!pend; wallBtns(!!pend);
  base.gp = { x, z }; if (base.ghost) base.ghost.visible = false; ghostBox(0); base.pgh.visible = true;
  const out = wallPlan({ x, z }, b || { x, z }); base.wplan = out; let ok = 0, cost = 0, skip = 0, first = '';
  out.forEach((q, i) => { const m = ghostBox(i), W = WALLT[q.type]; m.visible = true; m.scale.set(W.w, W.h, W.d); m.position.set(q.x, H(q.x, q.z) + W.h / 2, q.z);
    const bad = q.why && q.why !== 'Already built'; m.material.color.setHex(q.why === 'Already built' ? 0x8899aa : bad ? 0xff5a5a : 0x6bff9a); if (!q.why) { ok++; cost += BLD[q.type].cost; } else if (bad) { skip++; if (!first) first = q.why; } });
  for (let i = out.length; i < base.pgm.length; i++) base.pgm[i].visible = false;
  base.why = ok ? '' : first || 'Nothing to build here'; base.wcost = cost;
  const w2 = $('bWhy'); if (w2) { w2.style.display = 'block'; w2.style.color = !ok ? '#ff8a8a' : base.sup < cost ? '#ffc04a' : '#8dffb4'; w2.textContent = !ok && b ? base.why : b ? (base.sup < cost ? 'Not enough supplies: needs ' + cost : ok + ' wall pieces for ' + cost + (skip ? ' \u00b7 ' + skip + ' red skipped' : '') + (pend ? ': tap the green check to build, red X to cancel' : ': let go to confirm')) : 'Press and drag across the ground to draw a wall'; }
  const bn = $('bbn'); if (bn) bn.textContent = 'Wall \u00b7 10 per piece';
}
function wallCommit() {   // finger lifted: pay and queue the pieces that fit
  const ok = (base.wplan || []).filter(q => !q.why); if (!ok.length) { if (base.why) say(base.why); return; }
  const cost = ok.reduce((a, q) => a + BLD[q.type].cost, 0); if (base.sup < cost) { say('Not enough supplies: that wall needs ' + cost); return; }
  base.sup -= cost; for (const q of ok) base.wq.push({ type: q.type, x: q.x, z: q.z }); say('Building ' + ok.length + ' pieces of wall'); baseHud();
}
const rectPieces = (nx, nz, gate) => {   // a walled rectangle: nx pieces along the north and south walls, nz down the sides, towers at the corners, gate in the middle of the south wall
  const P = [], hx = nx * 3 + 1.2, hz = nz * 3 + 1.2;
  for (let i = 0; i < nx; i++) { const x = (i - (nx - 1) / 2) * 6; P.push(['wallx', x, -hz]); P.push([gate && Math.abs(x) < 0.01 ? 'gate' : 'wallx', x, hz]); }
  for (let j = 0; j < nz; j++) { const z = (j - (nz - 1) / 2) * 6; P.push(['wallz', -hx, z], ['wallz', hx, z]); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push(['wtow', sx * hx, sz * hz]);
  return P;
};
const PRESETS = [
  { id: 'yard', name: 'Walled yard', info: 'Big yard, gate, 4 towers', pieces: rectPieces(5, 4, true) },
  { id: 'keep', name: 'Small keep', info: 'Compact, gate, 4 towers', pieces: rectPieces(3, 2, true) },
  { id: 'gate', name: 'Gate and towers', info: 'A gate wall, 2 towers', pieces: [['wallx', -6, 0], ['gate', 0, 0], ['wallx', 6, 0], ['wtow', -10.2, 0], ['wtow', 10.2, 0]] }];
const LAYKEY = 'zetaFront.layouts.v1';
const loadLayouts = () => { try { const a = JSON.parse(localStorage.getItem(LAYKEY) || '[]'); return Array.isArray(a) ? a.filter(l => l && Array.isArray(l.pieces)) : []; } catch (e) { return []; } };
const allPresets = () => PRESETS.concat(loadLayouts().map((l, i) => ({ id: 's' + i, name: l.name, info: 'Saved by you, ' + l.pieces.length + ' pieces', pieces: l.pieces.filter(p => WALLT[p[0]]) })));
const presetCost = p => p.pieces.reduce((a, q) => a + BLD[q[0]].cost, 0);
function saveLayout() {
  const ps = base.blds.filter(b => !b.dead && WALLT[b.type]); if (!ps.length) { say('Build some walls first, then save them as a layout'); return; }
  let cx = 0, cz = 0; for (const b of ps) { cx += b.x; cz += b.z; } cx = Math.round(cx / ps.length / 3) * 3; cz = Math.round(cz / ps.length / 3) * 3;
  const L = loadLayouts(); const n = (L.length ? L[L.length - 1].n || L.length : 0) + 1;
  L.push({ name: 'My layout ' + n, n, pieces: ps.slice(0, 80).map(b => [b.type, Math.round((b.x - cx) * 10) / 10, Math.round((b.z - cz) * 10) / 10]) }); while (L.length > 5) L.shift();
  try { localStorage.setItem(LAYKEY, JSON.stringify(L)); say('Saved "My layout ' + n + '" (' + ps.length + ' pieces). Find it in the Walls tab'); } catch (e) { say('Could not save the layout'); }
}
function ghostBox(i) {
  if (!base.pgh) { base.pgh = new THREE.Group(); base.pgh.renderOrder = 7; battle.add(base.pgh); base.pgm = []; }
  while (base.pgm.length <= i) { const m = new THREE.Mesh(geo(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x6bff9a, transparent: true, opacity: 0.4, depthWrite: false })); m.renderOrder = 7; base.pgh.add(m); base.pgm.push(m); }
  return base.pgm[i];
}
function presetPlan(ax, az) {   // what a preset would do at this spot: pieces that fit, pieces skipped, first reason
  const out = []; let first = '';
  for (const [type, dx, dz] of base.armedP.pieces) { const x = ax + dx, z = az + dz, why = wallCheck(type, x, z); if (why && why !== 'Already built' && !first) first = why; out.push({ type, x, z, why }); }
  return { out, first };
}
function setGhostP(x, z, quiet) {
  const P = base.armedP; if (!P) return; const ax = Math.round(x / 3) * 3, az = Math.round(z / 3) * 3; base.gp = { x: ax, z: az };
  if (base.ghost) base.ghost.visible = false; const { out, first } = presetPlan(ax, az); ghostBox(0); base.pgh.visible = true;
  let ok = 0, cost = 0, skip = 0;
  out.forEach((q, i) => { const m = ghostBox(i), W = WALLT[q.type]; m.visible = true; m.scale.set(W.w, W.h, W.d); m.position.set(q.x, H(q.x, q.z) + W.h / 2, q.z);
    const bad = q.why && q.why !== 'Already built'; m.material.color.setHex(q.why === 'Already built' ? 0x8899aa : bad ? 0xff5a5a : 0x6bff9a); if (!q.why) { ok++; cost += BLD[q.type].cost; } else if (bad) skip++; });
  for (let i = out.length; i < base.pgm.length; i++) base.pgm[i].visible = false;
  BLD['@preset'] = { name: P.name, cost, cells: 1, T: 1, info: '' }; base.why = ok ? '' : first || 'Nothing to build here';
  const poor = ok && base.sup < cost;
  const w2 = $('bWhy'); if (w2) { w2.style.display = 'block'; w2.style.color = !ok ? '#ff8a8a' : poor || skip ? '#ffc04a' : '#8dffb4'; w2.textContent = !ok ? base.why : (poor ? 'Not enough supplies: needs ' + cost : P.name + ': ' + ok + ' pieces, tap Place (' + cost + ')') + (skip ? ' \u00b7 ' + skip + ' red pieces will be skipped' : ''); }
  const bn = $('bbn'); if (bn) bn.textContent = P.name + ' \u00b7 ' + cost;
}
function placePreset() {
  const P = base.armedP, g = base.gp; if (!P || !g) return; const { out, first } = presetPlan(g.x, g.z), ok = out.filter(q => !q.why);
  if (!ok.length) { say(first || 'Nothing to build there'); return; }
  const cost = ok.reduce((a, q) => a + BLD[q.type].cost, 0); if (base.sup < cost) { say('Not enough supplies: ' + P.name + ' needs ' + cost); return; }
  base.sup -= cost; ok.sort((a, b) => (a.type === 'wtow') - (b.type === 'wtow')); for (const q of ok) base.wq.push({ type: q.type, x: q.x, z: q.z });
  const sk = out.filter(q => q.why && q.why !== 'Already built').length; say(P.name + ': building ' + ok.length + ' pieces' + (sk ? ' (' + sk + ' skipped)' : ''));
}
function wallQueueTick() {
  const q = base.wq; if (!q || !q.length) return; let n = 0; for (const b of base.blds) if (!b.dead && !b.done && WALLT[b.type]) n++;
  while (q.length && n < 3) { const p = q.shift(); const b = spawnBld(p.type, p.x, p.z, false); if (b) n++; }
}
let wcSig = '';
function wallCards() {
  const el = $('wcards'); if (!el) return; if (!WALLS_ON) { el.innerHTML = ''; return; } const on = trayTab === 'walls', P = on ? allPresets() : [], nq = base.wq ? base.wq.length : 0;
  const sig = on + '|' + P.map(p => p.id + p.name + (base.sup >= presetCost(p) ? 1 : 0)).join(',') + '|' + nq; if (sig === wcSig) return; wcSig = sig;
  if (!on) { el.innerHTML = ''; return; }
  el.innerHTML = '<button class="b bi" data-a="wall"><b>Wall</b><span class="cc">10 per piece</span><small>Press and drag along the grid</small></button>' + P.map(p => { const c = presetCost(p); return '<button class="b bi' + (base.sup < c ? ' off' : '') + '" data-p="' + p.id + '"><b>' + p.name + '</b><span class="cc">' + c + ' \u00b7 ' + p.pieces.length + ' pieces</span><small>' + p.info + '</small></button>'; }).join('')
    + '<button class="b bi" data-a="save"><b>Save my walls</b><span class="cc">As a layout</span><small>Copies the walls you built</small></button>'
    + (P.length > PRESETS.length ? '<button class="b bi" data-a="clear"><b>Delete saved layouts</b><span class="cc"></span><small>Removes your saved ones</small></button>' : '')
    + (nq ? '<button class="b bi" data-a="cancel"><b>Cancel queued walls</b><span class="cc">' + nq + ' waiting</span><small>Refunds what is not started</small></button>' : '');
}
if (document.addEventListener) document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#wcards .bi'); if (!b || !base) return;
  if (b.dataset.a === 'wall') { base.armedP = null; setArm('@wall'); baseHud(); say('Press and drag across the ground to draw a wall'); return; }
  if (b.dataset.a === 'save') { saveLayout(); wcSig = ''; trayRefresh(); return; }
  if (b.dataset.a === 'clear') { try { localStorage.removeItem(LAYKEY); } catch (er) { } say('Saved layouts deleted'); wcSig = ''; trayRefresh(); return; }
  if (b.dataset.a === 'cancel') { let r = 0; for (const q of base.wq) r += BLD[q.type].cost; base.sup += r; base.wq.length = 0; say('Queued walls cancelled, ' + r + ' refunded'); wcSig = ''; trayRefresh(); baseHud(); return; }
  const p = allPresets().find(q => q.id === b.dataset.p); if (!p) return; if (!p.pieces.length) { say('That layout is empty'); return; }
  base.armedP = p; setArm('@preset'); base.armedP = p; setGhostP(cam.x, cam.z, true); baseHud();
});
function openBuild(open) {
  base.open = open; padVis(); if (!open) { const w2 = $('bWhy'); if (w2) w2.style.display = 'none'; } $('btray').style.display = open ? 'flex' : 'none'; base.grid.visible = open;
  if (!open) setArm(null);
  baseHud();
}
$('bBuild').onclick = () => { if (base) { pmode = null; $('fpanel').style.display = 'none'; openBuild(!base.open); } };
$('bTrain').onclick = () => openPanel('barracks');
$('bForge').onclick = () => openPanel('forge');
$('bAir').onclick = () => openPanel('air');
$('bCancel').onclick = () => { if (base) { if (base.armed === '@wall' && base.wpend) { base.wpend = false; setGhostW(base.gp.x, base.gp.z, true); say('Wall cancelled'); return; } setArm(null); baseHud(); } };
$('bPlace').onclick = () => { if (!base || !base.armed || !base.gp) { say('Pick a building first'); return; } if (base.armed === '@wall') { if (base.wpend) { wallCommit(); base.wpend = false; setGhostW(base.gp.x, base.gp.z, true); } else say('Press and drag across the ground to draw a wall'); baseHud(); return; } if (base.armed === '@preset') placePreset(); else placeBld(base.armed, base.gp.x, base.gp.z); setGhost(base.gp.x, base.gp.z, true); baseHud(); };
$('bDone').onclick = () => { if (base) openBuild(false); };
canvas.addEventListener('pointermove', e => { if (base && base.armed && e.pointerType === 'mouse') { const p = ground(e.clientX, e.clientY); if (p) setGhost(p.x, p.z, true); } });
// ---------------------------------------------------------------- Covenant waves: drop pods land round the base, dropships unload squads
const MAXW = 5;
function buildPhantom() {   // Covenant dropship: long purple hull, swept wings, glowing engine pods and a lit belly
  const g = new THREE.Group(), hull = mat(0x6a5a8c), dk = mat(0x3d3356), gl = glow(0xa77bff), gl2 = glow(0x6fd0ff);
  part(g, 3.0, 1.5, 9.0, hull, 0, 0, 0); part(g, 2.2, 1.0, 3.5, hull, 0, 0.25, 5.4).rotation.x = -0.2; part(g, 1.4, 0.7, 2.0, dk, 0, 0.9, 3.0);   // hull, nose, canopy
  part(g, 1.2, 0.25, 1.4, gl2, 0, 1.3, 3.0);
  for (const s of [-1, 1]) {
    const w = part(g, 6.5, 0.28, 3.2, dk, s * 4.6, 0, -0.8); w.rotation.y = s * -0.35;                       // swept wings
    const pod = grp(g, s * 7.4, 0.1, -1.8); part(pod, 1.6, 1.2, 3.6, hull, 0, 0, 0); part(pod, 1.2, 1.0, 0.3, gl, 0, 0, -1.9);   // engine pod + glow
    part(g, 0.4, 0.6, 5.0, dk, s * 1.6, -0.3, -0.5);                                                          // belly rails
  }
  part(g, 2.2, 0.15, 4.0, gl, 0, -0.85, -0.6);                                                                // lit belly
  part(g, 2.6, 1.2, 0.4, dk, 0, 0.3, -4.7);                                                                   // tail
  return g;
}
const covAir = [];
function ringFx(x, z, r, life, col) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.7, r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col || 0xb04cff, transparent: true, opacity: 0.9, depthTest: false }));
  m.position.set(x, H(x, z) + 0.4, z); m.renderOrder = 7; battle.add(m);
  fxs.push({ m, t: 0, life, r: 0, upd: (f, u) => { f.m.material.opacity = 0.35 + 0.5 * Math.abs(Math.sin(f.t * 7)); } });
}
function wavePoint(R0, R1, east) {   // a clear spot round the base
  const cp = base.cp;
  for (let k = 0; k < 20; k++) {
    const a = east ? (rnd() - 0.5) * 2.0 : rnd() * Math.PI * 2, r = R0 + rnd() * (R1 - R0), x = cp.x + Math.cos(a) * r, z = cp.z + Math.sin(a) * r;
    if (x < -HALF + 12 || x > HALF - 12 || Math.abs(z) > HALF - 12) continue;
    if (OBS.some(o => o.solid && Math.hypot(o.x - x, o.z - z) < o.r + 2.5)) continue;
    if (MAP.water && H(x, z) < MAP.water + 0.3) continue;
    return [x, z];
  }
  return [cp.x + 35, cp.z + (rnd() - 0.5) * 30];
}
function waveSquad(g) { g.ai.alert = true; g.wv = true; return g; }
function launchWave(n) {
  const pods = Math.min(6, 2 + Math.floor((n - 1) / 2)), ships = n >= 5 ? 2 : n >= 2 ? 1 : 0;
  say('WAVE ' + n + ': Covenant drop pods and dropships inbound!');
  for (let i = 0; i < pods; i++) {
    const [px, pz] = wavePoint(26, 44, false); ringFx(px, pz, 5, 5.5); base.pend++;
    timers.push({ t: 4 + i * 0.7, fn: () => {
      const pod = new THREE.Mesh(geo(1.8, 3.4, 1.8), new THREE.MeshBasicMaterial({ color: 0x9a5cff })); pod.position.set(px, 90, pz); battle.add(pod);
      fxs.push({ m: pod, t: 0, life: 1.6, r: 0, upd: (f, u) => { f.m.position.y = 90 * (1 - u * u) + 1.7; f.m.material.opacity = 1; } });
      timers.push({ t: 1.6, fn: () => {
        explode(px, pz, 4, 0xb080ff);
        for (const e of army.U.slice()) if (Math.hypot(e.x - px, e.z - pz) < 3.6) hurt(e, 45, px, pz);
        waveSquad(mixCov(px, pz, 3, n >= 3 ? 1 : 0, 'Covenant Drop Pod')); base.pend--;
      } });
    } });
  }
  for (let i = 0; i < ships; i++) {
    const [tx, tz] = wavePoint(34, 52, true); ringFx(tx, tz, 8, 7, 0xff6ad5); base.pend++;
    timers.push({ t: 3 + i * 4, fn: () => {
      const g = buildPhantom(); g.scale.setScalar(0.85); shade(g, true); battle.add(g);
      covAir.push({ g, x: HALF + 30, z: tz + (rnd() - 0.5) * 30, y: 24, tx, tz, st: 'in', t: 0, n });
    } });
  }
}
function covAirStep(dt) {
  for (let i = covAir.length - 1; i >= 0; i--) {
    const a = covAir[i]; let dx, dz, d;
    if (a.st === 'in') { dx = a.tx - a.x; dz = a.tz - a.z; d = Math.hypot(dx, dz); if (d < 2) { a.st = 'hover'; a.t = 0; } else { const m = Math.min(d, 34 * dt); a.x += dx / d * m; a.z += dz / d * m; a.hd = Math.atan2(dx, dz); a.y += (22 - a.y) * Math.min(1, dt); } }
    else if (a.st === 'hover') {
      a.t += dt; a.y += (13 - a.y) * Math.min(1, dt * 1.5);
      if (a.t > 2.2 && !a.did) {
        a.did = true; explode(a.tx, a.tz, 3, 0xb080ff);
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 14, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xc9a6ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
        beam.position.set(a.tx, H(a.tx, a.tz) + 7, a.tz); battle.add(beam); fxs.push({ m: beam, t: 0, life: 1.4, r: 0, upd: (f, u) => { f.m.material.opacity = 0.6 * (1 - u); } });
        waveSquad(mixCov(a.tx, a.tz, 5, a.n >= 4 ? 3 : 2, 'Covenant Boarding Party'));
      }
      if (a.t > 4.5) a.st = 'out';
    } else { a.x += 30 * dt; a.hd = Math.PI / 2; a.y += dt * 6; if (a.x > HALF + 45) { battle.remove(a.g); covAir.splice(i, 1); base.pend--; continue; } }
    a.g.position.set(a.x, H(a.x, a.z) + a.y + Math.sin(simT * 2 + i) * 0.3, a.z); a.g.rotation.y = a.hd === undefined ? Math.PI : a.hd;
  }
}
function waveStep(dt) {
  if (!base.skirm && base.wave < MAXW) { base.nextW -= dt; if (base.nextW <= 0) { base.wave++; base.nextW = 55; launchWave(base.wave); } }
  base.wavesDone = base.skirm || (base.wave >= MAXW && base.pend <= 0);
  base.kT -= dt;
  if (base.kT <= 0 && base.wave > 0) { base.kT = 3; if (regs.some(r => r.wv && !r.gone)) for (const b of base.blds) if (b.done && !b.dead) CKNOW.set(b.reg, { x: b.x, z: b.z, t: simT }); }   // the raiders know where the base is
  covAirStep(dt);
}
// ---------------------------------------------------------------- map objectives for the base mission: a Covenant outpost to destroy, stranded Marines to rescue
{
  const CS = { tag: 'COV', side: 'C', n: 1, sh: 0, spd: 0, turn: 1, acc2: 1, range: 0.01, dmg: 0, cd: 99, acc: 0, sp: 6, veh: true, struct: true, proj: 'plasma', spread: 0, movePen: 0 };
  DEFS.cvpost = Object.assign({ name: 'Covenant outpost', hp: 900, hr: 3.6, hh: 3.2 }, CS);
  DEFS.cvturret = Object.assign({ name: 'Plasma turret', hp: 300, hr: 1.7, hh: 2.4, tspd: 2.4, settle: 0.3 }, CS, { range: 40, dmg: 5.5, cd: 0.5, acc: 0.8, spread: 0.03, pcol: 0xb070ff });
  DEFS.cvgen = Object.assign({ name: 'Shield generator', hp: 700, hr: 2.6, hh: 4 }, CS);
  DEFS.cvpad = Object.assign({ name: 'Drop pad', hp: 900, hr: 4, hh: 1.5 }, CS);
  for (const k of ['cvpost', 'cvturret', 'cvgen', 'cvpad']) { const d = DEFS[k]; d.key = k; d.mLoss = 0; d.aimY = 1.2; }
  SUPK.cvpost = 1; SUPK.cvturret = 4; SUPK.cvgen = 40; SUPK.cvpad = 60;
}
const PUR = 0x6a5a8c, PUR2 = 0x4a3d66;
BUILD.cvpost = () => {
  const { g, ch, rig, body } = strucBase(7, PUR2);
  part(ch, 5.6, 0.7, 5.6, mat(PUR), 0, 0.5, 0); part(ch, 3.6, 1.2, 3.6, mat(PUR2), 0, 1.3, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { part(ch, 0.9, 2.4, 0.9, mat(PUR), sx * 2.9, 1.2, sz * 2.9); part(ch, 0.5, 0.5, 0.5, glow(0xa77bff), sx * 2.9, 2.6, sz * 2.9); }
  const tur = grp(ch, 0, 1.9, 0); rig.tur = tur; part(tur, 0.8, 3.2, 0.8, mat(PUR), 0, 1.6, 0); part(tur, 1.4, 0.4, 1.4, glow(0x8f5cff), 0, 3.3, 0);
  return { g, body, rig };
};
BUILD.cvgen = () => {
  const { g, ch, rig, body } = strucBase(5, PUR2);
  part(ch, 4.4, 0.8, 4.4, mat(PUR), 0, 0.5, 0); part(ch, 1.6, 4.4, 1.6, mat(PUR2), 0, 3, 0); part(ch, 0.9, 3.2, 0.9, glow(0xffc04a), 0, 3.2, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { part(ch, 0.5, 2.2, 0.5, mat(PUR), sx * 1.8, 1.7, sz * 1.8); part(ch, 0.7, 0.4, 0.7, glow(0xffc04a), sx * 1.8, 2.9, sz * 1.8); }
  const tur = grp(ch, 0, 1.9, 0); rig.tur = tur; part(tur, 1.2, 0.3, 1.2, glow(0xff9a3a), 0, 4.3, 0);
  return { g, body, rig };
};
BUILD.cvpad = () => {
  const { g, ch, rig, body } = strucBase(8, PUR2);
  part(ch, 8, 0.5, 8, mat(PUR2), 0, 0.4, 0); part(ch, 6.4, 0.2, 6.4, mat(PUR), 0, 0.75, 0); part(ch, 4.4, 0.15, 4.4, glow(0xff5a5a), 0, 0.9, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { part(ch, 0.7, 1.6, 0.7, mat(PUR), sx * 3.7, 1.1, sz * 3.7); part(ch, 0.4, 0.4, 0.4, glow(0xb070ff), sx * 3.7, 2, sz * 3.7); }
  const tur = grp(ch, 0, 1.9, 0); rig.tur = tur;
  return { g, body, rig };
};
BUILD.cvturret = () => {
  const { g, ch, rig, body } = strucBase(3, PUR2);
  part(ch, 1.6, 0.6, 1.6, mat(PUR), 0, 0.5, 0);
  const tur = grp(ch, 0, 1.2, 0); rig.tur = tur; part(tur, 1.2, 0.8, 1.2, mat(PUR), 0, 0.2, 0); part(tur, 0.7, 0.4, 0.7, glow(0x8f5cff), 0, 0.75, 0);
  const brl = grp(tur, 0, 0.2, 0.6); rig.brl = brl; part(brl, 0.3, 0.3, 1.4, mat(PUR2), 0, 0, 0.6);
  rig.muzzle = part(brl, 0.4, 0.4, 0.3, glow(0xc9a6ff), 0, 0, 1.4); rig.muzzle.visible = false;
  return { g, body, rig };
};
function flatSpot(wx, wz, h, rmax) {   // clear ground near a wanted spot
  const sv = base; base = { blds: [] };
  try {
    for (let r = 0; r <= rmax; r += 3) for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2, x = snapG(wx + Math.cos(a) * r, 2), z = snapG(wz + Math.sin(a) * r, 2);
      if (Math.abs(x) > HALF - 14 || Math.abs(z) > HALF - 14) continue; if (!spotOK(x, z, h)) return [x, z];
    }
  } finally { base = sv; }
  return [wx, wz];
}
function covCompound(ox, oz) {   // a Covenant stronghold: walls with a west gate, shield generator, drop pad (shielded while the generator lives), six plasma towers
  const SH = 15, cvs = [];
  const mkS = (k, x, z) => { const r = makeReg(k, x, z); r.struct = true; r.facing = 0; r.soldiers[0].ang = 0; cvs.push(r); return r; };
  clearForCompound(ox, oz);
  // walls: low obstacles for pathing and fire, purple blocks for looks; the west side has the gate
  const wm = mat(0x5a4d78), wm2 = mat(0x7a68a8), gate = 3.8;
  for (let side = 0; side < 4; side++) for (let t = -SH; t <= SH + 0.01; t += 2.4) {
    const x = side < 2 ? ox + (side ? SH : -SH) : ox + t, z = side < 2 ? oz + t : oz + (side === 2 ? -SH : SH);
    if (side === 0 && Math.abs(t) < gate) continue;
    OBS.push({ x, z, r: 1.45, h: 1.5 + H(x, z), solid: true, cvwall: true });
    const b = part(battle, 2.4, 3.2, 2.4, wm, x, H(x, z) + 1.4, z); part(battle, 2.5, 0.4, 2.5, wm2, x, H(x, z) + 3.2, z); void b;
  }
  navReady = false;
  const gen = mkS('cvgen', ox, oz - 6), pad = mkS('cvpad', ox + 1, oz + 7);
  for (const [dx, dz] of [[-SH + 2.5, -SH + 2.5], [SH - 2.5, -SH + 2.5], [-SH + 2.5, SH - 2.5], [SH - 2.5, SH - 2.5], [0, -SH + 2.5], [0, SH - 2.5]]) mkS('cvturret', ox + dx, oz + dz);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6aa8ff, transparent: true, opacity: 0.22, depthWrite: false })); dome.position.set(ox + 1, H(ox + 1, oz + 7), oz + 7); battle.add(dome);
  gen.shieldOf = pad; pad.gen = gen;
  return { gen, pad, cvs, dome };
}
function initTargets() {   // called from initBase
  const SH = 15, [ox, oz] = flatSpot(...(MAP.covBase || [100, -50]), SH + 2, 44), { gen, pad, cvs, dome } = covCompound(ox, oz);
  if (!base.skirm) { const guards = [mixCov(ox - 5, oz + 1, 4, 2, 'Stronghold Guard'), mixCov(ox + 6, oz - 2, 4, 1, 'Stronghold Guard')]; for (const g of guards) g.look = 0; }
  const post = pad;
  let sx = 0, sz = 0, allies = null, bes = [];
  if (!base.skirm) { [sx, sz] = flatSpot(45, 62, 4, 40);
    allies = makeReg('marine', sx, sz, Object.assign({}, DEFS.marine, { name: 'Allied Survivors', n: 5, mLoss: 26 })); allies.ally = true; allies.facing = 0;
    bes = [mixCov(sx + 24, sz - 8, 5, 2, 'Besiegers'), mixCov(sx + 10, sz + 26, 4, 1, 'Besiegers')]; for (const g of bes) g.ai.alert = true; }
  const mkM = c => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), new THREE.MeshBasicMaterial({ color: c })); battle.add(m); return m; };
  base.tg = { camp: post, gen, pad, dome, cvs, allies, bes, ox, oz, sx, sz, m1: mkM(0xff9a3a), m2: mkM(0x4aa8ff), freed: false, rt: 50, flash: 0 };
}
// ---------------------------------------------------------------- supply nodes: mines near each base and outposts / craters in between; hold one with troops to earn its income
const NODES = [], NODE_INC = 0.5;
function mkNode(name, x, z, owner, home) {
  const n = { name, x, z, owner, p: owner === 'U' ? 1 : owner === 'C' ? -1 : 0, home: !!home, inc: home ? 0.4 : NODE_INC };
  const g = new THREE.Group(); g.position.set(x, H(x, z), z);
  part(g, 3.2, 0.5, 3.2, mat(0x55524a), 0, 0.25, 0); part(g, 0.25, 6, 0.25, mat(0xcfcfcf), 0, 3.4, 0);
  n.flag = part(g, 2.0, 1.1, 0.12, new THREE.MeshLambertMaterial({ color: 0x999999 }), 1.1, 5.6, 0);
  n.ring = new THREE.Mesh(new THREE.RingGeometry(NODE_R - 0.4, NODE_R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 })); n.ring.position.y = 0.3; g.add(n.ring);
  if (!home) { n.zone = new THREE.Mesh(new THREE.RingGeometry(OUTPOST_Z - 0.4, OUTPOST_Z, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6cd0ff, transparent: true, opacity: 0.4 })); n.zone.position.y = 0.35; n.zone.visible = false; g.add(n.zone); }   // the build zone, shown while the build tray is open
  battle.add(g); n.g = g; NODES.push(n); nodeColor(n); return n;
}
const NODE_R = 12;
function nodeColor(n) { const c = n.owner === 'U' ? 0x39e08a : n.owner === 'C' ? 0xb04cff : 0xaaaaaa; n.flag.material.color.setHex(c); n.ring.material.color.setHex(c); }
const nodeInc = (side, who) => NODES.reduce((a, n) => a + (n.owner === side && (!n.home || n.for === who) ? n.inc : 0), 0);   // home mines feed only their own player; outposts feed the whole side
function nodeStep(dt) {
  if (!NODES.length) return;
  for (const n of NODES) if (n.zone) n.zone.visible = !!(base && base.open && n.owner === 'U');
  for (const n of NODES) {
    let u = 0, c = 0, rb = 0; const NR = n.r || NODE_R; for (const r of regs) { if (r.gone || r.struct || r.routing || r.aboard || !r.alive || !r.alive.length) continue; if (Math.hypot(r.x - n.x, r.z - n.z) > NR) continue; if (r.rebel) rb++; else if (r.side === 'U') u++; else c++; }
    if (n.small && rb > 0) { n.p = 0; if (n.owner) { n.owner = null; nodeColor(n); } continue; }   // rebels hold their pad until they are dead
    if (u !== c) n.p = clamp(n.p + (u > c ? 1 : -1) * dt / 10, -1, 1);
    const o = n.p > 0.99 ? 'U' : n.p < -0.99 ? 'C' : Math.abs(n.p) < 0.3 ? null : n.owner;
    if (o !== n.owner) { n.owner = o; nodeColor(n); if (n.castle && o) { say(o === 'U' ? 'The castle is yours: +' + n.inc + ' supplies/s' + (n.gift ? '' : ', and two free turrets on its towers') : 'The Covenant took the castle'); if (o === 'U' && !n.gift && base && base.wall) { n.gift = true; let k = 0; for (const m of base.wall.mounts) { if (k >= 2) break; if (m.b && !m.b.dead) continue; spawnBld('auto', m.x, m.z, true); k++; } } } else if (o === 'U' && !n.home) say(n.name + ' captured: +' + n.inc + ' supplies/s. You can build defences, a Depot and a Forward Barracks within 22 m'); else if (o === 'C' && !n.home) say('The Covenant took ' + n.name); else if (!o && n.home) say(n.name + ' lost'); }
  }
}
function smallPad(x, z, k) {   // a small supply pad guarded by rebels: humans who fight the UNSC, the Covenant and each other's enemies alike
  const [fx, fz] = flatSpot(x, z, 2.5, 14), n = mkNode('Rebel pad', fx, fz, null, false); n.small = true; n.inc = 0.5; n.r = 8; n.ring.scale.setScalar(8 / NODE_R);
  if (n.zone) { n.zone.visible = false; n.zone = null; }
  n.flag.scale.setScalar(0.7);
  for (let i = 0; i < k; i++) { const a = i * 2.4 + 0.6, r = makeReg('rebel', fx + Math.cos(a) * 4, fz + Math.sin(a) * 4); r.rebel = true; r.ai.cmd = true; r.ai.alert = true; r.homeNode = n; }
  return n;
}
function initNodes() {
  NODES.length = 0;
  const near = (pt, k, dx, dz) => flatSpot(pt[0] + dx, pt[1] + dz, 2.5, 24);
  { const cx = base.cp.x, cz = base.cp.z; for (const [dx, dz, nm] of [[-6, 34, 'Home mine 1'], [8, -36, 'Home mine 2']]) { const [x, z] = flatSpot(cx + dx, cz + dz, 2.5, 24); mkNode(nm, x, z, 'U', true).for = 'player'; } }
  for (const p of AIP) for (const [dx, dz, k] of [[0, 0, 1], [0, 0, 2]]) { const q = flatSpot(p.x - p.sx * (k === 1 ? 4 : 20), p.z + (k === 1 ? 30 : -26), 2.5, 24); mkNode(p.name.split(' ')[0] + ' mine ' + k, q[0], q[1], p.side, true).for = p; }
  void near;
  if (MAP.castleAt) { const n = mkNode('The castle', MAP.castleAt[0], MAP.castleAt[1], null, false); n.castle = true; n.inc = 2; if (n.zone) { n.zone.visible = false; n.zone = null; } }
  if (MAP.siteAt) MAP.siteAt.forEach(([fx, fz], i) => { const n = mkNode(['North-west outpost base', 'South-west outpost base'][i] || 'Forward base', fx, fz, null, false); n.site = true; if (n.zone) { n.zone.visible = false; n.zone = null; } });
  if (MAP.rebels) for (const [x, z, k] of MAP.rebels) smallPad(x, z, k);
  for (const [x, z, nm] of (MAP.nodes || [[-95, 0, 'West outpost'], [95, 0, 'East outpost'], [-60, -70, 'North-west crater'], [60, 70, 'South-east crater'], [-60, 70, 'South-west crater'], [60, -70, 'North-east crater'], [0, 0, 'The ford']])) { const [fx, fz] = flatSpot(x, z, 2.5, 14); mkNode(nm, fx, fz, null, false); }
}
// ---------------------------------------------------------------- AI players (skirmish): each one has a base, an income, a tech tier, builds squads, defends, and sends big attacks through the passes
const AIP = [];
const AI_UNITS = {   // [min tier, key, cost, weight]
  U: [[0, 'marine', 50, 4], [1, 'hog', 140, 2], [1, 'odst', 120, 2], [2, 'spartan', 70, 2], [2, 'scorpion', 260, 2], [3, 'scorpion', 260, 2], [3, 'spartan', 70, 2]],
  C: [[0, 'grunt', 55, 4], [0, 'jackal', 70, 2], [1, 'elite', 130, 3], [2, 'wraith', 230, 2], [3, 'elite', 130, 3], [3, 'wraith', 230, 2]]
};
const AI_TECH = [300, 650, 1100];
function mkStruct(type, x, z, ally) {   // a base building for an AI player (no build menu): a structure squad that blocks movement
  const reg = makeReg(type, x, z); reg.struct = true; reg.facing = 0; if (ally) reg.ally = true; reg.banner.visible = false; const s = reg.soldiers[0]; s.ang = 0; s.g.rotation.y = 0;
  const o = { x, z, r: 2.2, h: H(x, z) + 1.0, solid: true, bld: true }; OBS.push(o); reg.obs = o; navReady = false; return reg;
}
function aiPlayer(side, name, x, z, o) {
  const sx = x < 0 ? -1 : 1, p = Object.assign({ side, name, x, z, sx, sup: 80, tier: 0, inc: 0.4, units: [], q: null, mode: 'build', plan: null, lastAtk: 0, rally: { x: x - sx * 42, z: z * 0.8 }, spawn: { x: x - sx * 16, z }, structs: [], gold: 0 }, o);
  AIP.push(p); return p;
}
function aipAlive(p) { p.units = p.units.filter(r => !r.gone && r.alive && r.alive.length); return p.units; }
function aipBaseAlive(p) { return p.core && !deadReg(p.core); }
function aipSpawn(p, key) {
  const x = p.spawn.x + (rnd() - 0.5) * 6, z = p.spawn.z + (rnd() - 0.5) * 8; let r;
  if (key === 'grunt') r = mixCov(x, z, 4 + p.tier, 1 + (p.tier > 1 ? 1 : 0), 'Covenant Patrol');
  else r = makeReg(key, x, z);
  if (p.side === 'U') r.ally = true; r.ai.cmd = true; r.ai.alert = true; r.cmdr = p; p.units.push(r);
  r.order = { type: 'move', x: p.rally.x + (rnd() - 0.5) * 16, z: p.rally.z + (rnd() - 0.5) * 16 }; return r;
}
function aipTargets(p) {   // enemy bases this player could attack
  const out = [];
  for (const q of AIP) if (q.side !== p.side && aipBaseAlive(q)) out.push({ x: q.x, z: q.z, name: q.name });
  if (p.side === 'C' && base && base.cp.bld && !base.cp.bld.dead) out.push({ x: base.cp.x, z: base.cp.z, name: 'your castle' });
  return out;
}
function aipEnemies(p) { return regs.filter(r => !r.gone && r.alive && r.alive.length && (r.side !== p.side || r.rebel)); }
function aipPads(p) { return NODES.filter(n => (n.small || n.castle) && n.owner !== p.side && Math.hypot(n.x - p.x, n.z - p.z) > 1).map(n => ({ x: n.x, z: n.z, name: n.name, pad: true })); }   // small supply pads the AI can raid (rebel-held, or taken by the other side)
function aipTick(p, dt) {
  if (!aipBaseAlive(p)) { if (!p.fell) { p.fell = true; say(p.name + ' has fallen'); } return; }
  const inc = p.inc + nodeInc(p.side, p); p.sup += inc * dt; p.gold += inc * dt;
  const alive = aipAlive(p), cap = 5 + 3 * p.tier, en = aipEnemies(p);
  // cover lines in front of the base: energy barriers for the Covenant, sandbags for the UNSC ally (two short pieces with a gap to walk through); more as it techs up
  if (simT > 45 && (p.bars || 0) < Math.min(4, 1 + p.tier) && p.sup >= 110 && simT - (p.barT || 0) > 30) {
    const k = p.bars || 0, fx = p.x - p.sx * (34 + 8 * k); p.sup -= 45; p.bars = k + 1; p.barT = simT;
    for (const [a, b] of [[-10, -2.5], [2.5, 10]]) { if (p.side === 'C') makeBarrier(fx, p.z + a, fx, p.z + b); else makeSandLine(fx, p.z + a, fx, p.z + b); }
  }
  // production: one squad at a time
  if (p.q) { p.q.t -= dt; if (p.q.t <= 0) { aipSpawn(p, p.q.key); p.q = null; } }
  else if (alive.length < cap) {
    const opts = AI_UNITS[p.side].filter(u => u[0] <= p.tier && u[2] <= p.sup), tot = opts.reduce((a, u) => a + u[3], 0);
    if (opts.length) { let k = rnd() * tot, u = opts[0]; for (const c of opts) { k -= c[3]; if (k <= 0) { u = c; break; } } p.sup -= u[2]; p.q = { key: u[1], t: 8 + u[2] / 14 }; }
  }
  // tech: a new tier, and a new tower at the base
  if (p.tier < 3 && p.sup >= AI_TECH[p.tier] + 40 && alive.length >= cap * 0.6) {
    p.sup -= AI_TECH[p.tier]; p.tier++; p.inc += 0.25;
    const a = p.tier * 1.4; for (const k of [-1, 1]) { const tx = p.x - p.sx * (22 + p.tier * 3), tz = p.z + k * (14 + p.tier * 3); const st = mkStruct(p.side === 'C' ? 'cvturret' : 'auto', tx, tz, p.side === 'U'); p.structs.push(st); void a; }
    say(p.name + ' reached tier ' + (p.tier + 1));
  }
  // squads that are not on an attack simply hold the ground they stand on and fight whatever comes into range
  // attack: a big clash is built up slowly; the force marches through one of the passes
  const probe = p.side === 'C' && !p.waves && AIP.indexOf(p) === 1 && !window.__fastAI;   // one small early probe from the north-east Covenant, about 3 minutes in
  const need = probe ? 2 : 5 + 2 * p.tier + (p.waves || 0), ready = alive.filter(r => !r.routing).length;
  if (p.mode === 'build' && (probe || simT - p.lastAtk > (p.atkGap || 240)) && simT > (probe ? 180 : p.firstAtk || 420) && ready >= need) {
    const pl0 = aipPads(p), cst = pl0.find(q => q.name === 'The castle'), raid = cst && rnd() < 0.4 ? cst : pl0.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0], tg = raid && (raid === cst || rnd() < 0.5) ? raid : aipTargets(p).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[Math.floor(rnd() * 1.6)] || aipTargets(p)[0];
    if (tg) { const gap = RIDGE.gaps[Math.floor(rnd() * RIDGE.gaps.length)]; p.mode = 'attack'; p.lastAtk = simT; p.waves = (p.waves || 0) + 1; p.group = alive.slice(); p.plan = { tg, i: 0, t: 0, wps: [{ x: p.sx * 45, z: gap.z }, { x: -p.sx * 45, z: gap.z }, { x: tg.x, z: tg.z }] }; p.group.forEach(r => { r.mission = true; }); if (p.side === 'U') say(p.name + ' is attacking ' + tg.name); }
  }
  if (p.mode === 'attack' && p.plan) {
    const g = p.group.filter(r => !r.gone && r.alive && r.alive.length), pl = p.plan; pl.t += dt;
    if (g.length < 2 || (!aipTargets(p).length && !pl.tg.pad)) { p.mode = 'build'; p.plan = null; for (const r of g) r.order = { type: 'move', x: p.rally.x, z: p.rally.z }; return; }
    let cx = 0, cz = 0; for (const r of g) { cx += r.x; cz += r.z; } cx /= g.length; cz /= g.length;
    const wp = pl.wps[pl.i], near = g.filter(r => Math.hypot(r.x - wp.x, r.z - wp.z) < 18).length;
    if (pl.i < pl.wps.length - 1 && (near >= g.length * 0.6 || pl.t > 70)) { pl.i++; pl.t = 0; }
    const w = pl.wps[pl.i];
    for (const r of g) {
      if (r.routing) continue;
      let t = null, bd = 55 * 55; for (const e of en) { const d2 = (e.x - r.x) ** 2 + (e.z - r.z) ** 2; if (d2 < bd) { bd = d2; t = e; } }
      if (t) r.order = { type: 'attack', target: t }; else r.order = { type: 'move', x: w.x + (rnd() - 0.5) * 14, z: w.z + (rnd() - 0.5) * 14 };
    }
    if (pl.i === pl.wps.length - 1 && Math.hypot(cx - pl.tg.x, cz - pl.tg.z) < 20 && !en.some(e => Math.hypot(e.x - cx, e.z - cz) < 60)) { p.mode = 'build'; p.plan = null; }   // reached: base cleared
  }
}
let aipT = 0;
function aipStep(dt) { if (!AIP.length) return; for (const p of AIP) if (p.dome && p !== AIP[1]) p.dome.visible = !deadReg(p.gen) && !deadReg(p.core); aipT -= dt; if (aipT > 0) return; aipT = 1; for (const p of AIP) aipTick(p, 1); }
function initAIP() {
  AIP.length = 0; const fast = typeof window !== 'undefined' && window.__fastAI;
  // the ally: a small base of its own, north-west
  { const [ax, az] = flatSpot(...(MAP.allyBase || [-205, -150]), 8, 40), p = aiPlayer('U', 'Ally (UNSC)', ax, az, {});
    p.core = mkStruct('cp', ax, az, true); p.structs.push(p.core);
    for (const [dx, dz] of [[10, -10], [10, 10]]) p.structs.push(mkStruct('auto', ax + dx, az + dz, true));
    p.structs.push(mkStruct('barracks', ax - 8, az - 9, true), mkStruct('forge', ax - 8, az + 9, true));
    p.spawn = { x: ax + 12, z: az }; p.rally = { x: ax + 50, z: az * 0.8 }; }
  // the Covenant: the stronghold already built in the north-east, and a second one in the south-east
  { const t = base.tg, p = aiPlayer('C', 'Covenant (north-east)', t.ox, t.oz, {}); p.core = t.pad; p.gen = t.gen; p.dome = t.dome; p.spawn = { x: t.ox - 19, z: t.oz }; p.rally = { x: t.ox - 50, z: t.oz * 0.8 }; }
  { const [ox, oz] = flatSpot(...(MAP.covBase2 || [205, 150]), 17, 44), cc = covCompound(ox, oz), p = aiPlayer('C', 'Covenant (south-east)', ox, oz, {});
    p.core = cc.pad; p.gen = cc.gen; p.dome = cc.dome; p.spawn = { x: ox - 19, z: oz }; p.rally = { x: ox - 50, z: oz * 0.8 }; }
  for (const p of AIP) { p.sup = fast ? 600 : 90; if (fast) { p.firstAtk = 60; p.atkGap = 90; } }
  for (const p of AIP.filter(q => q.side === 'C')) { aipSpawn(p, 'grunt'); aipSpawn(p, 'grunt'); }
  for (const p of AIP.filter(q => q.side === 'U')) { aipSpawn(p, 'marine'); aipSpawn(p, 'marine'); }
}
const aipCovDown = () => AIP.length ? AIP.filter(p => p.side === 'C').every(p => !aipBaseAlive(p)) : false;
function targetStep(dt) {
  const t = base.tg; if (!t) return;
  const campDone = deadReg(t.camp), siegeDone = !t.allies || (t.bes.every(deadReg) && !deadReg(t.allies));
  const genDone = deadReg(t.gen), tr = genDone ? t.pad : t.gen; if (tr.soldiers[0]) { t.m1.position.set(tr.x, H(tr.x, tr.z) + 9 + Math.sin(simT * 3) * 0.5, tr.z); } t.m1.visible = !campDone; t.m1.rotation.y = simT * 2;
  t.flash = Math.max(0, t.flash - dt); t.dome.visible = !genDone && !campDone; t.dome.material.opacity = 0.2 + (t.flash > 0 ? 0.35 : 0) + Math.sin(simT * 2) * 0.03;
  if (genDone && !t.genSaid) { t.genSaid = true; say('Shield generator destroyed: the drop pad is open'); }
  if (!campDone && base.wave > 0) {   // the drop pad keeps sending squads until it is destroyed
    t.rt -= dt; if (t.rt <= 0) { t.rt = 60; const live = regs.filter(r => r.stk && !r.gone && !deadReg(r)).length;
      if (live < 3) { const g = waveSquad(mixCov(t.ox - 12, t.oz + (rnd() - 0.5) * 4, 4 + Math.min(4, base.wave), 1 + (base.wave > 3 ? 1 : 0), 'Stronghold Reinforcements')); g.stk = true; say('Covenant reinforcements leave their stronghold'); } }
  }
  if (t.allies) t.m2.visible = !siegeDone && !t.freed; else t.m2.visible = false;
  if (t.allies) t.m2.position.set(t.allies.x, H(t.allies.x, t.allies.z) + 9 + Math.sin(simT * 3) * 0.5, t.allies.z); t.m2.rotation.y = simT * 2;
  if (t.allies && siegeDone && !t.freed) { t.freed = true; t.allies.order = { type: 'move', x: base.cp.x + 14, z: base.cp.z + 6 }; say('Marines rescued: they are heading to your base'); }
  if (objs) for (const m of objs.main) { if (m.done) continue; if (m.k === 'camp' && (base.skirm ? aipCovDown() : campDone)) { m.done = true; say('Objective complete: ' + m.t); } else if (m.k === 'saved' && siegeDone) { m.done = true; say('Objective complete: ' + m.t); } }
}
// ---------------------------------------------------------------- shared battle info: each side keeps one list of enemy contacts that any of its squads reported
const CON = { U: new Map(), C: new Map() }, RADIO = 85, CON_AGE = 10; let conSay = -99;
function updateContacts() {
  for (const r of regs) if (r.side === 'C' && !r.gone && r.spotU && visAt(r.x, r.z)) {
    if (!CON.U.has(r) && simT - conSay > 4 && started && !r.struct) { conSay = simT; say('Contact reported: ' + (r.def.name || r.key)); }
    CON.U.set(r, { x: r.x, z: r.z, t: simT });
  }
  for (const [u, k] of CKNOW) if (!u.gone) CON.C.set(u, { x: k.x, z: k.z, t: k.t });
  for (const side of ['U', 'C']) for (const [r, c] of CON[side]) if (r.gone || simT - c.t > 14) CON[side].delete(r);
  for (const reg of regs) if (reg.side === 'C' && !reg.gone && !reg.routing && !reg.struct && !reg.ai.alert && sharedContact(reg, 70)) reg.ai.alert = true;   // the Covenant pass it on: a squad near a report goes on alert
}
function sharedContact(reg, rad) {   // the nearest fresh contact reported by anyone on this side, within radio range; also marks the squad alert
  let best = null, bd = (rad || RADIO) ** 2;
  for (const c of CON[reg.side].values()) { if (simT - c.t > CON_AGE) continue; const q = (c.x - reg.x) ** 2 + (c.z - reg.z) ** 2; if (q < bd) { bd = q; best = c; } }
  if (best && !(rad)) reg.alertT = simT;
  return best;
}
function step(dt) {
  if (intro) { introStep(dt); return; }
  simT += dt;
  ship.strike = Math.max(0, ship.strike - dt); ship.pod = Math.max(0, ship.pod - dt); ship.supply = Math.max(0, ship.supply - dt); ship.patrol = Math.max(0, ship.patrol - dt);
  for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
  for (const r of regs) updateReg(r, dt);
  for (const r of regs) for (const s of r.soldiers) updateSoldier(s, dt);
  autoT -= dt; if (autoSp && autoT <= 0 && !raidQuiet()) { autoT = 0.5; autoSpecials(); }
  visT -= dt; if (visT <= 0) { visT = 0.2; updateDetection(); updateVision(); updateContacts(); }
  foeRefresh(); updatePosts(); nodeStep(dt); aipStep(dt); boardStep(dt); baseStep(dt); digStep(dt); airStep(dt); limbStep(dt); updateProjs(dt); updateFx(dt); clashDir(dt); rwStep(dt); raidStep(dt); aiTick(dt); cmdStep(dt); if (tut) tutStep(dt); if (mis) misStep(dt); objStep(dt); checkEnd();
}
function updatePosts() {
  for (const q of POSTS) {
    let u = false, c = false; for (const r of regs) if ((r.fort === q || r.zone === q) && !r.gone) { if (r.side === 'U') u = true; else c = true; }
    q.occ = u && c ? 'both' : u ? 'U' : c ? 'C' : null;
  }
}

// ---------------------------------------------------------------- fog of war: unexplored ground is shadowy, explored ground is dimmed, units only show in sight
let VN = 75, VC = HALF * 2 / VN;
let visNow = new Uint8Array(VN * VN), visExp = new Uint8Array(VN * VN), visTex = null, visData = null, visT = 0, visCliffs = [], visBlk = [], visTall = false;
const SIGHT = { troop: 55, marine: 45, spartan: 50, hog: 55, scorpion: 55, falcon: 62 };
const vcell = (x, z) => { const ix = Math.floor((x + HALF) / VC), iz = Math.floor((z + HALF) / VC); return ix < 0 || iz < 0 || ix >= VN || iz >= VN ? -1 : iz * VN + ix; };
function visAt(x, z) { const c = vcell(x, z); return c >= 0 && visNow[c] === 1; }
let shroudMesh = null;
function buildShroud() {
  if (shroudMesh) scene.remove(shroudMesh);
  visCliffs = OBS.filter(o => o.cliff || o.tall);
  const data = visData = new Uint8Array(VN * VN * 4);
  visTex = new THREE.DataTexture(data, VN, VN, THREE.RGBAFormat); visTex.magFilter = THREE.LinearFilter; visTex.minFilter = THREE.LinearFilter; visTex.needsUpdate = true;
  const g = new THREE.PlaneGeometry(HALF * 2, HALF * 2, VN, VN); g.rotateX(-Math.PI / 2);
  { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, H(q.getX(i), q.getZ(i)) + 0.7); }
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: visTex, transparent: true, depthWrite: false, fog: false }));
  m.renderOrder = 5; scene.add(m); shroudMesh = m;
}
function losClear(sx, sz, tx, tz) {
  const minx = Math.min(sx, tx) - 6, maxx = Math.max(sx, tx) + 6, minz = Math.min(sz, tz) - 6, maxz = Math.max(sz, tz) + 6;
  const dx = tx - sx, dz = tz - sz, L2 = dx * dx + dz * dz || 1;
  for (const o of visBlk) {
    if (o.x < minx || o.x > maxx || o.z < minz || o.z > maxz || (visTall && o.bb)) continue;   // a watchtower sees over buildings
    if (Math.hypot(o.x - sx, o.z - sz) < o.r * 0.9 + (o.bb ? 1.5 : 0)) continue;     // standing in/at the cliff or against a building: can see out
    const t = clamp(((o.x - sx) * dx + (o.z - sz) * dz) / L2, 0, 1), ex = o.x - (sx + dx * t), ez = o.z - (sz + dz * t);
    if (ex * ex + ez * ez < o.r * o.r * (o.bb ? 1 : 0.7)) return false;
  }
  return true;
}
function updateVision() {
  visNow.fill(0);
  visBlk = visCliffs; if (base && base.blds.length) { visBlk = visCliffs.slice(); for (const b of base.blds) if (b.obs && !b.dead && b.done) for (const o of b.obs) visBlk.push(o); }   // finished buildings cast sight shadows
  const src = new Map();
  for (const s of army.U) { const c = vcell(s.x, s.z); if (c < 0) continue; const r = (SIGHT[s.reg.key] || 45) + clamp((H(s.x, s.z) - 1.5) * 2, 0, 8); if (!src.has(c) || src.get(c).r < r) src.set(c, { x: s.x, z: s.z, r, tall: s.reg.key === 'tower' }); }
  for (const q of src.values()) {
    visTall = !!q.tall;
    const i0 = Math.floor((q.x - q.r + HALF) / VC), i1 = Math.floor((q.x + q.r + HALF) / VC), j0 = Math.floor((q.z - q.r + HALF) / VC), j1 = Math.floor((q.z + q.r + HALF) / VC);
    for (let j = Math.max(0, j0); j <= Math.min(VN - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(VN - 1, i1); i++) {
      const cx = -HALF + (i + 0.5) * VC, cz = -HALF + (j + 0.5) * VC;
      if (Math.hypot(cx - q.x, cz - q.z) > q.r) continue;
      if (visNow[j * VN + i]) continue;
      if (losClear(q.x, q.z, cx, cz)) visNow[j * VN + i] = 1;
    }
  }
  const d = visData;
  for (let j = 0; j < VN; j++) for (let i = 0; i < VN; i++) {
    const c = j * VN + i; if (visNow[c]) visExp[c] = 1;
    if (d) { const o = ((VN - 1 - j) * VN + i) * 4; d[o] = 6; d[o + 1] = 9; d[o + 2] = 16; d[o + 3] = visNow[c] ? 0 : visExp[c] ? 85 : 200; }
  }
  if (visTex) visTex.needsUpdate = true;
}
function resetVision() { visExp.fill(0); visNow.fill(0); if (army) updateVision(); }

// ---------------------------------------------------------------- weapon range rings (follow the ground)
let showRange = false; const rangeRings = [], FN = 36, FK = 4, FHA = 1.0;   // Rome-style fan: 36 rays across +-57 degrees, 4 rows out from the squad
function makeRangeRing() {
  const nv = (FN + 1) * (FK + 1), pos = new Float32Array(nv * 3), idx = [], rp = new Float32Array((FN + 1) * 2 * 3), ri = [];
  for (let k = 0; k < FK; k++) for (let i = 0; i < FN; i++) { const a = k * (FN + 1) + i, b = a + 1, c = a + FN + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  for (let i = 0; i < FN; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; ri.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(), att = new THREE.BufferAttribute(pos, 3); g.setAttribute('position', att); g.setIndex(idx);
  const g2 = new THREE.BufferGeometry(), att2 = new THREE.BufferAttribute(rp, 3); g2.setAttribute('position', att2); g2.setIndex(ri);
  const fill = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x9dffb8, transparent: true, opacity: 0.16, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
  const rim = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ color: 0x9dffb8, transparent: true, opacity: 0.7, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
  for (const m of [fill, rim]) { m.renderOrder = 6; m.frustumCulled = false; battle.add(m); }
  return { m: fill, rim, pos, att, rp, att2, reach: new Float32Array(FN + 1).fill(1), rt: 0, fa: null };
}
function drawFan(rr, x, z, f, R, ghost, blocked) {
  const w = 0.45 + R * 0.006; rr.m.visible = rr.rim.visible = true;
  rr.m.material.opacity = ghost ? 0.08 : 0.16; rr.rim.material.opacity = ghost ? 0.3 : 0.7;
  for (let i = 0; i <= FN; i++) {
    const a = f + (i / FN * 2 - 1) * FHA, sa = Math.sin(a), ca = Math.cos(a), rch = R * rr.reach[i];
    for (let k = 0; k <= FK; k++) { const rad = rch * k / FK, px = x + sa * rad, pz = z + ca * rad, o = (k * (FN + 1) + i) * 3; rr.pos[o] = px; rr.pos[o + 1] = H(px, pz) + 0.3; rr.pos[o + 2] = pz; }
    for (let j = 0; j < 2; j++) { const rad = Math.max(0, rch - j * w), px = x + sa * rad, pz = z + ca * rad, o = (i * 2 + j) * 3; rr.rp[o] = px; rr.rp[o + 1] = H(px, pz) + 0.35; rr.rp[o + 2] = pz; }
  }
  rr.att.needsUpdate = true; rr.att2.needsUpdate = true;
}
function updateRange() {
  digPreview();
  const list = showRange ? (sel.length ? sel : regs.filter(r => r.side === 'U')).filter(r => !r.gone && !r.routing && !r.struct) : [];
  const ghosts = showRange ? sel.filter(r => !r.gone && r.order && r.order.type === 'move') : [];
  const n = list.length + ghosts.length;
  for (let k = 0; k < Math.max(n, rangeRings.length); k++) {
    if (k >= n) { rangeRings[k].m.visible = rangeRings[k].rim.visible = false; continue; }
    if (!rangeRings[k]) rangeRings[k] = makeRangeRing();
    const rr = rangeRings[k];
    if (k < list.length) {
      const r = list[k], R = r.def.range;
      rr.rt -= 1 / 60; if (rr.rt <= 0) {   // cover and rocks cut the fan short where shots could not pass
        rr.rt = 0.25;
        for (let i = 0; i <= FN; i++) {
          const a = r.facing + (i / FN * 2 - 1) * FHA, sa = Math.sin(a), ca = Math.cos(a); let ok = 1;
          for (let m = 1; m <= 4; m++) { const f = m / 4; if (!shotClear(r.x, r.z, r.x + sa * R * f, r.z + ca * R * f)) break; ok = f; }
          rr.reach[i] = rr.reach[i] * 0.4 + ok * 0.6;
        }
      }
      rr.fa = rr.fa === null ? r.facing : rr.fa + angDiff(rr.fa, r.facing) * 0.25;
      drawFan(rr, r.x, r.z, rr.fa, R, false);
    } else {
      const r = ghosts[k - list.length], o = r.order, dx = o.x - r.x, dz = o.z - r.z; rr.reach.fill(1);
      drawFan(rr, o.x, o.z, Math.atan2(dx, dz), r.def.range, true);   // where the squad will stand, facing the way it marches
    }
  }
}
const VF = new THREE.Frustum(), VF_M = new THREE.Matrix4(), VF_S = new THREE.Sphere();
const conMk = [];
function updateContactMarks() {
  if (typeof document === "undefined" || !THREE.CanvasTexture) return;
  let n = 0;
  for (const [r, c] of CON.U) {
    const age = simT - c.t; if (r.gone || age < 1.5 || age > 12 || (visAt(r.x, r.z) && r.spotU)) continue;   // only reports that nobody can see right now
    let m = conMk[n]; if (!m) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = 'rgba(255,170,60,0.9)'; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.fill(); x.fillStyle = '#1b1208'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 32, 34);
      m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 10; scene.add(m); conMk.push(m);
    }
    const k = clamp(cam.dist / 60, 0.8, 2.4); m.visible = true; m.position.set(c.x, H(c.x, c.z) + 4, c.z); m.quaternion.copy(camera.quaternion); m.scale.set(3 * k, 3 * k, 1); m.material.opacity = clamp(1 - (age - 6) / 6, 0.15, 1); n++;
  }
  for (let i = n; i < conMk.length; i++) conMk[i].visible = false;
}
function visuals() {
  updateRange();
  {   // shadows cover a smaller area ahead of you in third person, so they come out sharper
    const tp = VW.man, half = tp ? 40 : 70, sc = sun.shadow.camera; let sx = cam.x, sz = cam.z;
    if (tp) { sx += Math.sin(VW.hd || 0) * 18; sz += Math.cos(VW.hd || 0) * 18; }
    if (sc && sc.right !== half && sc.updateProjectionMatrix) { sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.updateProjectionMatrix(); }
    sun.target.position.set(sx, H(sx, sz), sz); sun.position.set(sx + SUNV.x, H(sx, sz) + SUNV.y, sz + SUNV.z);
  }
  if (glowTex) {
    if (!sunDisc) { sunDisc = glowMesh(false); sunDisc.renderOrder = -1; }
    sunDisc.visible = !!VW.man && sun.intensity > 0.5;
    if (sunDisc.visible) { const l = Math.hypot(SUNV.x, SUNV.y, SUNV.z) || 1; sunDisc.position.set(camera.position.x + SUNV.x / l * 480, camera.position.y + SUNV.y / l * 480, camera.position.z + SUNV.z / l * 480); sunDisc.scale.set(110, 110, 1); sunDisc.material.color.copy(sun.color); sunDisc.material.opacity = 0.95; }
  }
  for (const q of POSTS) {
    q.ring.material.color.setHex(q.occ === 'both' ? 0xffb347 : q.occ === 'U' ? 0x6bff9a : q.occ === 'C' ? 0xb04cff : 0xffffff); q.ring.material.opacity = q.occ ? 0.6 : 0.3;
  }
  // off-screen soldiers are hidden (skips their ~40 meshes in culling/render) and their pose animation is skipped
  camera.updateMatrixWorld(); VF_M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); VF.setFromProjectionMatrix(VF_M);
  for (const arr of [army.U, army.C]) for (const s of arr) {
    if (s.dead) continue;
    VF_S.center.set(s.x, H(s.x, s.z) + 1.5, s.z); VF_S.radius = s.reg.struct ? 24 : s.def.veh ? 16 : 12;
    s.off = !VF.intersectsSphere(VF_S);
    if (s.off) s.g.visible = false; else if (arr === army.U) s.g.visible = !(s.reg.aboard || s.reg.inHog || s.onVeh === 'ride');
  }
  for (const s of army.C) if (!s.off && !s.dead) s.g.visible = !!deploy || (visAt(s.x, s.z) && s.reg.spotU);
  for (const p of projs) if (p.wait <= 0) p.mesh.visible = visAt(p.x, p.z) || visAt(p.ox, p.oz);
  for (const r of regs) {
    if (!r.pinM) { r.pinM = new THREE.Mesh(geo(1.3, 1.3, 1.3), new THREE.MeshBasicMaterial({ color: 0xff9a3a })); battle.add(r.pinM); }
    r.pinM.visible = !r.struct && !r.gone && !r.routing && r.supp > 6 && (r.side === 'U' || (visAt(r.x, r.z) && r.spotU)); r.pinM.position.set(r.x, H(r.x, r.z) + 11, r.z); r.pinM.rotation.y = simT * 4; r.pinM.rotation.x = 0.6;
    r.banner.visible = !(r.cmdr && VW.vb > 0.3) && !r.struct && !r.bgun && !r.gone && !r.aboard && (r.side === 'U' || !!deploy || (visAt(r.x, r.z) && r.spotU)); r.banner.position.set(r.x, H(r.x, r.z), r.z); r.flagG.rotation.y = cam.yaw;
    if (r.cmdr) { if (!r.cmM) { r.cmM = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.9, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.9 })); battle.add(r.cmM); } r.cmM.visible = !r.gone && VW.vb < 0.5; r.cmM.position.set(r.x, H(r.x, r.z) + 0.25, r.z); r.cmM.rotation.y = simT * 1.5; }
    const on = sel.includes(r); r.ring.visible = on && !r.gone; r.ring.position.x = r.x; r.ring.position.z = r.z; r.ring.position.y = H(r.x, r.z) + 0.15;
    let m = false;
    if (on && r.order) {
      if (r.order.type === 'move') { r.mark.position.set(r.order.x, 0.2 + H(r.order.x, r.order.z), r.order.z); r.mark.material.color.setHex(0xffffff); m = true; }
      else if (!r.order.target.gone) { r.mark.position.set(r.order.target.x, 0.2 + H(r.order.target.x, r.order.target.z), r.order.target.z); r.mark.material.color.setHex(0xff4040); m = true; }
    }
    r.mark.visible = m;
  }
  ordQueueMarks(); updateBars(); updateContactMarks();
}

// ---------------------------------------------------------------- per-soldier health bars (instanced billboards)
const HB_MAX = 900; let hbM = null, hbD = null;
function updateBars() {
  if (!hbM) {
    const mk = ro => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), HB_MAX); m.frustumCulled = false; m.renderOrder = ro; if (m.setColorAt) m.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(m); return m; };   // colour buffer made at full size now: made later it would take the current (possibly 0) count and every bar would stay white
    hbM = { bg: mk(7), hp: mk(8), sh: mk(9) }; hbD = new THREE.Object3D(); hbD.rotation.order = 'YXZ';
  }
  if (!hbM.bg.setColorAt) return;
  const tp = VW.man && !!camera.quaternion, cr = tp ? new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion) : null; let k = clamp(cam.dist / 60, 0.8, 2.4); const rx = tp ? cr.x : Math.cos(cam.yaw), rz = tp ? cr.z : -Math.sin(cam.yaw), col = new THREE.Color(); let nb = 0, nh = 0, ns = 0;
  const put = (m, i, x, y, z, w, h, c) => { hbD.position.set(x, y, z); if (tp) hbD.quaternion.copy(camera.quaternion); else hbD.rotation.set(-cam.pitch, cam.yaw, 0); hbD.scale.set(w, h, 1); hbD.updateMatrix(); m.setMatrixAt(i, hbD.matrix); col.setHex(c); m.setColorAt(i, col); };
  for (const arr of [army.U, army.C]) for (const q of arr) {
    if (q.dead || !q.g.visible || nb >= HB_MAX - 1 || ns >= HB_MAX - 1 || (VW.man && q.reg.cmdr)) continue;   // your own bars are on screen instead
    if (tp) { if (q.reg.side === 'U' && q.hp >= q.def.hp) continue; k = clamp(Math.hypot(q.x - camera.position.x, q.z - camera.position.z) / 45, 0.3, 0.9); }   // over the shoulder: small bars, and only for your own when they're hurt
    const d = q.def, w = (d.veh ? 3.4 : 1.4 * (d.scale || 1)) * k, y = H(q.x, q.z) + (d.veh ? 3.6 : 2.5 * (d.scale || 1)) + 0.15 * k, f = clamp(q.hp / d.hp, 0, 1);
    put(hbM.bg, nb++, q.x, y, q.z, w + 0.12 * k, 0.26 * k, 0x0b0f12);
    const fw = Math.max(0.001, w * f), off = -(w - fw) / 2;
    put(hbM.hp, nh++, q.x + rx * off, y + 0.001, q.z + rz * off, fw, 0.18 * k, f < 0.35 ? 0xff5a7a : f < 0.65 ? 0xffb347 : (q.reg.allied ? 0x5ab4ff : q.reg.side === 'U' ? 0x6bff9a : 0xc070ff));
    if (q.maxSh > 0 && q.sh > 0) { const sw = Math.max(0.001, w * clamp(q.sh / q.maxSh, 0, 1)); put(hbM.sh, ns++, q.x + rx * (-(w - sw) / 2), y + 0.3 * k, q.z + rz * (-(w - sw) / 2), sw, 0.1 * k, 0x4fd0ff); }
  }
  if (base) for (const b of base.blds) {   // building progress: blue while it goes up, amber while it trains
    if (b.dead || nb >= HB_MAX - 1 || ns >= HB_MAX - 1) continue; const s0 = b.reg.soldiers[0]; if (!s0 || !s0.g.visible) continue;
    const f = !b.done ? b.t / b.T : (b.q && b.q.length ? b.q[0].t / TRAIN[b.q[0].k].t : -1); if (f < 0) continue;
    const w = 3.4 * k, y = H(b.x, b.z) + 3.6 + 0.55 * k, fw = Math.max(0.001, w * clamp(f, 0, 1)), off = -(w - fw) / 2;
    put(hbM.bg, nb++, b.x, y, b.z, w + 0.12 * k, 0.24 * k, 0x0b0f12); put(hbM.sh, ns++, b.x + rx * off, y + 0.001, b.z + rz * off, fw, 0.16 * k, b.done ? 0xffc04a : 0x4fd0ff);
  }
  hbM.bg.count = nb; hbM.hp.count = nh; hbM.sh.count = ns;
  for (const m of [hbM.bg, hbM.hp, hbM.sh]) { if (m.instanceMatrix) m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}

// ---------------------------------------------------------------- HUD
function buildCards() {
  const c = $('cards'); c.innerHTML = '';
  for (const r of regs) {
    if (r.side !== 'U' || r.ally) continue;
    const el = document.createElement('div'); el.className = 'card';
    const ik = { marine: '#35c77a', spartan: '#e0a030', hog: '#8aa0ff', scorpion: '#8aa0ff', falcon: '#8aa0ff', odst: '#6cd0ff' }[r.key] || '#35c77a';
    el.innerHTML = '<b><span class="ic" style="background:' + ik + '">' + r.def.name[0] + '</span>' + r.def.name + '<span class="n"></span></b><div class="bar hp"><i></i></div><div class="bar mo"><i></i></div><em></em>';
    el.onclick = () => { const nw = performance.now(); if (nw - (r._ct || 0) < 350 && !r.struct) { r._ct = 0; select(regs.filter(q => q.side === 'U' && !q.ally && q.key === r.key)); say('All ' + r.def.name + ' selected'); return; } r._ct = nw; if (r.aboard && r.inHog) { select([r.inHog]); return; } if (sel.length === 1 && sel[0] === r) { select([]); say('Deselected'); } else select([r]); };
    c.appendChild(el); r.card = el;
  }
}
const mmC = $('mm'); let mmBg = null, mmKey = null;
function mmPos(x, z) { return [(x + HALF) / (2 * HALF) * 264, (z + HALF) / (2 * HALF) * 264]; }
function drawMini() {
  if (!mmC || !mmC.getContext) return; const g = mmC.getContext('2d'); if (!g) return;
  if (mmKey !== curMap) {   // ground shading, drawn once per map
    mmKey = curMap; const b = document.createElement('canvas'); b.width = b.height = 264; const bg = b.getContext('2d'), N = 66, cs = 264 / N;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -HALF + (i + 0.5) / N * 2 * HALF, z = -HALF + (j + 0.5) / N * 2 * HALF, hh = H(x, z), w = MAP.water && hh < MAP.water;
      const v = clamp(Math.round(40 + (hh + 1) * 11), 30, 130); bg.fillStyle = w ? 'rgb(40,90,120)' : MAP.gray > 0.5 ? 'rgb(' + (v + 25) + ',' + (v + 18) + ',' + v + ')' : 'rgb(' + (v - 8) + ',' + (v + 28) + ',' + (v - 14) + ')'; bg.fillRect(i * cs, j * cs, cs + 0.5, cs + 0.5);
    }
    bg.fillStyle = '#6a5a3c'; for (const o of OBS) if (o.cliff || (o.solid && !o.tree && !o.water && o.r > 1.2 && o.h - H(o.x, o.z) > 1.5)) { const p = mmPos(o.x, o.z); bg.fillRect(p[0] - 2, p[1] - 2, 4, 4); }
    mmBg = b;
  }
  g.drawImage(mmBg, 0, 0);
  for (const q of POSTS) { const p = mmPos(q.x, q.z); g.fillStyle = q.occ === 'both' ? '#ffb347' : q.occ === 'U' ? '#6bff9a' : q.occ === 'C' ? '#b04cff' : '#ffffffcc'; g.fillRect(p[0] - 3, p[1] - 3, 6, 6); }
  if (base && base.tg) { const t = base.tg; for (const [x, z, c, on] of [[t.ox, t.oz, '#ff9a3a', !deadReg(t.camp)], [t.allies ? t.allies.x : 0, t.allies ? t.allies.z : 0, '#4aa8ff', !!t.allies && !t.freed && !deadReg(t.allies)]]) if (on) { const q = mmPos(x, z); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], 8, 0, 7); g.stroke(); } }
  for (const n of NODES) { const p = mmPos(n.x, n.z); g.fillStyle = n.owner === 'U' ? '#39e08a' : n.owner === 'C' ? '#b04cff' : '#d8d8d8'; g.beginPath(); g.moveTo(p[0], p[1] - 5); g.lineTo(p[0] + 5, p[1]); g.lineTo(p[0], p[1] + 5); g.lineTo(p[0] - 5, p[1]); g.closePath(); g.fill(); }
  for (const r of regs) {
    if (r.gone) continue; if (r.side === 'C' && !(visAt(r.x, r.z) && r.spotU)) continue;
    const p = mmPos(r.x, r.z), sz = r.struct ? (WALLT[r.def.key] ? 3 : 9) : r.def.veh ? 8 : 6; g.fillStyle = r.struct ? '#e6ff8a' : r.allied ? '#4aa8ff' : r.side === 'U' ? '#35e08a' : '#c070ff'; g.fillRect(p[0] - sz / 2, p[1] - sz / 2, sz, sz);
    if (sel.includes(r)) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(p[0] - sz / 2 - 2, p[1] - sz / 2 - 2, sz + 4, sz + 4); }
  }
  const c = mmPos(cam.x, cam.z), w = cam.dist * 0.95 / (2 * HALF) * 264, hh = w * 0.7, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; g.beginPath();
  [[-w, -hh], [w, -hh], [w, hh], [-w, hh]].forEach((q, i) => { const x = c[0] + q[0] * cy + q[1] * sy, y = c[1] - q[0] * sy + q[1] * cy; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.stroke();
}
if (mmC && mmC.addEventListener) mmC.addEventListener('pointerdown', e => { const r = mmC.getBoundingClientRect(); cam.x = clamp(((e.clientX - r.left) / r.width * 2 - 1) * HALF, -HALF, HALF); cam.z = clamp(((e.clientY - r.top) / r.height * 2 - 1) * HALF, -HALF, HALF); e.stopPropagation(); });
let hudT = 0;
function hudTick(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = 0.2;
  $('nu').textContent = 'UNSC ' + army.U.filter(q => !q.reg.struct).length + (rw ? ' (+' + rwLeft('U') + ')' : ''); baseHud(); $('nc').textContent = (!adm.on && camp.site && camp.site.foe === 'R' ? 'REBELS ' : 'COV ') + army.C.filter(q => !q.reg.rebel).length; if (rw) $('nc').textContent += ' (+' + rwLeft('C') + ')';
  for (const r of regs) {
    if (!r.card) continue;
    const el = r.card, n = r.soldiers.filter(s => !s.dead).length;
    let hp = 0, mh = 0; for (const q of r.soldiers) { mh += q.def.hp; if (!q.dead) hp += q.hp; } hp /= mh;
    el.className = 'card' + (sel.includes(r) ? ' sel' : '') + (!r.routing && !r.gone && n > 0 && hp < 0.5 ? ' hurt' : '') + (r.gone || n === 0 ? ' dead' : '') + (r.routing ? ' rout' : '') + (!r.routing && !r.gone && r.supp > 6 ? ' pin' : '');
    el.querySelector('.n').textContent = n + '/' + r.def.n + (r.rank ? ' ' + '\u25b2'.repeat(r.rank) : '');
    const hb = el.querySelector('.hp i'), mb = el.querySelector('.mo i');
    hb.style.width = clamp(hp * 100, 0, 100) + '%'; hb.style.background = hp < 0.35 ? '#ff5a7a' : hp < 0.6 ? '#ffb347' : '#6bff9a';
    mb.style.width = clamp(r.morale, 0, 100) + '%'; mb.style.background = r.morale < 30 ? '#ff5a7a' : '#4fd0ff';
    el.querySelector('em').textContent = r.cmdr && r.cmDown && !r.cmOut ? 'DOWN ' + Math.max(0, Math.ceil(r.cmT)) + 's' : r.routing ? 'ROUTING' : r.gone ? 'lost' : (r.hold ? 'HOLD ' : '') + (r.q && r.q.length ? 'Q' + r.q.length + ' ' : '') + (r.order && r.order.am ? 'A-MOVE ' : '') + (r.supp > 6 ? 'PINNED ' : '') + (r.fort ? 'FORT ' : '') + (r.def.ab ? (r.abCd > 0 ? r.def.abName + ' ' + Math.ceil(r.abCd) + 's' : r.def.abName + ' ready') : 'Morale');
  }
  refreshButtons(); drawMini();
}
function refreshButtons() {
  ordUI();
  $('fl').textContent = sel[0] && sel[0].wide ? 'Wide' : 'Tight';
  const rs = sel.filter(r => r.def.ab);
  const ready = rs.filter(r => r.abCd <= 0);
  $('al').textContent = !rs.length ? '-' : ready.length ? rs[0].def.abName : Math.ceil(Math.min(...rs.map(r => r.abCd))) + 's';
  $('bAb').classList.toggle('on', armed); $('bFollow').classList.toggle('on', armedFollow); { const hv = sel.some(q => q.def.veh); $('gPatrol').style.display = hv ? '' : 'none'; $('bPatrol').classList.toggle('on', patrolMode || sel.some(q => q.patrol)); $('pl').textContent = patrolMode ? (patrolPts.length >= 2 ? 'Start (' + patrolPts.length + ')' : 'Tap points ' + patrolPts.length) : sel.some(q => q.patrol) ? 'Stop' : 'Loop'; }  $('bDig').classList.toggle('on', !!armedDig); $('dg').textContent = armedDig === 2 ? 'Tap end' : armedDig ? 'Tap start' : sel.some(q => q.dig) ? 'Building' : 'Cover'; $('fol').textContent = sel.some(q => q.follow) ? 'Stop' : armedFollow ? 'Tap squad' : 'Attach';
  { const cg = sel.some(q => q.cargo); $('gUnload').style.display = cg ? '' : 'none'; }
  { const sp = sel.filter(q => q.key === 'spartan'); $('gBoard').style.display = sp.length ? '' : 'none'; $('bBoard').classList.toggle('on', armedBoard);
    $('bl').textContent = sp.some(q => q.board) ? 'working' : sp.every(q => q.boardCd > 0) && sp.length ? Math.ceil(Math.min(...sp.map(q => q.boardCd))) + 's' : 'ready'; }
  $('bRange').classList.toggle('on', showRange);
  $('bAuto').classList.toggle('on', autoSp); $('bAuto').querySelector('small').textContent = autoSp ? 'On' : 'Off';
  $('bPause').classList.toggle('on', paused && started);
  $('bPause').textContent = paused ? 'Resume' : 'Pause';
  document.querySelectorAll('#spd .sp').forEach(b => b.classList.toggle('on', +b.dataset.s === speed));
  if (ship) for (const n in SHIP) {
    const b = $('s_' + n), c = ship[n], none = n === 'pod' && ship.pods <= 0;
    b.classList.toggle('on', armedShip === n); b.classList.toggle('off', none); b.style.setProperty && b.style.setProperty('--p', c > 0 ? Math.round(100 * (1 - c / SHIP[n].cd)) : 0);
    b.querySelector('small').textContent = none ? 'none left' : c > 0 ? Math.ceil(c) + 's' : n === 'pod' ? ship.pods + ' left' : 'ready';
  }
}
$('bAll').onclick = () => select(regs.filter(r => r.side === 'U'));
$('bForm').onclick = toggleForm;
$('bAb').onclick = abilityBtn; $('bFollow').onclick = followBtn; $('bBoard').onclick = boardBtn; $('bUnload').onclick = unloadBtn; $('bDig').onclick = digBtn;
$('bPause').onclick = () => { if (started && !over) { paused = !paused; refreshButtons(); if (paused) pmOpen('battle'); else { const el = $('pmenu'); if (el) el.style.display = 'none'; } } };
document.querySelectorAll('#spd .sp').forEach(b => { b.onclick = () => { speed = +b.dataset.s; refreshButtons(); }; });
$('bRange').onclick = () => { showRange = !showRange; refreshButtons(); };
$('bPatrol').onclick = patrolBtn;
$('bAuto').onclick = () => { autoSp = !autoSp; refreshButtons(); };
for (const n in SHIP) $('s_' + n).onclick = () => armShip(n);
let rotDir = 1;
if ($('bView')) $('bView').onclick = cycleView;
if ($('fpRun')) { const rb = $('fpRun'); rb.addEventListener('pointerdown', e => { VW.spr = true; e.stopPropagation(); e.preventDefault(); }); const ru = () => { VW.spr = false; }; rb.addEventListener('pointerup', ru); rb.addEventListener('pointerleave', ru); rb.addEventListener('pointercancel', ru); }
if ($('fpFire')) { const fb = $('fpFire'); fb.addEventListener('pointerdown', e => { VW.tfire = true; e.stopPropagation(); e.preventDefault(); }); const up = () => { VW.tfire = false; }; fb.addEventListener('pointerup', up); fb.addEventListener('pointerleave', up); fb.addEventListener('pointercancel', up); }
$('bRot').onclick = e => { const r = $('bRot').getBoundingClientRect(); rotDir = (e.clientY - r.top) > r.height / 2 ? 1 : -1; cam.yaw += rotDir * 0.5; };

const SYS = {
  strike: 'Marks a spot, then a MAC round hits it 2.5s later. Big damage to enemies in the blast.',
  pod: 'Four pods drop a fresh 6-man Marine squad. Three uses per mission.',
  patrol: 'A Pelican circles the marked area for 30s, gunning down and rocketing any enemy in range.',
  supply: 'Refills shields, heals a little and lifts morale for friendly regiments nearby.'
};

function hubStats() {
  const h2 = $('hubTitle'); if (h2) h2.textContent = SHIPS[Math.min(save.tier, SHIPS.length - 1)];
  const rk = rankOf(save.xp), pct = rk.to > rk.from ? clamp((save.xp - rk.from) / (rk.to - rk.from), 0, 1) * 100 : 100;
  $('hubStat').innerHTML = '<b>' + rk.name + '</b> &nbsp; ' + save.xp + ' XP &nbsp; <span style="color:#ffd9a0">' + save.credits + ' cr</span><div class="bar" style="width:140px;margin:3px 0 0 auto"><i style="width:' + pct + '%"></i></div>';
}
function renderMissions() {
  $('missionList').innerHTML = MISSIONS.filter(m => !m.hide).map(m => {   // the old missions stay in the code but are hidden: one map for now
    const lock = !m.soon && !unlocked(m), off = m.soon || lock;
    return '<div class="mis' + (off ? ' soon' : '') + '"><b>' + m.name + (save.done[m.id] ? ' <span style="color:#6bff9a">&#10003;</span>' + (OBJ[m.id] ? ' <span style="color:#ffd24a;letter-spacing:2px">' + '&#9733;'.repeat((save.stars || {})[m.id] || 1) + '<span style="opacity:.3">' + '&#9733;'.repeat(3 - ((save.stars || {})[m.id] || 1)) + '</span></span>' : '') : '') + '</b><span>' + m.desc + '</span>' +
      (m.soon ? '<em>Coming soon</em>' : lock ? '<em>Locked: finish ' + MISSIONS.find(x => x.id === m.req).name + ' first</em>' : '<em>Reward: ' + m.xp + ' XP, ' + m.cr + ' credits</em><button class="b" data-m="' + m.id + '">' + (m.btn || 'Plan mission') + '</button>') + '</div>';
  }).join('');
  $('missionList').querySelectorAll('button[data-m]').forEach(b => { b.onclick = () => showLoadout(b.dataset.m); });
  $('warFill').style.width = clamp(save.war, 0, 100) + '%'; $('warTxt').textContent = Math.round(save.war) + '%';
}
function showLoadout(mid) {
  LO.mission = mid; if (mid === 'drop') { startMission(); return; } showTab('scrLoad'); renderLoadout();
}
function renderLoadout() {
  const sq = $('ldSquads'), sp = $('ldSupport');
  sq.innerHTML = SQUADS.map(q => '<button class="chip' + (LO.squads.includes(q.id) && owned(q) ? ' on' : '') + '" data-q="' + q.id + '"' + (owned(q) && (LO.squads.includes(q.id) || popUsed() + popCost(q) <= popCap()) ? '' : ' disabled style="opacity:.45"') + '><b>' + q.name + '</b><small>' + (owned(q) ? (q.roles ? q.roles.length : DEFS[q.key].n) + ' ' + (DEFS[q.key].veh ? 'vehicle' : 'soldiers') + ' | pop ' + popCost(q) : q.req ? 'Locked: rank ' + RANKS[q.req][1] : 'Locked: buy in Armory') + '</small></button>').join('');
  sp.innerHTML = Object.keys(SHIP).map(n => '<button class="chip' + (LO.sup.includes(n) ? ' on' : '') + '" data-s="' + n + '"><b>' + SHIP[n].name + '</b><small>' + SYS[n] + '</small></button>').join('');
  LO.squads = LO.squads.filter(id => { const q = SQUADS.find(x => x.id === id); return q && owned(q); }); $('ldSqCnt').textContent = LO.squads.length + '/' + squadCap() + ' squads  |  Population ' + popUsed() + '/' + popCap(); $('ldSpCnt').textContent = LO.sup.length + '/' + supCap();
  sq.querySelectorAll('.chip').forEach(b => { b.onclick = () => {
    const i = LO.squads.indexOf(b.dataset.q); if (i >= 0) LO.squads.splice(i, 1); else if (LO.squads.length < squadCap()) LO.squads.push(b.dataset.q); renderLoadout(); }; });
  sp.querySelectorAll('.chip').forEach(b => { b.onclick = () => {
    const i = LO.sup.indexOf(b.dataset.s); if (i >= 0) LO.sup.splice(i, 1); else if (LO.sup.length < supCap()) LO.sup.push(b.dataset.s); renderLoadout(); }; });
  const ok = LO.squads.length > 0 && popUsed() <= popCap(); $('deploy').disabled = !ok; $('deploy').style.opacity = ok ? 1 : 0.5;
}

// ---------------------------------------------------------------- ship hub: cutaway ship, hangar roster, war room
function renderShipHub() {
  const t = Math.min(save.tier, 3), k = [0.55, 0.78, 0.92, 1][t], x0 = 340 - 310 * k, x1 = 340 + 310 * k, hy = 60 - t * 8, hh = 150 + t * 16, rw = (x1 - x0 - 140) / 4;
  const rooms = [['scrMap', 'Bridge', 'Missions', '#4fd0ff', 0], ['scrArm', 'Armory', 'Upgrades, units', '#ffb347', 0], ['scrRoster', 'Hangar', 'Your squads', '#6bff9a', 0], ['scrWar', 'War room', 'War effort', '#b04cff', t < 1]];
  let g = '<path d="M' + x0 + ' ' + (hy + hh / 2) + ' L' + (x0 + 70) + ' ' + hy + ' L' + (x1 - 60) + ' ' + hy + ' L' + x1 + ' ' + (hy + hh * 0.35) + ' L' + x1 + ' ' + (hy + hh * 0.65) + ' L' + (x1 - 60) + ' ' + (hy + hh) + ' L' + (x0 + 70) + ' ' + (hy + hh) + ' Z" fill="#14232b" stroke="#4fd0ff" stroke-width="1.5"/>';
  for (let i = 0; i < t; i++) g += '<rect x="' + (x0 + 30 + i * 22) + '" y="' + (hy - 10) + '" width="12" height="10" fill="#2b5666"/><rect x="' + (x1 - 120 - i * 22) + '" y="' + (hy + hh) + '" width="12" height="10" fill="#2b5666"/>';
  g += '<rect x="' + (x0 - 18) + '" y="' + (hy + hh / 2 - 14) + '" width="18" height="28" rx="4" fill="#ffb347" opacity=".75"/>';
  rooms.forEach((r, i) => {
    const rx = x0 + 62 + i * rw, ry = hy + 24, rh = hh - 48, lock = r[4];
    g += '<g ' + (lock ? '' : 'data-go="' + r[0] + '"') + '><rect class="rm" x="' + rx + '" y="' + ry + '" width="' + (rw - 8) + '" height="' + rh + '" rx="6" fill="#0b1a22" stroke="' + (lock ? '#2b5666' : r[3]) + '"' + (lock ? ' stroke-dasharray="4 4"' : ' stroke-width="1.5"') + '/>' +
      '<text x="' + (rx + (rw - 8) / 2) + '" y="' + (ry + rh / 2 - 2) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + (lock ? '#7fa5b5' : '#d8f3ff') + '">' + r[1] + '</text>' +
      '<text x="' + (rx + (rw - 8) / 2) + '" y="' + (ry + rh / 2 + 16) + '" text-anchor="middle" font-size="10" fill="#8fb5c4">' + (lock ? 'Needs your first ship' : r[2]) + '</text></g>';
  });
  $('shipView').innerHTML = '<svg viewBox="0 0 680 ' + (hy + hh + 26) + '" role="img"><title>Your ship</title>' + g + '</svg>';
  $('shipView').querySelectorAll('[data-go]').forEach(e => { e.onclick = () => showTab(e.dataset.go); });
  const nx = save.tier < 2 ? 'Next refit: Cruiser, in the Armory (600 cr, rank 2)' : save.tier < 3 ? 'Next refit: Battlecruiser, in the Armory (1200 cr, rank 3)' : 'Your ship is fully refitted.';
  $('shipNext').textContent = SHIPS[Math.min(save.tier, SHIPS.length - 1)] + '. ' + nx;
}
let edSq = null, edSlot = null;
const ROLE_COL = { marine: '#35c77a', medic: '#eeeeee', flamer: '#ff7a3a', sniper: '#6cd0ff' };
const dpsOf = d => d.dmg / (d.cd * (d.burst ? (d.burst - (d.burst - 1) * 0.4) / d.burst : 1));
function renderRoster() {
  const root = $('rosterList'), inf = save.squads.filter(q => q.kind === 'inf'), rk = rankOf(save.xp).i;
  if (!edSq || !save.squads.some(q => q.id === edSq)) edSq = inf[0].id;
  const q = save.squads.find(x => x.id === edSq);
  const left = save.squads.map(x => '<button class="chip' + (x.id === edSq ? ' on' : '') + '" data-sq="' + x.id + '"><b>' + x.name + '</b><small>' + (x.kind === 'hog' ? '2 Warthogs' : x.roles.length + ' ' + ROLES.find(z => z[0] === x.roles[0])[1].toLowerCase() + 's') + '</small></button>').join('') +
    (inf.length < squadSlots() ? '<button class="chip" id="newSq"><b>+ New squad</b><small>Slot unlocked</small></button>' : '<div class="slot"><b>Next squad slot</b><br>' + (rk < 5 ? RANKS[rk + 1][1] : 'All unlocked') + '</div>') +
    '<div style="font-size:11px;opacity:.65;margin:8px 2px 2px;letter-spacing:.1em">SPECIAL SQUADS</div>' + SPECIAL.map(x => '<div class="slot" style="padding:8px;text-align:left;' + (owned(x) ? 'opacity:1;border-style:solid' : '') + '"><b>' + x.name + '</b><br>' + (owned(x) ? 'In your hangar' : x.req ? 'Rank ' + RANKS[x.req][1] : 'Buy in Armory') + '</div>').join('');
  let mid = '', right = '';
  if (q.kind === 'hog') mid = '<h3>' + q.name + '</h3><div class="rcard"><div class="ic" style="background:#8aa0ff">W</div><div><b>2 Warthogs</b><small>Fast chaingun jeeps. Their parts can be customised in a later update.</small></div></div>';
  else {
    const ds = effRoles(q).map(r => upgraded(DEFS[r])), hp = ds.reduce((a, d) => a + d.hp + (d.sh || 0), 0), dps = ds.reduce((a, d) => a + dpsOf(d), 0), rng = Math.max(...ds.map(d => d.range)), heal = ds.reduce((a, d) => a + (d.heal || 0), 0);
    mid = '<h3>' + q.name + '</h3><p style="margin:0 0 8px;font-size:12px;opacity:.8">Every soldier in a squad has the same role. Pick the role on the right. A Rifleman squad can add one Medic with the Field medic upgrade.</p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' +
      q.roles.map((r, i) => '<div class="slotb" style="display:flex;align-items:center;justify-content:center;text-align:center;min-height:56px;background:' + ROLE_COL[r] + '">' + ROLES.find(x => x[0] === r)[1] + '</div>').join('') + '</div>' +
      '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="b" id="rmSol"' + (q.roles.length <= 2 ? ' disabled style="opacity:.45"' : '') + '>- Soldier</button><button class="b" id="addSol"' + (q.roles.length >= squadMax() ? ' disabled style="opacity:.45"' : '') + '>+ Soldier</button><span style="font-size:12px;opacity:.8">' + q.roles.length + ' soldiers (2 to ' + squadMax() + ' at your rank) &middot; population ' + q.roles.length + '</span></div>' +
      (q.roles[0] === 'marine' ? '<div style="margin-top:10px">' + ((save.up.field || 0) ? '<button class="b" id="medTog"' + (q.roles.length < 3 ? ' disabled style="opacity:.45"' : '') + '>' + (q.med ? 'Remove field medic' : 'Add a field medic (replaces one Rifleman)') + '</button>' : '<small style="opacity:.7">Buy "Field medic" in the Armory to add one Medic to a Rifleman squad.</small>') + '</div>' : '') +
      (q.roles[0] === 'marine' ? treeHTML(q) : '') + '<div style="margin-top:12px;font-size:13px;line-height:1.7"><b>Squad stats</b><br>Health ' + Math.round(hp) + ' &nbsp; Damage per second ' + Math.round(dps) + '<br>Best range ' + rng + (heal ? ' &nbsp; Heals ' + heal + ' hp/s' : '') + '</div>';
    right = '<h3>Squad role</h3>' + ROLES.map(r => { const ok = rk >= r[3]; return '<button class="chip' + (q.roles[0] === r[0] ? ' on' : '') + '" data-role="' + r[0] + '"' + (ok ? '' : ' disabled style="opacity:.45"') + '><b>' + r[1] + '</b><small>' + (ok ? r[2] : 'Unlocks at ' + RANKS[r[3]][1]) + '</small></button>'; }).join('') + '<p style="font-size:11px;opacity:.7;margin:6px 0 0">Upgrades from the Armory are included in the stats.</p>';
  }
  root.innerHTML = '<div class="ed"><div class="edl">' + left + '</div><div class="edm">' + mid + '</div><div class="edr">' + right + '</div></div>';
  root.querySelectorAll('[data-sq]').forEach(e => { e.onclick = () => { edSq = e.dataset.sq; edSlot = null; renderRoster(); }; });
  root.querySelectorAll('[data-slot]').forEach(e => { e.onclick = () => { edSlot = +e.dataset.slot; renderRoster(); }; });
  root.querySelectorAll('[data-role]').forEach(e => { e.onclick = () => { if (q.roles) { q.roles = q.roles.map(() => e.dataset.role); q.med = false; writeSave(); syncSquads(); } renderRoster(); }; });
  root.querySelectorAll('[data-tree]').forEach(e => { e.onclick = () => buyTree(q, e.dataset.tree); });
  const mt = $('medTog'); if (mt) mt.onclick = () => { q.med = !q.med; fixMed(q); writeSave(); syncSquads(); renderRoster(); };
  const as = $('addSol'), rs = $('rmSol');
  if (as) as.onclick = () => { if (q.roles.length < squadMax()) { q.roles.push(q.roles[0]); fixMed(q); writeSave(); syncSquads(); renderRoster(); } };
  if (rs) rs.onclick = () => { if (q.roles.length > 2) { q.roles.pop(); fixMed(q); if (edSlot >= q.roles.length) edSlot = null; writeSave(); syncSquads(); renderRoster(); } };
  const ns = $('newSq'); if (ns) ns.onclick = () => { const nm = ['Charlie', 'Delta', 'Echo', 'Foxtrot'][inf.length - 2] || 'Squad ' + (inf.length + 1); const id = 'q' + Date.now(); save.squads.splice(inf.length, 0, { id, name: nm, kind: 'inf', roles: Array(5).fill('marine') }); writeSave(); syncSquads(); edSq = id; edSlot = null; renderRoster(); };
}
function renderWar() {
  $('warBig').innerHTML = '<div style="font-size:22px;font-weight:700">' + save.war + '%</div><div class="bar" style="height:10px"><i style="width:' + save.war + '%"></i></div>' +
    WARB.map(w => '<div style="margin-top:6px;font-size:13px;' + (save.war >= w[0] ? 'color:#6bff9a' : 'opacity:.65') + '">' + (save.war >= w[0] ? '&#10003; ' : '&#9675; ') + w[0] + '%: ' + w[1] + '</div>').join('') +
    '<p style="font-size:12px;opacity:.75;margin:10px 0 0">Win missions to push the war effort up. A defeat costs 4%.</p>';
  const l = save.last;
  $('lastMis').innerHTML = l ? '<b>' + l.name + '</b> &nbsp; <span style="color:' + (l.win ? '#6bff9a' : '#ff5a7a') + '">' + (l.win ? 'Victory' : 'Defeat') + '</span><div style="font-size:13px;margin-top:6px">+' + l.xp + ' XP &nbsp; +' + l.cr + ' credits &nbsp; ' + l.kills + ' enemies down &nbsp; ' + l.surv + ' units left standing</div>' : '<span style="opacity:.75;font-size:13px">No missions flown yet.</span>';
}
function showHub() {   // the old ship screen is gone: this now just resets the battle state and shows the map
  if (adm.on) { admBack(); return; }
  started = false; paused = true; over = false; armed = false; armedShip = null;
  $('ov').style.display = 'none'; document.body.classList.add('hub');
  if (window.addEventListener) galShow();
}
function showTab(id) {
  if (id === 'scrShip') renderShipHub(); if (id === 'scrRoster') renderRoster(); if (id === 'scrWar') renderWar();
  if (id === 'scrArm') renderArmory();
  document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === id));
  document.querySelectorAll('.tab').forEach(e => e.classList.toggle('on', e.dataset.s === id));
}
document.querySelectorAll('.tab').forEach(e => { e.onclick = () => showTab(e.dataset.s); });
let fleetRes = null, fleetSkip = false;   // result of the space battle that comes before a ground battle: 'win' or 'lose'
// ---------------------------------------------------------------- Liberation campaign: planets, a space battle then a ground battle, rewards, a growing fleet and army
const PLANETS = [
  { n: 'Harvest Ridge', d: 'Farmland held by a small Covenant raiding force.' },
  { n: 'Tundra Gate', d: 'A frozen pass. More squads and a second Wraith.' },
  { n: 'Ash Basin', d: 'A burned plain. Elites lead the line.' },
  { n: 'Basalt Verge', d: 'Black rock and lava seas. A forward Covenant base.' },
  { n: 'Glass Coast', d: 'A fortified shore. The Covenant dig in hard.' },
  { n: 'Sunken Reach', d: 'Flooded cities under a Covenant fleet umbrella.' },
  { n: 'Obsidian Hold', d: 'A mountain fortress world, heavily garrisoned.' },
  { n: "Warlord's Throne", d: 'The warlord\u2019s own fleet and army. The final stand.' }
];
const SQ = {
  marines: { n: 'Marines', c: 100, b: 'marine', r: Array(5).fill('marine') },
  medics: { n: 'Medics', c: 125, b: 'marine', r: ['medic', 'medic', 'marine', 'marine'] },
  snipers: { n: 'Snipers', c: 150, b: 'marine', r: ['sniper', 'sniper'] },
  spartan: { n: 'Spartan', c: 150, b: 'spartan', r: ['spartan'] },
  flame: { n: 'Flame scouts', c: 150, b: 'marine', r: ['flamer', 'flamer'] },
  hog: { n: 'Warthog', c: 250, b: 'hog', r: ['hog'] },
  scorpion: { n: 'Scorpion tank', c: 450, b: 'scorpion', r: ['scorpion'] },
  falcon: { n: 'Falcon gunship', c: 550, b: 'falcon', r: ['falcon'] }
};
// ---------------------------------------------------------------- ranks: campaign XP unlocks squads and ships (easy to retune: edit these three lists)
const CRANK = [
  ['Marine', 0, 'Marine squads, battle rifle, basic armor', ''],
  ['Marine First Class', 300, 'Medics, Recon helmet', ''],
  ['Corporal', 800, 'Snipers, marksman rifle', ''],
  ['Sergeant', 1500, 'Tougher body, flame scouts, ammo rig, new shoulder armor', ''],
  ['Gunnery Sergeant', 2400, 'Warthog, rocket launcher', ''],
  ['ODST', 3600, 'ODST body, Scorpion tank, Breacher helmet, heavy plate', ''],
  ['ODST Veteran', 5200, 'Falcon gunship, third frigate', ''],
  ['ODST Specialist', 7200, 'Choose an ODST specialty, fighter wings, machine gun', ''],
  ['Spartan', 9800, 'Spartan body and armor, destroyer, Spartan squads', ''],
  ['Spartan Specialist', 13000, 'Choose a Spartan specialty, carrier, gold armor trim', 'flagship']
];
// ---- what your own body is at each rank: marine, sergeant, ODST, ODST specialist, Spartan
const STAGE = [
  { n: 'Marine', model: 'marine', hp: 0.8, sh: 0, dmg: 0.7, spd: 4.0 },
  { n: 'Sergeant', model: 'marine', hp: 0.85, sh: 0, dmg: 0.75, spd: 4.1 },
  { n: 'ODST', model: 'odst', hp: 0.95, sh: 0.55, dmg: 0.85, spd: 4.3 },
  { n: 'ODST Specialist', model: 'odst', hp: 1, sh: 0.7, dmg: 0.9, spd: 4.4 },
  { n: 'Spartan', model: 'spartan', hp: 1, sh: 1, dmg: 1, spd: 4.6 }
];
const stageIx = () => adm.on ? (adm.stage === undefined ? 4 : adm.stage) : [0, 0, 0, 1, 1, 2, 2, 3, 4, 4][rankIx()];
const CLS = [['exp', 'Explosives expert', 'Bigger, harder rocket blasts'], ['long', 'Long range expert', 'More range, tighter aim'], ['all', 'All-rounder', 'A little tougher, faster reloads'], ['heavy', 'Heavy', 'Much tougher, a bit slower']];
const clsSlot = () => stageIx() === 4 ? 's' : stageIx() === 3 ? 'o' : '';   // ODSTs pick once, Spartans pick again
const clsNow = () => (clsSlot() && (camp.cls || {})[clsSlot()]) || '';
function stageBody(d) {   // shape your commander to his rank
  const S = STAGE[stageIx()], c = clsNow();
  d.name = 'You (' + S.n + ')'; d.hp = Math.round(d.hp * S.hp); d.sh = Math.round(d.sh * S.sh); d.dmg = +(d.dmg * S.dmg).toFixed(2); d.spd = S.spd;
  if (S.model !== 'spartan') { const M = DEFS.marine; d.model = S.model; d.scale = M.scale; d.hr = M.hr; d.hh = M.hh; d.aimY = M.aimY; }
  if (c === 'exp') d.boom = true;
  if (c === 'long') { d.range = Math.round(d.range * 1.15); d.spread *= 0.75; }
  if (c === 'all') { d.hp = Math.round(d.hp * 1.05); d.sh = Math.round(d.sh * 1.05); d.reload = +(d.reload * 0.9).toFixed(2); }
  if (c === 'heavy') { d.hp = Math.round(d.hp * 1.15); d.sh = Math.round(d.sh * 1.15); d.spd = +(d.spd * 0.92).toFixed(2); }
  return d;
}
const SQ_RANK = { marines: 0, medics: 1, snipers: 2, flame: 3, hog: 4, scorpion: 5, falcon: 6, spartan: 8 };
const FUP_RANK = { sh: 0, gn: 0, f3: 6, ft: 7, ds: 8, cv: 9 };
const rankIx = () => CRANK.reduce((a, r, i) => camp.xp >= r[1] ? i : a, 0), rankName = () => CRANK[rankIx()][0];
const sqOpen = k => rankIx() >= SQ_RANK[k] || (camp.kept || []).includes(k), fupOpen = k => rankIx() >= FUP_RANK[k] || camp.f[k] > 0;
function rankTick() {
  const i = rankIx(); if (camp.rkSeen === undefined) camp.rkSeen = i;
  if (i <= camp.rkSeen) return;
  const got = CRANK.slice(camp.rkSeen + 1, i + 1).map(r => r[2]).join(', '); camp.rkSeen = i; warNews('PROMOTED to ' + CRANK[i][0] + '. Unlocked: ' + got + '.', true); galHud(); campSave();
}
function rankShow() {
  let el = $('ranks'); if (!el) { el = document.createElement('div'); el.id = 'ranks'; el.style.cssText = 'position:fixed;inset:0;z-index:9100;background:#0a0f18f5;color:#e6f4ff;overflow:auto;font:14px system-ui,sans-serif;padding:14px'; document.body.appendChild(el); }
  const i = rankIx(), nx = CRANK[i + 1], pc = nx ? Math.round(100 * (camp.xp - CRANK[i][1]) / (nx[1] - CRANK[i][1])) : 100;
  el.innerHTML = '<div style="max-width:560px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:20px">' + CRANK[i][0] + '</b><br><span style="opacity:.7">Rank ' + (i + 1) + ' of ' + CRANK.length + '</span></div><button id="rkX" style="background:#16233c;color:#e6f4ff;border:1px solid #2b3a5a;border-radius:8px;padding:10px 18px;font:14px system-ui">Close</button></div>' +
    '<div style="height:8px;background:#1b2740;border-radius:4px;margin:10px 0 4px"><div style="height:8px;width:' + pc + '%;background:#4aa8ff;border-radius:4px"></div></div><div style="opacity:.75;margin-bottom:10px">' + (nx ? camp.xp + ' / ' + nx[1] + ' XP to ' + nx[0] : camp.xp + ' XP &middot; top rank') + '</div>' +
    CRANK.map((r, k) => '<div style="border:' + (k === i ? '2px solid #4aa8ff' : '1px solid #24324f') + ';border-radius:8px;padding:8px 10px;margin-bottom:6px;background:#111a2b;opacity:' + (k > i ? '.6' : '1') + '"><div style="display:flex;justify-content:space-between"><b>' + (k <= i ? '&#10003; ' : '&#128274; ') + (k + 1) + '. ' + r[0] + '</b><span style="opacity:.6">' + r[1] + ' XP</span></div>' + r[2] + (r[3] ? '<br><span style="opacity:.55;font-size:12px">Coming soon: ' + r[3] + '</span>' : '') + '</div>').join('') + '</div>';
  el.style.display = 'block'; $('rkX').onclick = () => { el.style.display = 'none'; };
}
const FUP = [['sh', 'Fleet shields', 150, 3], ['gn', 'Fleet guns', 150, 3], ['ft', 'Fighter wings', 200, 3], ['f3', 'Third frigate', 500, 1], ['ds', 'Destroyer', 400, 1], ['cv', 'Carrier', 700, 1]];
const PUNLOCK = ['medics', 'snipers', 'spartan', 'flame', 'marines'], PFREE = ['sh', 'gn', 'ft', 'f3', 'ds'];
let soloRun = false;
const campNew = () => ({ solo: false, mode: 'clash', msg: '', done: 0, cr: 2000, planet: 'reach', ships: [{ k: 'pelican', pilot: true }], cruiser: false, xp: 0, roster: ['marines'], lib: PLANETS.map(() => false), f: { sh: 0, gn: 0, ft: 0, f3: 0, ds: 0, cv: 0 }, sel: 0 });
let camp = campNew(), campP = 0;
try { const sv = JSON.parse(localStorage.getItem('zeta.camp') || 'null'); if (sv && sv.roster) { camp = Object.assign(campNew(), sv, { f: Object.assign(campNew().f, sv.f) }); if (!('planet' in sv)) camp.planet = null; if (!sv.ships) { camp.cruiser = true; camp.ships = Array.from({ length: Math.max(1, Math.ceil(sv.roster.length / 2)) }, () => ({ k: 'pelican', pilot: true })); } if (!camp.kept && camp.rkSeen === undefined) camp.kept = Array.from(new Set(camp.roster)); } } catch (e) { }   // squads from before ranks stay recruitable
if (!camp.lib) camp.lib = PLANETS.map((_, i) => i < camp.done);
const campSave = () => { try { localStorage.setItem('zeta.camp', JSON.stringify(camp)); } catch (e) { } };
const campLvl = () => 1 + Math.floor(camp.xp / 300), campSlots = () => fleetSeats() + skv('recruit');
// ---- your ships decide how many squads you can bring; Pelicans and fighters need a hired pilot
const CSHIP = { pelican: { n: 'Pelican', c: 600, seats: 2, max: 8 }, fighter: { n: 'Fighter', c: 900, seats: 0, max: 3 } };
const BIG = [['f3', 'Frigate', 5000, 6], ['ds', 'Destroyer', 12000, 10], ['cv', 'Carrier', 30000, 16]], PILOT_C = 100;
const myShips = () => camp.ships || (camp.ships = [{ k: 'pelican', pilot: true }]);
const flying = k => myShips().filter(s => s.k === k && s.pilot).length;
const fleetSeats = () => flying('pelican') * CSHIP.pelican.seats + BIG.reduce((t, b) => t + (camp.f[b[0]] ? b[3] : 0), 0);
const smallFleet = () => !camp.cruiser && !BIG.some(b => camp.f[b[0]]);   // nothing bigger than a Pelican yet
const flagName = () => smallFleet() ? 'Your Pelican' : camp.cruiser ? 'UNSC Halcyon Dawn (you)' : 'Your flagship';
const spaceF = () => Object.assign({}, camp.f, { ft: Math.min(3, (camp.f.ft || 0) + flying('fighter')) });   // your fighters join space battles as fighter wings
function fleetText() { const sh = myShips().map(s => CSHIP[s.k].n + (s.pilot ? '' : ' (no pilot)')).concat(BIG.filter(b => camp.f[b[0]]).map(b => b[1])); return (camp.cruiser ? ['Halcyon Dawn'] : []).concat(sh).join('<br>'); }
function shipTabHtml(pr) {
  const row = (t, s, b) => '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;width:min(520px,100%);background:#111a2b;border:1px solid #2b3a5a;border-radius:8px;padding:8px 10px"><div><b>' + t + '</b><div style="font-size:12px;opacity:.7">' + s + '</div></div>' + b + '</div>';
  const btn = (attr, cost, label) => '<button ' + attr + (camp.cr < cost ? ' disabled' : '') + '>' + label + ' ' + cost + '</button>';
  const mine = myShips().map((s, i) => row(CSHIP[s.k].n, s.pilot ? (s.k === 'pelican' ? 'Pilot aboard, carries 2 squads' : 'Pilot aboard, fights in space') : 'Needs a pilot', s.pilot ? '' : btn('data-pilot="' + i + '"', pr(PILOT_C), 'Hire pilot')));
  const buy = Object.keys(CSHIP).map(k => { const q = CSHIP[k], n = myShips().filter(s => s.k === k).length; return row(q.n, k === 'pelican' ? 'Carries 2 squads' : 'Space fights only', n >= q.max ? '<span>Max</span>' : btn('data-ship="' + k + '"', pr(q.c), 'Buy')); })
    .concat(BIG.map(([k, n, c, seats]) => row(n, 'Carries ' + seats + ' squads', camp.f[k] ? '<span>Owned</span>' : !fupOpen(k) ? '<span style="font-size:12px;opacity:.7">&#128274; ' + CRANK[FUP_RANK[k]][0] + '</span>' : btn('data-big="' + k + '"', pr(c), 'Buy'))));
  return '<div class="row"><b>Your ships &middot; room for ' + campSlots() + ' squads</b></div>' + mine.join('') + '<div class="row"><b>Shipyard</b></div>' + buy.join('') + '<div class="row"><b>Fleet upgrades</b></div>';
}
function shipWire(el, pr, redo) {
  const pay = c => { if (camp.cr < c) return false; camp.cr -= c; return true; };
  el.querySelectorAll('[data-pilot]').forEach(b => b.onclick = () => { if (pay(pr(PILOT_C))) { myShips()[+b.dataset.pilot].pilot = true; campSave(); redo(); } });
  el.querySelectorAll('[data-ship]').forEach(b => b.onclick = () => { const k = b.dataset.ship; if (myShips().filter(s => s.k === k).length < CSHIP[k].max && pay(pr(CSHIP[k].c))) { myShips().push({ k, pilot: false }); campSave(); redo(); } });
  el.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { const q = BIG.find(x => x[0] === b.dataset.big); if (!camp.f[q[0]] && fupOpen(q[0]) && pay(pr(q[2]))) { camp.f[q[0]] = 1; campSave(); redo(); } });
}
const vetRank = v => VET.filter(t => (v || 0) >= t).length, campDay = () => clockDay();
function recStock(key) {   // each world keeps its own troop reserve and prices; it slowly refills every 4 days
  const ep = Math.floor((campDay() - 1) / 4); camp.res = camp.res || {}; let st = camp.res[key];
  let h = 7; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) % 2147483647; const r = () => (h = (h * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) r();
  const order = Object.keys(SQ).filter(k => k !== 'marines').map(k => [r(), k, r(), r()]).sort((a, b) => a[0] - b[0]);
  const open = order.filter(o => sqOpen(o[1])).slice(0, 3), info = { marines: { max: 4 + Math.floor(r() * 5), mul: +(0.85 + r() * 0.3).toFixed(2) } };
  for (const [, k, a, b] of open) info[k] = { max: SQ[k].c >= 400 ? 1 + Math.floor(a * 2) : 2 + Math.floor(a * 3), mul: +(0.85 + b * 0.3).toFixed(2) };
  if (!st) st = camp.res[key] = { ep, left: {} };
  const gain = Math.max(0, ep - st.ep); st.ep = ep; st.mul = {}; st.max = {};
  for (const k in info) { st.max[k] = info[k].max; st.mul[k] = info[k].mul; st.left[k] = st.left[k] === undefined ? info[k].max : Math.min(info[k].max, st.left[k] + gain * (k === 'marines' ? 2 : 1)); }
  return st;
}
// ---- the armory: rank puts gear on sale, credits buy it
const GEAR_W = [['smg', 250], ['dmr', 300], ['shotgun', 400], ['rl', 500], ['mg', 700], ['rail', 900]];
const MODS = [['mag', 'Extended mags', 'Half again more rounds', 250, 1], ['brl', 'Match barrel', '+10% weapon damage', 350, 3], ['grip', 'Quick grips', 'Reload 20% faster', 250, 1], ['shb', 'Shield booster', '+25 shield', 300, 3], ['plt', 'Armor plating', '+20 health', 250, 3]];
const ARM_C = { h: [0, 200, 450], c: [0, 300, 500], s: [0, 250, 250], col: [0, 0, 0, 0], gold: [0, 600] };
const modLv = k => (camp.mods && camp.mods[k]) || 0;
function gearOwn() {   // anything already equipped before the shop existed stays yours
  if (!camp.own) { camp.own = {}; const l = loadPick(), a = armorPick(); camp.own['w_' + l.p] = 1; camp.own['w_' + l.h] = 1; for (const k in a) camp.own['a_' + k + a[k]] = 1; }
  return camp.own;
}
const wpnHas = k => k === 'br' || k === 'pistol' || k === 'none' || !!gearOwn()['w_' + k], armHas = (k, i) => !ARM_C[k][i] || !!gearOwn()['a_' + k + i];
// ---- trade: every port has its own prices; buy low, fly, sell high
const GOODS = [['food', 'Food', 30], ['fuel', 'Fuel', 50], ['med', 'Medical supplies', 70], ['ore', 'Titanium', 90], ['tech', 'Salvaged alien tech', 130]];
const HOLD_C = [300, 450, 600], holdMax = () => 10 + 5 * modLv('hold'), holdUsed = () => GOODS.reduce((s, [k]) => s + ((camp.cargo && camp.cargo[k]) || 0), 0);
function portHere() {   // the port the ship is actually parked at, or null
  const n = camp.here && WNB[camp.here]; return n && Math.hypot(n.x - camp.gx, n.y - camp.gy) < n.r * M3.gsc + 90 ? n : null;
}
function goodPrice(n, k) {
  const ep = Math.floor((campDay() - 1) / 4), base = GOODS.find(x => x[0] === k)[2], h = s => (gHash(s) % 1000) / 999;
  return Math.round(base * (0.7 + 0.65 * h(k + '|' + n.id)) * (0.94 + 0.12 * h(n.id + k + ep)));
}
const sellPrice = (n, k) => Math.floor(goodPrice(n, k) * 0.9);
function tradeHtml() {
  const n = portHere(); camp.cargo = camp.cargo || {}; camp.paid = camp.paid || {}; camp.seen = camp.seen || {};
  camp.seen[n.id] = GOODS.map(([k]) => sellPrice(n, k)); campSave();
  const lv = modLv('hold');
  return '<div style="opacity:.75">Cargo hold ' + holdUsed() + ' / ' + holdMax() + (lv < 3 ? ' &nbsp; <button data-hold="1"' + (camp.cr < HOLD_C[lv] ? ' disabled' : '') + '>Bigger hold ' + HOLD_C[lv] + '</button>' : '') + '</div>' +
    GOODS.map(([k, name, base], i) => {
      const buy = goodPrice(n, k), sell = sellPrice(n, k), have = camp.cargo[k] || 0, paid = have ? Math.round(camp.paid[k] / have) : 0;
      let best = null; for (const id in camp.seen) if (id !== n.id && WNB[id] && (!best || camp.seen[id][i] > best.v)) best = { id, v: camp.seen[id][i] };
      const tag = buy <= base * 0.88 ? '<span style="color:#6bff9a">cheap here</span>' : sell >= base * 1.05 ? '<span style="color:#ffd9a0">sells high here</span>' : '';
      return '<div style="width:min(520px,100%);background:#111a2b;border:1px solid #2b3a5a;border-radius:8px;padding:8px 10px;text-align:left"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + name + '</b><span style="font-size:12px">' + tag + '</span></div>' +
        '<div style="font-size:12px;opacity:.75">Buy ' + buy + ' &middot; sell ' + sell + (have ? ' &middot; you have ' + have + ' (paid ' + paid + ' each)' : '') + (best ? '<br>Best seen elsewhere: ' + best.v + ' at ' + WNB[best.id].n : '') + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><button data-tr="' + k + ':1"' + (camp.cr < buy || holdUsed() >= holdMax() ? ' disabled' : '') + '>Buy 1</button><button data-tr="' + k + ':5"' + (camp.cr < buy || holdUsed() >= holdMax() ? ' disabled' : '') + '>Buy 5</button><button data-tr="' + k + ':-1"' + (have ? '' : ' disabled') + '>Sell 1</button><button data-tr="' + k + ':-99"' + (have ? '' : ' disabled') + '>Sell all</button></div></div>';
    }).join('');
}
function trade(k, q) {
  const n = portHere(); if (!n) return; const have = camp.cargo[k] || 0;
  if (q > 0) { const p = goodPrice(n, k), c = Math.min(q, holdMax() - holdUsed(), Math.floor(camp.cr / p)); if (c <= 0) return; camp.cr -= c * p; camp.cargo[k] = have + c; camp.paid[k] = (camp.paid[k] || 0) + c * p; }
  else { const c = Math.min(-q, have); if (c <= 0) return; camp.cr += c * sellPrice(n, k); camp.paid[k] = camp.paid[k] * (have - c) / have; camp.cargo[k] = have - c; }
  campSave();
}
function shopHtml(tab, pr) {
  const rk = rankIx(), row = (name, sub, act) => '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;width:min(520px,100%);background:#111a2b;border:1px solid #2b3a5a;border-radius:8px;padding:8px 10px;text-align:left"><span><b>' + name + '</b><br><span style="font-size:12px;opacity:.7">' + sub + '</span></span>' + act + '</div>';
  const buy = (id, cost) => '<button data-gear="' + id + '"' + (camp.cr < cost ? ' disabled' : '') + '>Buy ' + cost + '</button>', lock = r => '<span style="font-size:12px;opacity:.7">&#128274; ' + CRANK[r][0] + '</span>', done = t => '<span style="font-size:13px;color:#6bff9a">' + t + '</span>';
  const head = t => '<div style="opacity:.75;margin-top:6px">' + t + '</div>';
  if (tab === 'armory') { const l = loadPick(); return head('Weapons') + GEAR_W.map(([k, c]) => { const w = WPN[k]; return row(w.n, w.d, wpnHas(k) ? (l.p === k || l.h === k ? done('Equipped') : '<button data-equip="' + k + '">Equip</button>') : rk < w.rank ? lock(w.rank) : buy('w:' + k, pr(c))); }).join('') +
    head('Weapon upgrades') + MODS.slice(0, 3).map(([k, n, d, c, mx]) => row(n, d + (mx > 1 ? ' &middot; level ' + modLv(k) + ' of ' + mx : ''), modLv(k) >= mx ? done('Owned') : buy('m:' + k, pr(c * (1 + modLv(k)))))).join(''); }
  const a = armorPick(); return head('Upgrades') + MODS.slice(3).map(([k, n, d, c, mx]) => row(n, d + ' &middot; level ' + modLv(k) + ' of ' + mx, modLv(k) >= mx ? done('Max') : buy('m:' + k, pr(c * (1 + modLv(k)))))).join('') +
    head('Armor pieces') + ['h', 'c', 's', 'gold'].map(k => ARM[k][1].map((o, i) => !ARM_C[k][i] ? '' : row(o[0] + ' ' + ARM[k][0].toLowerCase(), 'Looks only', armHas(k, i) ? (a[k] === i ? done('Wearing') : '<button data-wear="' + k + i + '">Wear</button>') : rk < o[1] ? lock(o[1]) : buy('a:' + k + i, pr(ARM_C[k][i])))).join('')).join('');
}
function shopWire(el, pr, again) {
  const equip2 = k => { camp.load = loadPick(); camp.load[WSLOT.p[1].includes(k) ? 'p' : 'h'] = k; }, wear = id => { camp.armor = armorPick(); camp.armor[id.replace(/\d+$/, '')] = +id.match(/\d+$/)[0]; };
  el.querySelectorAll('[data-gear]').forEach(b => b.onclick = () => {
    const [t, id] = b.dataset.gear.split(':'); let cost;
    if (t === 'w') cost = pr(GEAR_W.find(x => x[0] === id)[1]); else if (t === 'm') { const m = MODS.find(x => x[0] === id); if (modLv(id) >= m[4]) return; cost = pr(m[3] * (1 + modLv(id))); } else cost = pr(ARM_C[id.replace(/\d+$/, '')][+id.match(/\d+$/)[0]]);
    if (camp.cr < cost) return; camp.cr -= cost;
    if (t === 'w') { gearOwn()['w_' + id] = 1; equip2(id); } else if (t === 'm') { camp.mods = camp.mods || {}; camp.mods[id] = modLv(id) + 1; } else { gearOwn()['a_' + id] = 1; wear(id); }
    campSave(); again();
  });
  el.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { const [k, q] = b.dataset.tr.split(':'); trade(k, +q); again(); });
  el.querySelectorAll('[data-hold]').forEach(b => b.onclick = () => { const c = HOLD_C[modLv('hold')]; if (c && camp.cr >= c) { camp.cr -= c; camp.mods = camp.mods || {}; camp.mods.hold = modLv('hold') + 1; campSave(); again(); } });
  el.querySelectorAll('[data-equip]').forEach(b => b.onclick = () => { equip2(b.dataset.equip); campSave(); again(); });
  el.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { wear(b.dataset.wear); campSave(); again(); });
}
let DEF0 = null;
function clashTune(p) {   // open-field ranges for everyone, and a Covenant that gets tougher with every planet
  if (!DEF0) { DEF0 = {}; for (const k of ['marine', 'spartan', 'rebel', 'grunt', 'jackal', 'elite', 'wraith', 'hog', 'falcon', 'scorpion', 'medic', 'sniper', 'flamer']) { const d = DEFS[k]; if (d) DEF0[k] = { range: d.range, hp: d.hp, sh: d.sh, dmg: d.dmg }; } DEF0.sight = Object.assign({}, SIGHT); }
  for (const k in DEF0) {
    if (k === 'sight') continue; const d = DEFS[k], b = DEF0[k], cov = d.side === 'C' && k !== 'rebel', f = cov ? 1.1 + 0.12 * p : 1;
    d.range = Math.round(b.range * 1.4); d.hp = Math.round(b.hp * f); if (b.sh !== undefined) d.sh = Math.round(b.sh * f); d.dmg = +(b.dmg * (cov ? 1 + 0.08 * p : 1)).toFixed(2);
  }
  for (const k in DEF0.sight) SIGHT[k] = Math.round(DEF0.sight[k] * 1.4);
}
const CSS = 'position:fixed;inset:0;z-index:9000;background:#0a0f18;color:#e6f4ff;overflow:auto;font:15px system-ui,sans-serif;padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px;';
function campShow(stn) {
  const pr = c => Math.round(c * (stn ? 0.85 : 1));
  let el = $('camp'); if (!el) { el = document.createElement('div'); el.id = 'camp'; el.style.cssText = CSS; document.body.appendChild(el); const st = document.createElement('style'); st.textContent = '#camp button{font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:8px;padding:9px 10px;min-height:42px}#camp button.on{border-color:#6bff9a;background:#1d4a44}#camp button[disabled]{opacity:.45}#camp .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:620px}#camp h2{margin:4px 0;font-size:20px}'; document.head.appendChild(st); }
  el.style.display = 'flex'; camp.sel = Math.max(0, Math.min(camp.sel, PLANETS.length - 1)); const sel = camp.sel, done = camp.done >= PLANETS.length;
  const pts = [[50, 150], [150, 90], [250, 140], [350, 80], [455, 110]];
  const md = camp.mode || 'clash', str = Math.round((1.1 + 0.12 * (sel + (md === 'invasion' ? 1 : 0))) * 100), MD = { invasion: ['Invasion', 'Ground battle only. No space fight. Pays 80% and the Covenant are a bit stronger.'], clash: ['Clash', 'Space battle, then the ground battle. Full pay, and a fleet win gives support on the ground.'], space: ['Space battle', 'Fleet fight only. Nothing is captured, so you can replay it for credits and XP.'] };
  const msg = camp.msg ? '<div style="background:#1d4a44;border:1px solid #6bff9a;border-radius:8px;padding:8px 12px;text-align:center">' + camp.msg + '</div>' : ''; camp.msg = '';
  const tabs = (stn ? [] : [['mission', 'Mission']]).concat([['troops', 'Troops'], ['armory', 'Armory'], ['armor', 'Armor'], ['ship', 'Ship']]).concat(portHere() ? [['trade', 'Trade']] : []);
  if (!tabs.some(t => t[0] === camp.tab)) camp.tab = tabs[0][0]; const tab = camp.tab;
  el.innerHTML = msg + '<h2>Liberation campaign</h2><div>' + rankName() + ' &middot; level ' + campLvl() + ' &middot; ' + camp.xp + ' XP &middot; <b style="color:#ffd9a0">' + camp.cr + ' credits</b></div>' +
    (stn ? '<div style="text-align:center"><b style="font-size:19px">' + stn.n + ' port</b><br><span style="font-size:13px;opacity:.8">' + (stn.d || '') + '</span></div>' : '') +
    '<div class="row">' + tabs.map(([k, n]) => '<button data-tab="' + k + '"' + (tab === k ? ' class="on"' : '') + '>' + n + '</button>').join('') + '</div>' +
    (tab === 'mission' ? '' + (stn ? '<div style="text-align:center"><b style="font-size:18px">' + stn.n + '</b><br><span style="opacity:.85">' + stn.d + ' Prices are 15% lower here.</span></div>' : '' +
    
    '<div style="text-align:center;max-width:560px"><b>' + PLANETS[sel].n + '</b><br>' + PLANETS[sel].d + '<br><span style="opacity:.8">Covenant strength ' + str + '%</span></div>' +
    '<div class="row">' + Object.keys(MD).map(k => '<button data-mode="' + k + '"' + (md === k ? ' class="on"' : '') + '>' + MD[k][0] + '</button>').join('') + '</div><div style="font-size:13px;opacity:.85;text-align:center;max-width:520px">' + MD[md][1] + '</div>' + (md === 'space' ? '' : '<div class="row"><button data-solo="1"' + (camp.solo ? ' class="on"' : '') + '>Go alone: ' + (camp.solo ? 'ON' : 'off') + '</button></div>' + (camp.solo ? '<div style="font-size:13px;color:#ffb347;text-align:center;max-width:520px">Just you, one Spartan. The Covenant are much stronger, there are no reinforcements or orbital strike, and nobody can revive you. Pays 3x.</div>' : '')) +
    (done ? '<div style="color:#6bff9a">All planets liberated. You can replay any planet.</div>' : '') +
    '<button class="on" id="cLaunch" style="min-width:220px">' + (md === 'space' ? 'Fleet battle at ' : md === 'invasion' ? (camp.lib[sel] ? 'Replay invasion of ' : 'Invade ') : (camp.lib[sel] ? 'Replay ' : 'Liberate ')) + PLANETS[sel].n + '</button>') : tab === 'troops' ? '<div class="row"><b>Your army (' + camp.roster.length + '/' + campSlots() + ')</b></div><div class="row">' + camp.roster.map((id, i) => '<button data-sell="' + i + '">' + SQ[id].n + ' ' + '\u25b2'.repeat(vetRank((camp.vet || [])[i])) + ' &times;</button>').join('') + '</div><div style="font-size:12px;opacity:.7">Tap a squad to sell it back for half price. Army size grows with your captain level and liberated planets. Squads rank up as they fight.</div>' + '<div class="row"><b>Recruiters' + (stn ? ' at ' + stn.n : '') + '</b></div>' + (stn || camp.lib[camp.sel] ? (() => { const st = recStock(stn ? stn.n : 'P' + camp.sel); return '<div style="font-size:12px;opacity:.7">This world\'s reserve. Some refill every 4 days.</div><div class="row">' + Object.keys(st.max).map(k => { const cost = pr(Math.round(SQ[k].c * st.mul[k])), n = st.left[k]; return '<button data-buy="' + k + '"' + (!n || camp.roster.length >= campSlots() || camp.cr < cost ? ' disabled' : '') + '>' + SQ[k].n + ' ' + cost + ' &middot; ' + n + ' of ' + st.max[k] + '</button>'; }).join('') + '</div>'; })() : '<div style="font-size:13px;opacity:.8">No recruiters here: this world is still held by the Covenant.</div>') : tab === 'ship' ? shipTabHtml(pr) + '<div class="row">' + FUP.filter(u => !BIG.some(b => b[0] === u[0])).map(([k, n, c, mx]) => { const l = camp.f[k], cost = pr(Math.round(c * (1 + l * 0.5))); if (!fupOpen(k)) return '<button disabled>' + n + ' &#128274; ' + CRANK[FUP_RANK[k]][0] + '</button>'; return '<button data-up="' + k + '"' + (l >= mx || camp.cr < cost ? ' disabled' : '') + '>' + n + (l >= mx ? ' (max)' : ' ' + cost + (mx > 1 ? ' \u00b7 lv ' + l : '')) + '</button>'; }).join('') + '</div>' : tab === 'trade' ? tradeHtml() : shopHtml(tab, pr)) +
    '<div class="row"><button id="cExit">Back</button><button id="cWipe">New campaign</button></div>';
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { camp.tab = b.dataset.tab; campSave(); campShow(stn); }); shopWire(el, pr, () => campShow(stn));
  if (!stn) el.querySelectorAll('[data-solo]').forEach(b => b.onclick = () => { camp.solo = !camp.solo; campSave(); campShow(); });
  if (!stn) el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { camp.mode = b.dataset.mode; campSave(); campShow(); });
  el.querySelectorAll('[data-p]').forEach(g => g.onclick = () => { const i = +g.dataset.p; if (i <= camp.done) { camp.sel = i; campShow(); } });
  el.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const q = SQ[b.dataset.buy]; const st = recStock(stn ? stn.n : 'P' + camp.sel), cost = pr(Math.round(q.c * st.mul[b.dataset.buy])); if (st.left[b.dataset.buy] > 0 && camp.cr >= cost && camp.roster.length < campSlots()) { st.left[b.dataset.buy]--; camp.cr -= cost; camp.roster.push(b.dataset.buy); (camp.vet = camp.vet || []).length = camp.roster.length - 1; camp.vet.push(0); campSave(); campShow(stn); } });
  el.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => { if (camp.roster.length > 1) { const id = camp.roster.splice(+b.dataset.sell, 1)[0]; if (camp.vet) camp.vet.splice(+b.dataset.sell, 1); camp.cr += Math.floor(SQ[id].c / 2); campSave(); campShow(stn); } });
  shipWire(el, pr, () => campShow(stn));
  el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const [k, , c, mx] = FUP.find(u => u[0] === b.dataset.up), cost = pr(Math.round(c * (1 + camp.f[k] * 0.5))); if (fupOpen(k) && camp.f[k] < mx && camp.cr >= cost) { camp.cr -= cost; camp.f[k]++; campSave(); campShow(stn); } });
  let armed = false; $('cWipe').onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Tap again to erase'; return; } camp = campNew(); campSave(); campShow(); };
  $('cExit').onclick = () => { el.style.display = 'none'; if (stn && stn.back) stn.back(); else galShow(); };
  if (!stn && $('cLaunch')) $('cLaunch').onclick = () => { el.style.display = 'none'; soloRun = !!camp.solo && md !== 'space'; if (md === 'invasion') { campP = camp.sel; fleetRes = 'inv'; startMission2(); } else campLaunch(); };
}
function campLaunch() {
  campP = camp.sel; const fr = document.createElement('iframe'), f = spaceF(), spO = camp.mode === 'space';
  fr.src = 'void.html?mission=' + campP + (spO ? '&sp=1' : '') + '&' + Object.keys(f).map(k => k + '=' + f[k]).join('&');
  fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#080c18';
  const done = ev => { const d = ev.data; if (!d || !d.zetaFleet || ev.source !== fr.contentWindow) return; window.removeEventListener('message', done); fr.remove(); if (d.zetaFleet === 'quit') { galShow(); return; } if (spO) { spaceEnd(d.zetaFleet === 'win'); return; } fleetRes = d.zetaFleet === 'win' ? 'win' : 'lose'; startMission2(); };
  window.addEventListener('message', done); document.body.appendChild(fr);
}
function spaceFight(site) {   // intercepting a commander's ship is fought in space, in Void Line
  if (fleeing()) { galTip('No weapons on this transport. Get to a UNSC port.'); return; }
  galHide(); const fr = document.createElement('iframe'), f = spaceF();
  fr.src = 'void.html?mission=' + clamp(site.tier - 1, 0, 4) + '&sp=1&foe=' + site.foe + '&map=' + ['field', 'wreck', 'orbit', 'open'][[...String(site.id)].reduce((t, c) => t + c.charCodeAt(0), 0) % 4] + '&' + Object.keys(f).map(k => k + '=' + f[k]).join('&');
  fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#080c18';
  const done = ev => { const d = ev.data; if (!d || !d.zetaFleet || ev.source !== fr.contentWindow) return; window.removeEventListener('message', done); fr.remove(); if (d.zetaFleet === 'quit') { galShow(); return; } spaceFightEnd(site, d.zetaFleet === 'win'); };
  window.addEventListener('message', done); document.body.appendChild(fr);
}
function spaceFightEnd(site, win) {
  const t = site.tier, cr = win ? 150 + 90 * t : 40, xp = win ? 120 + 60 * t : 30, lv0 = campLvl();
  camp.cr += cr; camp.xp += xp; camp.msg = (win ? '<b style="color:#6bff9a">' + site.n + ' DEFEATED' : '<b style="color:#ff5a7a">Defeated by ' + site.n) + '</b><br>+' + xp + ' XP &middot; +' + cr + ' credits' + (campLvl() > lv0 ? '<br><b style="color:#ffd9a0">CAPTAIN LEVEL ' + campLvl() + '</b>' : '');
  camp.site = site; warSiteEnd(win); if (!win) capture(); campSave(); galShow();
}
function spaceEnd(win) {
  const p = campP, cr = win ? 80 + 50 * p : 25, xp = win ? 60 + 30 * p : 15, lv0 = campLvl();
  camp.cr += cr; camp.xp += xp; camp.msg = (win ? '<b style="color:#6bff9a">Fleet victory at ' : '<b style="color:#ff5a7a">Fleet defeat at ') + PLANETS[p].n + '</b><br>+' + xp + ' XP &middot; +' + cr + ' credits' + (campLvl() > lv0 ? '<br><b style="color:#ffd9a0">CAPTAIN LEVEL ' + campLvl() + '</b>' : ''); if (!win) capture(); campSave(); galShow();
}
const canUse = k => wpnHas(k) && (rankIx() >= (WPN[k] ? WPN[k].rank : 0) || !!(camp.loot || {})[k]);   // looted guns work at any rank
function takeLoot() {   // after a ground win: maybe a gun (or Spartan armor) you don't own, plus salvage for the hold
  const got = [], own = gearOwn(), rk = rankIx(), pool = Object.keys(WPN).filter(k => !wpnHas(k) && WPN[k].rank <= rk + 2).map(k => ({ n: WPN[k].n, take: () => { own['w_' + k] = 1; (camp.loot || (camp.loot = {}))[k] = 1; } }));
  if (stageIx() === 4) for (const k of ['h', 'c', 's']) ARM[k][1].forEach((o, i) => { if (!armHas(k, i) && o[1] <= rk) pool.push({ n: o[0] + ' ' + ARM[k][0].toLowerCase(), take: () => { own['a_' + k + i] = 1; } }); });
  if (pool.length && Math.random() < 0.6) { const x = pool[Math.floor(Math.random() * pool.length)]; x.take(); got.push(x.n); }
  const room = holdMax() - holdUsed(), n = Math.min(room, 1 + Math.floor(Math.random() * 3));
  if (n > 0) { const k = stats.C > 0 && camp.site && camp.site.foe === 'R' ? 'ore' : 'tech', gd = GOODS.find(x => x[0] === k); (camp.cargo || (camp.cargo = {}))[k] = (camp.cargo[k] || 0) + n; (camp.paid || (camp.paid = {}))[k] = camp.paid[k] || 0; got.push(gd[1] + ' \u00d7 ' + n); }
  return got;
}
function campEnd(win) {
  if (adm.on) { admEnd(win); return; }
  camp.t = (camp.t || 0) + DAY / 12;   // a battle takes a couple of hours
  const p = campP, items = []; let bonus = 0;
  if (objs) for (const b of objs.bonus) { const ok = win && bonusState(b, win) === true; items.push([b.t, ok]); if (ok) bonus += 100; }
  const kills = stats.C, fl = win && fleetRes === 'win' ? 100 : 0;
  const pay = (fleetRes === 'inv' ? 0.8 : 1) * (soloRun ? 3 : 1), cr = Math.round(((win ? 150 + 90 * p : 40) + kills * 3 + bonus + fl) * pay), xp = Math.round(((win ? 120 + 60 * p : 30) + kills * 2 + bonus / 2) * pay), lv0 = campLvl();
  camp.cr += cr; camp.xp += xp; let unlock = '', freeF = '';
  warInit(); if (camp.site) warSiteEnd(win);
  const nodeP = WNB['c' + p];
  if (!camp.site && win && !camp.lib[p]) { setOwner(nodeP, 'U'); delete camp.war.siege[nodeP.id]; if (p === 7) warBreak('C'); }
  if (!camp.site && win) jobWin(nodeP.id);
  if (!camp.site && win && !camp.ever[p]) {
    camp.ever[p] = true; const q0 = camp.done; camp.done++; const u = PUNLOCK[q0]; if (u) { camp.roster.push(u); (camp.vet = camp.vet || []).length = camp.roster.length - 1; camp.vet.push(0); unlock = SQ[u].n; }
    const k = PFREE[q0], fu = k && FUP.find(x => x[0] === k); if (k && camp.f[k] < fu[3]) { camp.f[k]++; freeF = fu[1]; }
  }
  for (const r of regs) if (r.ri !== undefined && r.side === 'U') { (camp.vet = camp.vet || [])[r.ri] = r.gone ? 0 : (r.vet || 0); }
  const taken = win ? '' : capture(), loot = win ? takeLoot() : [];
  campSave();
  $('ovb').innerHTML = '<h1 style="color:' + (win ? '#6bff9a' : '#ff5a7a') + '">' + (win ? ((camp.site && camp.site.title) || (camp.site ? camp.site.n : PLANETS[p].n) + ' LIBERATED').toUpperCase() + (soloRun ? ' - ALONE' : '') : 'DEFEAT') + '</h1>' +
    '<p>UNSC losses: ' + stats.U + ' &nbsp; ' + (camp.site && camp.site.foe === 'R' ? 'Rebel' : 'Covenant') + ' losses: ' + kills + '</p><p style="font-size:18px">+' + xp + ' XP &nbsp; <span style="color:#ffd9a0">+' + cr + ' credits</span></p>' +
    (taken ? '<p style="color:#ff8a8a">' + taken + '</p>' : '') + (loot.length ? '<p style="color:#ffd24a;margin:4px 0">Loot: ' + loot.join(', ') + '</p>' : '') + (fl ? '<p style="font-size:13px;opacity:.85;margin:0">Fleet victory bonus +100</p>' : '') +
    '<div style="font-size:13px;text-align:left;display:inline-block;margin:4px 0">' + items.map(i => '<div style="color:' + (i[1] ? '#6bff9a' : '#9aa8b0') + '">' + (i[1] ? '&#10004; ' : '&#10008; ') + i[0] + (i[1] ? ' +100' : '') + '</div>').join('') + '</div>' +
    (campLvl() > lv0 ? '<p style="color:#ffd9a0;font-size:18px">CAPTAIN LEVEL ' + campLvl() + '<br><small style="color:#6bff9a">+' + 2 * (campLvl() - lv0) + ' skill points. Open Skills on the map.</small></p>' : '<p style="opacity:.8">Captain level ' + campLvl() + ' &middot; ' + camp.xp + ' XP</p>') +
    (unlock ? '<p style="color:#6bff9a;font-size:16px">NEW SQUAD: ' + unlock + '</p>' : '') + (freeF ? '<p style="color:#6bff9a;font-size:16px">FLEET UPGRADE: ' + freeF + '</p>' : '') +
    (win && camp.done >= PLANETS.length ? '<p style="color:#ffd24a;font-size:18px">The campaign is won!</p>' : '') +
    '<button class="b" id="toMap">Back to the map</button>';
  $('ov').style.display = 'flex'; $('toMap').onclick = showHub;
}

// ---------------------------------------------------------------- third-person squad commands: attack there, follow me, hold, fall back
function aimPoint() {   // where your Spartan is aiming: the ground under the crosshair, or 50 units ahead if he looks level
  const cs = cmdrSoldier(), g0 = ground(window.innerWidth / 2, window.innerHeight / 2); if (g0 && (!cs || Math.hypot(g0.x - cs.x, g0.z - cs.z) < 120)) return g0; if (!cs) return g0;
  return { x: clamp(cs.x + Math.sin(VW.hd) * 50, -HALF, HALF), z: clamp(cs.z + Math.cos(VW.hd) * 50, -HALF, HALF) };
}
const mySquads = () => regs.filter(r => r.side === 'U' && !r.ally && !r.cmdr && !r.struct && !r.gone && !r.routing && !r.aboard && !(mis && mis.allies.includes(r)));
// ---------------------------------------------------------------- squad roles: each squad carries out a standing job by itself; a direct order takes over until it is done
const SQROLE = { follow: 'Follow me', defend: 'Defend here', assault: 'Assault' };
const picked = () => VW.pick && mySquads().includes(VW.pick) ? [VW.pick] : mySquads();
function setRole(k) {
  const us = picked(), cs = cmdrSoldier(); if (!us.length) { say('No squads to command'); return; }
  us.forEach((r, i) => { r.role = k; r.order = null; r.q = []; r.hold = false; r.postTo = null; r.follow = null; r.repo = null; r.ovT = 0; r.roleT = 0; r.folA = null;
    if (k === 'defend') { const f = cs ? cs.ang : r.facing, lat = (i - (us.length - 1) / 2) * 10; r.anchor = cs ? { x: clamp(cs.x + Math.cos(f) * lat, -HALF + 4, HALF - 4), z: clamp(cs.z - Math.sin(f) * lat, -HALF + 4, HALF - 4) } : { x: r.x, z: r.z }; } });
  say((us.length === 1 ? us[0].def.name : 'All squads') + ': ' + SQROLE[k].toLowerCase()); refreshButtons();
}
function cmdSquads(k) {
  const us = picked(); if (!us.length) { say('No squads to command'); return; }
  if (SQROLE[k]) { setRole(k); return; }
  const keep = sel, oq0 = oq, ret = aimPoint(); sel = us; oq = false;
  try { if (k === 'attack') { if (ret) { issueMove(ret, null, true); say('Attack there'); } else say('Aim at the ground first'); } else if (k === 'hold') ordHold(); else if (k === 'back') ordRetreat(); } finally { sel = keep; oq = oq0; }
  refreshButtons();
}
function roleGo(r, x, z, am) {
  x = clamp(x, -HALF + 4, HALF - 4); z = clamp(z, -HALF + 4, HALF - 4);
  const o = r.order; if (o && o === r._ro && Math.hypot(o.x - x, o.z - z) < 6 && !!o.am === am) return;
  r.fdir = null; r.order = r._ro = { type: 'move', x, z, am, fd: null }; openGoal(r);
}
function roleStop(r) { if (r.order && r.order === r._ro) r.order = null; }
function roleTick(reg, dt) {
  const cm = VW.cmdr, cs = cmdrSoldier();
  if (reg.side !== 'U' || reg.ally || reg.cmdr || reg.struct || !mis || mis.type !== 'clash' || !cm) return;
  reg.roleT = (reg.roleT || 0) - dt; if (reg.roleT > 0) return; reg.roleT = 0.4 + rnd() * 0.2;
  reg.led = !!cs && Math.hypot(reg.x - cs.x, reg.z - cs.z) < 24;
  if (reg.routing || reg.gone || reg.aboard || (mis.allies && mis.allies.includes(reg))) return;
  if (reg.hold || reg.postTo || reg.follow || reg.boardT || reg.board || reg.dig || reg.patrol) return;
  if (reg.order && reg.order !== reg._ro) { reg.ovT = simT + 4; return; }   // your own order comes first
  if (simT < (reg.ovT || 0)) return;
  const role = reg.role || (reg.role = 'follow'), d = reg.def, e = nearestReg(reg, 150), ed = e ? Math.hypot(e.x - reg.x, e.z - reg.z) : 1e9;
  const contact = !!e && e.spotU && ed < d.range && !raidQuiet();
  if (contact && reg.alive.length <= d.n * 0.4 && !d.veh && !d.melee && simT > (reg.pullT || 0)) {   // badly hurt: pull back out of it
    reg.pullT = simT + 20; reg.ovT = simT + 6; reg.repo = null; const l = ed || 1; roleGo(reg, reg.x + (reg.x - e.x) / l * 22, reg.z + (reg.z - e.z) / l * 22, false); return;
  }
  if (role === 'assault') {
    if (!e || raidQuiet()) { roleStop(reg); return; }
    const want = d.melee ? 2 : rw && rw.stall ? 6 : d.range * 0.75;
    if (ed > want + 4) roleGo(reg, e.x - (e.x - reg.x) / ed * want, e.z - (e.z - reg.z) / ed * want, true); else roleStop(reg);
  } else if (role === 'defend') {
    const a = reg.anchor || (reg.anchor = { x: reg.x, z: reg.z });
    if (Math.hypot(a.x - reg.x, a.z - reg.z) > (contact ? 14 : 5)) roleGo(reg, a.x, a.z, true); else roleStop(reg);
  } else {
    if (!cs) { roleStop(reg); return; }
    const us = mySquads().filter(q => (q.role || 'follow') === 'follow'), i = us.indexOf(reg), n = us.length;
    if (!reg.folA || Math.hypot(cs.x - reg.folA.x, cs.z - reg.folA.z) > 7) reg.folA = { x: cs.x, z: cs.z, f: cs.ang };   // only re-form when you actually move off, not every time you look round
    const row = (i / 4) | 0, inRow = Math.min(4, n - row * 4), f = reg.folA.f, lat = (i % 4 - (inRow - 1) / 2) * 9, back = 8 + row * 8 + (i % 2) * 3, gx = reg.folA.x - Math.sin(f) * back + Math.cos(f) * lat, gz = reg.folA.z - Math.cos(f) * back - Math.sin(f) * lat;
    const far = Math.hypot(cs.x - reg.x, cs.z - reg.z);
    if (contact && far < 30) roleStop(reg); else if (Math.hypot(gx - reg.x, gz - reg.z) > 6) roleGo(reg, gx, gz, far < 30); else roleStop(reg);
  }
}
function squadUI(on) {
  let top = $('sqCards'), bot = $('sqCmd');
  if (!top) {
    if (!on || !document.head) return;
    const st = document.createElement('style'); st.textContent = '#sqCards,#sqCmd{position:fixed;left:max(8px,env(safe-area-inset-left));z-index:7;display:none;gap:5px;font:600 12px system-ui,sans-serif}#sqCards{top:8px;flex-direction:column}#sqCmd{bottom:calc(max(6px,env(safe-area-inset-bottom)) + 50px);flex-wrap:wrap;max-width:46vw}#sqCards button,#sqCmd button{font:inherit;color:#fff;background:#0b1220dd;border:2px solid #3a4a6a;border-radius:9px;text-align:left}#sqCards button{width:132px;min-height:36px;padding:3px 8px}#sqCards small{display:block;font-weight:500;opacity:.75}#sqCmd button{min-height:44px;padding:4px 10px}#sqCards button.on,#sqCmd button.on{border-color:#4fd0ff}#sqCards button.hot{background:#5a1820ee;border-color:#ff5a7a}body.tpclean:not(.tpmore) #side,body.tpclean:not(.tpmore) #obj,body.tpclean:not(.tpmore) #obar,body.tpclean #cards{display:none!important}body.tpclean #obj{left:290px!important;top:150px!important}body.tpclean #obar{bottom:calc(max(6px,env(safe-area-inset-bottom)) + 160px)!important}#sqCards.two{display:grid!important;grid-template-columns:116px 116px}#sqCards.two button{width:116px}body.tpclean #tpCmd{display:none!important}';
    document.head.appendChild(st);
    top = document.createElement('div'); top.id = 'sqCards'; document.body.appendChild(top); bot = document.createElement('div'); bot.id = 'sqCmd'; document.body.appendChild(bot);
  }
  const us = on ? mySquads() : [], show = !!(on && mis && mis.type === 'clash' && VW.cmdr);
  if (document.body.classList) { document.body.classList.toggle('tpclean', show); if (!show) document.body.classList.remove('tpmore'); }
  top.style.display = show && us.length ? 'flex' : 'none'; if (top.classList) top.classList.toggle('two', us.length > 5); bot.style.display = show ? 'flex' : 'none'; if (!show) return;
  if (VW.pick && !us.includes(VW.pick)) VW.pick = null;
  const status = r => r.hold ? 'Holding' : r.order && r.order !== r._ro && !r.repo ? 'On your order' : SQROLE[r.role || 'follow'];
  const cards = (us.length > 1 ? [[null, 'All squads', '', false]] : []).concat(us.map((r, i) => { const hot = r.supp > 2; return [r, r.def.name + ' \u00b7 ' + r.alive.length + '/' + r.def.n, hot ? 'Under fire!' : status(r), hot]; }));
  const key = cards.map(c => c.slice(1).join('|') + (c[0] === VW.pick)).join(';');
  if (top._k !== key || top._n !== us.length) {
    top._k = key; top._n = us.length; top.innerHTML = '';
    for (const [r, name, st, hot] of cards) { const b = document.createElement('button'); b.className = (r === VW.pick || (!r && !VW.pick) ? 'on' : '') + (hot ? ' hot' : ''); b.innerHTML = name + (st ? '<small>' + st + '</small>' : ''); b.onpointerdown = e => { VW.pick = r; e.stopPropagation(); e.preventDefault(); }; top.appendChild(b); }
  }
  const more = document.body.classList && document.body.classList.contains('tpmore'), who = picked(), cur = who.length && who.every(r => (r.role || 'follow') === (who[0].role || 'follow')) ? who[0].role || 'follow' : '';
  const bk = cur + '|' + more + '|' + (us.length > 0);
  if (bot._k !== bk) {
    bot._k = bk; bot.innerHTML = '';
    const btns = (us.length ? Object.keys(SQROLE).map(k => [k, SQROLE[k]]).concat(more ? [['attack', 'Attack there'], ['hold', 'Hold'], ['back', 'Fall back']] : []) : []).concat([['more', more ? 'Less' : 'More']]);
    for (const [k, t] of btns) { const b = document.createElement('button'); b.textContent = t; if (k === cur) b.className = 'on'; b.onpointerdown = e => { if (k === 'more') document.body.classList.toggle('tpmore'); else cmdSquads(k); e.stopPropagation(); e.preventDefault(); }; bot.appendChild(b); }
  }
}
function cyclePick(dir) { const l = [null].concat(mySquads()); VW.pick = l[(l.indexOf(VW.pick || null) + dir + l.length) % l.length]; say(VW.pick ? VW.pick.def.name + ' picked' : 'All squads picked'); }
function folTick(cs) {
  const F = VW.fol; if (!F) return; if (Math.hypot(cs.x - F.x, cs.z - F.z) < 7 && simT - F.t < 4) return; F.x = cs.x; F.z = cs.z; F.t = simT;
  const us = mySquads(), n = us.length, f = cs.ang, fx = Math.sin(f), fz = Math.cos(f), rx = Math.cos(f), rz = -Math.sin(f);
  us.forEach((r, i) => { const lat = (i - (n - 1) / 2) * 9, back = 9 + (i % 2) * 5; r.hold = false; r.postTo = null; r.follow = null; r.q = []; r.fdir = f; r.order = { type: 'move', x: clamp(cs.x - fx * back + rx * lat, -HALF, HALF), z: clamp(cs.z - fz * back + rz * lat, -HALF, HALF), am: true, fd: f }; openGoal(r); });
}
function tpCmdUI() {
  if (!window.addEventListener) return; let el = $('tpCmd');
  if (!el) { el = document.createElement('div'); el.id = 'tpCmd'; el.style.cssText = 'position:fixed;left:max(10px,env(safe-area-inset-left));top:110px;display:none;flex-direction:column;gap:6px;z-index:7'; document.body.appendChild(el);
    el.innerHTML = [['attack', 'Attack there'], ['follow', 'Follow me'], ['hold', 'Hold'], ['back', 'Fall back']].map(x => '<button class="b" data-c="' + x[0] + '">' + x[1] + '</button>').join(''); el.querySelectorAll('button').forEach(b => b.onclick = () => cmdSquads(b.dataset.c)); }
  el.style.display = VW.v === 'fp' ? 'flex' : 'none';
}

// ---------------------------------------------------------------- real aiming: crosshair ray, spread, ADS, crouch + prone, crosshair styles
const XH = ['cross', 'dot', 'circle', 'bracket', 'scope'], XHN = { cross: 'Cross', dot: 'Dot', circle: 'Circle', bracket: 'Brackets', scope: 'Scope' };
let xhStyle = 'cross'; try { const v = localStorage.getItem('zeta.xh'); if (XH.includes(v)) xhStyle = v; } catch (e) { }
function stanceBtn(down) {   // tap: stand <-> crouch. hold: prone
  if (!VW.man) return;
  if (down) { if (!VW.sbOn) { VW.sbOn = true; VW.sbT = 0; VW.sbHold = false; } }
  else if (VW.sbOn) { VW.sbOn = false; if (!VW.sbHold) VW.st = VW.st === 0 ? 1 : 0; VW.sbHold = false; }
}
function aimRay() { camera.updateMatrixWorld(); const o = camera.position.clone(), d = new THREE.Vector3(); camera.getWorldDirection(d); return { o, d }; }
function aimCast(o, d, maxD, side, reg, spotted) {   // first thing the ray touches: an enemy, or the ground
  let bt = maxD, en = null;
  const a = d.x * d.x + d.z * d.z;
  if (a > 1e-8) for (const e of enemiesOf(side, reg)) {
    if (e.dead || (spotted && e.reg.side === 'C' && !(visAt(e.x, e.z) && e.reg.spotU))) continue;
    const r = (e.def.hr || 0.5) + 0.2, ox = o.x - e.x, oz = o.z - e.z, b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - r * r, disc = b * b - 4 * a * c; if (disc < 0) continue;
    const t = (-b - Math.sqrt(disc)) / (2 * a); if (t < 1 || t >= bt) continue;
    const y = o.y + d.y * t, gy = H(e.x, e.z) + (e.elv || 0); if (y >= gy - 0.1 && y <= gy + (e.def.hh || 1.8) + 0.2) { bt = t; en = e; }
  }
  if (!en) for (let t = 3; t < maxD; t += 1.5) { const x = o.x + d.x * t, z = o.z + d.z * t; if (o.y + d.y * t <= H(x, z) + 0.1) { bt = t; break; } }
  return { t: bt, en, x: o.x + d.x * bt, y: o.y + d.y * bt, z: o.z + d.z * bt };
}
function aimShot(s) {
  const d = s.def; s.reg.fireT = simT;
  if (d.mag && --s.mag <= 0) { s.mag = d.mag; s.reloadT = s.rlDur = d.reload * (0.9 + rnd() * 0.2); s.shots = 0; }
  if (s.rig && s.rig.muzzle) { s.rig.muzzle.scale.setScalar(0.8 + rnd() * 1.1); s.rig.muzzle.rotation.z = rnd() * 3; }
  s.rec = 1; s.mz = 0.11; s.aimT = d.aim * 3; VW.shots = (VW.shots || 0) + 1;
  if (d.burst) { s.shots++; if (s.shots >= d.burst) { s.shots = 0; s.cd = d.cd * (d.burst - (d.burst - 1) * 0.4) * (0.85 + rnd() * 0.3); } else s.cd = d.cd * (d.tight || 0.4); } else s.cd = d.cd * (0.85 + rnd() * 0.3);
  VW.bloomX = Math.min(1.6, VW.bloomX + 0.35 + (d.kick || 0)); { const kick = (d.recoil || 0) * (1 - 0.4 * VW.ads), up = Math.min(0.7, VW.fpPit + kick) - VW.fpPit; VW.fpPit += up; VW.kickAcc = Math.min(0.35, (VW.kickAcc || 0) + up * 0.8); VW.hd += (rnd() - 0.5) * kick * 0.5; VW.punch = Math.min(1.2, (VW.punch || 0) + 0.35 + kick * 8); }
  const R = aimRay(), up = new THREE.Vector3(0, 1, 0), rt = new THREE.Vector3().crossVectors(R.d, up).normalize(), u2 = new THREE.Vector3().crossVectors(rt, R.d).normalize(), sg = VW.spread;
  R.d.addScaledVector(rt, gauss() * sg * 0.4).addScaledVector(u2, gauss() * sg * 0.4).normalize();
  const hit = aimCast(R.o, R.d, 220, s.reg.side, s.reg, false);
  const sy = (1.4 * (d.scale || 1)) * (1 - 0.38 * (s.stc || 0)) * (1 - 0.74 * (s.stp || 0)) + H(s.x, s.z) + (s.elv || 0);
  const lo = fpOn ? leanOff(s, VW.hd) : [0, 0], mx = s.x + lo[0], mz = s.z + lo[1]; let vx = hit.x - mx, vy = hit.y - sy, vz = hit.z - mz; const L = Math.hypot(vx, vy, vz) || 1, ext = Math.max(L, 80) / L; vx *= ext; vy *= ext; vz *= ext;
  const len = Math.hypot(vx, vy, vz), oy0 = fpOn ? Math.max(sy, R.o.y - 0.18) : sy;
  if (fpOn) { vy = hit.y - oy0; vy *= ext; }
  for (let i = 0; i < (d.pellets || 1); i++) {   // a shotgun throws a cone of pellets
    const c = d.pellets ? len * 0.04 : 0;
    launch({ kind: d.proj, col: d.pcol, from: s, sx: mx, sz: mz, sy: oy0, tx: mx + vx + gauss() * c, tz: mz + vz + gauss() * c, ty: oy0 + vy + gauss() * c * 0.6, dmg: d.dmg, splash: d.splash || 0, side: s.reg.side, burn: d.burn || 0, lob: d.lob || 0, flat: true, lim: Math.max(d.range * 1.6, 70) / 130 });
  }
  if (d.beam) railTrail(mx + Math.sin(s.ang) * 1.4, sy, mz + Math.cos(s.ang) * 1.4, hit.x, hit.y, hit.z, d.pcol);
}
function railTrail(ax, ay, az, bx, by, bz, col) {
  const m = new THREE.Mesh(geo(1, 1, 1), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 })), len = Math.hypot(bx - ax, by - ay, bz - az);
  m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); if (m.lookAt) m.lookAt(bx, by, bz); battle.add(m);
  fxs.push({ m, t: 0, life: 0.35, r: 0, upd: (f, u) => { const w = 0.14 * (1 - u) + 0.02; f.m.scale.set(w, w, len); f.m.material.opacity = 0.9 * (1 - u); } }); m.scale.set(0.16, 0.16, len);
}
// ---- aim assist: the crosshair drags a little over an enemy, and pressing Aim nudges you onto the closest one
let assistOn = true; try { assistOn = localStorage.getItem('zeta.assist') !== '0'; } catch (e) {}
function aimAssist(dt, s, R) {
  const press = VW.aim && !VW.wasAim; VW.wasAim = VW.aim; VW.slow = 1;
  if (!assistOn) { VW.snap = 0; return; }
  const yaw = Math.atan2(R.d.x, R.d.z), pit = Math.asin(clamp(R.d.y, -1, 1)); let best = null, bs = 1e9, ey = 0, ep = 0;
  for (const e of enemiesOf('U', s.reg)) {
    if (e.dead || (e.reg.side === 'C' && !(visAt(e.x, e.z) && e.reg.spotU))) continue;
    const dx = e.x - R.o.x, dz = e.z - R.o.z, fl = Math.hypot(dx, dz), far = Math.hypot(e.x - s.x, e.z - s.z); if (fl < 2 || far > 70) continue;
    const dy = H(e.x, e.z) + (e.elv || 0) + (e.def.aimY || 1.1) - R.o.y, a = Math.atan2(dx, dz) - yaw, wy = Math.atan2(Math.sin(a), Math.cos(a)), wp = Math.atan2(dy, fl) - pit, off = Math.hypot(wy, wp) - Math.atan((e.def.hr || 0.5) / fl);
    if (off < bs && off < 0.16) { bs = off; best = e; ey = wy; ep = wp; }
  }
  if (!best) { VW.snap = 0; return; }
  if (bs < 0.035) VW.slow = 0.55;
  if (press) VW.snap = 0.14;
  if (VW.snap > 0) { const k = Math.min(1, dt / VW.snap * 0.75); VW.hd += ey * k; VW.fpPit = clamp(VW.fpPit + ep * k, -0.7, 0.7); VW.snap -= dt; }
}
function killUI(dt) {
  let el = $('killTx');
  if (!el) { el = document.createElement('div'); el.id = 'killTx'; el.style.cssText = 'position:fixed;left:50%;top:calc(50% + 92px);transform:translateX(-50%);z-index:6;pointer-events:none;font:800 14px system-ui;letter-spacing:2px;color:#ff6a6a;text-shadow:0 1px 3px #000;white-space:nowrap'; document.body.appendChild(el); }
  const k = VW.kill; if (k) k.t -= dt;
  el.style.display = VW.man && k && k.t > 0 ? 'block' : 'none'; if (el.style.display === 'none') return;
  const t = k.n.toUpperCase() + ' DOWN' + (k.hs ? ' \u00b7 HEADSHOT' : '') + (k.c > 1 ? '  x' + k.c : ''); if (el.textContent !== t) el.textContent = t; el.style.opacity = Math.min(1, k.t * 2.5);
}
function aimTick(dt) {
  const s = VW.man ? cmdrSoldier() : null, on = !!s && !over;
  if (VW.sbOn) { VW.sbT += dt; if (!VW.sbHold && VW.sbT > 0.4) { VW.sbHold = true; VW.st = 2; } }
  VW.aim = on && (VW.aimP || VW.aimM || VW.aimT);
  VW.ads += ((VW.aim ? 1 : 0) - VW.ads) * Math.min(1, dt * 9);
  VW.stH += ([1, 0.68, 0.34][VW.st] - VW.stH) * Math.min(1, dt * 6);
  if (!on || VW.ride || VW.spr || VW.st === 2) VW.lnT = 0;   // no leaning while sprinting, prone or aboard
  VW.ln = (VW.ln || 0) + ((VW.lnT || 0) - (VW.ln || 0)) * Math.min(1, dt * 11);
  VW.hitT = Math.max(0, VW.hitT - dt); VW.bloomX = Math.max(0, VW.bloomX - dt * 2); VW.punch = Math.max(0, (VW.punch || 0) - (VW.punch || 0) * Math.min(1, dt * 11));
  if (on && VW.kickAcc > 0 && simT - s.reg.fireT > 0.09) { const back = Math.min(VW.kickAcc, Math.max(VW.kickAcc * dt * 9, 0.002)); VW.fpPit -= back; VW.kickAcc -= back; }
  if (!on) { VW.kickAcc = 0; VW.slow = 1; VW.snap = 0; VW.kill = null; }
  if (!window.addEventListener) return;
  aimUI(on);
  squadUI(on);
  if (!on) return;
  const mf = clamp(Math.hypot(s.vx || 0, s.vz || 0) / 4, 0, 1.3), tgt = 0.014 * (1 + 1.8 * mf) * [1, 0.7, 0.45][VW.st] * (1 - 0.4 * VW.ads) * (1 + 0.8 * VW.bloomX) * (1 - 0.08 * (s.reg.skSteady || 0)) * (VW.spr ? 1.5 : 1);
  VW.spread += (tgt - VW.spread) * Math.min(1, dt * 10); s.aimPit = VW.fpPit * 0.9;
  const R = aimRay(), h = aimCast(R.o, R.d, 160, 'U', s.reg, true); VW.onEn = !!h.en;
  aimAssist(dt, s, R); killUI(dt);
  const el = $('reticle'); el.style.setProperty('--g', Math.round(Math.tan(VW.spread) / Math.tan(camera.fov * Math.PI / 360) * window.innerHeight / 2 + 4) + 'px');
  el.style.setProperty('--c', VW.onEn ? '#ff4a4a' : '#ffffff'); el.style.setProperty('--h', VW.hitT > 0 ? Math.min(1, VW.hitT * 6) : 0); el.dataset.k = VW.hitK ? 'k' : VW.hitS ? 's' : '';
  { const hm = el.querySelector && el.querySelector('.hm'); if (hm) hm.style.transform = 'scale(' + (1 + VW.hitT * (VW.hitK ? 1.6 : 0.8)) + ')'; }
}
function xhBuild() {
  const el = $('reticle'); if (!el) return; el.dataset.s = xhStyle;
  const S = { dot: '<i class="d"></i>', cross: '<i class="a1"></i><i class="a2"></i><i class="a3"></i><i class="a4"></i><i class="d"></i>', circle: '<i class="r"></i><i class="d"></i>', bracket: '<i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i><i class="d"></i>', scope: '<i class="sr"></i><i class="sh"></i><i class="sv"></i><i class="d"></i>' };
  el.innerHTML = S[xhStyle] + '<b class="hm"><i></i><i></i><i></i><i></i></b>'; const b = $('xhBtn'); if (b) b.textContent = 'Crosshair: ' + XHN[xhStyle];
}
function gunHud(on) {
  let am = $('ammo');
  if (!am) {
    am = document.createElement('button'); am.id = 'ammo'; am.style.cssText = 'display:none;position:fixed;left:calc(50% + 46px);top:calc(50% + 26px);z-index:7;font:700 14px system-ui;color:#fff;background:#0b122099;border:1px solid #4a5a7a;border-radius:8px;padding:5px 9px;touch-action:none;text-align:left'; document.body.appendChild(am);
    am.addEventListener('pointerdown', e => { VW.rl = true; e.stopPropagation(); e.preventDefault(); });
    const bar = document.createElement('div'); bar.id = 'rlBar'; bar.style.cssText = 'display:none;position:fixed;left:calc(50% - 60px);top:calc(50% + 62px);width:120px;z-index:6;pointer-events:none;text-align:center;font:700 10px system-ui;letter-spacing:2px;color:#fff;text-shadow:0 1px 2px #000';
    bar.innerHTML = 'RELOADING<div style="height:6px;margin-top:3px;background:#0b1220cc;border:1px solid #ffffff66;border-radius:4px;overflow:hidden"><div id="rlFill" style="height:100%;width:0;background:#48e0d0"></div></div>'; document.body.appendChild(bar);
  }
  const s = on && cmdrSoldier(), show = !!(s && s.wpn && !s.onVeh && !s.gat), rl = show && s.reloadT > 0;
  const fpv = FPV.show; am.style.left = fpv ? 'auto' : 'calc(50% + 46px)'; am.style.top = fpv ? 'auto' : 'calc(50% + 26px)'; am.style.right = fpv ? 'max(8px,env(safe-area-inset-right))' : 'auto'; am.style.bottom = fpv ? '296px' : 'auto';
  am.style.display = show ? 'block' : 'none'; $('rlBar').style.display = rl ? 'block' : 'none';
  if (!show) return;
  const t = WPN[s.wpn].n + '  ' + (rl ? '--' : s.mag) + ' / ' + s.def.mag; if (am.textContent !== t) am.textContent = t;
  am.style.color = !rl && s.mag <= s.def.mag * 0.25 ? '#ffb04a' : '#fff';
  if (rl) $('rlFill').style.width = Math.round(clamp(1 - s.reloadT / (s.rlDur || s.def.reload), 0, 1) * 100) + '%';
}
function vitalsHud(on) {   // your shield and health, big and on screen; gold shows extra overshield
  let el = $('vit');
  if (!el) {
    el = document.createElement('div'); el.id = 'vit'; el.style.cssText = 'display:none;position:fixed;left:50%;transform:translateX(-50%);top:96px;width:min(320px,62vw);z-index:6;pointer-events:none;font:700 11px system-ui;color:#fff;text-shadow:0 1px 2px #000';
    const bar = (id, h, col) => '<div style="position:relative;height:' + h + 'px;margin-top:3px;background:#0b1220cc;border:1px solid #ffffff77;border-radius:5px;overflow:hidden"><div id="' + id + '" style="height:100%;background:' + col + '"></div>';
    el.innerHTML = bar('vSh', 12, '#4fd0ff') + '<div id="vOs" style="position:absolute;left:0;top:0;bottom:0;background:#ffd25a"></div></div>' + bar('vHp', 9, '#6bff9a') + '</div><div id="vTx" style="text-align:center;margin-top:2px"></div>'; document.body.appendChild(el);
  }
  const s = on && cmdrSoldier(); el.style.display = s ? 'block' : 'none'; if (!s) return;
  const sh = clamp(s.sh / (s.maxSh || 1), 0, 1), os = clamp((s.sh - s.maxSh) / (s.maxSh * 0.6 || 1), 0, 1), hp = clamp(s.hp / s.def.hp, 0, 1);
  $('vSh').style.width = sh * 100 + '%'; $('vOs').style.width = os * 100 + '%'; $('vHp').style.width = hp * 100 + '%'; $('vHp').style.background = hp < 0.35 ? '#ff5a7a' : hp < 0.65 ? '#ffb347' : '#6bff9a';
  $('vSh').parentNode.style.display = s.maxSh ? '' : 'none';
  const t = (s.maxSh ? 'SHIELD ' + Math.ceil(Math.max(0, s.sh)) + '  \u00b7  ' : '') + 'HEALTH ' + Math.ceil(Math.max(0, s.hp)) + (adm.on && adm.god ? '  \u00b7  GOD MODE ON' : ''); if ($('vTx').textContent !== t) $('vTx').textContent = t;
}
function aimUI(on) {
  vitalsHud(on);
  gunHud(on);
  let b = $('fpAim');
  if (!b) {
    const mk = (id, txt, css) => { const e = document.createElement('button'); e.id = id; e.textContent = txt; e.style.cssText = 'display:none;position:fixed;border-radius:50%;color:#fff;font:700 13px system-ui;z-index:7;touch-action:none;' + css; document.body.appendChild(e); return e; };
    const sf = 'max(8px,env(safe-area-inset-right))';
    b = mk('fpAim', 'AIM', 'right:calc(' + sf + ' + 275px);bottom:150px;width:68px;height:68px;background:#1f4a7acc;border:3px solid #7ac0ff');
    b.addEventListener('pointerdown', e => { VW.aimT = !VW.aimT; e.stopPropagation(); e.preventDefault(); });
    const cr = mk('fpCrouch', 'CROUCH', 'right:calc(' + sf + ' + 190px);bottom:225px;width:68px;height:68px;background:#4a3a1fcc;border:3px solid #ffc27a');
    cr.addEventListener('pointerdown', e => { stanceBtn(true); e.stopPropagation(); e.preventDefault(); }); const cu = () => stanceBtn(false); cr.addEventListener('pointerup', cu); cr.addEventListener('pointercancel', cu);
    const sw = mk('fpSwap', 'SWAP', 'right:calc(' + sf + ' + 270px);bottom:225px;width:68px;height:68px;background:#1f3a3fcc;border:3px solid #7fe0d0;font-size:11px');
    sw.addEventListener('pointerdown', e => { swapWeapon(); e.stopPropagation(); e.preventDefault(); });
    const ml = mk('fpMelee', 'MELEE', 'right:calc(' + sf + ' + 355px);bottom:150px;width:68px;height:68px;background:#5a2230cc;border:3px solid #ff8a8a');
    ml.addEventListener('pointerdown', e => { meleeStrike(); e.stopPropagation(); e.preventDefault(); });
    const bd = mk('fpBoard', 'BOARD', 'right:calc(' + sf + ' + 355px);bottom:225px;width:68px;height:68px;background:#3a2a5acc;border:3px solid #c9a0ff');
    bd.addEventListener('pointerdown', e => { boardPress(); e.stopPropagation(); e.preventDefault(); });
    const ab = document.createElement('button'); ab.id = 'asBtn'; ab.style.cssText = 'display:none;position:fixed;right:max(8px,env(safe-area-inset-right));top:220px;z-index:7;font:600 12px system-ui;color:#fff;background:#0b1220cc;border:1px solid #4a5a7a;border-radius:8px;padding:6px 9px'; document.body.appendChild(ab);
    { const eb = document.createElement('button'); eb.id = 'eyeBtn'; eb.style.cssText = ab.style.cssText; eb.style.top = '256px'; const lab = () => { eb.textContent = fpOn ? 'View: First person' : 'View: Third person'; VNAME.fp = fpOn ? 'First person' : 'Third-person'; const b = $('bView'); if (b && VW.v === 'fp') b.querySelector('small').textContent = VNAME.fp; }; lab(); eb.addEventListener('pointerdown', e => { fpOn = !fpOn; try { localStorage.setItem('zeta.eye', fpOn ? '1' : '0'); } catch (x) {} lab(); e.stopPropagation(); e.preventDefault(); }); document.body.appendChild(eb); }
    ab.textContent = 'Aim assist: ' + (assistOn ? 'On' : 'Off'); ab.onclick = () => { assistOn = !assistOn; ab.textContent = 'Aim assist: ' + (assistOn ? 'On' : 'Off'); try { localStorage.setItem('zeta.assist', assistOn ? '1' : '0'); } catch (e) {} };
    const xb = document.createElement('button'); xb.id = 'xhBtn'; xb.style.cssText = 'display:none;position:fixed;right:max(8px,env(safe-area-inset-right));top:184px;z-index:7;font:600 12px system-ui;color:#fff;background:#0b1220cc;border:1px solid #4a5a7a;border-radius:8px;padding:6px 9px'; document.body.appendChild(xb);
    xb.onclick = e => { xhStyle = XH[(XH.indexOf(xhStyle) + 1) % XH.length]; try { localStorage.setItem('zeta.xh', xhStyle); } catch (er) { } xhBuild(); e.stopPropagation(); }; xb.addEventListener('pointerdown', e => e.stopPropagation());
    xhBuild();
    const cv = $('canvas') || document.querySelector('canvas');
    window.addEventListener('pointerdown', e => { if (e.button === 2 && VW.man) VW.aimM = true; }); window.addEventListener('pointerup', e => { if (e.button === 2) VW.aimM = false; });
  }
  { const s = on && cmdrSoldier(), ride = s && s.onVeh === 'ride'; $('fpMelee').style.display = s && !s.onVeh ? 'block' : 'none'; const bd = $('fpBoard'); bd.style.display = s && (ride || boardTarget()) ? 'block' : 'none'; bd.textContent = ride ? 'EXIT' : 'BOARD'; }
  const d = on ? 'block' : 'none'; $('fpAim').style.display = d; $('fpCrouch').style.display = d; $('xhBtn').style.display = d; if ($('asBtn')) $('asBtn').style.display = d; if ($('eyeBtn')) $('eyeBtn').style.display = d; { const sw = $('fpSwap'), s = on && cmdrSoldier(); sw.style.display = d; if (s && s.wpn) sw.textContent = WPN[s.wpn].n.split(' ')[0].toUpperCase(); } $('fpAim').style.background = VW.aimT ? '#2f7ac8' : '#1f4a7acc';
  const cr = $('fpCrouch'); cr.textContent = VW.st === 2 ? 'PRONE' : VW.st === 1 ? 'STAND' : 'CROUCH';
}
// ---------------------------------------------------------------- Spartan skills: points from captain level, skill trees, active abilities
const SK = [
  { id: 'mark', n: 'Marksmanship', col: '#ffb347', d: 'Hit harder, reload faster, and open up when it counts.', sk: [
    { id: 'sharp', n: 'Sharpshooter', max: 5, req: 0, d: l => '+' + 6 * l + '% weapon damage' },
    { id: 'hands', n: 'Quick Hands', max: 5, req: 0, d: l => '-' + 8 * l + '% reload time' },
    { id: 'steady', n: 'Steady Aim', max: 3, req: 3, d: l => 'Tighter aim: -' + 8 * l + '% bullet spread when you control your Spartan' },
    { id: 'rapid', n: 'Rapid Fire', max: 1, req: 6, act: 1, d: () => 'Fire twice as fast for 6 seconds. Cooldown 40s. Key 6.' }] },
  { id: 'lead', n: 'Leadership', col: '#6bff9a', d: 'A bigger army that holds together and learns faster.', sk: [
    { id: 'recruit', n: 'Recruiter', max: 3, req: 0, d: l => '+' + l + ' army slot' + (l > 1 ? 's' : '') },
    { id: 'insp', n: 'Inspiring', max: 5, req: 0, d: l => 'Squads recover morale ' + 25 * l + '% faster and lose ' + 6 * l + '% less from casualties' },
    { id: 'learn', n: 'Quick Learners', max: 3, req: 3, d: l => 'Squads earn veteran ranks ' + 20 * l + '% faster' },
    { id: 'rally', n: 'Rally', max: 1, req: 6, act: 1, d: () => 'All your squads regain full morale, shields and 15% health. Cooldown 60s. Key 7.' }] },
  { id: 'vit', n: 'Vitality', col: '#4fd0ff', d: 'Health, shield and stamina for sprinting when you control your Spartan.', sk: [
    { id: 'tough', n: 'Tough', max: 5, req: 0, d: l => '+' + 8 * l + '% health and shield' },
    { id: 'stam', n: 'Stamina', max: 5, req: 0, d: l => '+' + 20 * l + ' stamina and ' + 10 * l + '% faster recovery' },
    { id: 'recov', n: 'Recovery', max: 3, req: 3, d: l => 'Shield recharges ' + (0.5 * l) + 's sooner and ' + 15 * l + '% faster' },
    { id: 'wind', n: 'Second Wind', max: 1, req: 6, act: 1, d: () => 'Instantly restore 60% health and all shield. Cooldown 90s. Key 8.' }] }
];
const SKSOON = [['Tactics', 'Faster ship abilities and a longer order range.'], ['Spartan', 'Armor, melee, grenades and overshield.']];
const skv = id => (camp.sk && camp.sk[id]) || 0;
const skSpent = tid => SK.find(t => t.id === tid).sk.reduce((a, s) => a + skv(s.id), 0);
const skTotal = () => (campLvl() - 1) * 2, skFree = () => skTotal() - SK.reduce((a, t) => a + skSpent(t.id), 0);
let skTab = 'mark';
function skStatsTxt() {
  const t = skv('tough'), hp = Math.round(110 * (1 + 0.08 * t)), sh = Math.round(170 * (1 + 0.08 * t));
  return 'Health ' + hp + ' &middot; Shield ' + sh + ' &middot; Damage +' + 6 * skv('sharp') + '% &middot; Reload -' + 8 * skv('hands') + '% &middot; Stamina ' + (100 + 20 * skv('stam')) + ' &middot; Army slots ' + campSlots();
}
function skShow() {
  let el = $('skills');
  if (!el) { el = document.createElement('div'); el.id = 'skills'; el.style.cssText = 'position:fixed;inset:0;z-index:9200;background:#070c16;color:#e6f4ff;font:15px system-ui,sans-serif;overflow:auto;padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px'; document.body.appendChild(el); const st = document.createElement('style'); st.textContent = '#skills button{font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:8px;padding:8px 12px;min-height:40px}#skills button.on{border-color:#6bff9a;background:#1d4a44}#skills button[disabled]{opacity:.4}#skills .skr{display:flex;gap:10px;align-items:center;justify-content:space-between;background:#0e1626;border:1px solid #2b3a5a;border-radius:10px;padding:10px 12px;width:100%;box-sizing:border-box}'; document.head.appendChild(st); }
  el.style.display = 'flex'; gal.pause = true; skDraw();
}
function skDraw() {
  const el = $('skills'), tr = SK.find(t => t.id === skTab), fr = skFree(), sp = skSpent(tr.id);
  el.innerHTML = '<div style="max-width:640px;width:100%;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:20px">Your skills</h2><button id="skClose">Close</button></div>' +
    '<div>' + rankName() + ' &middot; level ' + campLvl() + ' &middot; Skill points: <b style="color:#ffd9a0;font-size:18px">' + fr + '</b> <span style="opacity:.7;font-size:12px">(2 for every level)</span></div><div style="font-size:12px;opacity:.8">' + skStatsTxt() + '</div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap">' + SK.map(t => '<button data-tab="' + t.id + '"' + (t.id === skTab ? ' class="on"' : '') + ' style="border-color:' + t.col + '">' + t.n + ' (' + skSpent(t.id) + ')</button>').join('') + SKSOON.map(s => '<button disabled>' + s[0] + ' - soon</button>').join('') + '</div>' +
    '<div style="font-size:13px;opacity:.85">' + tr.d + '</div>' +
    tr.sk.map(s => { const lv = skv(s.id), lock = sp < s.req, can = fr > 0 && lv < s.max && !lock; return '<div class="skr"><div><b style="color:' + tr.col + '">' + s.n + '</b>' + (s.act ? ' <span style="font-size:11px;background:#7a1f1f;border-radius:4px;padding:1px 6px">ACTIVE</span>' : '') + ' <span style="letter-spacing:2px">' + '\u25cf'.repeat(lv) + '<span style="opacity:.35">' + '\u25cb'.repeat(s.max - lv) + '</span></span><br><span style="font-size:13px">' + (lv > 0 ? 'Now: ' + s.d(lv) : s.d(1)) + '</span>' + (lv > 0 && lv < s.max ? '<br><span style="font-size:12px;opacity:.7">Next: ' + s.d(lv + 1) + '</span>' : '') + (lock ? '<br><span style="font-size:12px;color:#ffb347">Locked: spend ' + s.req + ' points in ' + tr.n + ' first (' + sp + '/' + s.req + ')</span>' : '') + '</div><button data-up="' + s.id + '"' + (can ? ' class="on"' : ' disabled') + '>' + (lv >= s.max ? 'Max' : '+ 1') + '</button></div>'; }).join('') +
    '<div style="display:flex;gap:8px"><button id="skReset">Reset all skills</button></div><div style="font-size:12px;opacity:.65">More trees and deeper skills are coming. Resetting is free for now.</div></div>';
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { skTab = b.dataset.tab; skDraw(); });
  el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const s = tr.sk.find(x => x.id === b.dataset.up); if (skFree() > 0 && skv(s.id) < s.max && skSpent(tr.id) >= s.req) { camp.sk = camp.sk || {}; camp.sk[s.id] = skv(s.id) + 1; campSave(); skDraw(); } });
  $('skReset').onclick = () => { camp.sk = {}; campSave(); skDraw(); };
  $('skClose').onclick = () => { el.style.display = 'none'; const pe = $('pmenu'); if (pe && pe.style.display === 'block') { pmDraw(); return; } gal.pause = false; galHud(); };
}
function skInit(cm) {   // called when your Spartan is made at the start of a battle
  const rc = skv('recov'), st = skv('stam');
  cm.shDelay = 4 - 0.5 * rc; cm.shRate = 1 + 0.15 * rc; cm.skSteady = skv('steady');
  cm.stamMax = 100 + 20 * st; cm.stam = cm.stamMax; cm.stamRegen = 14 * (1 + 0.1 * st); cm.stamLock = false;
  cm.act = { rapid: { cd: 0, on: 0 }, rally: { cd: 0, on: 0 }, wind: { cd: 0, on: 0 } }; cm.cd0 = cm.def.cd;
  skActUI(); tpCmdUI();
}
function skActUI() {
  if (!window.addEventListener) return;
  let el = $('skAct');
  if (!el) { el = document.createElement('div'); el.id = 'skAct'; el.style.cssText = 'position:fixed;left:max(10px,env(safe-area-inset-left));bottom:150px;display:flex;flex-direction:column;gap:6px;z-index:7'; document.body.appendChild(el);
    const sb = document.createElement('div'); sb.id = 'stamBar'; sb.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(8px,env(safe-area-inset-bottom)) + 28px);width:200px;height:8px;background:#0b1a22cc;border:1px solid #2b5666;border-radius:5px;z-index:7;display:none'; sb.innerHTML = '<i style="display:block;height:100%;width:100%;background:#6bd0ff;border-radius:4px"></i>'; document.body.appendChild(sb); }
  const list = [['rapid', 'Rapid Fire', '6'], ['rally', 'Rally', '7'], ['wind', 'Second Wind', '8']].filter(x => skv(x[0]) > 0);
  el.innerHTML = list.map(x => '<button class="b" data-sk="' + x[0] + '">' + x[1] + '<small>[' + x[2] + '] ready</small></button>').join(''); el.style.display = list.length ? 'flex' : 'none';
  el.querySelectorAll('button').forEach(b => { b.onclick = () => skUse(b.dataset.sk); });
}
function skActRefresh(reg) {
  const el = $('skAct'); if (el && el.querySelectorAll) el.querySelectorAll('button').forEach(b => { const a = reg.act[b.dataset.sk]; if (!a) return; const t = a.on > 0 ? 'ACTIVE ' + Math.ceil(a.on) + 's' : a.cd > 0 ? Math.ceil(a.cd) + 's' : 'ready'; if (b.dataset.t !== t) { b.dataset.t = t; b.querySelector('small').textContent = t; b.style.opacity = a.cd > 0 && !(a.on > 0) ? 0.55 : 1; } });
  const sb = $('stamBar'); if (sb && sb.style) { sb.style.display = VW.man && reg.stamMax ? 'block' : 'none'; if (sb.firstChild && reg.stamMax) { sb.firstChild.style.width = Math.max(0, reg.stam / reg.stamMax * 100) + '%'; sb.firstChild.style.background = reg.stamLock ? '#ff7a5a' : '#6bd0ff'; } }
}
function cmdrSkillTick(reg, dt) {
  if (VW.fol && reg.alive[0]) folTick(reg.alive[0]);
  const a = reg.act; for (const k in a) if (a[k].cd > 0) a[k].cd -= dt;
  if (a.rapid.on > 0) { a.rapid.on -= dt; if (a.rapid.on <= 0) reg.def.cd = reg.cd0; }
  if (reg.stamMax) {
    if (simT - (reg.sprT || -9) < 0.15) { reg.stam = Math.max(0, reg.stam - 22 * dt); reg.stamT = simT; if (reg.stam <= 0) reg.stamLock = true; }
    else if (simT - (reg.stamT || -9) > 1) reg.stam = Math.min(reg.stamMax, reg.stam + reg.stamRegen * dt);
    if (reg.stamLock && reg.stam > reg.stamMax * 0.25) reg.stamLock = false;
  }
  skActRefresh(reg);
}
function skUse(id) {
  const reg = VW.cmdr; if (!reg || !reg.act || reg.gone || reg.cmDown || !started || paused || skv(id) < 1) return; const a = reg.act[id]; if (!a || a.cd > 0) return; const s = reg.alive && reg.alive[0]; if (!s) return;
  if (id === 'rapid') { a.on = 6; a.cd = 40; reg.def.cd = reg.cd0 * 0.5; say('Rapid fire!'); ringFx(s.x, s.z, 4, 0.8, 0xffb347); }
  else if (id === 'rally') { a.cd = 60; for (const r of regs) if (r.side === 'U' && !r.ally && !r.gone && !r.struct && !r.cmdr) { if (!r.routing) r.morale = 100; for (const q of r.alive) { q.hp = Math.min(q.def.hp, q.hp + q.def.hp * 0.15); q.sh = q.maxSh; q.flash = 0.3; q.fc = [0.2, 1, 0.4]; } } say('Rally! Your squads are steady again'); ringFx(s.x, s.z, 14, 1.2, 0x6bff9a); }
  else if (id === 'wind') { a.cd = 90; s.hp = Math.min(s.def.hp, s.hp + s.def.hp * 0.6); s.sh = s.maxSh; s.flash = 0.5; s.fc = [0.2, 1, 0.4]; say('Second wind'); ringFx(s.x, s.z, 5, 1, 0x4fd0ff); }
}
// ---------------------------------------------------------------- galaxy map: a big map to explore. Planets, stations, three factions, your cruiser
const GW = 4000, GH = 2400, GSPD = 40, GSIGHT = 360;
const GCOL = { U: '#4fd0ff', C: '#b04cff', R: '#ffa040', N: '#9aa8b8' }, GNAME = { U: 'UNSC', C: 'Covenant', R: 'Rebels', N: 'Unclaimed' }, GRGB = { U: '79,208,255', C: '176,76,255', R: '255,160,64', N: '150,165,185' };
const WN = [
  // UNSC worlds (6)
  { id: 'earth', k: 'p', n: 'Earth', f: 'U', x: 300, y: 1200, r: 50, hue: [40, 90, 190], land: [70, 140, 70], lights: 360, moons: 1, pop: '10.3 billion', d: 'Humanity\u2019s home. If the Covenant get here, the war is over.' },
  { id: 'mars', k: 'p', n: 'Mars', f: 'U', x: 560, y: 1640, r: 32, hue: [170, 90, 60], land: [140, 70, 50], lights: 150, moons: 2, pop: '48 million', d: 'Red desert and domed cities. The fleet yards build your ships here.' },
  { id: 'reach', k: 'p', n: 'Reach', f: 'U', x: 650, y: 700, r: 38, hue: [90, 120, 160], land: [90, 130, 90], lights: 220, moons: 1, pop: '700 million', d: 'A fortress world with the best soldiers in the fleet.' },
  { id: 'arcadia', k: 'p', n: 'Arcadia', f: 'U', x: 1000, y: 1250, r: 30, hue: [80, 150, 110], land: [150, 140, 90], lights: 170, moons: 0, pop: '90 million', d: 'Farms and orchards. It feeds half the frontier.' },
  { id: 'meridian', k: 'p', n: 'Meridian', f: 'U', x: 1050, y: 1900, r: 30, hue: [120, 110, 150], land: [90, 120, 140], lights: 130, moons: 1, pop: '30 million', d: 'A mining colony on the edge of Covenant space.' },
  { id: 'alexandria', k: 'p', n: 'New Alexandria', f: 'U', x: 1020, y: 420, r: 30, hue: [100, 130, 170], land: [120, 140, 100], lights: 190, moons: 0, pop: '210 million', d: 'A university world and a major supply port.' },
  // Covenant worlds (8), the campaign targets. tier is the order of difficulty
  { id: 'c0', k: 'p', f: 'C', tier: 0, x: 1250, y: 700, r: 28, hue: [90, 140, 70], land: [150, 130, 70], lights: 70, moons: 0, pop: '' },
  { id: 'c1', k: 'p', f: 'C', tier: 1, x: 1500, y: 1750, r: 30, hue: [170, 200, 230], land: [210, 225, 240], lights: 70, moons: 1, pop: '' },
  { id: 'c2', k: 'p', f: 'C', tier: 2, x: 1900, y: 1000, r: 30, hue: [190, 110, 70], land: [120, 70, 50], lights: 80, moons: 1, pop: '' },
  { id: 'c3', k: 'p', f: 'C', tier: 3, x: 2250, y: 1950, r: 32, hue: [70, 60, 70], land: [210, 90, 30], lights: 80, moons: 0, pop: '' },
  { id: 'c4', k: 'p', f: 'C', tier: 4, x: 2500, y: 600, r: 32, hue: [70, 150, 190], land: [200, 200, 190], lights: 90, moons: 2, pop: '' },
  { id: 'c5', k: 'p', f: 'C', tier: 5, x: 2900, y: 1400, r: 34, hue: [50, 120, 140], land: [80, 110, 100], lights: 100, moons: 0, pop: '' },
  { id: 'c6', k: 'p', f: 'C', tier: 6, x: 3300, y: 800, r: 36, hue: [60, 55, 70], land: [110, 90, 120], lights: 110, moons: 1, pop: '' },
  { id: 'c7', k: 'p', f: 'C', tier: 7, x: 3700, y: 1250, r: 44, hue: [200, 70, 70], land: [120, 40, 70], lights: 160, moons: 2, ring: 1, pop: '' },
  // Rebel worlds (3)
  { id: 'freeport', k: 'p', n: 'Freeport', f: 'R', x: 1750, y: 1350, r: 28, hue: [150, 120, 80], land: [110, 100, 60], lights: 120, moons: 1, pop: '12 million', d: 'A free port. The rebels here sell to anyone who pays.', arr: 'The rebels watch your cruiser closely. They have nothing to trade yet.' },
  { id: 'ironcove', k: 'p', n: 'Iron Cove', f: 'R', x: 2650, y: 2150, r: 26, hue: [110, 100, 110], land: [140, 100, 70], lights: 90, moons: 0, pop: '6 million', d: 'Shipbreakers and smugglers on a rocky coast.', arr: 'Shipbreakers wave you off. Not today.' },
  { id: 'coldanchor', k: 'p', n: 'Cold Anchor', f: 'R', x: 2300, y: 250, r: 26, hue: [150, 180, 210], land: [220, 230, 240], lights: 80, moons: 1, pop: '4 million', d: 'A frozen hideout for rebels who left the UNSC.', arr: 'The rebels of Cold Anchor keep their distance.' },
  // Unclaimed (3)
  { id: 'dust', k: 'p', n: 'Dust Moon', f: 'N', x: 1350, y: 260, r: 24, hue: [150, 140, 120], land: [120, 110, 100], lights: 0, moons: 0, pop: 'Empty', d: 'A dead moon. Nobody holds it yet.', arr: 'Nothing here but dust.' },
  { id: 'salt', k: 'p', n: 'Salt Flats', f: 'N', x: 1250, y: 2150, r: 28, hue: [210, 200, 190], land: [235, 230, 225], lights: 0, moons: 0, pop: 'Empty', d: 'White salt plains. Nobody holds it yet.', arr: 'Wind and salt. Nobody lives here.' },
  { id: 'verdant', k: 'p', n: 'Verdant', f: 'N', x: 3200, y: 2100, r: 30, hue: [50, 150, 70], land: [30, 110, 50], lights: 0, moons: 1, pop: 'Empty', d: 'A green world far from anyone. Nobody holds it yet.', arr: 'A beautiful empty world. Perhaps someone will settle it.' },
  // Stations (12)
  { id: 'alpha', k: 's', n: 'Outpost Alpha', f: 'U', x: 520, y: 980, r: 16, d: 'A UNSC supply outpost.' },
  { id: 'relay', k: 's', n: 'Relay Beta', f: 'U', x: 920, y: 880, r: 16, d: 'A comms relay with a small dock.' },
  { id: 'dock', k: 's', n: 'Dock Gamma', f: 'U', x: 1180, y: 1480, r: 16, d: 'A fleet dock at the edge of Covenant space.' },
  { id: 'anvil', k: 's', n: 'Anvil Station', f: 'U', x: 840, y: 560, r: 16, d: 'A weapons depot guarding Reach.' },
  { id: 'keystone', k: 's', n: 'Keystone', f: 'U', x: 760, y: 2150, r: 16, d: 'A repair yard on the southern lane.' },
  { id: 'spire', k: 's', n: 'Citadel Spire', f: 'C', x: 2050, y: 1550, r: 18, d: 'A Covenant station. Its fleet patrols nearby.', arr: 'A Covenant station. It is far too well defended for now.' },
  { id: 'reliq', k: 's', n: 'Reliquary', f: 'C', x: 2700, y: 1000, r: 18, d: 'A Covenant station, home of a fleetmaster.', arr: 'A Covenant station. It is far too well defended for now.' },
  { id: 'array', k: 's', n: 'Sanctum Array', f: 'C', x: 3050, y: 1850, r: 18, d: 'A Covenant sensor station.', arr: 'A Covenant station. It is far too well defended for now.' },
  { id: 'prow', k: 's', n: 'Vigil Prow', f: 'C', x: 3400, y: 1500, r: 18, d: 'A Covenant warship dock.', arr: 'A Covenant station. It is far too well defended for now.' },
  { id: 'rest', k: 's', n: 'Smugglers\u2019 Rest', f: 'R', x: 1980, y: 620, r: 16, d: 'A rebel station built from old hulls.', arr: 'Rebel smugglers eye you through the viewport. They do not open the dock.' },
  { id: 'scrap', k: 's', n: 'Scrap Yard', f: 'R', x: 2450, y: 1800, r: 16, d: 'A rebel junk yard in a wreck field.', arr: 'The rebels of the Scrap Yard are busy stripping a wreck.' },
  { id: 'derelict', k: 's', n: 'Derelict Echo', f: 'N', x: 1500, y: 1450, r: 16, d: 'A dead UNSC cruiser. Nobody holds it.', arr: 'A dead cruiser. The lights are out. Maybe there is something to find here later.' }
];
WN.forEach(n => { if (n.tier !== undefined) { n.n = PLANETS[n.tier].n; n.d = PLANETS[n.tier].d; } if (n.k === 'p') n.r = Math.round(n.r * 1.5); });
const NPCS = [
  { id: 'vance', n: 'Admiral Leona Vance', f: 'U', t: 'Fleet Admiral', ship: 'UNSC Resolute Hope', at: 'earth', obj: 'Keep Earth\u2019s orbit safe and push the Covenant back to the Outer Colonies.' },
  { id: 'okoro', n: 'Commander Jax Okoro', f: 'U', t: 'Frigate Commander', ship: 'UNSC Iron Promise', at: 'reach', obj: 'Rebuild the defences of Reach and hunt Covenant raiders.' },
  { id: 'singh', n: 'Captain Dara Singh', f: 'U', t: 'Cruiser Captain', ship: 'UNSC Long Watch', at: 'relay', obj: 'Patrol the frontier and keep the supply lanes open.' },
  { id: 'vakar', n: 'Zealot Ulra \u2019Vakar', f: 'C', t: 'Fleetmaster', ship: 'Blade of Mercy', at: 'c7', obj: 'Break the human lines and carry the war to Earth.' },
  { id: 'kesa', n: 'Shipmaster Rho \u2019Kesa', f: 'C', t: 'Shipmaster', ship: 'Sacred Tithe', at: 'c4', obj: 'Glass every human world within reach.' },
  { id: 'murai', n: 'Fleetmaster Tavo \u2019Murai', f: 'C', t: 'Fleetmaster', ship: 'Pious Flame', at: 'reliq', obj: 'Hunt the Spartan who keeps breaking Covenant garrisons.' },
  { id: 'kane', n: 'Marta Kane', f: 'R', t: 'Rebel Captain', ship: 'Free Harbor', at: 'freeport', obj: 'Keep her people alive. She trades with anyone who pays.' },
  { id: 'doyle', n: 'Silas Doyle', f: 'R', t: 'Rebel Leader', ship: 'Broken Chain', at: 'scrap', obj: 'Free the colonies from the UNSC and the Covenant alike.' }
];
const WNB = {}; WN.forEach(n => WNB[n.id] = n);
const gOwn = n => (camp.war && camp.war.own[n.id]) || ((n.tier !== undefined && camp.lib && camp.lib[n.tier]) ? 'U' : n.f);
const gal = { on: false, t: 0, spd: 1, pause: false, tip: '', tipT: 0, raf: 0, last: 0, cv: null, cx: 420, cy: 1200, z: 0.8, follow: true, W: 800, H: 600, ptr: new Map(), pd: 0, sel: null, fog: null, spr: {}, wake: [], neb: [], stars: [], belts: [] };
function gRnd(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function gHash(str) { let h = 7; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) % 2147483647; return h; }
{ const r = gRnd(11); for (let i = 0; i < 900; i++) gal.stars.push([r() * GW, r() * GH, r() * 1.6 + 0.4, r()]);
  for (const [x, y, rad, col] of [[500, 500, 520, '40,70,170'], [1600, 400, 460, '90,60,170'], [2300, 1300, 600, '60,60,120'], [3300, 400, 520, '150,50,170'], [3600, 1900, 560, '120,40,150'], [1000, 2100, 480, '40,110,150'], [2700, 2100, 420, '120,80,60'], [200, 2000, 400, '40,70,140']]) gal.neb.push([x, y, rad, col]);
  for (const [bx, by, br, a0, a1] of [[1500, 1100, 260, 0.2, 2.4], [2700, 1500, 300, 3.3, 5.4], [3200, 1150, 240, 0.6, 2.2]]) for (let i = 0; i < 130; i++) { const a = a0 + (a1 - a0) * r(), rr = br + (r() - 0.5) * 60; gal.belts.push([bx + Math.cos(a) * rr, by + Math.sin(a) * rr * 0.55, r() * 2.4 + 0.6]); } }
function galTip(t, s) { gal.tip = t; gal.tipT = s || 4; }
function gDiscover() {
  camp.disc = camp.disc || {}; let first = null;
  for (const n of WN) if (!camp.disc[n.id] && Math.hypot(n.x - camp.gx, n.y - camp.gy) < GSIGHT) { camp.disc[n.id] = 1; if (!first) first = n; }
  if (first && gal.on) galTip('Discovered: ' + first.n + ' (' + GNAME[gOwn(first)] + ')');
}
function gFogPunch(x, y) {
  const f = gal.fog; if (!f) return; const c = f.getContext('2d'), px = x / 16, py = y / 16, rr = (GSIGHT + 30) / 16;
  c.globalCompositeOperation = 'destination-out'; const g = c.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
}
function gFogBuild() {
  if (!gal.fog) { gal.fog = document.createElement('canvas'); gal.fog.width = GW / 16; gal.fog.height = GH / 16; }
  const c = gal.fog.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, gal.fog.width, gal.fog.height); c.fillStyle = 'rgba(2,4,9,.93)'; c.fillRect(0, 0, gal.fog.width, gal.fog.height);
  for (const p of camp.trail || []) gFogPunch(p[0], p[1]);
}
function gSprite(n, ow) {
  const key = n.id + ow; if (gal.spr[key]) return gal.spr[key];
  const S = 340, R = 100, cx = S / 2, cy = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), r = gRnd(gHash(n.id)), rgb = GRGB[ow], h = n.hue, ld = n.land || [h[1], h[0], h[2]];
  let g = c.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.55); g.addColorStop(0, 'rgba(' + rgb + ',.6)'); g.addColorStop(0.3, 'rgba(' + rgb + ',.2)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 1.55, 0, 7); c.fill();
  const ring = back => { if (!n.ring) return; c.save(); c.translate(cx, cy); c.rotate(-0.35); c.strokeStyle = 'rgba(235,205,150,.55)'; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, R * 1.55, R * 0.42, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); c.stroke(); c.strokeStyle = 'rgba(180,150,110,.4)'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, R * 1.35, R * 0.36, 0, back ? Math.PI : 0, back ? Math.PI * 2 : Math.PI); c.stroke(); c.restore(); };
  ring(true);
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
  g = c.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.1); g.addColorStop(0, 'rgb(' + h.map(v => Math.min(255, v + 55)).join(',') + ')'); g.addColorStop(1, 'rgb(' + h.map(v => Math.round(v * 0.6)).join(',') + ')'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.95, w = R * (0.12 + r() * 0.3), v = 0.75 + r() * 0.5; c.fillStyle = 'rgba(' + ld.map(q => Math.min(255, Math.round(q * v))).join(',') + ',' + (0.55 + r() * 0.3) + ')'; c.beginPath(); c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, w, w * (0.4 + r() * 0.5), r() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R * 0.95; c.fillStyle = 'rgba(255,255,255,' + (0.1 + r() * 0.16) + ')'; c.beginPath(); c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * (0.1 + r() * 0.3), R * (0.03 + r() * 0.06), r() * 3, 0, 7); c.fill(); }
  if (n.tier !== undefined && ow === 'C') { for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(160,60,230,' + (0.08 + r() * 0.1) + ')'; c.beginPath(); c.arc(cx + (r() - 0.5) * R * 1.4, cy + (r() - 0.5) * R * 1.4, R * (0.15 + r() * 0.25), 0, 7); c.fill(); } }
  const dx = 0.75, dy = 0.66; g = c.createLinearGradient(cx - dx * R, cy - dy * R, cx + dx * R, cy + dy * R); g.addColorStop(0, 'rgba(0,0,12,0)'); g.addColorStop(0.4, 'rgba(0,0,12,0)'); g.addColorStop(0.75, 'rgba(0,0,12,.78)'); g.addColorStop(1, 'rgba(0,0,12,.94)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  const cnt = ow === 'C' ? Math.max(30, n.lights) : n.lights;
  if (cnt > 0) {
    const cols = ow === 'U' ? ['#fff2cc', '#ffe08a', '#cfe8ff'] : ow === 'R' ? ['#ffb050', '#ff9030', '#ffd080'] : ['#d890ff', '#b060ff', '#f0b0ff'], cen = []; for (let i = 0; i < 9; i++) cen.push([r() * 6.28, Math.sqrt(r()) * R * 0.9]);
    c.shadowColor = ow === 'C' ? '#b04cff' : '#ffd070'; c.shadowBlur = 6;
    for (let i = 0, tries = 0; i < cnt && tries < cnt * 8; tries++) { const ce = cen[(r() * cen.length) | 0], a = ce[0] + (r() - 0.5) * 1.1, d = Math.max(0, Math.min(R * 0.97, ce[1] + (r() - 0.5) * R * 0.55)), x = Math.cos(a) * d, y = Math.sin(a) * d, t = (x * dx + y * dy) / R; if (t < 0.18 || x * x + y * y > R * R * 0.94) continue; c.fillStyle = cols[(r() * cols.length) | 0]; const s = 1.2 + r() * (ow === 'C' ? 3 : 1.8) * Math.min(1, t + 0.4); c.fillRect(cx + x, cy + y, s, s); i++; }
    c.shadowBlur = 0;
  }
  g = c.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,.5)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R - 1, 3.93 - 0.9, 3.93 + 0.9); c.stroke();
  ring(false);
  return (gal.spr[key] = { cv, S, R });
}
function gShip(c, L, thrust, t) {   // a UNSC cruiser seen from above, nose to the right
  const w = L * 0.32;
  if (thrust) for (const s of [-1, 1]) { const g = c.createRadialGradient(-L * 0.52, s * w * 0.3, 0, -L * 0.6, s * w * 0.3, L * 0.26); g.addColorStop(0, 'rgba(150,215,255,.95)'); g.addColorStop(1, 'rgba(110,190,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(-L * 0.6, s * w * 0.3, L * 0.26, 0, 7); c.fill(); }
  const hull = (k) => { c.beginPath(); c.moveTo(L * 0.5 * k, 0); c.lineTo(L * 0.36 * k, -w * 0.3 * k); c.lineTo(L * 0.12 * k, -w * 0.52 * k); c.lineTo(-L * 0.18 * k, -w * 0.64 * k); c.lineTo(-L * 0.42 * k, -w * 0.52 * k); c.lineTo(-L * 0.5 * k, -w * 0.34 * k); c.lineTo(-L * 0.5 * k, w * 0.34 * k); c.lineTo(-L * 0.42 * k, w * 0.52 * k); c.lineTo(-L * 0.18 * k, w * 0.64 * k); c.lineTo(L * 0.12 * k, w * 0.52 * k); c.lineTo(L * 0.36 * k, w * 0.3 * k); c.closePath(); };
  let g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#7e91a6'); g.addColorStop(0.5, '#cbd7e3'); g.addColorStop(1, '#5f7186'); c.fillStyle = g; c.strokeStyle = '#142030'; c.lineWidth = Math.max(0.6, L * 0.012); hull(1); c.fill(); c.stroke();
  c.fillStyle = '#44566a'; c.fillRect(-L * 0.44, -w * 0.12, L * 0.82, w * 0.24);
  c.strokeStyle = 'rgba(25,40,58,.55)'; c.lineWidth = Math.max(0.4, L * 0.006); c.beginPath(); for (let i = -3; i <= 3; i++) { const x = i * L * 0.11; c.moveTo(x, -w * 0.55); c.lineTo(x, -w * 0.14); c.moveTo(x, w * 0.14); c.lineTo(x, w * 0.55); } c.stroke();
  c.fillStyle = '#e4edf5'; c.fillRect(L * 0.2, -w * 0.13, L * 0.12, w * 0.26); c.fillStyle = '#7ad0ff'; c.fillRect(L * 0.3, -w * 0.07, L * 0.025, w * 0.14);
  for (const s of [-1, 1]) { for (const tx of [-0.32, -0.12, 0.06]) { c.fillStyle = '#2a3646'; c.beginPath(); c.arc(L * tx, s * w * 0.44, L * 0.03, 0, 7); c.fill(); c.fillStyle = '#9fb4c8'; c.beginPath(); c.arc(L * tx, s * w * 0.44, L * 0.014, 0, 7); c.fill(); }
    c.fillStyle = '#1d2733'; c.fillRect(-L * 0.58, s * w * 0.3 - w * 0.12, L * 0.1, w * 0.24); c.fillStyle = thrust ? '#aee0ff' : '#506070'; c.fillRect(-L * 0.585, s * w * 0.3 - w * 0.05, L * 0.03, w * 0.1); }
  c.fillStyle = '#ffe9a8'; for (let i = 0; i < 14; i++) { const x = -L * 0.38 + i * L * 0.052; c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 1.3 + i); c.fillRect(x, -w * 0.58 + (i % 2) * w * 0.03, L * 0.012, L * 0.012); c.fillRect(x, w * 0.56 - (i % 2) * w * 0.03, L * 0.012, L * 0.012); } c.globalAlpha = 1;
  if (Math.sin(t * 5) > 0) { c.fillStyle = '#ff4a4a'; c.beginPath(); c.arc(-L * 0.18, -w * 0.64, L * 0.022, 0, 7); c.fill(); c.fillStyle = '#4aff7a'; c.beginPath(); c.arc(-L * 0.18, w * 0.64, L * 0.022, 0, 7); c.fill(); }
}
function gSmall(c, f, L, t) {   // small faction ships for the other commanders
  if (f === 'U') { gShip(c, L, false, t); return; }
  if (f === 'C') { const g = c.createLinearGradient(0, -L * 0.3, 0, L * 0.3); g.addColorStop(0, '#d9a8ff'); g.addColorStop(1, '#6a2fa8'); c.fillStyle = g; c.strokeStyle = '#2a0f48'; c.lineWidth = Math.max(0.5, L * 0.02); c.beginPath(); c.moveTo(L * 0.5, 0); c.quadraticCurveTo(L * 0.1, -L * 0.5, -L * 0.45, -L * 0.2); c.quadraticCurveTo(-L * 0.2, 0, -L * 0.45, L * 0.2); c.quadraticCurveTo(L * 0.1, L * 0.5, L * 0.5, 0); c.fill(); c.stroke(); c.fillStyle = 'rgba(210,140,255,' + (0.6 + 0.3 * Math.sin(t * 3)) + ')'; c.beginPath(); c.arc(-L * 0.1, 0, L * 0.07, 0, 7); c.fill(); return; }
  c.fillStyle = '#8a5a30'; c.strokeStyle = '#2a1608'; c.lineWidth = Math.max(0.5, L * 0.02); c.fillRect(-L * 0.45, -L * 0.14, L * 0.9, L * 0.28); c.strokeRect(-L * 0.45, -L * 0.14, L * 0.9, L * 0.28); c.fillStyle = '#d98a3a'; c.fillRect(L * 0.18, -L * 0.1, L * 0.2, L * 0.2); c.fillStyle = '#5a3a20'; c.fillRect(-L * 0.3, -L * 0.2, L * 0.2, L * 0.4); c.fillStyle = '#ffd080'; c.fillRect(L * 0.38, -L * 0.04, L * 0.06, L * 0.08);
}
function gStation(c, n, ow, t) {
  c.save(); c.translate(n.x, n.y); const rgb = GRGB[ow], R = n.r;
  const gl = c.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 2.4); gl.addColorStop(0, 'rgba(' + rgb + ',.35)'); gl.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, R * 2.4, 0, 7); c.fill();
  if (ow === 'C') { c.rotate(t * 0.1); const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#d9a8ff'); g.addColorStop(1, '#5a2590'); c.fillStyle = g; c.strokeStyle = '#2a0f48'; c.lineWidth = 1.5; for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, -R * 0.3); c.lineTo(R * 0.35, -R * 0.35); c.lineTo(0, -R * 1.5); c.lineTo(-R * 0.35, -R * 0.35); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = 'rgba(220,150,255,' + (0.7 + 0.25 * Math.sin(t * 3)) + ')'; c.beginPath(); c.arc(0, 0, R * 0.38, 0, 7); c.fill(); }
  else if (n.id === 'derelict') { c.rotate(0.6); c.fillStyle = '#3c4654'; c.strokeStyle = '#161c24'; c.lineWidth = 1.5; c.fillRect(-R * 1.4, -R * 0.4, R * 1.5, R * 0.8); c.strokeRect(-R * 1.4, -R * 0.4, R * 1.5, R * 0.8); c.fillRect(R * 0.3, -R * 0.3, R * 0.9, R * 0.35); c.fillStyle = '#242c36'; c.fillRect(-R * 0.3, R * 0.1, R * 0.5, R * 0.9); if (Math.sin(t * 9 + 2) > 0.92) { c.fillStyle = '#ffd070'; c.beginPath(); c.arc(R * 0.2, R * 0.5, 2.5, 0, 7); c.fill(); } }
  else if (ow === 'R') { c.rotate(t * 0.08); c.fillStyle = '#7a5230'; c.strokeStyle = '#2a1608'; c.lineWidth = 1.5; c.fillRect(-R * 0.6, -R * 0.6, R * 1.2, R * 1.2); c.strokeRect(-R * 0.6, -R * 0.6, R * 1.2, R * 1.2); c.fillStyle = '#a06a3a'; c.fillRect(-R * 1.4, -R * 0.2, R * 0.8, R * 0.4); c.fillRect(R * 0.6, -R * 0.2, R * 0.8, R * 0.4); c.fillStyle = '#5a6a7a'; c.fillRect(-R * 0.2, -R * 1.3, R * 0.4, R * 0.7); c.fillStyle = '#ffb050'; c.fillRect(-R * 0.2, -R * 0.2, R * 0.4, R * 0.4); }
  else { c.rotate(t * 0.15); const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#9fb7d6'); g.addColorStop(1, '#3a4a66'); c.fillStyle = g; c.strokeStyle = '#d9e8ff'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a2438'; c.beginPath(); c.arc(0, 0, R * 0.4, 0, 7); c.fill(); c.strokeStyle = '#9fb7d6'; c.beginPath(); c.moveTo(-R * 1.7, 0); c.lineTo(-R, 0); c.moveTo(R * 1.7, 0); c.lineTo(R, 0); c.stroke(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.fillStyle = Math.sin(t * 2 + k) > 0 ? '#7ad0ff' : '#2a4a66'; c.fillRect(Math.cos(a) * R * 0.72 - 1, Math.sin(a) * R * 0.72 - 1, 2.4, 2.4); } }
  c.restore();
}
function gNpcPos(p) { const s = warInit().npc[p.id]; return [s.x, s.y, s.a]; }
// ---------------------------------------------------------------- the moving war: commanders fly, besiege and take worlds; any capital can fall
const CAPS = { U: 'earth', C: 'c7', R: 'freeport' }, WSPD = 30, DAY = 20, REACH = 800;
// ---------------------------------------------------------------- talking to commanders: jobs, joining their fights, battling them
const TALK = {
  vance: ['Spartan. Earth is counting on every ship we have.', 'Good work out there. Fleet Command is talking about you.'],
  okoro: ['Reach does not fall while I am breathing. You here to help?', 'There is my favourite Spartan. What do you need?'],
  singh: ['Keep the lanes open and we keep fighting. Simple as that.', 'Good to see you. I could use that ship of yours.'],
  kane: ['I sell to anyone who pays. What are you buying, soldier?', 'You did right by my people. We remember that.'],
  doyle: ['A UNSC dog on my screen. Talk fast.', 'Maybe you are not like the rest of them.'],
  vakar: ['Demon. Your homeworld will burn, and you will watch.'],
  kesa: ['Another human ship to add to my tally.'],
  murai: ['At last. I have hunted you across the stars.']
};
const CTIER = { vakar: 5, kesa: 3, murai: 4, kane: 1, doyle: 2, vance: 2, okoro: 2, singh: 2 };
const relOf = id => (camp.rel = camp.rel || {})[id] || 0;
const relAdd = (id, v) => { relOf(id); camp.rel[id] = Math.max(-4, Math.min(4, relOf(id) + v)); };
const NPCB = {}; NPCS.forEach(p => NPCB[p.id] = p);
const canFightAt = n => { const o = gOwn(n), S = warInit().siege[n.id]; return (S && S.f === 'C') || o === 'R' || (o === 'C' && (n.tier !== undefined || n.f !== 'C' || !!warInit().own[n.id])); };
function jobOffer(p) {
  const w = warInit(), sh = w.npc[p.id], near = l => l.sort((a, b) => Math.hypot(a.x - sh.x, a.y - sh.y) - Math.hypot(b.x - sh.x, b.y - sh.y));
  const mk = (type, id, tier, text) => ({ type, id, from: p.id, text, cr: 200 + 60 * tier, xp: 150 + 40 * tier });
  const def = near(Object.keys(w.siege).filter(id => w.siege[id].f === 'C' && gOwn(WNB[id]) === p.f).map(id => WNB[id]))[0];
  if (def) return mk('defend', def.id, 3, 'The Covenant are at ' + def.n + '. Break the siege before it falls.');
  const free = near(WN.filter(n => gOwn(n) === 'C' && n.id !== 'c7' && (n.tier !== undefined ? n.tier <= campLvl() : !!w.own[n.id]))).slice(0, 2);
  const hunt = NPCS.filter(q => q.f === 'C' && !w.broken.C && w.npc[q.id].down <= 0 && CTIER[q.id] <= campLvl() + 3);
  const opts = [];
  if (p.f === 'U') for (const n of free) opts.push(mk('free', n.id, n.tier === undefined ? 2 : n.tier, 'Take ' + n.n + ' back from the Covenant.'));
  for (const q of hunt) opts.push(mk('hunt', q.id, CTIER[q.id], 'Find ' + q.n + ' and beat their fleet (' + q.ship + ').'));
  if (!opts.length) return null;
  return opts[(Math.floor(campDay() / 3) + gHash(p.id)) % opts.length];
}
const jobMark = () => { const j = camp.job; if (!j) return null; if (j.type === 'hunt') { const s = warInit().npc[j.id]; return warSeen(NPCB[j.id]) ? [s.x, s.y] : null; } const n = WNB[j.id]; return [n.x, n.y]; };
function jobPay() { const j = camp.job; camp.job = null; camp.cr += j.cr; camp.xp += j.xp; relAdd(j.from, 1); warNews('Job done for ' + NPCB[j.from].n + ': +' + j.cr + ' credits, +' + j.xp + ' XP.', true); }
function jobWin(id) { const j = camp.job; if (j && j.type !== 'hunt' && j.id === id) jobPay(); }
function jobWinNpc(id) { const j = camp.job; if (j && j.type === 'hunt' && j.id === id) jobPay(); }
function jobTick() {
  const j = camp.job; if (!j) return; const w = warInit(); let why = '';
  if (campDay() > j.until) why = 'you ran out of time';
  else if (j.type === 'defend') { const n = WNB[j.id], S = w.siege[j.id]; if (!(S && S.f === 'C')) why = gOwn(n) === NPCB[j.from].f ? 'the siege of ' + n.n + ' ended without you' : n.n + ' was lost'; }
  else if (j.type === 'free') { if (gOwn(WNB[j.id]) !== 'C') why = 'someone else took ' + WNB[j.id].n; }
  else if (w.broken.C) why = 'the Covenant are already broken';
  if (why) { camp.job = null; warNews('Job cancelled: ' + why + '.'); }
}
const jobLine = () => { const j = camp.job; return j ? '<span style="color:#ffd24a">&#9733; ' + (j.type === 'hunt' ? 'Hunt ' + NPCB[j.id].ship : (j.type === 'defend' ? 'Defend ' : 'Free ') + WNB[j.id].n) + ' (' + Math.max(0, j.until - campDay()) + ' days left)</span>' : ''; };
const npcDist = p => { const s = warInit().npc[p.id]; return Math.hypot(s.x - camp.gx, s.y - camp.gy); };
function npcMeet(p) { gal.pause = false; const s = warInit().npc[p.id]; camp.tg = { x: s.x, y: s.y, node: null, npc: p.id }; gal.follow = true; gal.sel = null; gCard(''); galHud(); }
function talkShow(p, extra, offer) {
  gal.pause = true; gal.sel = null; galHud();
  const w = warInit(), s = w.npc[p.id], rel = relOf(p.id), line = TALK[p.id][rel >= 1 && TALK[p.id][1] ? 1 : 0], btn = [];
  const b = (id, t, on) => btn.push('<button class="gb' + (on ? ' on' : '') + '" data-tk="' + id + '">' + t + '</button>');
  let body = '<span style="font-size:14px">&ldquo;' + line + '&rdquo;</span>';
  if (offer) {
    body = '<span style="font-size:14px">' + offer.text + '</span><br><span style="font-size:12px;color:#ffd9a0">Reward: ' + offer.cr + ' credits, ' + offer.xp + ' XP &middot; 12 days</span>';
    b('accept', 'Accept', 1); b('back', 'Not now');
  } else {
    if (p.f !== 'C') {
      if (rel <= -2) body += '<br><span style="font-size:12px;opacity:.75">They will not work with you.</span>';
      else if (camp.job) body += '<br><span style="font-size:12px;opacity:.75">Finish your current job first.</span>';
      else b('job', 'Ask for a job', 1);
    }
    const n = s.goal && WNB[s.goal];
    if (p.f === 'U' && n && w.siege[n.id] && w.siege[n.id].by === p.id && gOwn(n) === 'C' && canFightAt(n)) b('assault', 'Join the assault on ' + n.n, 1);
    if (p.f !== 'U') b('attack', p.f === 'R' ? 'Attack (angers the rebels)' : 'Attack their fleet', p.f === 'C');
    if (camp.job) b('drop', 'Drop current job');
    b('leave', 'Leave');
  }
  gCard('<b style="color:' + GCOL[p.f] + ';font-size:16px">' + p.n + '</b> <span style="opacity:.7;font-size:12px">' + p.ship + '</span><br>' + (extra ? '<span style="color:#6bff9a;font-size:13px">' + extra + '</span><br>' : '') + body + '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">' + btn.join('') + '</div>');
  $('galcard').querySelectorAll('[data-tk]').forEach(el => el.onclick = () => {
    const a = el.dataset.tk;
    if (a === 'leave') { gCard(''); gal.pause = false; galHud(); }
    else if (a === 'back') talkShow(p);
    else if (a === 'job') { const o = jobOffer(p); if (o) talkShow(p, '', o); else talkShow(p, 'Nothing for you right now. Get some experience and come back.'); }
    else if (a === 'accept') { camp.job = Object.assign({ until: campDay() + 12 }, offer); campSave(); talkShow(p, 'Job accepted. It is marked with a gold star.'); }
    else if (a === 'drop') { camp.job = null; relAdd(p.id, 0); campSave(); talkShow(p, 'Job dropped.'); }
    else if (a === 'assault') startFight({ kind: 'assault', npc: p.id, id: s.goal, n: WNB[s.goal].n, tier: WNB[s.goal].tier === undefined ? 2 : WNB[s.goal].tier, foe: 'C' });
    else if (a === 'attack') {
      if (p.f === 'R') { relAdd(p.id, -3); relAdd(p.id === 'kane' ? 'doyle' : 'kane', -2); }
      spaceFight({ kind: 'npc', npc: p.id, id: p.at, n: p.ship, tier: CTIER[p.id], foe: p.f });
    }
  });
}
function startFight(site) { if (fleeing()) { galTip('No weapons on this transport. Get to a UNSC port.'); return; } camp.tg = null; camp.site = site; campP = site.tier; fleetRes = null; fleetSkip = false; soloRun = !!camp.solo; LO.mission = 'clash'; campSave(); galHide(); startMission2(); }
// ---------------------------------------------------------------- distress signals: a world calls for help, you have a few days to get there
const sosDays = () => Math.max(0, Math.ceil((camp.sos.until - camp.t) / DAY));
function sosTick() {
  const w = warInit(), s = camp.sos; if (w.lost) return;
  if (s) {
    const n = WNB[s.id];
    if (camp.t > s.until || gOwn(n) !== s.own || w.siege[s.id]) { camp.sos = null; camp.sosNext = camp.t + 4 * DAY; warNews('The distress signal from ' + n.n + ' has gone silent.', true); galHud(); }
    return;
  }
  if (camp.sosNext === undefined) camp.sosNext = camp.t + DAY;
  if (camp.t < camp.sosNext) return;
  const d = n => Math.hypot(n.x - camp.gx, n.y - camp.gy), ok = WN.filter(n => gOwn(n) !== 'C' && !w.siege[n.id] && n.id !== 'earth' && d(n) > 250).sort((a, b) => d(a) - d(b)).slice(0, 5);
  if (!ok.length) { camp.sosNext = camp.t + 4 * DAY; return; }
  const n = ok[Math.floor(Math.random() * ok.length)], own = gOwn(n), foe = own !== 'R' && Math.random() < 0.3 ? 'R' : 'C';
  camp.sos = { id: n.id, own, foe, tier: Math.min(7, Math.floor(rankIx() * 0.8)), until: camp.t + (4 + Math.ceil(d(n) / 250)) * DAY };
  (camp.disc = camp.disc || {})[n.id] = 1; warNews('DISTRESS SIGNAL: ' + n.n + ' is under attack by ' + (foe === 'R' ? 'rebel raiders' : 'a Covenant raiding party') + '.', true); campSave(); galHud();
}
const sosLine = () => camp.sos ? ' <button data-sos="1" style="background:#5a1622;color:#ffd0d6;border:1px solid #ff5a7a;border-radius:8px;padding:4px 10px;font:600 12px system-ui">SOS ' + WNB[camp.sos.id].n + ' &middot; ' + sosDays() + ' days &middot; Go</button>' : '';
function sosCourse() {
  if (!camp.sos) return; const n = WNB[camp.sos.id];
  if (Math.hypot(n.x - camp.gx, n.y - camp.gy) < n.r + 90) { sosCard(n); return; }
  gal.pause = false; gal.sel = null; gal.follow = true; gCard(''); camp.tg = { x: n.x, y: n.y, node: n }; galHud();
}
function sosCard(n) {
  const s = camp.sos; gal.pause = true; gal.sel = null; galHud();
  gCard('<b style="color:#ff5a7a;font-size:16px">Distress signal: ' + n.n + '</b><br><span style="font-size:13px">' + (s.foe === 'R' ? 'Rebel raiders' : 'A Covenant raiding party') + ' hit the colony. The local militia is still holding. Land and help them.</span><br><span style="font-size:12px;color:#ffd9a0">Reward: ' + (250 + 60 * s.tier) + ' credits, ' + (200 + 50 * s.tier) + ' XP</span><div style="display:flex;gap:8px;margin-top:8px"><button class="gb on" id="sosHelp">Help them</button><button class="gb" id="sosNo">Not now</button></div>');
  $('sosHelp').onclick = () => startFight({ kind: 'sos', id: n.id, n: n.n, title: n.n + ' SAVED', tier: s.tier, foe: s.foe });
  $('sosNo').onclick = () => { gCard(''); gal.pause = false; galHud(); };
}
function sosEnd(st, win) {
  const n = WNB[st.id], s = camp.sos; camp.sos = null; camp.sosNext = camp.t + 4 * DAY; if (!s) return;
  if (!win) { warNews('You could not save ' + n.n + '.', true); return; }
  const cr = 250 + 60 * s.tier, xp = 200 + 50 * s.tier, f = s.own === 'R' ? 'R' : 'U', p = NPCS.filter(q => q.f === f)[0];
  camp.cr += cr; camp.xp += xp; relAdd(p.id, 1); if (f === 'R') relAdd('doyle', 1);
  warNews('You saved ' + n.n + ': +' + cr + ' credits, +' + xp + ' XP.', true);
}
function warInit() {
  if (camp.war) return camp.war;
  const w = camp.war = { own: {}, siege: {}, npc: {}, news: [], next: 0, warned: {}, broken: {}, lost: false, start: camp.t || 0 };
  camp.ever = camp.ever || PLANETS.map((_, i) => !!(camp.lib && camp.lib[i]));
  for (const p of NPCS) { const n = WNB[p.at], a = gHash(p.id) % 628 / 100; w.npc[p.id] = { x: n.x + Math.cos(a) * (n.r + 46), y: n.y + Math.sin(a) * (n.r + 46), a: 0, goal: null, rest: (p.f === 'C' ? 4 : 2) * DAY + gHash(p.id) % 30, down: 0 }; }
  return w;
}
const warDay = () => Math.max(0, ((camp.t || 0) - warInit().start) / DAY);
function warNews(t, big) { const w = warInit(); w.news.unshift({ d: campDay(), t }); w.news.length = Math.min(w.news.length, 20); if (gal.on) galTip(t, big ? 8 : 4.5); }
function setOwner(n, f) { const w = warInit(); w.own[n.id] = f; if (n.tier !== undefined) camp.lib[n.tier] = f === 'U'; }
const ndist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function canReach(f, n) { return WN.some(m => m !== n && gOwn(m) === f && ndist(m, n) < REACH); }
function warTargets(p) {
  const w = warInit(), day = warDay(), out = [];
  for (const n of WN) {
    const o = gOwn(n); if (o === p.f || !canReach(p.f, n)) continue;
    if (w.siege[n.id] && w.siege[n.id].f !== p.f) continue;
    if (p.f === 'C' && o === 'U' && day < 8) continue;                                   // a quiet first week for the player
    if (p.f === 'U' && (o !== 'C' && o !== 'N')) continue;                              // UNSC command does not attack the rebels
    if (p.f === 'U' && n.tier !== undefined && n.tier >= 2 && !w.own[n.id]) continue;   // the deep Covenant worlds are yours to take
    if (p.f === 'R' && day < 5) continue;
    out.push(n);
  }
  return out;
}
function warPick(p, s) {
  // home first: answer a siege on your own side
  let best = null, bd = 1e9; const w = warInit();
  for (const id in w.siege) { const n = WNB[id]; if (gOwn(n) === p.f && w.siege[id].f !== p.f) { const d = Math.hypot(n.x - s.x, n.y - s.y) * (id === CAPS[p.f] ? 0.2 : 1); if (d < bd && (d < 1100 || id === CAPS[p.f])) { bd = d; best = id; } } }
  if (best) return best;
  if (p.id === 'vance' || p.id === 'kane') return null;   // these two guard their capital
  const list = warTargets(p); if (!list.length) return null;
  const sc = n => Math.hypot(n.x - s.x, n.y - s.y) * (gOwn(n) === 'N' ? 0.8 : 1) + (p.f === 'C' && warDay() > 15 ? ndist(n, WNB.earth) * 1.4 - (n.id === 'earth' ? 600 : 0) - (gOwn(n) === 'U' ? 350 : 0) : 0);   // after two weeks the Covenant drive on Earth
  list.sort((a, b) => sc(a) - sc(b));
  return list[Math.floor(Math.random() * Math.min(p.f === 'C' && warDay() > 15 ? 2 : 3, list.length))].id;
}
function warKnock(p, days) { const s = warInit().npc[p.id], h = WNB[CAPS[p.f]]; s.down = days * DAY; s.goal = null; s.rest = DAY; s.x = h.x + h.r + 50; s.y = h.y; }
function warSiegeTime(n) { return (Object.values(CAPS).includes(n.id) ? 8 : n.k === 'p' ? 3.5 : 2.5) * DAY; }
function warCapture(n, f, p) {
  const w = warInit(), old = gOwn(n); delete w.siege[n.id]; setOwner(n, f);
  warNews((p ? p.n : GNAME[f]) + ' took ' + n.n + ' from ' + (old === 'N' ? 'nobody' : 'the ' + GNAME[old]) + '.', old === 'U' || f === 'U');
  if (f === 'C' && old === 'U' && !w.warned.first) { w.warned.first = 1; warNews('WARNING: the Covenant have taken a human world. Fly to a besieged world to defend it.', true); }
  if (f === 'C' && !w.warned.near && n.id !== 'earth' && ndist(n, WNB.earth) < REACH) { w.warned.near = 1; warNews('WARNING: the Covenant are within striking distance of EARTH.', true); }
  for (const k in CAPS) if (CAPS[k] === n.id && old === k) warBreak(k);
}
function warBreak(f) {
  const w = warInit(); w.broken[f] = 1; for (const id in w.siege) if (w.siege[id].f === f) delete w.siege[id];
  if (f === 'U') { w.lost = true; return; }
  warNews(f === 'C' ? 'The Warlord\u2019s Throne has fallen. The Covenant are broken!' : 'Freeport has fallen. The rebel fleet has scattered.', true);
}
function warStep(dt) {
  const w = warInit(); if (w.lost) return;
  for (const p of NPCS) {
    const s = w.npc[p.id]; if (w.broken[p.f]) continue;
    if (s.down > 0) { s.down -= dt; continue; }
    if (s.goal && gOwn(WNB[s.goal]) === p.f && !w.siege[s.goal]) s.goal = null;
    const capS = w.siege[CAPS[p.f]]; if (capS && capS.f !== p.f && s.goal !== CAPS[p.f]) { s.goal = CAPS[p.f]; s.rest = 0; }
    if (!s.goal) { if (s.rest > 0) s.rest -= dt; else { s.goal = warPick(p, s); if (!s.goal) s.rest = DAY; } }
    const n = WNB[s.goal || p.at], home = !s.goal;
    let tx = n.x, ty = n.y;
    if (home) { const h = gOwn(n) === p.f ? n : WNB[CAPS[p.f]]; const a = gHash(p.id) % 628 / 100 + (camp.t || 0) * 0.05; tx = h.x + Math.cos(a) * (h.r + 46); ty = h.y + Math.sin(a) * (h.r + 46); }
    const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), stop = home ? 2 : n.r + 46;
    if (d > stop) { const st = Math.min(WSPD * dt, d - stop + 1); s.x += dx / d * st; s.y += dy / d * st; s.a = Math.atan2(dy, dx); continue; }
    if (home) continue;
    const own = gOwn(n), S = w.siege[n.id];
    if (own === p.f) { if (S && S.f !== p.f) warFight(p, S, n); else { s.goal = null; s.rest = 2 * DAY; } continue; }
    if (!S) { w.siege[n.id] = { f: p.f, by: p.id, t: 0, need: warSiegeTime(n) }; if (own === 'U' || n.id === 'earth') warNews(n.id === 'earth' ? 'EARTH IS UNDER SIEGE. ' + p.n + ' has arrived. Get home.' : p.n + ' is besieging ' + n.n + '.', true); }
    else if (S.f !== p.f) { s.goal = null; s.rest = DAY; }
    else { if (S.by !== p.id && !w.npc[S.by].down && w.npc[S.by].goal === n.id) continue; S.by = p.id; S.t += dt;
      if (S.t >= S.need) { warCapture(n, p.f, p); s.goal = null; s.rest = (p.f === 'C' ? 1 + Math.random() * 2 : p.f === 'U' ? 5 + Math.random() * 3 : 4 + Math.random() * 3) * DAY; } }
  }
  for (const id in w.siege) { const S = w.siege[id], q = w.npc[S.by]; if (!q || q.down > 0 || q.goal !== id) delete w.siege[id]; }
}
function warFight(def, S, n) {   // a defending commander meets the besieger
  const w = warInit(), atk = NPCS.find(q => q.id === S.by); if (!atk) { delete w.siege[n.id]; return; }
  const pw = f => f === 'C' ? 1.3 : f === 'U' ? 1 : 0.8, win = Math.random() < pw(def.f) * 1.1 / (pw(def.f) * 1.15 + pw(atk.f));
  delete w.siege[n.id];
  if (win) { warKnock(atk, atk.f === 'C' ? 3 : 5); warNews(def.n + ' drove ' + atk.n + ' away from ' + n.n + '.', def.f === 'U'); }
  else { warKnock(def, 5); w.siege[n.id] = S; warNews(atk.n + ' beat ' + def.n + ' at ' + n.n + '.', def.f === 'U'); }
}
function warSeen(p) { const w = warInit(), s = w.npc[p.id]; if (w.broken[p.f] || s.down > 0) return false; return p.f === 'U' || Math.hypot(s.x - camp.gx, s.y - camp.gy) < 700 || WN.some(n => gOwn(n) === 'U' && Math.hypot(n.x - s.x, n.y - s.y) < 500); }
const COVSQ = [4, 5, 5, 6, 7, 7, 8, 8];
const garrison = (p, foe) => foe === 'R' ? (4 + p) * 5 : COVSQ[p] * (p > 1 ? 7 : p > 0 ? 6 : 5);   // matches what a ground battle there sends at you
const nodeTier = n => n.tier !== undefined ? n.tier : Math.max(0, Math.min(5, Math.round((n.x - 700) / 500)));
const myTroops = () => 1 + camp.roster.reduce((t, id) => t + (SQ[id] ? SQ[id].r.length : 0), 0);
function nodeTroops(n) { const S = warInit().siege[n.id], o = gOwn(n); return S && S.f === 'C' ? garrison(nodeTier(n), 'C') : o === 'C' || o === 'R' ? garrison(nodeTier(n), o) : 0; }
function warSiteBattle(n) {   // fight for a world the war has put in play
  const tier = nodeTier(n);
  const S = warInit().siege[n.id]; startFight({ kind: 'node', id: n.id, n: n.n, tier, foe: S && S.f === 'C' ? 'C' : gOwn(n) === 'R' ? 'R' : 'C' });
}
// ---- defeat: taken prisoner, then a slow, unarmed transport back to a UNSC port
const ESC_SPD = 0.6;
const fleeing = () => !!camp.escape, galSpd = () => GSPD * (fleeing() ? ESC_SPD : 1);
const ESC_DAYS = 4;   // how long you can stay uncatchable in the transport
const escLeft = () => fleeing() && camp.escape.until ? Math.max(0, (camp.escape.until - (camp.t || 0)) / DAY) : 0;
function escCheck() {   // too slow: a patrol picks you up again
  if (!fleeing() || camp.escape.held || !camp.escape.until || (camp.t || 0) < camp.escape.until) return false;
  camp.escape = null; capture(); camp.escape.again = true; campSave(); galTip('A patrol caught your transport.', 6); captiveShow(); return true;
}
function capture() {
  if (adm.on || fleeing()) return '';
  const lost = Math.round(camp.cr * 0.3); camp.cr -= lost; camp.roster = []; camp.vet = []; camp.tg = null; camp.escape = { held: true, lost };
  return 'You were taken prisoner. Your troops are lost, along with ' + lost + ' credits.';
}
function escapeStart() {   // break out: you appear beside an enemy world, a fair flight from the nearest UNSC port
  const U = WN.filter(n => gOwn(n) === 'U'), C = WN.filter(n => gOwn(n) === 'C'), near = n => U.reduce((m, u) => Math.min(m, Math.hypot(u.x - n.x, u.y - n.y)), 1e9);
  const from = U.length && C.sort((a, b) => Math.abs(near(a) - 650) - Math.abs(near(b) - 650))[0];
  if (from) { const u = U.slice().sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0], d = Math.hypot(u.x - from.x, u.y - from.y) || 1, off = gRad(from) + 60;
    camp.gx = Math.round(from.x + (u.x - from.x) / d * off); camp.gy = Math.round(from.y + (u.y - from.y) / d * off); camp.hd = Math.atan2(u.y - from.y, u.x - from.x); (camp.disc = camp.disc || {})[u.id] = 1; camp.disc[from.id] = 1; camp.trail = [[camp.gx, camp.gy]];
    camp.escape.to = u.id; camp.escape.from = from.n; }
  const to = WNB[camp.escape.to], need = to ? Math.hypot(to.x - camp.gx, to.y - camp.gy) / (GSPD * ESC_SPD) : 0;
  camp.escape.until = (camp.t || 0) + Math.max(ESC_DAYS * DAY, need * 2.5);   // always plenty to reach the nearest port
  camp.escape.held = false; campSave();
}
function captiveShow() {
  let el = $('captive'); if (!el) { el = document.createElement('div'); el.id = 'captive'; el.style.cssText = 'position:fixed;inset:0;z-index:9300;background:#0b0710f2;color:#e6f4ff;font:15px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:20px;text-align:center'; document.body.appendChild(el); }
  el.innerHTML = '<div style="max-width:440px"><h2 style="margin:0 0 8px;color:#ff5a7a">Taken prisoner</h2><p>' + (camp.escape.again ? 'A patrol ran down your transport. You are back in a cell, and ' + camp.escape.lost + ' more credits are gone.' : 'The enemy holds you in a cell. Your troops are gone, and ' + camp.escape.lost + ' credits with them.') + '</p><p style="opacity:.8">Days later a guard gets careless. There is an old transport in the hangar: slow, and it has no weapons.</p><button id="capGo" style="font:inherit;color:#fff;background:#1d4a44;border:1px solid #6bff9a;border-radius:8px;padding:12px 26px;min-height:48px">Escape</button></div>';
  el.style.display = 'flex'; gal.pause = true;
  $('capGo').onclick = () => { el.style.display = 'none'; if (onReach()) { reachEscape(); rSay('You broke out. Fly to a UNSC base within ' + ESC_DAYS + ' days.'); return; } escapeStart(); const u = WNB[camp.escape.to]; gal.pause = false; gal.follow = true; gal.cx = camp.gx; gal.cy = camp.gy; gDiscover(); gFogBuild(); galTip('You broke out. Reach a UNSC port within ' + Math.round(escLeft()) + ' days, before patrols catch you' + (u ? '. The closest is ' + u.n + '.' : '.'), 8); galHud(); galDraw(); };
}
function rescued(n) {
  camp.escape = null; if (!camp.roster.length) { camp.roster = ['marines']; camp.vet = [0]; }
  if (!flying('pelican')) myShips().push({ k: 'pelican', pilot: true });
  camp.msg = 'You made it to ' + n.n + '. Command gets your ships back to you, with one Marine squad.'; galTip(camp.msg, 6); campSave();
}
function warSiteEnd(win) {
  if (camp.site.kind === 'reach') { reachEnd(camp.site, win); return; }
  const w = warInit(), st = camp.site, n = WNB[st.id], S = w.siege[n.id];
  if (st.kind === 'sos') { sosEnd(st, win); return; }
  if (!win) return;
  if (st.kind === 'npc') { const p = NPCB[st.npc]; for (const id in w.siege) if (w.siege[id].by === p.id) delete w.siege[id]; warKnock(p, 8); warNews('You beat ' + p.n + '. ' + p.ship + ' is limping home.', true); jobWinNpc(p.id); return; }
  if (st.kind === 'assault') { const p = NPCB[st.npc]; delete w.siege[n.id]; warCapture(n, 'U', p); w.npc[p.id].goal = null; w.npc[p.id].rest = 4 * DAY; relAdd(p.id, 1); jobWin(n.id); return; }
  if (S && S.f === 'C') { const atk = NPCS.find(q => q.id === S.by); delete w.siege[n.id]; if (atk) warKnock(atk, 6); warNews('You broke the siege of ' + n.n + '.', true); if (n.f === 'R') { relAdd('kane', 1); relAdd('doyle', 1); } }
  else if (gOwn(n) === 'R') { setOwner(n, 'U'); relAdd('kane', -1); relAdd('doyle', -1); warNews('You took ' + n.n + ' from the rebels.', true); if (n.id === 'freeport') warBreak('R'); }
  if (gOwn(n) === 'C') { setOwner(n, 'U'); warNews('You freed ' + n.n + '.', true); if (n.id === 'c7') warBreak('C'); }
  jobWin(n.id);
}
function warCard(n) {   // arriving somewhere the war is happening
  const w = warInit(), S = w.siege[n.id], o = gOwn(n), def = S && S.f === 'C', reb = !def && o === 'R', btn = []; gal.pause = true; galHud();
  btn.push('<button class="gb on" id="wFight">' + (def ? 'Defend ' : reb ? 'Attack ' : 'Liberate ') + n.n + '</button>');
  gal.sel = null; gCard('<button class="gb gcx" style="float:right">X</button><b style="color:#ff8a8a;font-size:16px">' + (def ? n.n + ' is under siege' : n.n + ' is held by the ' + GNAME[o]) + '</b><br><span style="font-size:13px">' + (def ? 'Win a ground battle to drive the fleet away.' : reb ? (n.arr || 'The rebels hold this world.') + ' Attacking will anger them.' : 'Win a ground battle to take it back.') + '</span><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">' + btn.join('') + '</div>');
  $('wFight').onclick = () => { if (reb) { relAdd('kane', -1); relAdd('doyle', -1); } warSiteBattle(n); }; if ($('wShop')) $('wShop').onclick = () => { galHide(); campShow({ n: n.n, d: n.d }); };
}
function warLog() { const w = warInit(); gal.sel = null; gCard('<button class="gb gcx" style="float:right">X</button><b style="font-size:16px">War news</b><br><div style="max-height:40vh;overflow:auto;font-size:13px;line-height:1.5">' + (w.news.length ? w.news.map(x => '<div><span style="opacity:.6">Day ' + x.d + '</span> ' + x.t + '</div>').join('') : 'All quiet, for now.') + '</div>'); }
function warOverlay() {
  const w = warInit(); let el = $('warover');
  if (!w.lost && !(w.broken.C && !w.warned.won)) { if (el) el.style.display = 'none'; return; }
  if (!el) { el = document.createElement('div'); el.id = 'warover'; el.style.cssText = 'position:fixed;inset:0;z-index:9100;background:#02040af2;color:#e6f4ff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:24px;font:16px system-ui,sans-serif'; document.body.appendChild(el); }
  if (el.style.display === 'flex' && el.dataset.k === (w.lost ? 'l' : 'w')) return;
  el.dataset.k = w.lost ? 'l' : 'w'; el.style.display = 'flex';
  el.innerHTML = w.lost ? '<h1 style="color:#ff5a7a">EARTH HAS FALLEN</h1><p>The war is over. Humanity lost on day ' + campDay() + '.</p><button class="gb on" id="woNew">Start a new campaign</button><button class="gb" id="woMenu">Main menu</button>' : '<h1 style="color:#6bff9a">THE COVENANT ARE BROKEN</h1><p>Earth is safe.</p><button class="gb on" id="woMenu">Keep exploring</button>';
  el.querySelectorAll('button').forEach(b => { b.style.cssText = 'font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:10px;padding:12px 18px;min-width:240px'; });
  if ($('woNew')) $('woNew').onclick = () => { camp = campNew(); campSave(); el.style.display = 'none'; el.dataset.k = ''; galShow(); };
  $('woMenu').onclick = () => { el.style.display = 'none'; el.dataset.k = ''; if (w.lost) { galHide(); menuShow(); } else { w.warned.won = 1; campSave(); } };
}
function gCounts() {
  const o = { U: [0, 0], C: [0, 0], R: [0, 0], N: [0, 0] }; for (const n of WN) o[gOwn(n)][n.k === 'p' ? 0 : 1]++; return o;
}
function gCard(html) { const el = $('galcard'); if (!el) return; if (html && el.style.display === 'block' && el._h === html) return; el._h = html; el.style.display = html ? 'block' : 'none'; el.innerHTML = html || ''; const x = el.querySelector('.gcx'); if (x) x.onclick = () => { gal.sel = null; gCard(''); }; }
function gSelCard() {
  const s = gal.sel; if (!s) return gCard('');
  const days = (d => Math.max(0.1, d / galSpd() / 20).toFixed(1));
  if (s.npc) { const p = s.npc, pos = gNpcPos(p, gal.t); gCard('<button class="gb gcx" style="float:right">X</button><b style="color:' + GCOL[p.f] + ';font-size:16px">' + p.n + '</b><br><span style="opacity:.8">' + p.t + ' &middot; ' + GNAME[p.f] + ' &middot; ' + p.ship + '</span><br><span style="font-size:13px">Objective: ' + p.obj + '</span><br><span style="font-size:13px;color:#ffd9a0">' + (() => { const s = warInit().npc[p.id]; return !s.goal ? 'Holding near home.' : (warInit().siege[s.goal] && warInit().siege[s.goal].by === p.id ? 'Besieging ' : 'Heading to ') + WNB[s.goal].n + '.'; })() + '</span><br><span style="font-size:12px;opacity:.7">' + days(Math.hypot(pos[0] - camp.gx, pos[1] - camp.gy)) + ' days away</span><div style="display:flex;gap:8px;margin-top:8px"><button class="gb on" id="npcGo">' + (npcDist(p) < 230 ? 'Talk' : 'Fly to meet') + '</button></div>'); const go = $('npcGo'); if (go) go.onclick = () => { if (npcDist(p) < 230) talkShow(p); else npcMeet(p); }; return; }
  const n = s.node, ow = gOwn(n), tier = n.tier;
  const S = warInit().siege[n.id], sg = S ? '<br><span style="font-size:13px;color:#ff8a8a">Under siege by the ' + GNAME[S.f] + ': falls in ' + Math.max(0.1, (S.need - S.t) / DAY).toFixed(1) + ' days</span>' : '';
  const st = sg + (ow === 'C' && tier !== undefined ? '<br><span style="font-size:13px;color:#ffb0b0">Covenant strength ' + Math.round((1.1 + 0.12 * tier) * 100) + '%' + (tier >= 5 ? ' &middot; very dangerous' : tier >= 3 ? ' &middot; dangerous' : '') + '</span>' : tier !== undefined ? ow === 'U' ? '<br><span style="font-size:13px;color:#6bff9a">Liberated</span>' : '' : '');
  gCard('<button class="gb gcx" style="float:right">X</button><b style="color:' + GCOL[ow] + ';font-size:16px">' + n.n + '</b> <span style="opacity:.8;font-size:12px">' + GNAME[ow] + (n.k === 'p' ? ' planet' : ' station') + '</span><br><span style="font-size:13px">' + n.d + '</span>' + (n.k === 'p' && n.pop && ow !== 'C' ? '<br><span style="font-size:12px;opacity:.75">Population ' + n.pop + '</span>' : '') + st + '<br><span style="font-size:12px;opacity:.7">' + days(Math.hypot(n.x - camp.gx, n.y - camp.gy)) + ' days away</span>');
}
// ---------------------------------------------------------------- the 3D star map (tilted camera). The flat map stays as a switch.
const M3 = { want: true, R: null, fail: false, nodes: {}, ships: {}, tex: {}, PIT: 0.93, FOV: 40, gsc: 1.5 };   // PIT: camera pitch from the map plane, radians
try { M3.want = localStorage.getItem('zeta.map3d') !== '0'; } catch (e) { }
const g3on = () => M3.want && !M3.fail;
const gRad = n => g3on() && n.k === 'p' ? n.r * M3.gsc : n.r;
const M3TYPE = { earth: 'ocean', mars: 'desert', reach: 'rock', arcadia: 'jungle', meridian: 'ocean', alexandria: 'rock', c7: 'lava' };
function m3Mat(o) { return new THREE.MeshLambertMaterial(o); }
function m3Canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function m3Blob(c, x, y, r, col, W, rnd2) {   // ragged patch, wrapped around the seam
  c.fillStyle = col; for (let i = 0; i < 14; i++) { const a = rnd2() * 6.28, d = rnd2() * r, q = r * (0.25 + rnd2() * 0.45), px = x + Math.cos(a) * d * 1.4, py = y + Math.sin(a) * d * 0.7; for (const off of [-W, 0, W]) { c.beginPath(); c.ellipse(px + off, py, q, q * 0.65, rnd2() * 3, 0, 7); c.fill(); } }
}
const m3Rgb = (a, v, al) => 'rgba(' + a.map(q => Math.max(0, Math.min(255, Math.round(q * v)))).join(',') + ',' + (al === undefined ? 1 : al) + ')';
function m3Surface(n, ow) {   // day map and night-light map for one world
  const key = n.id + ow; if (M3.tex[key]) return M3.tex[key];
  const W = 512, H = 256, cv = m3Canvas(W, H), c = cv.getContext('2d'), r = gRnd(gHash(n.id)), type = M3TYPE[n.id] || ['ocean', 'jungle', 'desert', 'ice', 'rock', 'lava'][gHash(n.id + 'k') % (ow === 'C' ? 6 : 5)];
  const P = { ocean: [[28, 74, 140], n.land || [70, 130, 70]], jungle: [[30, 84, 100], [48, 124, 52]], desert: [[176, 118, 70], [140, 86, 52]], ice: [[186, 208, 228], [236, 244, 252]], rock: [n.hue || [120, 110, 100], n.land || [90, 90, 90]], lava: [[46, 34, 38], [82, 58, 56]] }[type];
  c.fillStyle = m3Rgb(P[0], 1); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) m3Blob(c, r() * W, r() * H, 10 + r() * 16, m3Rgb(P[0], 0.8 + r() * 0.4, 0.12), W, r);
  for (let i = 0; i < 13; i++) { const x = r() * W, y = 34 + r() * (H - 68), s = 16 + r() * 34; m3Blob(c, x, y, s * 1.12, m3Rgb(P[1], 1.35, 0.55), W, gRnd(i + 7)); m3Blob(c, x, y, s, m3Rgb(P[1], 0.85 + r() * 0.3), W, gRnd(i + 7)); for (let k = 0; k < 5; k++) m3Blob(c, x + (r() - 0.5) * s, y + (r() - 0.5) * s * 0.6, s * 0.3, m3Rgb(P[1], 0.55 + r() * 0.5, 0.7), W, r); }
  if (type === 'desert') for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H, s = 3 + r() * 10; c.strokeStyle = 'rgba(70,36,20,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, s, 0, 7); c.stroke(); }
  if (type === 'lava') { c.lineCap = 'round'; for (let i = 0; i < 60; i++) { let x = r() * W, y = r() * H; c.strokeStyle = 'rgba(255,' + (90 + (r() * 90 | 0)) + ',30,.85)'; c.lineWidth = 0.8 + r() * 2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 34; y += (r() - 0.5) * 20; c.lineTo(x, y); } c.stroke(); } }
  if (type !== 'lava') { const cap = type === 'ice' ? 46 : 20; c.fillStyle = 'rgba(240,248,255,.88)'; for (let x = 0; x < W; x += 4) { const e1 = cap * 0.7 + Math.sin(x * 0.049) * 2 + Math.sin(x * 0.123) * 1.5, e2 = cap * 0.7 + Math.sin(x * 0.037 + 2) * 2 + Math.sin(x * 0.098) * 1.5; c.fillRect(x, 0, 4, e1); c.fillRect(x, H - e2, 4, e2); } }   // flat bands become round caps on the globe
  const nc = m3Canvas(W, H), d = nc.getContext('2d'); d.fillStyle = '#000'; d.fillRect(0, 0, W, H);
  if (ow !== 'N') {
    const cols = ow === 'U' ? ['#fff2cc', '#ffe08a', '#cfe8ff'] : ow === 'R' ? ['#ffb050', '#ff8020', '#ffd080'] : ['#d890ff', '#a040ff', '#f0b0ff'], count = Math.max(60, n.lights || 90);
    for (let i = 0; i < 16; i++) { const x = r() * W, y = 50 + r() * (H - 100); d.fillStyle = cols[0]; d.fillRect(x, y, 3, 3); let px = x, py = y; for (let k = 0; k < count / 9; k++) { d.fillStyle = cols[(r() * 3) | 0]; d.fillRect(x + (r() - 0.5) * (r() * 70), y + (r() - 0.5) * (r() * 40), 1.6, 1.6); } if (i % 2) { d.strokeStyle = cols[1]; d.globalAlpha = 0.45; d.beginPath(); d.moveTo(px, py); d.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 40); d.stroke(); d.globalAlpha = 1; } }
  }
  const tx = m => { const t = new THREE.CanvasTexture(m); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  return (M3.tex[key] = { map: tx(cv), night: tx(nc), type });
}
function m3Clouds(seed) {
  const W = 512, H = 256, cv = m3Canvas(W, H), c = cv.getContext('2d'), r = gRnd(seed);
  for (let i = 0; i < 40; i++) { const x = r() * W, y = 58 + r() * (H - 116), len = 20 + r() * 90; for (let k = 0; k < 14; k++) { const px = x + (k / 14) * len + (r() - 0.5) * 12, py = y + Math.sin(k * 0.45 + i) * 9 + (r() - 0.5) * 8; c.fillStyle = 'rgba(255,255,255,' + (0.05 + r() * 0.13) + ')'; for (const off of [-W, 0, W]) { c.beginPath(); c.ellipse(px + off, py, 6 + r() * 14, 2.5 + r() * 6, 0.2, 0, 7); c.fill(); } } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; return t;
}
function m3Glow() { if (M3.glowT) return M3.glowT; const cv = m3Canvas(64, 64), c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (M3.glowT = new THREE.CanvasTexture(cv)); }
function m3Spr(col, size, op) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m3Glow(), color: col, transparent: true, opacity: op === undefined ? 1 : op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; }
function m3Add(g, geom, m, x, y, z) { const o = new THREE.Mesh(geom, m); o.position.set(x || 0, y || 0, z || 0); g.add(o); return o; }
const m3Box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
function m3Turret(g, b, x, y, z, s, m, dm, tip, under) {   // a turret that can swivel; barrels point +z
  s *= 1.35; const t = new THREE.Group(); t.position.set(x, y, z); if (under) t.rotation.z = Math.PI; const h = new THREE.Group(); t.add(h); b.add(t);
  m3Add(t, new THREE.CylinderGeometry(s, s * 1.25, s * 0.6, 10), dm); m3Add(h, m3Box(s * 1.5, s * 0.8, s * 1.7), m, 0, s * 0.65, 0);
  for (const k of [-1, 1]) { m3Add(h, m3Box(s * 0.28, s * 0.28, s * 3), dm, k * s * 0.42, s * 0.7, s * 1.9); if (tip) m3Add(h, m3Box(s * 0.3, s * 0.3, s * 0.3), tip, k * s * 0.42, s * 0.7, s * 3.5); }
  (g.userData.tur = g.userData.tur || []).push({ h, under, ph: (g.userData.tur || []).length * 2.1 });
}
function m3Trail(s) {   // a fading ribbon behind each main engine
  const N = 44, g = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), col = new Float32Array(N * 6), idx = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; M3.S.add(m);
  return (s.userData.trail = { m, g, pts: [], N, last: 0 });
}
function m3TrailStep(s, clock) {
  const u = s.userData, T = u.trail || m3Trail(s); T.m.visible = s.visible; if (!s.visible) { T.pts.length = 0; return; }
  s.updateMatrixWorld(true); const tail = M3V.set(0, 0, u.tail).applyMatrix4(s.matrixWorld), p = [tail.x, tail.y, tail.z];
  if (T.pts.length && Math.hypot(p[0] - T.pts[0][0], p[2] - T.pts[0][2]) > 300) T.pts.length = 0;
  if (!T.pts.length || clock - T.last > 0.11) { T.pts.unshift(p); T.last = clock; if (T.pts.length > T.N) T.pts.pop(); } else T.pts[0] = p;
  const P = T.g.attributes.position.array, C = T.g.attributes.color.array, c = u.trailCol;
  for (let i = 0; i < T.N; i++) {
    const q = T.pts[Math.min(i, T.pts.length - 1)], a = T.pts[Math.max(0, Math.min(i, T.pts.length - 1) - 1)], b = T.pts[Math.min(T.pts.length - 1, i + 1)];
    let dx = a[0] - b[0], dz = a[2] - b[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const f = Math.max(0, 1 - i / Math.max(1, T.pts.length - 1)), w = u.wid * (0.25 + 0.75 * f);
    P.set([q[0] - dz * w, q[1], q[2] + dx * w, q[0] + dz * w, q[1], q[2] - dx * w], i * 6); const v = T.pts.length > 2 ? f * 0.6 : 0; C.set([c.r * v, c.g * v, c.b * v, c.r * v, c.g * v, c.b * v], i * 6);
  }
  T.g.attributes.position.needsUpdate = true; T.g.attributes.color.needsUpdate = true;
}
function m3Aim(s, dt, clock) {   // turrets watch the nearest enemy ship, otherwise sweep slowly
  const u = s.userData; let best = null, bd = 520 * 520;
  for (const o of [M3.me, ...M3.esc, ...Object.values(M3.ships)]) { if (!o || !o.visible || o.userData.f === u.f) continue; const d = (o.position.x - s.position.x) ** 2 + (o.position.z - s.position.z) ** 2; if (d < bd) { bd = d; best = o; } }
  for (const t of u.tur || []) {
    let want = best ? Math.atan2(best.position.x - s.position.x, best.position.z - s.position.z) - s.rotation.y : Math.sin(clock * 0.4 + t.ph) * 0.7;
    if (t.under) want = -want; const d = Math.atan2(Math.sin(want - t.h.rotation.y), Math.cos(want - t.h.rotation.y)); t.h.rotation.y += Math.max(-1.6 * dt, Math.min(1.6 * dt, d));
  }
}
function m3Pelican() {   // the map marker while a Pelican is all you fly: the real Pelican model on a small ship's mount
  const g = m3Ship('U', 60), b = g.userData.b; for (const o of b.children) if (o.isMesh) o.visible = false;
  const p = buildPelican(); if (THREE.Box3) { const bx = new THREE.Box3().setFromObject(p), len = bx.max.z - bx.min.z; if (len > 0) p.scale.multiplyScalar(75 / len); } b.add(p); return g;
}
function m3Ship(f, L) {   // our own ship shapes; nose points +z; the inner group banks
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); g.userData.b = b; g.userData.f = f; g.userData.tail = -L * (f === 'C' ? 0.52 : 0.4); g.userData.wid = L * (f === 'C' ? 0.11 : 0.13); g.userData.trailCol = new THREE.Color(f === 'C' ? 0xb04cff : f === 'R' ? 0xff8020 : 0x3a90ff); const mt = c => M3.tex['m' + c] || (M3.tex['m' + c] = m3Mat({ color: c, emissive: c, emissiveIntensity: 0.16 })), lit = c => M3.tex['l' + c] || (M3.tex['l' + c] = new THREE.MeshBasicMaterial({ color: c }));
  const eng = (x, y, z, col, s) => { m3Add(b, new THREE.CylinderGeometry(s * 0.5, s * 0.7, s * 1.2, 10), mt(0x39424f), x, y, z).rotation.x = Math.PI / 2; m3Add(b, new THREE.CircleGeometry(s * 0.5, 10), lit(col), x, y, z - s * 0.62).rotation.y = Math.PI; const sp = m3Spr(col, s * 4, 0.85); sp.position.set(x, y, z - s * 1.2); b.add(sp); (g.userData.eng = g.userData.eng || []).push([sp, s * 4]); };
  if (f === 'C') {
    const hull = mt(0x6b3f9c), dark = mt(0x43265f), pod = (x, z, rx, ry, rz, m) => { m3Add(b, new THREE.SphereGeometry(1, 18, 12), m || hull, x * L, 0, z * L).scale.set(rx * L, ry * L, rz * L); };
    pod(0, 0.2, 0.15, 0.07, 0.3); pod(0, -0.06, 0.07, 0.05, 0.28, dark); pod(0, -0.32, 0.2, 0.08, 0.2);
    for (const s of [-1, 1]) { pod(s * 0.19, -0.3, 0.06, 0.035, 0.24, dark); m3Add(b, m3Box(L * 0.015, L * 0.012, L * 0.3), lit(0xd07cff), s * L * 0.11, L * 0.04, L * 0.2).rotation.y = -s * 0.16; eng(s * L * 0.1, 0, -L * 0.5, 0xd07cff, L * 0.05); }
    for (const s of [-1, 1]) {   // swept blade wings ending in points
      const w = m3Add(b, new THREE.ConeGeometry(L * 0.055, L * 0.44, 4), hull, s * L * 0.27, 0, -L * 0.14); w.rotation.set(Math.PI / 2, 0, -s * 0.5); w.scale.z = 0.25;
      m3Add(b, new THREE.SphereGeometry(L * 0.014, 6, 5), lit(0xf0c0ff), s * L * 0.375, 0, L * 0.045);
      m3Turret(g, b, s * L * 0.13, L * 0.066, -L * 0.3, L * 0.022, hull, dark, lit(0xd07cff));
    }
    const fin = m3Add(b, new THREE.ConeGeometry(L * 0.05, L * 0.22, 4), dark, 0, L * 0.13, -L * 0.36); fin.rotation.x = -0.6; fin.scale.x = 0.25;
    m3Turret(g, b, 0, L * 0.07, L * 0.22, L * 0.022, hull, dark, lit(0xd07cff));
    const eye = m3Spr(0xe0a0ff, L * 0.2); eye.position.set(0, L * 0.04, L * 0.45); b.add(eye); for (let i = 0; i < 5; i++) m3Add(b, new THREE.SphereGeometry(L * 0.012, 6, 5), lit(0xf0c0ff), 0, L * 0.085, L * (-0.4 + i * 0.07));
  } else {
    const reb = f === 'R', hull = mt(reb ? 0x8a6a48 : 0x9aa6b6), dark = mt(reb ? 0x4e3b2a : 0x4a5566), acc = mt(reb ? 0xc0702a : 0x2f5f9c), w = L * 0.17, glowC = reb ? 0xffa040 : 0x6ab4ff;
    const P = (a, bb, c, m, x, y, z) => m3Add(b, m3Box(a * L, bb * L, c * L), m, x * L, y * L, z * L);
    P(0.15, 0.085, 0.5, hull, 0, 0, -0.03); P(0.09, 0.065, 0.3, hull, 0, -0.005, 0.34); P(0.1, 0.05, 0.05, dark, 0, -0.01, 0.51); P(0.17, 0.03, 0.34, dark, 0, -0.055, -0.04);
    P(0.075, 0.07, 0.14, hull, 0, 0.075, -0.14); P(0.05, 0.03, 0.08, dark, 0, 0.125, -0.15); P(0.052, 0.012, 0.004, lit(0x9fe0ff), 0, 0.128, -0.108); P(0.004, 0.09, 0.004, dark, 0.015, 0.18, -0.18);
    for (const s of [-1, 1]) {
      P(0.06, 0.07, 0.32, dark, s * 0.11, -0.01, -0.17); P(0.008, 0.035, 0.34, acc, s * 0.079, 0.012, 0.05); P(0.03, 0.02, 0.2, hull, s * 0.058, 0.052, 0.14);
      for (let i = 0; i < 9; i++) P(0.004, 0.008, 0.012, lit(0xffe2a0), s * 0.076, -0.018, -0.24 + i * 0.055);
      eng(s * L * 0.11, -L * 0.01, -L * 0.35, glowC, L * 0.05); eng(s * L * 0.04, 0, -L * 0.3, glowC, L * 0.04);
    }
    const tip = lit(glowC);
    for (const [z, y] of [[-0.02, 0.05], [0.12, 0.05], [0.3, 0.034]]) if (!reb || z !== 0.12) m3Turret(g, b, 0, L * y, L * z, L * 0.024, hull, dark, null);
    for (const s of [-1, 1]) m3Turret(g, b, s * L * 0.14, L * 0.028, -L * 0.16, L * 0.017, hull, dark, null);
    m3Turret(g, b, 0, -L * 0.076, L * 0.06, L * 0.022, hull, dark, null, true);
    if (reb) {   // civilian hull with welded-on cargo, plating and a ram
      [[-0.115, 0.035, 0.12, 0x6a6f55], [-0.115, 0.035, 0.01, 0x8a4a38], [0.1, 0.045, -0.02, 0x77503c], [0.095, -0.02, 0.17, 0x55707a]].forEach(([x, y, z, c]) => P(0.065, 0.055, 0.095, mt(c), x, y, z));
      for (const s of [-1, 1]) { const spike = m3Add(b, new THREE.ConeGeometry(L * 0.016, L * 0.16, 5), dark, s * L * 0.04, -L * 0.02, L * 0.56); spike.rotation.x = Math.PI / 2; }
      P(0.3, 0.008, 0.02, dark, 0, 0.02, -0.05); for (const s of [-1, 1]) P(0.012, 0.03, 0.09, acc, s * 0.155, 0.02, -0.05);
      P(0.003, 0.14, 0.003, dark, -0.04, 0.2, -0.12);
    } else {   // navy warship: split twin-rail main gun, hammer head and a tall stern
      for (const s of [-1, 1]) { P(0.028, 0.045, 0.2, hull, s * 0.042, -0.002, 0.55); P(0.008, 0.01, 0.17, tip, s * 0.024, 0, 0.55); P(0.05, 0.05, 0.08, dark, s * 0.075, 0, 0.4); }
      P(0.04, 0.11, 0.07, hull, 0, 0.075, -0.27); P(0.19, 0.012, 0.05, dark, 0, 0.095, -0.27); P(0.04, 0.05, 0.12, dark, 0, -0.09, -0.2);
    }
  }
  return g;
}
function m3Station(n, ow) {
  const g = new THREE.Group(), s = n.r * 1.25, m = m3Mat({ color: 0x8b98a8, emissive: 0x202a38 }), d = m3Mat({ color: 0x55606e }), col = new THREE.Color(GCOL[ow]), lit = new THREE.MeshBasicMaterial({ color: col }), spin = new THREE.Group(); g.add(spin);
  m3Add(spin, new THREE.TorusGeometry(s, s * 0.13, 8, 32), m).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const arm = m3Add(spin, m3Box(s, s * 0.08, s * 0.08), d, Math.cos(a) * s * 0.5, 0, Math.sin(a) * s * 0.5); arm.rotation.y = -a; m3Add(spin, m3Box(s * 0.28, s * 0.22, s * 0.28), m, Math.cos(a) * s, 0, Math.sin(a) * s); }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.26; m3Add(spin, m3Box(s * 0.07, s * 0.06, s * 0.07), lit, Math.cos(a) * s, s * 0.13, Math.sin(a) * s); }
  m3Add(g, new THREE.CylinderGeometry(s * 0.24, s * 0.3, s * 1.1, 12), m); m3Add(g, new THREE.CylinderGeometry(s * 0.03, s * 0.03, s * 0.9, 6), d, 0, s * 0.9, 0); const b = m3Spr(col, s * 0.7); b.position.y = s * 1.4; g.add(b);
  for (const sd of [-1, 1]) m3Add(g, m3Box(s * 0.9, s * 0.02, s * 0.4), m3Mat({ color: 0x24427a, emissive: 0x0c1c3c }), sd * s * 0.7, -s * 0.45, 0);
  g.userData.spin = spin; return g;
}
function m3World(n, ow) {
  const g = new THREE.Group(); g.position.set(n.x, 0, n.y); g.userData.ow = ow;
  if (n.k !== 'p') { g.add(m3Station(n, ow)); g.userData.spin = g.children[0].userData.spin; return g; }
  const R = n.r * M3.gsc, T = m3Surface(n, ow), tilt = new THREE.Group(); tilt.rotation.z = ((gHash(n.id) % 100) / 100 - 0.5) * 0.7; g.add(tilt);
  g.userData.globe = m3Add(tilt, new THREE.SphereGeometry(R, 48, 32), m3Mat({ map: T.map, emissiveMap: T.night, emissive: 0xffffff, emissiveIntensity: 0.9 }));
  if (T.type !== 'lava' && T.type !== 'desert') g.userData.cloud = m3Add(tilt, new THREE.SphereGeometry(R * 1.018, 40, 28), m3Mat({ map: m3Clouds(gHash(n.id + 'c')), transparent: true, depthWrite: false }));
  const atm = ow === 'C' ? 0xb04cff : ow === 'R' ? 0xff9a40 : ow === 'N' ? 0x8fa0b8 : 0x5aa8ff;
  m3Add(g, new THREE.SphereGeometry(R * 1.07, 56, 40), new THREE.MeshBasicMaterial({ color: atm, transparent: true, opacity: 0.2, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  const halo = m3Spr(atm, R * 3.2, 0.3); halo.position.y = -R * 0.6; g.add(halo);
  if (n.ring || gHash(n.id + 'r') % 7 === 0) { const rg = new THREE.Group(); rg.rotation.x = 0.28; rg.rotation.z = -0.22; g.add(rg); for (const [a, b, col, op] of [[1.4, 1.6, 0xd8c090, 0.6], [1.66, 1.92, 0xa8906c, 0.45], [1.96, 2.02, 0xe8d8b0, 0.35]]) m3Add(rg, new THREE.RingGeometry(R * a, R * b, 72), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })).rotation.x = -Math.PI / 2; }
  g.userData.orbit = [];
  const orbit = (o, rr, sp, ph, inc, face) => { g.add(o); g.userData.orbit.push({ o, rr, sp, ph, inc, face }); };
  for (let m = 0; m < (n.moons || 0); m++) { const moon = new THREE.Group(); m3Add(moon, new THREE.SphereGeometry(R * (0.13 + 0.035 * m), 16, 12), m3Mat({ color: 0xb8bcc4 })); for (let k = 0; k < 5; k++) m3Add(moon, new THREE.SphereGeometry(R * 0.035, 6, 5), m3Mat({ color: 0x80848e }), Math.cos(k * 2) * R * 0.11, Math.sin(k * 3) * R * 0.08, Math.sin(k * 2) * R * 0.11); orbit(moon, R * (1.75 + m * 0.45), 0.2 + m * 0.1, gHash(n.id) % 7 + m * 2.5, 0.25); }
  if (ow === 'C') for (let i = 0; i < 2; i++) orbit(m3Ship('C', R * 0.45), R * (1.4 + i * 0.22), 0.28 - i * 0.07, i * 3, 0.3, true);
  if (ow === 'R') for (let i = 0; i < 4; i++) orbit(m3Spr(0xff9a30, R * 0.22), R * 1.3, 0.35, i * 1.57, 0.45);
  if (ow === 'U') orbit(m3Ship('U', R * 0.3), R * 1.35, 0.33, gHash(n.id) % 6, 0.3, true);
  return g;
}
function m3War(g, n, t) {   // a world under siege: fire on the ground and shots from orbit
  const R = gRad(n); if (!g.userData.war) { const w = g.userData.war = new THREE.Group(); g.add(w); const fires = [], bolts = [], r = gRnd(gHash(n.id + 'w'));
    for (let i = 0; i < 9; i++) { const a = r() * 6.28, b = 0.15 + r() * 1.1, p = new THREE.Vector3(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)).multiplyScalar(R * 1.04); const f = m3Spr(i % 3 ? 0xff7a20 : 0xffd060, R * 0.3); f.position.copy(p); w.add(f); fires.push(f); if (i < 5) { const sm = m3Spr(0x553322, R * 0.45, 0.45); sm.material.blending = THREE.NormalBlending; sm.position.copy(p).multiplyScalar(1.07); w.add(sm); } }
    for (let i = 0; i < 4; i++) { const bl = m3Spr(0xd890ff, R * 0.16); w.add(bl); bolts.push({ o: bl, from: new THREE.Vector3(Math.cos(i * 1.8) * R * 2.1, R * 1.1, Math.sin(i * 1.8) * R * 2.1), to: fires[i * 2].position }); }
    w.userData = { fires, bolts }; }
  const u = g.userData.war.userData; u.fires.forEach((f, i) => { f.material.opacity = 0.45 + 0.55 * Math.abs(Math.sin(t * (3 + i * 0.7) + i)); }); u.bolts.forEach((b, i) => { b.o.position.lerpVectors(b.from, b.to, (t * 0.9 + i * 0.27) % 1); });
}
function m3Cloud(seed, col) {   // one soft, lumpy nebula picture
  const S = 256, cv = m3Canvas(S, S), c = cv.getContext('2d'), r = gRnd(seed), rgb = col.split(',').map(Number);
  const puff = (x, y, q, v, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, m3Rgb(rgb, v, a)); gr.addColorStop(1, m3Rgb(rgb, v, 0)); c.fillStyle = gr; c.fillRect(x - q, y - q, q * 2, q * 2); };
  let x = S * 0.3, y = S * 0.55;
  for (let i = 0; i < 90; i++) { x += (r() - 0.46) * 34; y += (r() - 0.5) * 30; x = Math.max(60, Math.min(S - 60, x)); y = Math.max(70, Math.min(S - 70, y)); puff(x, y, 14 + r() * 42, 0.8 + r() * 1.3, 0.05 + r() * 0.08); }
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { const px = 50 + r() * 156, py = 70 + r() * 116, q = 8 + r() * 24, gr = c.createRadialGradient(px, py, 0, px, py, q); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(px - q, py - q, q * 2, q * 2); }
  return new THREE.CanvasTexture(cv);
}
function m3Wreck(seed, cov) {   // a broken warship drifting with its debris
  const g = new THREE.Group(), r = gRnd(seed), hull = m3Mat({ color: cov ? 0x4a3566 : 0x5c6470, emissive: cov ? 0x140a22 : 0x181e28 }), burn = m3Mat({ color: 0x2a2624 }), L = 90 + r() * 70;
  const half = (s) => { const h = new THREE.Group(); g.add(h); h.position.set(s * L * (0.28 + r() * 0.1), (r() - 0.5) * 20, (r() - 0.5) * L * 0.25); h.rotation.set((r() - 0.5) * 0.9, (r() - 0.5) * 1.1, (r() - 0.5) * 0.9);
    if (cov) { m3Add(h, new THREE.SphereGeometry(1, 12, 8), hull).scale.set(L * 0.24, L * 0.09, L * 0.13); m3Add(h, new THREE.ConeGeometry(L * 0.05, L * 0.3, 4), hull, s * L * 0.1, 0, L * 0.12).rotation.x = Math.PI / 2; }
    else { m3Add(h, m3Box(L * 0.4, L * 0.1, L * 0.14), hull); m3Add(h, m3Box(L * 0.16, L * 0.07, L * 0.09), hull, s * L * 0.1, L * 0.08, 0); m3Add(h, m3Box(L * 0.3, L * 0.04, L * 0.04), burn, 0, -L * 0.07, L * 0.08); }
    for (let i = 0; i < 6; i++) { const rib = m3Add(h, m3Box(L * (0.05 + r() * 0.13), L * 0.012, L * 0.012), burn, -s * L * (0.19 + r() * 0.08), (r() - 0.5) * L * 0.1, (r() - 0.5) * L * 0.14); rib.rotation.set(r() * 1.5, r() * 1.5, r() * 1.5); } };
  half(-1); half(1);
  const bits = []; for (let i = 0; i < 22; i++) { const b = m3Add(g, m3Box(2 + r() * 8, 1 + r() * 3, 2 + r() * 6), i % 3 ? hull : burn, (r() - 0.5) * L * 1.7, (r() - 0.5) * 50, (r() - 0.5) * L * 1.1); b.rotation.set(r() * 6, r() * 6, r() * 6); bits.push(b); }
  const fires = []; for (let i = 0; i < 4; i++) { const f = m3Spr(i % 2 ? 0xff7a20 : cov ? 0xc060ff : 0x60b0ff, 10 + r() * 16); f.position.set((r() - 0.5) * L * 0.5, (r() - 0.5) * 14, (r() - 0.5) * L * 0.2); g.add(f); fires.push(f); }
  g.userData = { bits, fires, ph: r() * 6 }; return g;
}
function m3Space(S) {   // nebulae, belts and old wrecks
  M3.neb = []; gal.neb.forEach(([x, y, rad, col], i) => { for (let k = 0; k < 3; k++) { const rn = gRnd(i * 31 + k + 3), t = m3Cloud(i * 13 + k + 1, col), m = new THREE.Mesh(new THREE.PlaneGeometry(rad * (2.6 - k * 0.45), rad * (2.2 - k * 0.4)), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.55 - k * 0.08, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.rotation.set(-Math.PI / 2, 0, rn() * 6.28); m.position.set(x + (rn() - 0.5) * rad, -300 + k * 80, y + (rn() - 0.5) * rad * 0.7); S.add(m); M3.neb.push(m); } });
  const rn = gRnd(515), o = new THREE.Object3D(), B = gal.belts, shades = [0x8c8172, 0x6d645a, 0xa39684];
  shades.forEach((c, j) => { const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), m3Mat({ color: c, flatShading: true }), B.length); B.forEach((b, i) => {
    o.position.set(b[0] + (j ? (rn() - 0.5) * 90 : 0), (rn() - 0.5) * (j ? 70 : 30), b[1] + (j ? (rn() - 0.5) * 90 : 0)); o.rotation.set(rn() * 6, rn() * 6, rn() * 6); const k = b[2] * (j ? 0.45 + rn() : rn() < 0.06 ? 5 + rn() * 3 : 1 + rn() * 1.8); o.scale.set(k, k * (0.55 + rn() * 0.4), k * (0.7 + rn() * 0.5)); o.updateMatrix(); rocks.setMatrixAt(i, o.matrix); }); S.add(rocks); });
  const dust = []; B.forEach(b => { for (let i = 0; i < 9; i++) dust.push(b[0] + (rn() - 0.5) * 130, (rn() - 0.5) * 50, b[1] + (rn() - 0.5) * 130); });
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dust, 3)); S.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0x9a8a74, size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.6 })));
  M3.wrecks = []; const w = gRnd(8123); for (let tries = 0; M3.wrecks.length < 11 && tries < 600; tries++) {
    const x = 250 + w() * (GW - 500), y = 220 + w() * (GH - 440);
    if (WN.some(n => Math.hypot(n.x - x, n.y - y) < n.r * M3.gsc + 170) || M3.wrecks.some(q => Math.hypot(q.position.x - x, q.position.z - y) < 450)) continue;
    const g = m3Wreck(tries * 7 + 5, M3.wrecks.length % 2 === 1); g.position.set(x, -10, y); S.add(g); M3.wrecks.push(g);
  }
}
function m3Init() {
  if (M3.R || M3.fail) return;
  try {
    const cv = document.createElement('canvas'); cv.id = 'gal3'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; $('gal').insertBefore(cv, $('galc'));
    M3.R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); M3.R.setClearColor(0x04070e, 1); M3.R.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    const S = M3.S = new THREE.Scene(); M3.C = new THREE.PerspectiveCamera(M3.FOV, 1, 10, 40000);
    S.add(new THREE.AmbientLight(0x7080a8, 0.62)); const sun = new THREE.DirectionalLight(0xfff0dc, 1.05); sun.position.set(-1, 0.75, 0.45); S.add(sun);
    const pts = [], rn = gRnd(99); for (let i = 0; i < 2600; i++) pts.push(rn() * (GW + 2400) - 1200, -120 - rn() * 900, rn() * (GH + 2400) - 1200);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); S.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xb8c8ec, size: 1.6, sizeAttenuation: false })));
    m3Space(S);
  } catch (e) { M3.fail = true; const c = $('gal3'); if (c) c.remove(); }
}
function m3Cam() {
  const C = M3.C, H2 = gal.H / 2, dist = H2 / (Math.tan(M3.FOV * Math.PI / 360) * gal.z);
  C.aspect = gal.W / gal.H; C.position.set(gal.cx, Math.sin(M3.PIT) * dist, gal.cy + Math.cos(M3.PIT) * dist); C.lookAt(gal.cx, 0, gal.cy); C.updateProjectionMatrix(); C.updateMatrixWorld();
}
const M3V = new THREE.Vector3();
function gScr(x, y, h) {   // map position -> screen pixels, in either view
  if (!g3on() || !M3.C) return [(x - gal.cx) * gal.z + gal.W / 2, (y - gal.cy) * gal.z + gal.H / 2];
  M3V.set(x, h || 0, y).project(M3.C); return [(M3V.x + 1) * gal.W / 2, (1 - M3V.y) * gal.H / 2];
}
function gWorld(sx, sy) {
  if (!g3on() || !M3.C) return [(sx - gal.W / 2) / gal.z + gal.cx, (sy - gal.H / 2) / gal.z + gal.cy];
  M3V.set(sx / gal.W * 2 - 1, 1 - sy / gal.H * 2, 0.5).unproject(M3.C).sub(M3.C.position); const k = -M3.C.position.y / Math.min(-1e-4, M3V.y);
  return [M3.C.position.x + M3V.x * k, M3.C.position.z + M3V.z * k];
}
// ship motion for show: eases after its real position, turns at a limited rate and banks into the turn
function m3Move(o, x, y, hd, dt, snap) {
  const u = o.userData; if (u.x === undefined || snap || Math.hypot(x - u.x, y - u.y) > 500) { u.x = x; u.y = y; u.hd = hd; u.bank = 0; }
  const k = 1 - Math.exp(-dt * 5); u.x += (x - u.x) * k; u.y += (y - u.y) * k;
  let d = hd - u.hd; d = Math.atan2(Math.sin(d), Math.cos(d)); const turn = Math.max(-1.4 * dt, Math.min(1.4 * dt, d * Math.min(1, dt * 3))); u.hd += turn;
  u.bank += ((dt > 0 ? Math.max(-0.6, Math.min(0.6, turn / dt * 0.55)) : 0) - u.bank) * Math.min(1, dt * 4);
  let lift = 0; for (const n of WN) if (n.k === 'p' && camp.disc[n.id]) { const R = n.r * M3.gsc * 1.15, d2 = (u.x - n.x) * (u.x - n.x) + (u.y - n.y) * (u.y - n.y); if (d2 < R * R) lift = Math.max(lift, Math.sqrt(R * R - d2)); }
  u.lift = snap || u.lift === undefined ? lift : u.lift + (lift - u.lift) * Math.min(1, dt * 3);   // climb over worlds instead of flying through them
  o.position.set(u.x, 30 + u.lift + Math.sin(gal.t * 1.1 + u.x * 0.01) * 4, u.y); o.rotation.y = Math.PI / 2 - u.hd; u.b.rotation.z = u.bank;
}
function m3Render() {
  m3Init(); if (M3.fail) return false;
  const R = M3.R, cv = R.domElement; cv.style.display = 'block';
  if (M3.w !== gal.W || M3.h !== gal.H) { M3.w = gal.W; M3.h = gal.H; R.setSize(gal.W, gal.H, false); }
  const now = performance.now(), dt = Math.min(0.1, (now - (M3.last || now)) / 1000), t = gal.t; M3.last = now; M3.clock = (M3.clock || 0) + dt; const k = M3.clock; m3Cam(); const S = M3.S;
  for (const n of WN) {
    let g = M3.nodes[n.id]; const ow = gOwn(n);
    if (!camp.disc[n.id]) { if (g) g.visible = false; continue; }
    if (g && g.userData.ow !== ow) { S.remove(g); g = null; }
    if (!g) { g = M3.nodes[n.id] = m3World(n, ow); S.add(g); }
    g.visible = true; const u = g.userData;
    if (u.globe) u.globe.rotation.y = k * 0.05 + gHash(n.id) % 6; if (u.cloud) u.cloud.rotation.y = k * 0.075;
    if (u.spin) u.spin.rotation.y = k * 0.25;
    for (const q of u.orbit || []) { const a = k * q.sp + q.ph; q.o.position.set(Math.cos(a) * q.rr, Math.sin(a) * q.rr * q.inc, Math.sin(a) * q.rr); if (q.face) q.o.rotation.y = -a; }
    const sg = !!warInit().siege[n.id]; if (sg && n.k === 'p') m3War(g, n, k); if (u.war) u.war.visible = sg;
  }
  for (const w of M3.wrecks) { const u = w.userData; w.rotation.y = u.ph + k * 0.03; u.bits.forEach((b, i) => { b.rotation.x += dt * (0.2 + (i % 5) * 0.1); }); u.fires.forEach((f, i) => { f.material.opacity = Math.max(0.05, Math.sin(k * (2 + i) + u.ph + i * 2) * Math.sin(k * 7.3 + i)); }); }
  for (const p of NPCS) {
    let s = M3.ships[p.id]; if (!warSeen(p)) { if (s) s.visible = false; continue; }
    if (!s) { s = M3.ships[p.id] = m3Ship(p.f, ({ vance: 120, vakar: 130, murai: 110, kesa: 90, okoro: 75, singh: 85, kane: 70, doyle: 65 })[p.id] || 80); S.add(s); }
    const q = gNpcPos(p, t), snap = !s.visible; s.visible = true; m3Move(s, q[0], q[1], q[2], dt, snap);
  }
  const f = camp.f || {}, key = [f.f3, f.ds, f.cv].map(v => v ? 1 : 0).join('') + (fleeing() ? 'e' : '') + (smallFleet() ? 'p' : '');
  if (M3.meKey !== key) { if (M3.me) for (const s of [M3.me, ...M3.esc]) { S.remove(s); if (s.userData.trail) S.remove(s.userData.trail.m); } M3.meKey = key; const me = M3.me = smallFleet() && !fleeing() ? m3Pelican() : m3Ship('U', fleeing() ? 45 : 110), ring = m3Spr(0x6bff9a, 200, 0.2); ring.position.y = -20; me.add(ring);
    M3.esc = []; (fleeing() ? [] : [f.f3 ? 55 : 0, f.ds ? 72 : 0, f.cv ? 150 : 0]).filter(Boolean).forEach(L => { const e = m3Ship('U', L); M3.esc.push(e); S.add(e); }); S.add(me); }
  const hd = camp.hd || 0; m3Move(M3.me, camp.gx, camp.gy, hd, dt);
  const mu = M3.me.userData; M3.esc.forEach((e, i) => { const back = 90 + i * 55, side = (i % 2 ? 1 : -1) * (70 + i * 18); m3Move(e, mu.x - Math.cos(mu.hd) * back - Math.sin(mu.hd) * side, mu.y - Math.sin(mu.hd) * back + Math.cos(mu.hd) * side, mu.hd, dt); });
  for (const s of [M3.me, ...M3.esc, ...Object.values(M3.ships)]) { const moving = s === M3.me || M3.esc.includes(s) ? camp.mv : 1; for (const [sp, base] of s.userData.eng || []) { const z = base * (moving ? 1.25 + Math.random() * 0.25 : 0.6); sp.scale.set(z, z, 1); } }
  for (const s of [M3.me, ...M3.esc, ...Object.values(M3.ships)]) { m3Aim(s, dt, k); m3TrailStep(s, k); }
  R.render(S, M3.C); return true;
}
function galOverlay3(c) {   // rings, routes and names drawn on top of the 3D picture
  const W = gal.W, H = gal.H, z = gal.z, t = gal.t, on = (x, y) => x > -150 && x < W + 150 && y > -100 && y < H + 100;
  const ring = (x, y, r, a0, a1) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = a0 + (a1 - a0) * i / 48, p = gScr(x + Math.cos(a) * r, y + Math.sin(a) * r); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.stroke(); };
  for (const n of WN) {
    if (camp.disc[n.id]) continue; const p = gScr(n.x, n.y); if (!on(p[0], p[1])) continue; c.strokeStyle = 'rgba(160,180,210,' + (0.18 + 0.14 * Math.sin(t * 2 + n.x)) + ')'; c.lineWidth = 2; ring(n.x, n.y, 16, 0, 6.29);
  }
  const sel = gal.sel && gal.sel.node; if (sel) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([6, 6]); ring(sel.x, sel.y, gRad(sel) * 1.3 + 12, 0, 6.29); c.setLineDash([]); }
  for (const id in warInit().siege) { const S = warInit().siege[id], n = WNB[id]; if (!camp.disc[id] && gOwn(n) !== 'U') continue; const rr = gRad(n) * 1.3 + 16; c.lineWidth = 3; c.strokeStyle = 'rgba(255,90,90,' + (0.35 + 0.3 * Math.abs(Math.sin(t * 3))) + ')'; ring(n.x, n.y, rr, 0, 6.29); c.lineWidth = 6; c.strokeStyle = GCOL[S.f]; ring(n.x, n.y, rr, -1.57, -1.57 + 6.283 * Math.min(1, S.t / S.need)); }
  if (camp.sos) { const n = WNB[camp.sos.id], k = (t * 1.2) % 1, p = gScr(n.x, n.y, gRad(n) * 1.25); c.strokeStyle = 'rgba(255,70,100,' + (1 - k) + ')'; c.lineWidth = 3; ring(n.x, n.y, gRad(n) + 8 + k * 60, 0, 6.29); c.fillStyle = '#ff5a7a'; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.fillText('SOS ' + sosDays() + 'd', p[0], p[1] - 12); }
  const tg = camp.tg; if (tg) { const a = gScr(camp.gx, camp.gy), b = gScr(tg.x, tg.y); c.strokeStyle = 'rgba(255,255,255,.45)'; c.setLineDash([8, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); ring(tg.x, tg.y, (7 + Math.sin(t * 6)) / z, 0, 6.29); }
  for (const p of NPCS) { if (gal.sel && gal.sel.npc === p && warSeen(p)) { const q = gNpcPos(p, t); c.strokeStyle = '#fff'; c.lineWidth = 2; ring(q[0], q[1], 60, 0, 6.29); } }
  c.textAlign = 'center'; c.shadowColor = '#000'; c.shadowBlur = 4;
  c.font = '600 13px system-ui'; for (const n of WN) { if (!camp.disc[n.id] || (n.k === 's' && z < 0.45)) continue; const p = gScr(n.x, n.y + gRad(n) * (n.k === 'p' ? 1.12 : 1.5)); if (!on(p[0], p[1])) continue; c.fillStyle = GCOL[gOwn(n)]; c.fillText((n.tier !== undefined && camp.lib[n.tier] ? '\u2713 ' : '') + n.n, p[0], p[1] + 16); }
  if (z >= 0.5) { c.font = '600 11px system-ui'; for (const p of NPCS) { if (!warSeen(p)) continue; const q = gNpcPos(p, t), s = gScr(q[0], q[1], 30); if (!on(s[0], s[1])) continue; c.fillStyle = GCOL[p.f]; c.fillText(p.ship, s[0], s[1] + 36); c.fillText(garrison(CTIER[p.id] || 0, p.f) + ' troops', s[0], s[1] + 50); } }
  if (z >= 0.3) { c.font = '700 11px system-ui'; for (const n of WN) { if (!camp.disc[n.id] || (n.k === 's' && z < 0.45)) continue; const k = nodeTroops(n); if (!k) continue; const s = gScr(n.x, n.y + gRad(n) * (n.k === 'p' ? 1.12 : 1.5)); if (!on(s[0], s[1])) continue; c.fillStyle = GCOL[gOwn(n)]; c.fillText(k + ' troops', s[0], s[1] + 31); } }
  { const s = gScr(camp.gx, camp.gy, 60); c.font = '700 13px system-ui'; c.fillStyle = '#6bff9a'; c.fillText((fleeing() ? 'Old transport (you)' : flagName()) + ' \u00b7 ' + myTroops() + ' troops', s[0], s[1] - 20 * Math.max(z, 0.6) - 6); }
  { const m = jobMark(); if (m) { const R = 13 + 2 * Math.sin(t * 4), p = gScr(m[0], m[1], 40), x = p[0], y = p[1] - 70; c.shadowBlur = 0; c.fillStyle = '#ffd24a'; c.strokeStyle = '#3a2800'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? R * 0.45 : R; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); } }
  c.shadowBlur = 0;
}
function galFogDraw3(c) {   // unexplored space stays dark: the fog map laid onto the tilted plane in strips
  if (!gal.fog) return; const W = gal.W, H = gal.H, N = 28, fw = gal.fog.width, fh = gal.fog.height;
  if (!M3.fogc) M3.fogc = m3Canvas(1, 1); const f = M3.fogc, sw = Math.ceil(W / 3), sh = Math.ceil(H / 3); if (f.width !== sw || f.height !== sh) { f.width = sw; f.height = sh; }
  const d = f.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, sw, sh); d.imageSmoothingEnabled = true;
  for (let i = 0; i < N; i++) {
    const y0 = H * i / N, y1 = H * (i + 1) / N, a = gWorld(0, (y0 + y1) / 2), b = gWorld(W, (y0 + y1) / 2), t0 = gWorld(W / 2, y0)[1], t1 = gWorld(W / 2, y1)[1];
    const k = W / (b[0] - a[0]), ky = (y1 - y0) / (t1 - t0);   // world units -> pixels for this strip
    const r0 = Math.round(y0 / 3), rh = Math.round(y1 / 3) - r0; d.save(); d.beginPath(); d.rect(0, r0, sw, rh); d.clip(); d.fillStyle = 'rgb(2,4,9)'; d.fillRect(0, r0, sw, rh);   // whole pixel rows, so no seams
    const mx = -a[0] * k / 3, my = (y0 - t0 * ky) / 3, mw = GW * k / 3, mh = GH * ky / 3; d.clearRect(mx, my, mw, mh); d.drawImage(gal.fog, 0, 0, fw, fh, mx, my, mw, mh); d.restore();
  }
  c.globalAlpha = 0.72; c.drawImage(f, 0, 0, W, H); c.globalAlpha = 1;
}
function m3Toggle() {
  M3.want = !M3.want; try { localStorage.setItem('zeta.map3d', M3.want ? '1' : '0'); } catch (e) { }
  const b = $('g3d'); if (b) b.textContent = M3.want && !M3.fail ? 'View: 3D' : 'View: flat'; galDraw();
}
// ================================================================ city hub: walk round a UNSC city in third person; every stop opens its menu
const HUB = { on: false, id: null, S: null, cam: null, keys: null };
const HUBAT = { officer: [0, -24, 'Officer', 0xb892ff], barracks: [-15, -10, 'Barracks', 0x3ee0c0], motor: [15, -10, 'Motor pool', 0x3ee0c0], armory: [-15, 9, 'Armory', 0x3ee0c0], locals: [15, 9, 'Locals', 0x3ee0c0], gate: [0, 27, 'Leave city', 0xffd25a] };
// each area's look: sky, ground, road, plaza, sunlight. The stalls stay in the same places everywhere
const HUBLOOK = {
  city: { sky: 0x87a6c4, gnd: 0x6e6a62, road: 0x44474c, plaza: 0x8a857a, sun: 0xffdcae, d: 'A UNSC city on Reach.' },
  aszod: { sky: 0xc9a27a, gnd: 0x55524e, road: 0x33363a, plaza: 0x6e6a64, sun: 0xffb877, d: 'The Aszod shipyards.' },
  sword: { sky: 0x9fc0d8, gnd: 0x5f7048, road: 0x55575a, plaza: 0x80827c, sun: 0xfff0d0, d: 'ONI\u2019s Sword Base.' },
  ridge: { sky: 0xbfa98a, gnd: 0x8a6c48, road: 0x6a5238, plaza: 0x7a6044, sun: 0xffd09a, d: 'A field camp on Szurdok Ridge.' },
  relay: { sky: 0x26344e, gnd: 0xc4d0da, road: 0x5a6470, plaza: 0x8a96a4, sun: 0xaec4ff, d: 'The Visgrad relay station.' },
  spire: { sky: 0x3a2248, gnd: 0x3c3048, road: 0x564468, plaza: 0x6a5684, sun: 0xd9a6ff, d: 'A UNSC camp under the captured Spire.' }
};
const hubKind = () => HUB.id === 'city' ? 'city' : 'base';
function hubScene(S, box, lit, house, walls) {
  const mesh = (geo, c, x, y, z, m) => { const o = new THREE.Mesh(geo, m || mat(c)); o.position.set(x, y, z); S.add(o); return o; };
  const cyl = (rt, rb, h, c, x, y, z, n) => mesh(new THREE.CylinderGeometry(rt, rb, h, n || 12), c, x, y, z), dome = (r, c, x, y, z) => mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), c, x, y, z);
  const solid = (x, z, hx, hz) => walls.push([x - hx, x + hx, z - hz, z + hz]), SPOTS = [[-25, -13], [25, -13], [-25, 10], [25, 10]];
  const plinth = () => box(2.6, 1, 2.6, 0x9a958a, 0, 0.5, -0.5);
  if (HUB.id === 'aszod') {   // shipyard: hangars, a hull on the slips, yellow cranes, fuel tanks
    for (const [x, z] of SPOTS) { box(10, 5, 9, 0x6c737a, x, 2.5, z); const r = cyl(4.6, 4.6, 10.4, 0x8a5a38, x, 5, z); r.rotation.z = Math.PI / 2; r.scale.x = 0.55; lit(0.1, 3, 5, 0x3a2a1c, x - Math.sign(x) * 5.05, 1.6, z); solid(x, z, 5.5, 5); }
    box(34, 7, 9, 0x7d858e, 0, 9, -44); box(16, 4, 7, 0x939ba4, -4, 14, -44); for (let x = -14; x <= 14; x += 4) lit(1.4, 0.6, 0.1, 0x9fe0ff, x, 9.5, -39.4); for (let x = -15; x <= 15; x += 6) box(1, 6, 1, 0x4a4238, x, 3, -41);
    for (const x of [-38, 38]) { box(1.6, 22, 1.6, 0xd8a62c, x, 11, -22); box(17, 1.2, 1.2, 0xd8a62c, x - Math.sign(x) * 6, 22, -22); box(0.1, 8, 0.1, 0x222222, x - Math.sign(x) * 13, 18, -22); box(2.4, 2, 2.4, 0x8a5a38, x - Math.sign(x) * 13, 13, -22); }
    for (const [x, z] of [[-38, 14], [-38, 24], [38, 6], [38, 17]]) { cyl(3.6, 3.6, 7, 0xb8bcc0, x, 3.5, z); dome(3.6, 0xa4a8ac, x, 7, z); }
    plinth(); box(3.4, 1.4, 1.6, 0x8a939c, 0, 1.9, -0.5); lit(0.6, 0.6, 0.6, 0xffa040, -2, 1.9, -0.5);
  } else if (HUB.id === 'sword') {   // military base: bunkers, fence, watchtowers, a radar dish, hills behind
    for (const [x, z] of SPOTS) { box(10, 3.4, 9, 0x8c9088, x, 1.7, z); box(8, 1.4, 7, 0x7c8078, x, 4.1, z); lit(0.08, 0.5, 6, 0x9fe0ff, x - Math.sign(x) * 5.05, 2.4, z); solid(x, z, 5.5, 5); }
    house(0, -35, 18, 8, 9, 0x9aa0a0); cyl(0.5, 0.7, 6, 0x777777, 8, 11, -35); const d = dome(3.4, 0xd0d4d8, 8, 15, -35); d.rotation.x = -2.2;
    for (let x = -34; x <= 34; x += 4) { box(0.2, 2.6, 0.2, 0x44484c, x, 1.3, -32.5); if (Math.abs(x) > 8) box(4, 0.12, 0.12, 0x6a7076, x, 2.2, -32.5); }
    for (const [x, z] of [[-35, -28], [35, -28], [-35, 22], [35, 22]]) { for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.25, 8, 0.25, 0x555a50, x + a * 1.2, 4, z + b * 1.2); box(3.4, 1.8, 3.4, 0x6c7460, x, 9, z); box(4, 0.3, 4, 0x4c5444, x, 10.4, z); }
    for (const [x, z, r] of [[-55, -55, 18], [-10, -70, 26], [45, -58, 20], [60, 5, 16], [-62, 20, 15]]) mesh(new THREE.ConeGeometry(r, r * 0.9, 7), 0x6a7256, x, r * 0.42, z);
    plinth(); box(0.3, 9, 0.3, 0xc8ccd0, 0, 5, -0.5); lit(2.6, 1.6, 0.1, 0x4fd0ff, 1.4, 8.6, -0.5);
  } else if (HUB.id === 'ridge') {   // field camp: ridge tents, sandbags, rocks, a campfire
    for (const [x, z] of SPOTS) { const t = cyl(5, 5, 9, 0x6a7048, x, 0.6, z, 3); t.rotation.x = -Math.PI / 2; box(0.1, 2.6, 2, 0x2c2e20, x - Math.sign(x) * 3.9, 1.3, z); solid(x, z, 5, 5); }
    const t = cyl(6, 6, 16, 0x5c6440, 0, 1, -36, 3); t.rotation.z = Math.PI / 2; t.rotation.x = -Math.PI / 2;
    for (let x = -30; x <= 30; x += 2.2) if (Math.abs(x) > 6) { box(2, 0.6, 1.1, 0xa89268, x, 0.3, -31.6); box(1.8, 0.6, 1, 0x97825c, x + 0.9, 0.9, -31.6); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28, r = 40 + (i * 7) % 9, q = mesh(new THREE.DodecahedronGeometry(3 + (i * 5) % 5), 0x7a6650, Math.cos(a) * r, 1.4, Math.sin(a) * r); q.rotation.set(i, i * 2, 0); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; box(0.6, 0.4, 0.6, 0x55504a, Math.cos(a) * 1.3, 0.2, -0.5 + Math.sin(a) * 1.3); } lit(0.7, 0.9, 0.7, 0xff8a2a, 0, 0.55, -0.5); lit(0.35, 1.4, 0.35, 0xffd25a, 0, 0.8, -0.5);
  } else if (HUB.id === 'relay') {   // relay station at night in the snow: domes, dishes, a lit mast
    for (const [x, z] of SPOTS) { cyl(5, 5, 2.4, 0x8d9aab, x, 1.2, z, 16); dome(5, 0xdfe6ee, x, 2.4, z); lit(0.1, 1.6, 2, 0x7fd0ff, x - Math.sign(x) * 5, 1.2, z); solid(x, z, 5.2, 5.2); }
    house(0, -35, 18, 6, 9, 0x8d9aab); for (const x of [-30, 30]) { cyl(0.7, 1, 8, 0x77808c, x, 4, -38); const d = mesh(new THREE.SphereGeometry(6, 18, 8, 0, 6.29, 0, 0.95), 0xe4eaf0, x, 13.6, -37); d.material = new THREE.MeshLambertMaterial({ color: 0xe4eaf0, side: THREE.DoubleSide }); d.rotation.x = Math.PI - 0.7; }
    cyl(0.2, 1.4, 26, 0x6a7280, 12, 13, -46, 4); for (let y = 8; y <= 26; y += 6) lit(0.5, 0.5, 0.5, 0xff4a4a, 12, y, -46);
    for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (37 + (i * 3) % 8), z = -30 + (i * 11) % 62; cyl(0.25, 0.3, 1.2, 0x4a3828, x, 0.6, z); mesh(new THREE.ConeGeometry(1.8, 4.5, 7), 0x2f4a44, x, 3.2, z); }
    plinth(); cyl(0.25, 0.25, 5, 0x6a7280, 0, 3.4, -0.5); lit(1.1, 1.1, 1.1, 0x7fd0ff, 0, 6.3, -0.5);
  } else {   // under the Spire: alien towers, glowing crystals, UNSC crates and prefabs
    for (const [x, z] of SPOTS) { box(9, 3.6, 8, 0x6c7460, x, 1.8, z); box(9.4, 0.3, 8.4, 0x4c5444, x, 3.75, z); lit(0.1, 1.8, 1.6, 0xffd38a, x - Math.sign(x) * 4.55, 1, z); solid(x, z, 5, 4.5); }
    cyl(2, 7, 34, 0x4a2e66, 0, 17, -50, 6); cyl(5, 2, 8, 0x6a4490, 0, 38, -50, 6); for (let y = 6; y < 34; y += 7) lit(10 - y * 0.2, 0.35, 0.35, 0xd07cff, 0, y, -44.5 - y * 0.08);
    for (const x of [-24, 24]) { cyl(0.4, 3, 18, 0x432a5c, x, 9, -40, 5); lit(0.8, 0.8, 0.8, 0xd07cff, x, 18.6, -40); }
    for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (36 + (i * 5) % 7), z = -28 + (i * 13) % 58, h = 2 + (i * 3) % 5, q = mesh(new THREE.ConeGeometry(0.9, h, 5), 0, x, h / 2, z, glow(i % 3 ? 0x9a5ad0 : 0x5ad0e0)); q.rotation.z = ((i % 5) - 2) * 0.15; }
    plinth(); lit(1, 2.6, 1, 0x5ad0e0, 0, 2.6, -0.5);
  }
}
const hubOfficer = () => rHere(HUB.id, 'U')[0] || null;
function hubBuild() {
  const L = HUBLOOK[HUB.id] || HUBLOOK.city, S = new THREE.Scene(); S.background = new THREE.Color(L.sky); S.fog = new THREE.Fog(L.sky, 60, 150);
  const hemi = new THREE.HemisphereLight(0xcfe0f4, 0x4a4438, 0.75), sun = new THREE.DirectionalLight(L.sun, 0.85); sun.position.set(-30, 40, 18); S.add(hemi, sun);
  const box = (w, h, d, c, x, y, z) => part(S, w, h, d, mat(c), x, y, z), lit = (w, h, d, c, x, y, z) => part(S, w, h, d, glow(c), x, y, z);
  box(160, 1, 160, L.gnd, 0, -0.5, 0); box(9, 0.06, 64, L.road, 0, 0.03, 0); box(46, 0.06, 7, L.road, 0, 0.04, -0.5); box(17, 0.08, 17, L.plaza, 0, 0.05, -0.5);
  if (HUB.id === 'city') { for (let z = -28; z < 30; z += 6) lit(0.25, 0.02, 2.4, 0xd8cfa0, 0, 0.11, z);
    box(2.6, 1, 2.6, 0x9a958a, 0, 0.5, -0.5); box(0.7, 4, 0.7, 0xb4ae9e, 0, 3, -0.5); lit(1, 0.5, 1, 0x7fd0ff, 0, 5.3, -0.5); }   // plaza beacon
  const walls = [];
  const house = (x, z, w, h, d, c) => { box(w, h, d, c, x, h / 2, z); box(w + 0.6, 0.4, d + 0.6, 0x55504a, x, h + 0.2, z); for (let y = 2.2; y < h - 1; y += 2.4) for (let k = -w / 2 + 1.4; k < w / 2 - 0.8; k += 2.2) for (const sg of [-1, 1]) lit(0.9, 1.1, 0.05, (k * 7 + y * 3 + x) % 5 > 2 ? 0xffd38a : 0x2c3a48, x + k, y, z + sg * (d / 2 + 0.03)); walls.push([x - w / 2 - 0.5, x + w / 2 + 0.5, z - d / 2 - 0.5, z + d / 2 + 0.5]); };
  if (HUB.id === 'city') {
    house(-25, -13, 10, 8, 10, 0xb6a58c); house(25, -13, 10, 7, 10, 0x9ea6ac); house(-25, 10, 10, 6, 9, 0xa89a86); house(25, 10, 10, 9, 9, 0xb0a494); house(0, -35, 18, 10, 9, 0xaab0b4);
  for (const [x, z, h] of [[-36, -34, 16], [-20, -37, 12], [20, -37, 14], [36, -34, 18], [-38, -2, 12], [38, -2, 14], [-36, 28, 10], [36, 28, 12], [-18, 36, 7], [18, 36, 8]]) house(x, z, 10, h, 9, 0x8d8a86);
  } else hubScene(S, box, lit, house, walls);
  const stall = (k) => { const [x, z, , c] = HUBAT[k]; if (k === 'gate') return; const bx = x + (x < 0 ? -3.2 : x > 0 ? 3.2 : 0), bz = z + (x === 0 ? -3.2 : 0), w = x === 0 ? 6 : 1.4, d = x === 0 ? 1.4 : 6;
    box(w, 1.1, d, 0x3c4148, bx, 0.55, bz); lit(w + 0.05, 0.14, d + 0.05, c, bx, 1.16, bz); box(0.25, 3.6, 0.25, 0x2a2e33, bx, 1.8, bz); lit(x === 0 ? 3 : 0.12, 1, x === 0 ? 0.12 : 3, c, bx, 3.8, bz);
    walls.push([bx - w / 2 - 0.3, bx + w / 2 + 0.3, bz - d / 2 - 0.3, bz + d / 2 + 0.3]); };
  Object.keys(HUBAT).forEach(stall);
  for (const sg of [-1, 1]) { box(2, 5, 2, 0x6a665e, sg * 6, 2.5, 30); lit(2.1, 0.3, 2.1, 0xffd25a, sg * 6, 5.1, 30); walls.push([sg * 6 - 1.4, sg * 6 + 1.4, 28.6, 31.4]); box(12, 1.6, 0.8, 0x6a665e, sg * 13, 0.8, 30); walls.push([sg * 13 - 6.3, sg * 13 + 6.3, 29.3, 30.7]); }
  for (const [x, z] of [[-6, 14], [7, 16], [-7, -16], [8, -18]]) { box(1.3, 1.1, 1.3, 0x6b5a38, x, 0.55, z); box(0.9, 0.8, 0.9, 0x7a6a44, x + 0.3, 1.5, z - 0.2); walls.push([x - 1, x + 1, z - 1, z + 1]); }
  const park = (mk, x, z, ry, sc) => { try { const v = mk(); v.g.position.set(x, 0, z); v.g.rotation.y = ry; v.g.scale.setScalar(sc); S.add(v.g); walls.push([x - 2.4, x + 2.4, z - 2.4, z + 2.4]); } catch (e) { } };
  park(BUILD.hog, 17.5, -17, -0.6, 1); park(BUILD.hog, -7, 25, 0.5, 1); park(BUILD.scorpion, 9.5, -22, 0.3, 0.8);
  const person = (x, z, ry, key, armed) => { const m = BUILD[key](); m.g.position.set(x, 0, z); m.g.rotation.y = ry; if (m.rig.wp) m.rig.wp.visible = !!armed; S.add(m.g); return m; };
  const folk = [person(-16.8, -9, Math.PI / 2, 'marine'), person(16.8, -9, -Math.PI / 2, 'marine'), person(-16.8, 10, Math.PI / 2, 'odst'), person(16.6, 10.5, -Math.PI / 2, 'marine'), person(13, 6.4, 0.4, 'marine'), person(4.6, 27, Math.PI, 'marine', true), person(-4.6, 27, Math.PI, 'marine', true)];
  if (hubOfficer()) folk.push(person(0, -25.2, 0, 'odst'));
  const me = person(0, 19, Math.PI, STAGE[stageIx()].model);
  Object.assign(HUB, { S, walls, folk, me, x: 0, z: 19, face: Math.PI, yaw: 0, ph: 0, sp: 0, stick: null, look: null, goal: null, near: null, t: 0 });
  HUB.cam = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.5, 300); HUB.w = 0;
}
function hubEnter(id) {
  if (!R3.R) { campShow({ n: RAB[id].n, d: 'A UNSC base on Reach.' }); return; }
  HUB.id = id; hubBuild(); HUB.on = true; HUB.padA = true; HUB.padB = true; R3.tg = null; R3.vx = R3.vz = 0; R3.ptr.clear();
  let el = $('hubui'); if (!el) {
    el = document.createElement('div'); el.id = 'hubui'; el.style.cssText = 'position:absolute;inset:0;z-index:6;touch-action:none';
    el.innerHTML = '<div id="htouch" style="position:absolute;inset:0"></div><div id="hsigns"></div><div id="hhead" style="position:absolute;left:8px;top:8px;background:#0a1220cc;border-radius:8px;padding:8px 12px;pointer-events:none"></div><button class="rb" id="hgo" style="position:absolute;left:50%;transform:translateX(-50%);bottom:28px;display:none;min-width:200px;border-color:#6bff9a"></button><div id="hpan" style="display:none;position:absolute;left:10px;right:10px;margin:0 auto;max-width:460px;top:64px;max-height:72%;overflow:auto;background:#0a1220f5;border:1px solid #4a5a7a;border-radius:12px;padding:12px"></div>';
    $('reach').appendChild(el); const st = document.createElement('style'); st.textContent = '#reach.inhub>*:not(#reachc):not(#hubui){display:none!important}#hubui .sign{position:absolute;transform:translate(-50%,-100%);font:13px system-ui,sans-serif;color:#fff;background:#0a1220dd;border:1px solid #4a5a7a;border-radius:8px;padding:5px 9px;white-space:nowrap}'; document.head.appendChild(st);
    const tc = $('htouch');
    tc.addEventListener('pointerdown', e => { tc.setPointerCapture && tc.setPointerCapture(e.pointerId); const p = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY }; if (e.clientX < window.innerWidth / 2 && !HUB.stick) HUB.stick = p; else HUB.look = p; });
    tc.addEventListener('pointermove', e => { if (HUB.stick && HUB.stick.id === e.pointerId) { HUB.stick.x = e.clientX; HUB.stick.y = e.clientY; } else if (HUB.look && HUB.look.id === e.pointerId) { HUB.yaw -= (e.clientX - HUB.look.x) * 0.006; HUB.look.x = e.clientX; } });
    const up = e => { if (HUB.stick && HUB.stick.id === e.pointerId) HUB.stick = null; if (HUB.look && HUB.look.id === e.pointerId) HUB.look = null; };
    tc.addEventListener('pointerup', up); tc.addEventListener('pointercancel', up);
  }
  el.style.display = 'block'; $('hpan').style.display = 'none'; $('reach').classList.add('inhub');
  const box = $('hsigns'); box.innerHTML = ''; HUB.signs = {};
  for (const k in HUBAT) { const b = document.createElement('button'); b.className = 'sign'; b.textContent = k === 'officer' ? (hubOfficer() ? hubOfficer().n : 'Command post') : k === 'gate' ? 'Leave ' + hubKind() : HUBAT[k][2]; b.onclick = () => { HUB.goal = k; }; box.appendChild(b); HUB.signs[k] = b; }
  $('hgo').onclick = () => hubUse(HUB.near);
}
function hubLeave() { HUB.on = false; if (HUB.S) HUB.S.traverse(o => { if (o.geometry) o.geometry.dispose(); }); HUB.S = null; const el = $('hubui'); if (el) el.style.display = 'none'; const r = $('reach'); if (r && r.classList) r.classList.remove('inhub'); }
function hubShop(tab) { camp.tab = tab; campSave(); $('hpan').style.display = 'none'; campShow({ n: RAB[HUB.id].n, d: HUBLOOK[HUB.id].d, back: () => { } }); }
function hubPanel(title, body) {
  const el = $('hpan'); el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><b style="font-size:17px">' + title + '</b><button class="rb" id="hx">Close</button></div>' + body; el.style.display = 'block'; $('hx').onclick = () => { el.style.display = 'none'; };
}
const hubRow = (name, sub, act) => '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;background:#111a2b;border:1px solid #2b3a5a;border-radius:8px;padding:8px 10px;margin-bottom:6px"><span><b>' + name + '</b><br><span style="font-size:12px;opacity:.75">' + sub + '</span></span>' + act + '</div>';
function hubUse(k) {
  if (!k) return; HUB.goal = null; const n = RAB[HUB.id].n;
  if (k === 'gate') { hubLeave(); return; }
  if (k === 'barracks') { hubShop('troops'); return; }
  if (k === 'armory') { hubShop('armory'); return; }
  if (k === 'motor') {
    const st = recStock(n), price = id => Math.round(Math.round(SQ[id].c * (st.mul[id] || 1)) * 0.85);
    hubPanel('Motor pool', '<div style="font-size:13px;opacity:.8;margin-bottom:6px">' + camp.cr + ' credits &middot; squads ' + camp.roster.length + '/' + campSlots() + '</div>' + ['hog', 'scorpion', 'falcon'].map(id => hubRow(SQ[id].n, !sqOpen(id) ? 'Unlocks at ' + CRANK[SQ_RANK[id]][0] : !st.left[id] ? 'None here right now' : st.left[id] + ' in stock', !sqOpen(id) ? '<span>&#128274;</span>' : '<button class="rb" data-veh="' + id + '"' + (!st.left[id] || camp.cr < price(id) || camp.roster.length >= campSlots() ? ' disabled' : '') + '>Buy ' + price(id) + '</button>')).join('') + '<button class="rb" id="hships">Pelicans and pilots</button>');
    $('hpan').querySelectorAll('[data-veh]').forEach(b => b.onclick = () => { const id = b.dataset.veh, c = price(id); if (!(st.left[id] > 0) || camp.cr < c || camp.roster.length >= campSlots()) return; st.left[id]--; camp.cr -= c; (camp.vet = camp.vet || []).length = camp.roster.length; camp.roster.push(id); camp.vet.push(0); campSave(); hubUse('motor'); });
    $('hships').onclick = () => hubShop('ship'); return;
  }
  if (k === 'officer') {
    const o = hubOfficer(); if (!o) { hubPanel('Command post', '<div>No named officer is in ' + n + ' right now.</div>'); return; }
    const q = camp.quests = camp.quests || [], foes = reachState().areas.filter(a => rForce(a.id, 'C') >= 1).sort((a, b) => rForce(a.id, 'C') - rForce(b.id, 'C')).slice(0, 2);
    hubPanel(o.n, '<div style="margin-bottom:8px">&ldquo;Good timing. I could use someone on this.&rdquo;</div>' + (foes.length ? foes.map(a => { const has = q.some(x => x.area === a.id), pay = 200 + Math.round(rForce(a.id, 'C')) * 2; return hubRow('Clear ' + RAB[a.id].n, Math.round(rForce(a.id, 'C')) + ' Covenant &middot; pays ' + pay + ' credits', has ? '<span style="color:#6bff9a">Accepted</span>' : '<button class="rb" data-quest="' + a.id + ':' + pay + '">Accept</button>'); }).join('') : '<div>Nothing for you today. The Covenant are quiet.</div>'));
    $('hpan').querySelectorAll('[data-quest]').forEach(b => b.onclick = () => { const [area, pay] = b.dataset.quest.split(':'); q.push({ area, pay: +pay, from: o.n }); campSave(); hubUse('officer'); }); return;
  }
  const t = rTotals(), hot = rFights().map(id => RAB[id].n);
  hubPanel('Locals', ['&ldquo;' + (hot.length ? 'You hear that? Shooting out at ' + hot[0] + '.' : 'Quiet tonight. I don\u2019t trust it.') + '&rdquo;', '&ldquo;They say the Covenant have ' + t.C + ' troops on Reach now.&rdquo;', '&ldquo;' + (t.share < 0.5 ? 'If this keeps up we\u2019ll all be evacuating.' : 'We\u2019re holding. For now.') + '&rdquo;'].map(x => '<div style="margin-bottom:8px">' + x + '</div>').join(''));
}
function hubTick(dt) {
  const W = window.innerWidth, H = window.innerHeight, c = HUB.cam; if (R3.w !== W || R3.h !== H || HUB.w !== W) { R3.w = HUB.w = W; R3.h = H; R3.R.setSize(W, H, false); c.aspect = W / H; c.updateProjectionMatrix(); }
  const panel = $('hpan').style.display !== 'none' || rBusy(); HUB.t += dt;
  let ix = 0, iz = 0; const gp = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
  if (gp) { const dz = v => Math.abs(v || 0) > 0.2 ? v : 0, dn = i => !!(gp.buttons[i] && gp.buttons[i].pressed); ix = dz(gp.axes[0]); iz = dz(gp.axes[1]); if (!panel) HUB.yaw -= dz(gp.axes[2]) * 2.4 * dt;
    const a = dn(0), b = dn(1); if (a && !HUB.padA && !panel) hubUse(HUB.near); if (b && !HUB.padB && !rBusy() && HUB.on) $('hpan').style.display = 'none'; HUB.padA = a; HUB.padB = b; if (!HUB.on) return; }
  if (HUB.stick) { const dx = (HUB.stick.x - HUB.stick.sx) / 50, dy = (HUB.stick.y - HUB.stick.sy) / 50; if (Math.hypot(dx, dy) > 0.2) { ix = dx; iz = dy; } }
  let mx = 0, mz = 0; const cs = Math.cos(HUB.yaw), sn = Math.sin(HUB.yaw);
  if (ix || iz) { HUB.goal = null; const l = Math.max(1, Math.hypot(ix, iz)); ix /= l; iz /= l; mx = ix * cs + iz * sn; mz = iz * cs - ix * sn; }
  else if (HUB.goal) {   // tapped a sign: walk there by way of the road, which is always clear
    const [gx, gz] = HUBAT[HUB.goal], tz = HUB.goal === 'officer' ? -22 : gz; let ax = gx, az = tz;
    if (Math.abs(HUB.z - tz) > 1.2) { if (Math.abs(HUB.x - (HUB.x < 0 ? -3.4 : 3.4)) > 0.6 && Math.abs(HUB.x) > 4) { ax = HUB.x < 0 ? -3.4 : 3.4; az = HUB.z; } else { ax = HUB.x < 0 ? -3.4 : 3.4; az = tz; } }
    const dx = ax - HUB.x, dz = az - HUB.z, d = Math.hypot(dx, dz); if (Math.hypot(gx - HUB.x, tz - HUB.z) < 1.2) HUB.goal = null; else if (d > 0.05) { mx = dx / d; mz = dz / d; }
  }
  if (panel) mx = mz = 0;
  const free = (x, z) => Math.abs(x) < 31 && z > -31 && z < 29 && !HUB.walls.some(w => x > w[0] && x < w[1] && z > w[2] && z < w[3]);
  const mag = Math.min(1, Math.hypot(mx, mz)); HUB.sp += (mag * 8 - HUB.sp) * Math.min(1, dt * 8);
  if (mag > 0.05) { const want = Math.atan2(mx, mz); HUB.face += Math.atan2(Math.sin(want - HUB.face), Math.cos(want - HUB.face)) * Math.min(1, dt * 10); const nx = HUB.x + mx * 8 * dt, nz = HUB.z + mz * 8 * dt; if (free(nx, HUB.z)) HUB.x = nx; if (free(HUB.x, nz)) HUB.z = nz; }
  HUB.ph += HUB.sp * dt * 1.35;
  const r = HUB.me.rig, a = Math.sin(HUB.ph) * 0.6 * Math.min(1, HUB.sp / 6);
  HUB.me.g.position.set(HUB.x, Math.abs(Math.cos(HUB.ph)) * 0.05 * Math.min(1, HUB.sp / 6), HUB.z); HUB.me.g.rotation.y = HUB.face;
  if (r.lT) { r.lT.rotation.x = a; r.rT.rotation.x = -a; r.lS.rotation.x = Math.max(0, -a) * 1.4; r.rS.rotation.x = Math.max(0, a) * 1.4; r.lU.rotation.x = -a * 0.7; r.rU.rotation.x = a * 0.7; }
  HUB.folk.forEach((f, i) => { if (f.rig.torso) f.rig.torso.rotation.y = Math.sin(HUB.t * 0.6 + i * 2) * 0.12; if (f.rig.head) f.rig.head.rotation.y = Math.sin(HUB.t * 0.37 + i * 3) * 0.45; });
  const back = H > W ? 13 : 10; c.position.set(HUB.x + sn * back, 6.4, HUB.z + cs * back); c.lookAt(HUB.x - sn * 3, 1.6, HUB.z - cs * 3);
  let near = null, bd = 4.6; for (const k in HUBAT) { const d = Math.hypot(HUB.x - HUBAT[k][0], HUB.z - HUBAT[k][1]); if (d < bd) { bd = d; near = k; } }
  HUB.near = near; const go = $('hgo'); go.style.display = near && !panel ? 'block' : 'none'; if (near) go.textContent = near === 'gate' ? 'Leave ' + hubKind() : near === 'officer' ? (hubOfficer() ? 'Talk to ' + hubOfficer().n : 'Command post') : 'Open ' + HUBAT[near][2].toLowerCase();
  const h = '<b>' + RAB[HUB.id].n + '</b> &middot; <span style="color:#ffd9a0">' + camp.cr + ' cr</span><div style="font-size:12px;opacity:.75">Left side: walk &middot; right side: look &middot; tap a sign to go there</div>'; if ($('hhead')._h !== h) $('hhead').innerHTML = $('hhead')._h = h;
  c.updateMatrixWorld(); const v = new THREE.Vector3();
  for (const k in HUB.signs) { const e = HUB.signs[k]; v.set(HUBAT[k][0], k === 'gate' ? 6 : 4.8, HUBAT[k][1]).project(c); const show = !panel && c.position.distanceTo(new THREE.Vector3(HUBAT[k][0], 5, HUBAT[k][1])) > 9 && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 0.92; e.style.display = show ? 'block' : 'none'; if (show) { e.style.left = (v.x + 1) / 2 * W + 'px'; e.style.top = (1 - v.y) / 2 * H + 'px'; } }
  R3.R.render(HUB.S, c);
}
// ================================================================ REACH: a planet-side campaign map in 3D. Armies move and fight by themselves; you fly your Pelican to them.
const RA = [['aszod', 'Aszod Yards', -130, 75, 'U', 130], ['sword', 'Sword Base', -105, -35, 'U', 150], ['city', 'Alexandria City', 40, 85, 'U', 160], ['ridge', 'Szurdok Ridge', 0, -5, '', 0], ['relay', 'Visgrad Relay', -20, -100, 'C', 140], ['spire', 'Covenant Spire', 135, -65, 'C', 230]];
const RB_ = [['echo', 'Echo Team', 'U', 'sword', 40], ['jackson', 'Sgt. Jackson', 'U', 'aszod', 60], ['kane', 'Captain Kane', 'U', 'city', 80], ['vorak', 'Zealot Vorak', 'C', 'relay', 60], ['ruun', 'Field Master Ruun', 'C', 'spire', 80], ['tel', 'Shipmaster Tel', 'C', 'spire', 70]];
// rank decides the ride: top commanders fly, mid ranks drive, small teams walk
const RRIDE = { kane: 'air', tel: 'air', jackson: 'drive', ruun: 'drive', echo: 'walk', vorak: 'walk' }, RSPD = { air: 11, drive: 7.5, walk: 5 };
const rRideName = b => RRIDE[b.id] === 'walk' ? 'on foot' : RRIDE[b.id] === 'air' ? (b.f === 'U' ? 'Pelican' : 'Phantom') : (b.f === 'U' ? 'Warthog' : 'Wraith');
function rideModel(id, f) {
  const g = new THREE.Group(), r = RRIDE[id], units = g.userData.units = [];
  const add = (b, sc, x, z, k) => { const o = b.g || b; o.scale.setScalar(sc); o.position.set(x || 0, 0, z || 0); g.add(o); units.push({ o, rig: b.rig, x: x || 0, z: z || 0, sc, k, ph: k * 2.1 }); };
  if (r === 'air') add(f === 'U' ? buildPelican() : buildPhantom(), f === 'U' ? 0.65 : 0.5, 0, 0, 0);
  else if (r === 'drive') { if (f === 'U') add(BUILD.hog(), 1.5, 0, 0, 0); else [[-2.5, 2], [3, -4]].forEach(([x, z], i) => add(BUILD.wraith(), 1.05, x, z, i)); }   // one Warthog per friendly group keeps the map readable
  else [[-1.6, 2.2], [1.8, 0.8], [-0.6, -1.2], [1.2, -3]].forEach(([x, z], i) => add(f === 'U' ? BUILD.marine() : BUILD.elite(), 1.6, x, z, i));
  return g;
}
// ---- how the map's little units move (looks only)
function mapWalk(u, v, t, dt) {
  const r = u.rig; if (!r || !r.lT || !r.lS) return;
  const go = clamp(v / 4, 0, 1); u.go = (u.go || 0) + (go - (u.go || 0)) * Math.min(1, dt * 5); const w = u.go;
  u.ph += dt * (w > 0.02 ? 5.5 + Math.min(v, 12) * 0.45 : 0); const p = u.ph, sn = Math.sin(p), cs = Math.cos(p);
  r.lT.rotation.x = sn * 0.75 * w; r.rT.rotation.x = -sn * 0.75 * w; r.lS.rotation.x = 0.08 + Math.max(0, -cs) * 1.15 * w; r.rS.rotation.x = 0.08 + Math.max(0, cs) * 1.15 * w;
  if (r.hips) { r.hips.position.y = r.baseY + Math.abs(cs) * 0.07 * w; r.hips.rotation.y = sn * 0.12 * w; }
  if (r.torso) { r.torso.rotation.x = 0.04 + 0.14 * w + Math.sin(t * 1.6 + u.k) * 0.015; r.torso.rotation.y = -sn * 0.14 * w; }
  if (r.head) r.head.rotation.y = (1 - w) * Math.sin(t * 0.5 + u.k * 1.9) * 0.7;   // standing still, they look around
  if (r.rU) { r.rU.rotation.set(-0.55 + sn * 0.12 * w, 0, -0.12); r.rL.rotation.x = -0.95; r.lU.rotation.set(-0.85 - sn * 0.12 * w, 0, 0.3); r.lL.rotation.x = -0.75; }
}
function mapDrive(u, v, turn, acc, t, dt, scale) {   // wheels that spin and steer, a body that rides its springs
  const r = u.rig; if (!r || !r.wheels) return;
  const S = u.sus || (u.sus = { y: 0, vy: 0, p: 0, vp: 0, q: 0, vq: 0, st: 0 });
  const spin = Math.min(24, v / (0.55 * scale)); S.st += (clamp(turn * 1.4, -0.55, 0.55) - S.st) * Math.min(1, dt * 8);
  for (const w of r.wheels) { w.spin.rotation.x += spin * dt; if (w.steer) { w.steer.rotation.y = w.front ? S.st : 0; if (w.y0 === undefined) w.y0 = w.steer.position.y; w.steer.position.y = w.y0 + (v > 1 ? Math.sin(t * 17 + w.steer.position.x * 3 + w.steer.position.z * 5 + u.k) * 0.06 * Math.min(1, v / 14) : 0); } }
  if (v > 2 && (S.bump = (S.bump || 0) - dt) <= 0) { S.bump = 0.12 + Math.random() * 0.35; S.vy += (Math.random() - 0.35) * 1.6 * Math.min(1, v / 14); S.vq += (Math.random() - 0.5) * 0.9 * Math.min(1, v / 14); }
  const h = Math.min(dt, 0.04);
  S.vy += (-90 * S.y - 9 * S.vy) * h; S.y = clamp(S.y + S.vy * h, -0.18, 0.3);
  S.vp += (90 * (clamp(-acc * 0.006, -0.13, 0.13) - S.p) - 9 * S.vp) * h; S.p += S.vp * h;
  S.vq += (80 * (clamp(turn * v * 0.012, -0.2, 0.2) - S.q) - 8 * S.vq) * h; S.q += S.vq * h;
  if (r.ch) { r.ch.position.y = S.y; r.ch.rotation.x = S.p; r.ch.rotation.z = S.q; }
}
function mapGroup(g, x, z, face, t, dt) {   // animate one other group by how it actually moved this frame
  const U = g.userData, d = Math.max(dt, 1e-3), v = U.px == null ? 0 : Math.min(40, Math.hypot(x - U.px, z - U.pz) / d), turn = U.pf == null ? 0 : Math.atan2(Math.sin(face - U.pf), Math.cos(face - U.pf)) / d;
  const vs = (U.v || 0) + (v - (U.v || 0)) * Math.min(1, d * 6), acc = (vs - (U.v || 0)) / d; U.v = vs; U.px = x; U.pz = z; U.pf = face;
  for (const u of U.units || []) {
    if (u.rig && u.rig.wheels && u.rig.wheels.length) mapDrive(u, vs, clamp(turn * 0.4, -1, 1), acc, t, d, u.sc * 1.25);
    else if (u.rig && u.rig.lT) { u.o.position.set(u.x + Math.sin(t * 0.7 + u.k * 2) * 0.45, 0, u.z + Math.cos(t * 0.9 + u.k * 3) * 0.5 * clamp(vs / 3, 0, 1)); u.o.rotation.y = (1 - clamp(vs / 2, 0, 1)) * Math.sin(t * 0.3 + u.k * 2.4) * 0.9; mapWalk(u, vs, t + u.k, d); }
    else u.o.position.y = Math.sin(t * 2.3 + u.k * 2) * 0.25;   // hovering craft drift
  }
}
const RAB = {}; RA.forEach(a => RAB[a[0]] = { id: a[0], n: a[1], x: a[2], z: a[3] });
const onReach = () => camp.planet === 'reach' && !adm.on;
function reachState() {
  return camp.reach || (camp.reach = { x: -105, z: 45, hd: 0, day: 0, areas: RA.map(a => ({ id: a[0], own: a[4], g: a[5] })), bands: RB_.map((b, i) => ({ id: b[0], n: b[1], f: b[2], x: RAB[b[3]].x, z: RAB[b[3]].z, at: b[3], to: null, troops: b[4], rest: 6 + i * 7, down: 0 })) });
}
const rArea = id => reachState().areas.find(a => a.id === id), rHere = (id, f) => reachState().bands.filter(b => !b.down && !b.to && b.at === id && b.f === f);
const rForce = (id, f) => { const a = rArea(id); return (a.own === f ? a.g : 0) + rHere(id, f).reduce((t, b) => t + b.troops, 0); };
const rFights = () => reachState().areas.filter(a => rForce(a.id, 'U') > 0 && rForce(a.id, 'C') > 0).map(a => a.id);
function rTotals() { const s = reachState(), t = { U: 0, C: 0 }; for (const a of s.areas) if (a.own) t[a.own] += a.g; for (const b of s.bands) if (!b.down) t[b.f] += b.troops; return { U: Math.round(t.U), C: Math.round(t.C), share: t.U / Math.max(1, t.U + t.C) }; }
function rHurt(id, f, n) {   // take n soldiers from a side at an area: the field armies first, then the garrison
  for (const b of rHere(id, f)) { const k = Math.min(n, b.troops); b.troops -= k; n -= k; if (b.troops < 1) { b.troops = 0; b.down = 40; b.to = null; } }
  const a = rArea(id); if (a.own === f) a.g = Math.max(0, a.g - n);
}
function rSettle(id) {   // an area with no defenders left goes to whoever is standing there
  const a = rArea(id), u = rForce(id, 'U'), c = rForce(id, 'C'), w = u >= 1 && c < 1 ? 'U' : c >= 1 && u < 1 ? 'C' : '';
  if (!w || a.own === w) return; const b = rHere(id, w)[0]; a.own = w; a.g = b ? Math.round(b.troops / 2) : 0; if (b) b.troops -= a.g; rSay((w === 'U' ? 'UNSC' : 'The Covenant') + ' took ' + RAB[id].n + '.');
}
function rStep(dt) {
  const s = reachState();
  for (const id of rFights()) { const u = rForce(id, 'U'), c = rForce(id, 'C'), a = rArea(id); rHurt(id, 'U', (0.12 + c * 0.0025) * (a.own === 'U' ? 0.75 : 1) * dt); rHurt(id, 'C', (0.12 + u * 0.0025) * (a.own === 'C' ? 0.75 : 1) * dt); rSettle(id); }
  const fights = rFights();
  for (const b of s.bands) {
    if (b.down > 0) { b.down -= dt; if (b.down <= 0) { const home = s.areas.find(a => a.own === b.f); if (home) { b.down = 0; b.at = home.id; b.x = RAB[home.id].x; b.z = RAB[home.id].z; b.troops = 40; b.rest = 15; } else b.down = 20; } continue; }
    if (b.to) { const t = RAB[b.to], dx = t.x - b.x, dz = t.z - b.z, d = Math.hypot(dx, dz), v = RSPD[RRIDE[b.id]] * dt; if (d <= v) { b.x = t.x; b.z = t.z; b.at = b.to; b.to = null; b.rest = 20 + Math.random() * 30; if (rForce(b.at, b.f === 'U' ? 'C' : 'U') >= 1 && rForce(b.at, 'U') >= 1 && b.f === 'C') rSay('Distress call: ' + t.n + ' is under attack.'); rSettle(b.at); } else { b.x += dx / d * v; b.z += dz / d * v; } continue; }
    if (fights.includes(b.at)) continue; b.rest -= dt; if (b.rest > 0) continue;
    const help = fights.find(id => rArea(id).own === b.f), foes = s.areas.filter(a => a.own !== b.f).sort((p, q) => Math.hypot(RAB[p.id].x - b.x, RAB[p.id].z - b.z) - Math.hypot(RAB[q.id].x - b.x, RAB[q.id].z - b.z));
    const to = help || (foes.length && foes[Math.random() < 0.7 ? 0 : Math.floor(Math.random() * foes.length)].id);
    if (to && to !== b.at) b.to = to; else b.rest = 10;
  }
  const d = Math.floor((camp.t || 0) / DAY); if (d !== s.day) { s.day = d; const t = rTotals(); for (const f of ['U', 'C']) { const own = s.areas.filter(a => a.own === f); if (own.length && t[f] < 800) own[d % own.length].g += f === 'C' ? 22 : 18; } }
}
function reachLeave(won) {
  const n = WNB.reach, had = !!(camp.reach && camp.reach.pel); camp.planet = null; camp.reach = null; camp.escape = null; warInit(); setOwner(n, won ? 'U' : 'C'); camp.gx = n.x + n.r + 60; camp.gy = n.y; camp.trail = [[camp.gx, camp.gy]]; (camp.disc = camp.disc || {}).reach = 1;
  camp.msg = won ? 'REACH IS FREE. ' + (had ? 'Your Pelican climbs' : 'Command gives you a Pelican and you climb') + ' back to orbit.' : 'REACH HAS FALLEN. You evacuate to orbit in your Pelican.'; if (!camp.roster.length) { camp.roster = ['marines']; camp.vet = [0]; }
  reachHide(); campSave(); galShow();
}
function reachCheck() { const sh = rTotals().share; if (sh >= 0.9) reachLeave(true); else if (sh <= 0.1) reachLeave(false); else return false; return true; }
// ---- joining a battle
function reachBattle(id) {
  const c = rForce(id, 'C'), u = rForce(id, 'U'); if (c < 1) return;
  if (fleeing()) { rSay('No weapons on this transport. Get to a UNSC base.'); return; }
  camp.site = { kind: 'reach', u: Math.round(u), c: Math.round(c), area: id, id: 'reach_' + id, n: RAB[id].n, title: (u > 0 ? RAB[id].n + ' HELD' : RAB[id].n + ' CLEARED'), tier: c > 200 ? 1 : 0, foe: 'C', cn: clamp(Math.round(c / 30), 2, 5), an: clamp(Math.ceil(u / 30), 0, 4) };
  camp.tg = null; campP = camp.site.tier; fleetRes = null; fleetSkip = false; soloRun = !!camp.solo; LO.mission = 'clash'; campSave(); reachHide(); startMission2();
}
function reachEnd(st, win) {
  const id = st.area; if (rw) rwSettle(win); if (win) { for (const q of (camp.quests || []).filter(q => q.area === id)) { camp.cr += q.pay; camp.xp += 120; rSay('Quest done for ' + q.from + ': +' + q.pay + ' credits.'); } camp.quests = (camp.quests || []).filter(q => q.area !== id); if (rForce(id, 'U') < 1 && rForce(id, 'C') < 1) { const a = rArea(id); a.own = 'U'; a.g = 25; rSay('You cleared ' + st.n + '. A garrison moves in.'); } } rSettle(id);
}
function reachEscape() {   // break out on the planet: an old transport by the enemy's ground, a flight from the nearest base
  const s = reachState(), a = s.areas.find(q => q.own === 'C'), e = camp.escape; if (a) { s.x = RAB[a.id].x - 14; s.z = RAB[a.id].z + 14; e.from = RAB[a.id].n; }
  e.held = false; e.until = (camp.t || 0) + ESC_DAYS * DAY; R3.tg = null; campSave();
}
// ---- the 3D view
const R3 = { on: false, R: null, tg: null, tgArea: null, zoom: 1, last: 0, raf: 0, spd: 1, pause: false, yaw: 0, free: false, fx: null, fz: 0, vx: 0, vz: 0, bank: 0, pitch: 0, ct: 0, msg: '', msgT: 0, hud: 0, lab: {}, marks: {}, ptr: new Map(), pd: 0 };
const rSay = t => { R3.msg = t; R3.msgT = 6; };
function reachHide() { hubLeave(); R3.on = false; const el = $('reach'); if (el) el.style.display = 'none'; }
const rHash = (x, z) => { const q = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return q - Math.floor(q); };
const rNoise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = rHash(i, j), b = rHash(i + 1, j), c = rHash(i, j + 1), d = rHash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const rRiver = x => 30 + Math.sin(x * 0.03) * 18 + Math.sin(x * 0.085) * 4;
const RROADS = [['aszod', 'sword'], ['sword', 'ridge'], ['ridge', 'city'], ['ridge', 'relay'], ['relay', 'spire'], ['ridge', 'spire']];
const rOnRoad = (x, z) => RROADS.some(([p, q]) => { const a = RAB[p], b = RAB[q], dx = b.x - a.x, dz = b.z - a.z, k = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a.x - dx * k, z - a.z - dz * k) < 6; });
const rFlying = () => fleeing() || !!reachState().pel;   // you drive until the Covenant have overrun most of Reach
const RGIFT = 0.7;
function rPelCheck() {
  const s = reachState(); if (s.pel || fleeing() || 1 - rTotals().share < RGIFT) return;
  s.pel = true; R3.alt = 0; R3.msg = 'Reach is falling: the Covenant hold ' + Math.round(RGIFT * 100) + '% of it. Command gives you a Pelican for you and your squad.'; R3.msgT = 12; campSave();
}
const RSLOT = [[0, 0], [-8, 7], [8.5, 11]];   // off to the sides of you, not nose to tail
function rDrive(t, s, dt) {   // your Warthogs: one for every five troops, three on screen at most
  let cap = 3; { const j = R3.bands && R3.bands.jackson; if (j && j.visible) { const v = new THREE.Vector3().copy(j.position).project(R3.cam); if (v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1) cap = 2; } }   // leave room for a friendly group in view
  const n = clamp(Math.ceil(myTroops() / 5), 1, cap), F = R3.fol || (R3.fol = []), y = (a, b) => Math.max(0, rHt(a, b)), d = Math.max(dt, 1e-3);
  R3.hogs.forEach((g, i) => { g.visible = i < n; if (!g.visible) { F[i] = null; return; }
    const [side, back] = RSLOT[i], sh = Math.sin(s.hd), ch = Math.cos(s.hd);
    let tx = s.x - sh * back + ch * side, tz = s.z - ch * back - sh * side;
    let f = F[i]; if (!f || Math.hypot(tx - f.x, tz - f.z) > 70) f = F[i] = { x: tx, z: tz, vx: 0, vz: 0, hd: s.hd, v: 0, u: { rig: g.userData.rig, k: i, ph: i } };
    if (!i) { f.vx = (s.x - f.x) / d; f.vz = (s.z - f.z) / d; f.x = s.x; f.z = s.z; }
    else {
      tx += Math.sin(t * 0.53 + i * 2.4) * 1.6; tz += Math.cos(t * 0.41 + i * 1.7) * 1.6;   // each driver picks their own line
      let wx = (tx - f.x) * (2.1 - i * 0.35), wz = (tz - f.z) * (2.1 - i * 0.35); const w = Math.hypot(wx, wz); if (w > 36) { wx *= 36 / w; wz *= 36 / w; } if (Math.hypot(tx - f.x, tz - f.z) < 2.2 && Math.hypot(R3.vx, R3.vz) < 1) wx = wz = 0;
      const k = 1 - Math.exp(-d * 2.8); f.vx += (wx - f.vx) * k; f.vz += (wz - f.vz) * k; f.x += f.vx * d; f.z += f.vz * d;
      for (let j = 0; j < i; j++) if (F[j]) { const dx = f.x - F[j].x, dz = f.z - F[j].z, q = Math.hypot(dx, dz) || 0.1; if (q < 6) { f.x += dx / q * (6 - q); f.z += dz / q * (6 - q); } }
    }
    const sp = Math.min(40, Math.hypot(f.vx, f.vz)), was = f.hd; if (sp > 1.5) { const to = Math.atan2(f.vx, f.vz); f.hd += Math.atan2(Math.sin(to - f.hd), Math.cos(to - f.hd)) * (1 - Math.exp(-d * 6)); }
    const turn = Math.atan2(Math.sin(f.hd - was), Math.cos(f.hd - was)) / d, vs = f.v + (sp - f.v) * Math.min(1, d * 6), acc = (vs - f.v) / d; f.v = vs;
    mapDrive(f.u, vs, clamp(turn * 0.4, -1, 1), acc, t, d, 1.5);
    const fx = Math.sin(f.hd) * 2.5, fz = Math.cos(f.hd) * 2.5;
    g.position.set(f.x, y(f.x, f.z) + 0.2, f.z); g.rotation.order = 'YXZ'; g.rotation.set(-Math.atan2(y(f.x + fx, f.z + fz) - y(f.x - fx, f.z - fz), 5), f.hd, Math.atan2(y(f.x + fz, f.z - fx) - y(f.x - fz, f.z + fx), 5)); });
}
const RTALL = { city: 40, aszod: 18, sword: 38, ridge: 14, relay: 30, spire: 56 };   // label height above each place
const rHt = (x, z) => {   // hills and ridged mountains toward the edges, flat ground under the bases, a winding river
  let h = Math.max(0.2, 2.6 + Math.sin(x * 0.045) * Math.cos(z * 0.052) * 2.4 + rNoise(x * 0.04, z * 0.04) * 4 + rNoise(x * 0.13, z * 0.13) * 1.2 - 2);
  const edge = Math.max(Math.abs(x) / 190, Math.abs(z) / 140) + (rNoise(x * 0.025 + 9, z * 0.025) - 0.5) * 0.22;
  if (edge > 0.8) { const r = 1 - Math.abs(rNoise(x * 0.045, z * 0.045) * 2 - 1), q = 1 - Math.abs(rNoise(x * 0.11 + 4, z * 0.11) * 2 - 1); h += Math.min(1, (edge - 0.8) * 4.5) * (6 + 26 * r * r + 8 * q); }
  let flat = 1; for (const a of RA) flat = Math.min(flat, Math.max(0, (Math.hypot(x - a[2], z - a[3]) - 24) / 18));
  const riv = Math.abs(z - rRiver(x)); if (riv < 9) return Math.min(h * flat, -2.6 + 3.4 * Math.pow(riv / 9, 2)); return h * flat;
};
// ---- the war you can see: marching columns, firefights, dropships, the cruiser's guns (all looks only; the numbers live in rStep)
const rRoadPt = (p, q, t) => { const a = RAB[p], b = RAB[q], L = Math.hypot(b.x - a.x, b.z - a.z), w = Math.sin(t * Math.PI * 2) * 6 * Math.sin(t * Math.PI); return [a.x + (b.x - a.x) * t - (b.z - a.z) / L * w, a.z + (b.z - a.z) * t + (b.x - a.x) / L * w]; };
function rRoute(from, to) {   // shortest way by road, as [road start, road end, travelled backwards, length]
  const seen = { [from]: [] }, q = [from];
  while (q.length) { const at = q.shift(); if (at === to) return seen[at]; for (const [a, b] of RROADS) { const n = a === at ? b : b === at ? a : null; if (n && !seen[n]) { seen[n] = seen[at].concat([[a, b, b === at, Math.hypot(RAB[b].x - RAB[a].x, RAB[b].z - RAB[a].z)]]); q.push(n); } } }
  return null;
}
function rAlong(from, to, k) {   // where a column that is k of the way there stands on the road
  const r = rRoute(from, to); if (!r || !r.length) return null; let d = k * r.reduce((n, l) => n + l[3], 0), i = 0; while (i < r.length - 1 && d > r[i][3]) d -= r[i++][3];
  const [a, b, back, len] = r[i], u = clamp(d / len, 0, 1); return rRoadPt(a, b, back ? 1 - u : u);
}
const rSpot = a => a[0] === 'city' ? [-44, 6] : [0, a[0] === 'ridge' ? -31 : 31];
function rWarBuild(S) {
  const M = c => new THREE.MeshLambertMaterial({ color: c }), B = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o == null ? 1 : o, depthWrite: o == null });
  const bx = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 8, 6), mesh = (g, m, par) => { const o = new THREE.Mesh(g, m); par.add(o); return o; };
  const uBody = M(0x4b6b3a), uHead = M(0x2e3f26), cBody = M(0x7a4aa8), cHead = M(0xe0a040), uShot = B(0xffe27a), cShot = B(0x7affd8), W = { fights: {}, dust: {}, ships: [], beam: null };
  for (const a of RA) { const g = new THREE.Group(); g.visible = false; S.add(g); const spot = rSpot(a), f = { g, x: a[2] + spot[0], z: a[3] + spot[1],   // open ground beside the place
      men: [], shots: [], smoke: [], boom: [] };
    for (let i = 0; i < 14; i++) { const cov = i >= 7, k = i % 7, man = new THREE.Group(), body = mesh(bx, cov ? cBody : uBody, man), head = mesh(bx, cov ? cHead : uHead, man); body.scale.set(0.9, 1.6, 0.7); body.position.y = 0.8; head.scale.set(0.65, 0.6, 0.65); head.position.y = 1.95;
      const x = f.x + (cov ? 1 : -1) * (9 + (k % 3) * 2.2), z = f.z + (k - 3) * 2.3; man.position.set(x, Math.max(0, rHt(x, z)), z); man.scale.setScalar(1.15); g.add(man); f.men.push(man); }
    for (let i = 0; i < 12; i++) { const o = mesh(bx, i % 2 ? cShot : uShot, g); o.scale.set(2.2, 0.22, 0.22); f.shots.push(o); }
    for (let i = 0; i < 9; i++) f.smoke.push(mesh(ball, B(0x2a2a30, 0.5), g));
    for (let i = 0; i < 2; i++) f.boom.push(mesh(ball, B(0xff9a3a, 0.8), g));
    W.fights[a[0]] = f; }
  for (const b of RB_) W.dust[b[0]] = [0, 1, 2, 3, 4].map(() => { const o = mesh(ball, B(0xc8b890, 0.4), S); o.visible = false; return o; });
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(), hull = M(0x6b3f9c), glow = B(0xd07cff);
    for (const x of [-2, 2]) { const p = mesh(ball, hull, g); p.scale.set(1.1, 0.9, 4); p.position.set(x, 0, 0); const e = mesh(ball, glow, g); e.scale.set(0.6, 0.5, 0.6); e.position.set(x, 0, -4); }
    const top = mesh(ball, hull, g); top.scale.set(2.4, 1.1, 2); top.position.set(0, 0.8, -1.5); g.scale.setScalar(1.2); g.visible = false; S.add(g); W.ships.push(g); }
  W.beam = mesh(new THREE.CylinderGeometry(1, 1, 1, 8), B(0xd8a0ff, 0.75), S); W.beam.visible = false;
  W.hit = mesh(ball, B(0xf0c8ff, 0.8), S); W.hit.visible = false;
  return W;
}
function rWar(t, fights, st) {
  const W = R3.war; if (!W) return;
  for (const a of RA) { const f = W.fights[a[0]], on = fights.includes(a[0]); f.g.visible = on; if (!on) continue;
    f.men.forEach((m, i) => { m.rotation.y = i < 7 ? Math.PI / 2 : -Math.PI / 2; m.scale.y = 1.15 * (Math.sin(t * 2.1 + i * 2.7) > 0.45 ? 0.65 : 1); });   // ducking and popping up
    f.shots.forEach((o, i) => { const k = (t * 1.9 + i * 0.29) % 1, n = Math.floor(t * 1.9 + i * 0.29), dir = i % 2 ? -1 : 1, z0 = ((n * 5 + i * 3) % 13) - 6, z1 = ((n * 7 + i * 11) % 13) - 6, x = f.x + dir * (-9 + 18 * k), z = f.z + z0 + (z1 - z0) * k; o.visible = k < 0.8; o.position.set(x, Math.max(0, rHt(x, z)) + 1.8, z); o.rotation.y = -Math.atan2(z1 - z0, dir * 18); });
    f.smoke.forEach((o, i) => { const k = (t * 0.22 + i / 9) % 1, c = i % 3, x = f.x + (c - 1) * 8 + k * 6, z = f.z + (c === 1 ? -6 : 4); o.position.set(x, Math.max(0, rHt(x, z)) + 1 + k * 20, z); o.scale.setScalar(1 + k * 3.6); o.material.opacity = 0.55 * (1 - k); });
    f.boom.forEach((o, i) => { const k = (t * 0.55 + i * 0.5 + a[2] * 0.01 + 8) % 1, n = Math.floor(t * 0.55 + i * 0.5 + a[2] * 0.01 + 8), x = f.x + ((n * 13 + i * 7) % 21) - 10, z = f.z + ((n * 5 + i) % 11) - 5; o.visible = k < 0.3; o.position.set(x, Math.max(0, rHt(x, z)) + 1, z); o.scale.setScalar(1 + k * 13); o.material.opacity = 0.9 * (1 - k / 0.3); }); }
  // Covenant dropships ferrying troops out to the fighting from their nearest ground
  const covered = fights.filter(id => rForce(id, 'C') >= 1);
  W.ships.forEach((g, i) => { const id = covered[i]; g.visible = false; if (!id) return; const to = RAB[id], home = st.areas.filter(a => a.own === 'C' && a.id !== id).map(a => RAB[a.id]).sort((p, q) => Math.hypot(p.x - to.x, p.z - to.z) - Math.hypot(q.x - to.x, q.z - to.z))[0] || { x: 150, z: -110 };
    const k = (t / 11 + i * 0.33) % 1, out = k < 0.42, hover = k >= 0.42 && k < 0.62, u = out ? k / 0.42 : hover ? 1 : 1 - (k - 0.62) / 0.38, e = u * u * (3 - 2 * u), tx = W.fights[id].x + 14, tz = W.fights[id].z + 3;
    g.visible = true; g.position.set(home.x + (tx - home.x) * e, 26 - 18 * Math.max(0, e - 0.7) / 0.3 + (hover ? Math.sin(t * 3) * 0.4 : 0), home.z + (tz - home.z) * e); g.rotation.y = Math.atan2(tx - home.x, tz - home.z) + (k >= 0.62 ? Math.PI : 0); });
  // now and then the cruiser puts a lance into one of the battles
  const n = Math.floor(t / 7), k = t / 7 - n, id = covered.length && covered[n % covered.length]; W.beam.visible = !!id && k < 0.09; W.hit.visible = !!id && k < 0.2;
  if (W.hit.visible) { const f = W.fights[id], x = f.x + (n * 7 % 17) - 8, z = f.z + (n * 5 % 9) - 4, y = Math.max(0, rHt(x, z)), a = new THREE.Vector3(150, 56, -100), b = new THREE.Vector3(x, y, z), d = b.clone().sub(a);
    W.beam.position.copy(a).addScaledVector(d, 0.5); W.beam.scale.set(0.9, d.length(), 0.9); W.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); W.hit.position.copy(b); W.hit.scale.setScalar(2 + k * 40); W.hit.material.opacity = 0.85 * (1 - k / 0.2); }
}
function rBuild() {
  const cv = $('reachc'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 1, 1200); S.background = new THREE.Color(0x87a6c4); S.fog = new THREE.Fog(0x87a6c4, 220, 520);
  const hemi = new THREE.HemisphereLight(0xcfe0f4, 0x4a4a30, 0.8), sun = new THREE.DirectionalLight(0xffe0b0, 0.95); sun.position.set(-1, 1.1, 0.6); S.add(hemi, sun);
  const geo = new THREE.PlaneGeometry(440, 340, 220, 170); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position, col = [], C = new THREE.Color(), K = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), h = rHt(x, z); P.setY(i, h);
    const slope = Math.hypot(rHt(x + 2, z) - h, rHt(x, z + 2) - h) / 2, n = rNoise(x * 0.03 + 20, z * 0.03), n2 = rNoise(x * 0.35, z * 0.35);
    C.setHex(0x4a6434).lerp(K.setHex(0x78763e), clamp((n - 0.35) * 2.4, 0, 1)).lerp(K.setHex(0x35522e), clamp((0.4 - n) * 3, 0, 1));
    if (h < 0.5 && Math.abs(z - rRiver(x)) < 11) C.setHex(h < -0.9 ? 0x4a4634 : 0x8a7a56);
    if (h > 7) C.lerp(K.setHex(0x6a6054), clamp((h - 7) / 6, 0, 1));
    if (slope > 0.6) C.lerp(K.setHex(0x55504a), clamp((slope - 0.6) * 1.6, 0, 1));
    if (h > 7) C.multiplyScalar(0.86 + 0.28 * rNoise(x * 0.11, h * 0.45));
    if (h > 31) C.lerp(K.setHex(0x8d98a4), clamp((h - 31 + (n2 - 0.5) * 9) / 6, 0, 1) * clamp(1.3 - slope * 0.5, 0, 1));
    for (const a of RA) { const d = Math.hypot(x - a[2], z - a[3]); if (d < 30) C.lerp(K.setHex(a[0] === 'spire' ? 0x3a2a4a : a[0] === 'ridge' ? 0x6a5a40 : a[0] === 'city' ? 0x5a5c60 : 0x767468), clamp((30 - d) / 6, 0, 1) * (a[0] === 'city' || a[0] === 'aszod' ? 0.95 : 0.8)); }
    const v = 0.88 + 0.22 * n2; col.push(C.r * v, C.g * v, C.b * v); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); S.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 0, specular: 0x000000 })));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(440, 340), new THREE.MeshPhongMaterial({ color: 0x2c688c, specular: 0x88aacc, shininess: 60, transparent: true, opacity: 0.86 })); water.rotation.x = -Math.PI / 2; water.position.y = -0.9; S.add(water);
  const M = c => new THREE.MeshLambertMaterial({ color: c }), box = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const cyl = (g, rt, rb, h, n, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, n), m); o.position.set(x, y, z); g.add(o); return o; };
  const ball = (g, r, m, x, y, z, sy) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), m); o.position.set(x, y, z); o.scale.y = sy || 1; g.add(o); return o; };
  // roads between the places (they bridge the river)
  const road = [];
  { const v = [], ix = [];
    for (const [p, q] of RROADS) { const a = RAB[p], b = RAB[q], L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(L / 2.5), nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L, base = v.length / 3;
      for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI * 2) * 6 * Math.sin(t * Math.PI), x = a.x + (b.x - a.x) * t + nx * w, z = a.z + (b.z - a.z) * t + nz * w, y = Math.max(0.5, rHt(x, z)) + 0.35; road.push([x, z]); v.push(x + nx * 1.5, y, z + nz * 1.5, x - nx * 1.5, y, z - nz * 1.5); }
      for (let i = 0; i < n; i++) { const k = base + i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); S.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x9a8d70, side: THREE.DoubleSide }))); }
  // forests (pines and round trees) and loose rocks
  { let seed = 7; const rn = () => (seed = seed * 16807 % 2147483647) / 2147483647, o = new THREE.Object3D(), tint = new THREE.Color();
    const clear = (x, z, r) => !RA.some(a => Math.hypot(x - a[2], z - a[3]) < 32 || (Math.abs(x - a[2] - rSpot(a)[0]) < 18 && Math.abs(z - a[3] - rSpot(a)[1]) < 15)) && !road.some(p => Math.hypot(x - p[0], z - p[1]) < r);
    const make = (geo, color, n) => { const t = new THREE.InstancedMesh(geo, M(color), n); t.userData.k = 0; S.add(t); return t; };
    const pine = make(new THREE.ConeGeometry(1.4, 4.8, 7), 0x2e4a2a, 2000), leaf = make(new THREE.IcosahedronGeometry(1.7, 0), 0x4c6e2c, 800), rock = make(new THREE.DodecahedronGeometry(1.3, 0), 0x6e6a62, 450);
    const put = (t, x, y, z, sc, sy) => { if (t.userData.k >= t.instanceMatrix.count) return; o.position.set(x, y, z); o.scale.set(sc, sc * sy, sc); o.rotation.set(0, rn() * 6, 0); o.updateMatrix(); t.setMatrixAt(t.userData.k++, o.matrix); };
    for (let c = 0; c < 120; c++) { const cx = rn() * 400 - 200, cz = rn() * 300 - 150, broad = rn() < 0.3, t = broad ? leaf : pine; for (let i = 0; i < 24; i++) { const x = cx + (rn() - 0.5) * 30, z = cz + (rn() - 0.5) * 26, h = rHt(x, z), sc = 0.6 + rn() * 0.75; if (h < 0 || h > 18 || !clear(x, z, 3.5)) continue; put(t, x, h + (broad ? 1.6 : 2.3) * sc, z, sc, broad ? 0.9 : 1); } }
    for (let i = 0; i < 1400 && rock.userData.k < 450; i++) { const x = rn() * 410 - 205, z = rn() * 310 - 155, h = rHt(x, z); if (h < -0.8 || (h < 6 && rn() < 0.82) || !clear(x, z, 2.5)) continue; put(rock, x, h + 0.3, z, 0.4 + rn() * rn() * 2.2, 0.7); }
    for (const t of [pine, leaf, rock]) t.count = t.userData.k; }
  // the places
  const wall = M(0x9a9c94), dark = M(0x4a5058), pale = M(0xc4c8c2), blue = M(0x3a78b8), olive = M(0x56663c), dirt = M(0x8a7d5a), pur = M(0x6b3f9c), deep = M(0x3f2462), lit = new THREE.MeshBasicMaterial({ color: 0xd07cff }), win = new THREE.MeshBasicMaterial({ color: 0xffdf9a }), red = new THREE.MeshBasicMaterial({ color: 0xff5a4a });
  for (const a of RA) { const g = new THREE.Group(); g.position.set(a[2], rHt(a[2], a[3]), a[3]);
    if (a[0] === 'city') {   // New Alexandria: a tight skyline that climbs to the middle
      cyl(g, 27, 27.5, 0.5, 32, M(0x55585e), 0, 0.3, 0); for (const r of [0, Math.PI / 2]) box(g, 52, 0.2, 2.4, M(0x2e3238), 0, 0.65, 0).rotation.y = r;
      let q = 3; const rn = () => (q = q * 16807 % 2147483647) / 2147483647, glass = [M(0x8fa6bc), M(0x5c7088), M(0xb8bcc0), M(0x6a7482)];
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = i * 5.6 + (i < 0 ? -1 : 1), z = j * 5.6 + (j < 0 ? -1 : 1), d = Math.hypot(x, z); if (!i || !j || d > 25) continue; const h = 4 + (1 - d / 27) * 18 * (0.5 + rn()), m = glass[Math.floor(rn() * 4)], w = 2.8 + rn() * 1.3; box(g, w, h, w, m, x, h / 2, z); for (let y = 2.5; y < h - 1; y += 3.4) if (rn() < 0.75) box(g, w + 0.15, 0.3, w + 0.15, win, x, y, z); if (h > 14) { box(g, w * 0.6, 3, w * 0.6, m, x, h + 1.5, z); box(g, 0.25, 4, 0.25, dark, x, h + 5, z); } }
      cyl(g, 1.4, 2.8, 30, 10, pale, 0, 15, 0); cyl(g, 4.2, 3, 1.6, 14, blue, 0, 27, 0); cyl(g, 0.15, 0.6, 9, 6, dark, 0, 35, 0); ball(g, 0.6, red, 0, 39.8, 0); }
    else if (a[0] === 'aszod') {   // ship breaking yard and airfield
      box(g, 44, 0.4, 30, M(0x6c6e6a), 0, 0.3, 0); box(g, 40, 0.1, 6, M(0x2e3238), 0, 0.55, 8); for (let x = -17; x <= 17; x += 5) box(g, 2.4, 0.1, 0.4, pale, x, 0.65, 8);
      for (const x of [-14, -2]) { box(g, 10, 3.6, 9, wall, x, 2.2, -7); const r = cyl(g, 5.2, 5.2, 9.4, 18, blue, x, 3.8, -7); r.rotation.x = Math.PI / 2; r.scale.z = 0.6; box(g, 6, 3, 0.2, dark, x, 1.9, -2.4); }
      cyl(g, 1.4, 1.8, 12, 8, pale, 12, 6, -9); cyl(g, 3, 2.2, 2.2, 8, blue, 12, 13, -9); ball(g, 0.5, red, 12, 14.8, -9);
      for (const x of [-12, 4]) { const sh = new THREE.Group(); box(sh, 9, 2.2, 3, olive, 0, 0, 0); box(sh, 3, 1.4, 2.2, dark, 5.4, -0.2, 0); box(sh, 2.4, 0.4, 10, olive, -1, 0.3, 0); box(sh, 1.4, 2.4, 0.4, olive, -4, 1.8, 0); sh.position.set(x, 2, 8); g.add(sh); }
      for (const [x, z] of [[16, 0], [17, -3], [13, 0], [17, 1]]) box(g, 3, 1.8, 2.2, dirt, x + 1, 1.3, z - 2); }
    else if (a[0] === 'sword') {   // Sword Base: walled ONI fortress with a tall central tower
      const pts = []; for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2 + 0.52; pts.push([Math.cos(an) * 20, Math.sin(an) * 20]); }
      pts.forEach((p, i) => { const q = pts[(i + 1) % 6], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (i !== 1) box(g, len, 4.5, 2, wall, mx, 2.25, mz).rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]); cyl(g, 2.4, 3.2, 8, 6, dark, p[0], 4, p[1]); cyl(g, 2.7, 2.7, 0.8, 6, blue, p[0], 8.4, p[1]); });
      cyl(g, 9, 11, 7, 6, pale, 0, 3.5, 0); cyl(g, 5, 8, 9, 6, wall, 0, 11.5, 0); cyl(g, 2.8, 4.2, 13, 6, pale, 0, 22.5, 0); cyl(g, 4.6, 3, 2, 6, blue, 0, 30, 0); for (const y of [4.5, 11, 19, 25]) cyl(g, y < 8 ? 10.6 : y < 17 ? 6.9 : 3.8, y < 8 ? 10.7 : y < 17 ? 7 : 3.9, 0.4, 6, win, 0, y, 0);
      cyl(g, 0.2, 0.5, 6, 6, dark, 0, 34, 0); ball(g, 0.6, red, 0, 37.2, 0); box(g, 11, 0.6, 7, dark, 9, 9, 6); box(g, 1, 9, 1, dark, 12, 4.5, 6); }
    else if (a[0] === 'relay') {   // comm station: big dish and antenna masts
      box(g, 16, 3.4, 11, dark, 0, 1.7, 3); box(g, 16.4, 0.7, 11.4, blue, 0, 3.6, 3); box(g, 6, 2, 0.2, win, 0, 1.8, 8.6);
      cyl(g, 1.1, 2.2, 14, 8, wall, 0, 8, -5); const d = new THREE.Group(), bowl = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 10, 0, Math.PI * 2, 0, 0.95), new THREE.MeshLambertMaterial({ color: 0xc4c8c2, side: THREE.DoubleSide })); bowl.rotation.x = Math.PI; bowl.position.y = 10; d.add(bowl); cyl(d, 0.2, 0.2, 7, 5, dark, 0, 3.5, 0); ball(d, 0.7, red, 0, 7, 0); d.position.set(0, 16, -5); d.rotation.x = 0.55; g.add(d);
      for (const [x, z] of [[-17, -6], [16, -10], [15, 9]]) { cyl(g, 0.2, 0.9, 17, 4, dark, x, 8.5, z); for (const y of [10, 13.5]) box(g, 3.4, 0.25, 0.25, wall, x, y, z); ball(g, 0.45, red, x, 17.4, z); } }
    else if (a[0] === 'ridge') {   // dug-in line: sandbag ring, bunkers, a watch post and tanks
      for (let i = 0; i < 28; i++) { const an = i / 28 * Math.PI * 2; if (i % 7 === 3) continue; box(g, 3.8, 1.4, 1.8, dirt, Math.cos(an) * 17, 0.7, Math.sin(an) * 17).rotation.y = -an + Math.PI / 2; }
      for (const [x, z] of [[-9, -8], [9, -7], [0, 9]]) { cyl(g, 3.6, 4.6, 2.6, 8, wall, x, 1.3, z); cyl(g, 1.6, 3.6, 1, 8, dark, x, 3.1, z); box(g, 3, 0.5, 0.3, win, x, 1.8, z + 4.3); }
      for (const x of [-1.8, 1.8]) for (const z of [-1.8, 1.8]) box(g, 0.4, 8, 0.4, dark, x, 4, z); box(g, 5.4, 2, 5.4, olive, 0, 9, 0); box(g, 6.4, 0.4, 6.4, dark, 0, 11, 0);
      for (const [x, z] of [[-11, 6], [11, 5]]) { box(g, 6, 1.6, 4, olive, x, 1.2, z); box(g, 3, 1.2, 2.6, olive, x - 0.4, 2.6, z); box(g, 4, 0.4, 0.4, dark, x + 2.8, 2.7, z); for (const q of [-2, 2]) box(g, 6.4, 1, 1, dark, x, 0.6, z + q); } }
    else {   // Covenant spire: a leaning purple tower, three fins and a beam into the sky
      cyl(g, 1.6, 5.5, 40, 7, pur, 0, 20, 0); ball(g, 4, lit, 0, 42, 0, 1.6); cyl(g, 0.7, 0.7, 110, 8, new THREE.MeshBasicMaterial({ color: 0xc98aff, transparent: true, opacity: 0.35, depthWrite: false }), 0, 100, 0);
      for (let i = 0; i < 3; i++) { const an = i / 3 * Math.PI * 2 + 0.3, f = new THREE.Group(); box(f, 1.4, 30, 5, deep, 8.5, 13, 0).rotation.z = 0.16; box(f, 1, 16, 3, pur, 4.6, 33, 0).rotation.z = 0.42; box(f, 0.4, 22, 0.6, lit, 9.4, 13, 0).rotation.z = 0.16; f.rotation.y = an; g.add(f);
        const t = new THREE.Mesh(new THREE.TorusGeometry(8 - i * 1.8, 0.4, 6, 28), lit); t.rotation.x = Math.PI / 2; t.position.y = 12 + i * 10; g.add(t); }
      for (const [x, z] of [[-17, 8], [16, 10], [3, -19]]) { ball(g, 5.5, pur, x, 1.4, z, 0.55); ball(g, 2.4, deep, x, 4.2, z, 0.7); box(g, 2.2, 1.6, 0.3, lit, x, 1.6, z + 5.4); }
      const glow = new THREE.Mesh(new THREE.RingGeometry(9, 14, 32), new THREE.MeshBasicMaterial({ color: 0xb060ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.7; g.add(glow); }
    const flag = new THREE.Group(); box(flag, 0.5, 15, 0.5, dark, 0, 7.5, 0); const cloth = box(flag, 6, 3.6, 0.3, new THREE.MeshBasicMaterial({ color: 0x4fd0ff }), 3.2, 12.8, 0); flag.position.set(-24, 0, 16); g.add(flag);
    const ring = new THREE.Mesh(new THREE.RingGeometry(29, 31, 56), new THREE.MeshBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.9; ring.visible = false; g.add(ring);
    const flashes = [0, 1, 2, 3, 4].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.8, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffd27a })); f.visible = false; g.add(f); return f; });
    S.add(g); R3.marks[a[0]] = { cloth, ring, flashes };
  }
  // a Covenant cruiser hanging over the battlefield
  { const g = new THREE.Group(), e = (sx, sy, sz, x, z, m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), m); o.scale.set(sx, sy, sz); o.position.set(x, 0, z); g.add(o); }; e(14, 6, 26, 0, 14, pur); e(7, 4, 24, 0, -8, M(0x43265f)); e(18, 7, 16, 0, -28, pur); const gl = new THREE.Mesh(new THREE.CircleGeometry(5, 16), lit); gl.rotation.x = Math.PI / 2; gl.position.set(0, -6.2, 12); g.add(gl); g.position.set(150, 62, -110); g.rotation.y = -0.7; S.add(g); }
  // your ride and the field armies
  const pel = buildPelican(); S.add(pel);
  R3.hogs = [0, 1, 2].map(() => { const g = new THREE.Group(), v = BUILD.hog(); v.g.scale.setScalar(1.5); g.add(v.g); g.userData.rig = v.rig; g.visible = false; S.add(g); return g; });
  const bands = {}; for (const b of RB_) { const g = rideModel(b[0], b[2]); box(g, 0.25, 6, 0.25, dark, 0, 3, 3); box(g, 2.6, 1.5, 0.15, new THREE.MeshBasicMaterial({ color: b[2] === 'U' ? 0x4fd0ff : 0xd07cff }), 1.4, 5.2, 3); g.scale.setScalar(1.25); S.add(g); bands[b[0]] = g; }
  Object.assign(R3, { R, S, cam, pel, bands, hemi, sun, war: rWarBuild(S) });
}
function reachShow() {
  let el = $('reach');
  if (!el) {
    el = document.createElement('div'); el.id = 'reach'; el.style.cssText = 'position:fixed;inset:0;z-index:8900;background:#0a1220;touch-action:none;font:14px system-ui,sans-serif;color:#e6f4ff;user-select:none;-webkit-user-select:none;overflow:hidden';
    el.innerHTML = '<canvas id="reachc" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div id="rlabs" style="position:absolute;inset:0;pointer-events:none"></div><canvas id="rmini" width="304" height="224" style="position:absolute;right:8px;z-index:2;border:1px solid #4a5a7a;border-radius:8px;background:#0a1220"></canvas><div id="rtop" style="position:absolute;left:0;right:0;top:0;z-index:3;padding:max(8px,env(safe-area-inset-top)) 10px 8px;background:#0a1220d9"><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><b id="rinfo" style="flex:1"></b><button class="rb" id="rctr" style="display:none">Center</button><button class="rb" id="rpz">Pause</button><button class="rb" id="rspd">1x</button><button class="rb" id="rmenu">Menu</button></div><div id="rbar" style="margin-top:6px"></div></div><div id="rtip" style="position:absolute;left:12px;right:12px;bottom:128px;margin:auto;max-width:520px;text-align:center;background:#0a1220e0;border:1px solid #4a5a7a;border-radius:8px;padding:8px;display:none"></div><div id="rcard" style="position:absolute;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));margin:auto;max-width:520px"></div>';
    document.body.appendChild(el); const st = document.createElement('style'); st.textContent = '#reach .rb{font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:8px;padding:8px 14px;min-height:42px}#reach .rb.go{background:#7a2234;border-color:#ff6a86}#reach .lab{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;text-align:center;font-size:12px;line-height:1.3;pointer-events:auto;padding:4px}#reach .tag{display:inline-block;background:#0a1220dd;border:1px solid #4a5a7a;border-radius:7px;padding:2px 8px}#reach .tag.U{border-color:#4fa8e0}#reach .tag.C{border-color:#a866d6}#reach .tag.F{border-color:#ff5a6a;background:#3a101cee}#reach .u{color:#8fd0ff;font-weight:600}#reach .c{color:#d9a0ff;font-weight:600}#reach .edge{position:absolute;z-index:1;transform:translate(-50%,-50%);pointer-events:auto;font:12px system-ui,sans-serif;color:#fff;background:#7a2234ee;border:1px solid #ff6a86;border-radius:20px;padding:8px 11px;white-space:nowrap;min-height:36px}'; document.head.appendChild(st);
    $('rctr').onclick = rCentre; $('rpz').onclick = () => { pmOpen('gal'); }; $('rspd').onclick = () => { R3.spd = R3.spd === 1 ? 2 : R3.spd === 2 ? 4 : 1; $('rspd').textContent = R3.spd + 'x'; }; $('rmenu').onclick = () => { reachHide(); menuShow(); };
    $('rmini').addEventListener('pointerdown', e => { const b = $('rmini').getBoundingClientRect(); rFlyTo((e.clientX - b.left) / b.width * 380 - 190, (e.clientY - b.top) / b.height * 280 - 140); });
    const cv = $('reachc');
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); R3.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, mv: R3.ptr.size > 0 }); R3.pd = 0; R3.pa = null; });
    cv.addEventListener('pointermove', e => { const p = R3.ptr.get(e.pointerId); if (!p) return; const ox = p.x, oy = p.y; p.x = e.clientX; p.y = e.clientY; if (!p.mv && Math.hypot(p.x - p.sx, p.y - p.sy) > 10) p.mv = true;
      if (R3.ptr.size === 2) { const [a, b] = [...R3.ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), an = Math.atan2(b.y - a.y, b.x - a.x); a.mv = b.mv = true; if (R3.pd > 0 && d > 0) R3.zoom = clamp(R3.zoom * R3.pd / d, 0.55, 2.4); if (R3.pa != null) R3.yaw += Math.atan2(Math.sin(an - R3.pa), Math.cos(an - R3.pa)); R3.pd = d; R3.pa = an; }
      else if (p.mv && R3.ptr.size === 1) rPan(p.x - ox, p.y - oy); });
    const up = e => { const p = R3.ptr.get(e.pointerId); R3.ptr.delete(e.pointerId); R3.pd = 0; R3.pa = null; if (p && !p.mv && R3.R) { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(e.clientX / window.innerWidth * 2 - 1, 1 - e.clientY / window.innerHeight * 2), R3.cam); const v = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v)) rFlyTo(v.x, v.z); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => R3.ptr.delete(e.pointerId));
    cv.addEventListener('wheel', e => { e.preventDefault(); R3.zoom = clamp(R3.zoom * (e.deltaY > 0 ? 1.12 : 1 / 1.12), 0.55, 2.4); }, { passive: false });
  }
  reachState(); el.style.display = 'block'; R3.on = true; R3.tg = null; R3.vx = R3.vz = R3.bank = R3.pitch = 0; R3.fx = null; R3.free = false; R3.ct = 0; R3.ptr.clear(); camp.site = null; document.body.classList.add('hub');
  { const g = $('gal'); if (g) g.style.display = 'none'; gal.on = false; }
  if (camp.msg) { rSay(camp.msg.replace(/<br>/g, ' - ').replace(/<[^>]+>/g, '')); camp.msg = ''; }
  else if (!camp.intro) { camp.intro = 1; rSay('Reach is under invasion. Tap the ground to drive your Warthog, drag to look around. Red rings are fights: drive in and join them.'); }
  if (!R3.R && THREE.WebGLRenderer) rBuild();
  campSave(); if (camp.escape && camp.escape.held) captiveShow();
  if (window.requestAnimationFrame && !R3.raf) { R3.last = performance.now(); R3.raf = requestAnimationFrame(rLoop); }
}
function rCentre() { R3.free = false; R3.yaw = 0; }
function rPan(dx, dy) {   // slide the view over the ground under your finger
  const k = 2 * 118 * R3.zoom * (window.innerWidth < window.innerHeight ? 1.35 : 1) * 1.08 * Math.tan(21 * Math.PI / 180) / window.innerHeight, n = Math.sin(R3.yaw), c = Math.cos(R3.yaw);
  R3.free = true; R3.fx = clamp(R3.fx - c * dx * k - n * dy * k / 0.76, -185, 185); R3.fz = clamp(R3.fz + n * dx * k - c * dy * k / 0.76, -135, 135);
}
function rFlyTo(x, z) {   // tapping near a place or an army flies you right to it
  R3.free = false;
  let area = null; for (const a of RA) if (Math.hypot(x - a[2], z - a[3]) < 22) area = a[0];
  R3.tgArea = area; R3.tg = area ? { x: RAB[area].x, z: RAB[area].z + 10 } : { x: clamp(x, -185, 185), z: clamp(z, -135, 135) };
}
const rBusy = () => ['pmenu', 'captive', 'skills', 'armor', 'loadout', 'ranks', 'camp'].some(id => { const e = $(id); return e && e.style.display && e.style.display !== 'none'; });
function rNear() { const s = reachState(); let best = null, bd = 24; for (const a of RA) { const d = Math.hypot(s.x - a[2], s.z - a[3]); if (d < bd) { bd = d; best = a[0]; } } return best; }
function rCard() {
  const id = rNear(); let h = '';
  if (id && !fleeing()) { const a = rArea(id), u = Math.round(rForce(id, 'U')), c = Math.round(rForce(id, 'C')), names = f => rHere(id, f).map(b => b.n).join(', ');
    h = '<div style="background:#0a1220ee;border:1px solid ' + (u && c ? '#ff5a7a' : '#4a5a7a') + ';border-radius:10px;padding:10px 12px"><b>' + RAB[id].n + '</b> &middot; <span style="color:#8fd0ff">UNSC ' + u + '</span> vs <span style="color:#d9a0ff">Covenant ' + c + '</span>' + (names('U') || names('C') ? '<div style="font-size:12px;opacity:.75">' + [names('U'), names('C')].filter(Boolean).join(' &middot; ') + '</div>' : '') + '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">' + (c > 0 ? '<button class="rb go" id="rjoin">' + (u > 0 ? 'Join the fight' : 'Attack') + '</button>' : '') + (a.own === 'U' && !c ? '<button class="rb" id="rbase">' + (id === 'city' ? 'Enter city' : 'Enter base') + '</button>' : '') + '</div></div>';
  }
  const el = $('rcard'); if (el._h === h) return; el._h = h; el.innerHTML = h;
  if ($('rjoin')) $('rjoin').onclick = () => reachBattle(id);
  if ($('rbase')) $('rbase').onclick = () => { hubEnter(id); };
}
function rHud() {
  const t = rTotals(), pc = Math.round(t.share * 100);
  if (camp.quests && camp.quests.length) camp.quests = camp.quests.filter(q => rForce(q.area, 'C') >= 1);   // someone else got there first
  $('rinfo').innerHTML = 'Reach &middot; Day ' + clockDay() + ' &middot; ' + clockText() + ' &middot; <span style="color:#ffd9a0">' + camp.cr + ' cr</span>' + (camp.quests || []).map(q => '<br><span style="color:#d9b8ff">Quest: clear ' + RAB[q.area].n + '</span>').join('') + (fleeing() && !camp.escape.held ? '<br><span style="color:#ff8a8a">Old transport: patrols catch you in ' + escLeft().toFixed(1) + ' days. Reach a UNSC base.</span>' : '');
  $('rbar').innerHTML = '<div style="display:flex;justify-content:space-between;font-size:12px"><span style="color:#8fd0ff">UNSC ' + pc + '% (' + t.U + ' troops)</span><span style="color:#d9a0ff">Covenant ' + (100 - pc) + '% (' + t.C + ')</span></div><div style="height:6px;background:#8a4ab8;border-radius:3px;margin-top:3px"><div style="height:6px;width:' + pc + '%;background:#4fb8ff;border-radius:3px"></div></div>';
  rCard();
}
function rTick(dt) {   // the planet's clock: your flight, the armies, the war
  const s = reachState(); if (rBusy()) return false;
  const gp = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); let px = 0, pz = 0, rx = 0, ry = 0;
  if (gp) { const dz = v => Math.abs(v || 0) > 0.2 ? v : 0; px = dz(gp.axes[0]); pz = dz(gp.axes[1]); rx = dz(gp.axes[2]); ry = dz(gp.axes[3]);
    const dn = i => !!(gp.buttons[i] && gp.buttons[i].pressed), a = dn(0), st = dn(9); if (dn(3) || dn(11)) rCentre(); if (a && !R3.padA) { const b = $('rjoin') || $('rbase'); if (b) b.click(); } if (st && !R3.padS) pmOpen('gal'); R3.padA = a; R3.padS = st; if (!R3.on) return false; }
  R3.yaw -= rx * 1.8 * dt; R3.zoom = clamp(R3.zoom * Math.pow(2, ry * dt), 0.55, 2.4);
  const V = fleeing() ? 16 : rFlying() ? 30 : (rOnRoad(s.x, s.z) ? 28 : 19) * (rHt(s.x, s.z) < -0.3 ? 0.55 : clamp(1 - (rHt(s.x, s.z) - 5) / 18, 0.35, 1)); let mx = 0, mz = 0;
  if (px || pz) { R3.tg = null; R3.free = false; const c = Math.cos(R3.yaw), n = Math.sin(R3.yaw); mx = px * c + pz * n; mz = pz * c - px * n; }   // the stick follows the way you're looking
  else if (R3.tg) { const dx = R3.tg.x - s.x, dz = R3.tg.z - s.z, d = Math.hypot(dx, dz); if (d < 1.5) R3.tg = null; else { const k = Math.min(1, d / 14 + 0.12); mx = dx / d * k; mz = dz / d * k; } }
  { const k = 1 - Math.exp(-dt * (mx || mz ? 3 : 4)); R3.vx += (mx * V - R3.vx) * k; R3.vz += (mz * V - R3.vz) * k; }   // the Pelican builds up speed and coasts to a stop
  s.x = clamp(s.x + R3.vx * dt, -185, 185); s.z = clamp(s.z + R3.vz * dt, -135, 135);
  const sp = Math.hypot(R3.vx, R3.vz); let turn = 0; if (sp > 1.5) { const to = Math.atan2(R3.vx, R3.vz); turn = Math.atan2(Math.sin(to - s.hd), Math.cos(to - s.hd)); s.hd += turn * (1 - Math.exp(-dt * 6)); }
  R3.bank += (clamp(-turn * 0.9, -0.55, 0.55) - R3.bank) * (1 - Math.exp(-dt * 6)); R3.pitch = Math.min(1, sp / 28) * 0.16;
  const w = dt * R3.spd * 0.5; camp.t = (camp.t || 0) + w; rStep(w); rankTick(); rPelCheck();
  if (fleeing() && !camp.escape.held) { const id = rNear(); if (id && rArea(id).own === 'U' && !rForce(id, 'C')) { camp.escape = null; if (!camp.roster.length) { camp.roster = ['marines']; camp.vet = [0]; } rSay('You made it to ' + RAB[id].n + '. You are given one Marine squad.'); campSave(); } else if (escCheck()) return false; }
  if ((R3.saveT = (R3.saveT || 0) + dt) > 8) { R3.saveT = 0; campSave(); }
  return !reachCheck();
}
function rLoop(now) {
  R3.raf = 0; if (!R3.on) return; const dt = clamp((now - R3.last) / 1000, 0, 0.1); R3.last = now;
  if (HUB.on) { hubTick(dt); if (R3.on) R3.raf = requestAnimationFrame(rLoop); return; }   // in a city the war waits
  rTick(dt); if (!R3.on) return;
  R3.hud -= dt; if (R3.hud <= 0) { R3.hud = 0.35; rHud(); }
  if (R3.msgT > 0) R3.msgT -= dt; { const t = $('rtip'); t.style.display = R3.msgT > 0 ? 'block' : 'none'; t.textContent = R3.msg; }
  rDraw(now / 1000); R3.raf = requestAnimationFrame(rLoop);
}
function rDraw(t) {
  if (!R3.R) return; const s = reachState(), W = window.innerWidth, H = window.innerHeight, cam = R3.cam;
  if (R3.w !== W || R3.h !== H) { R3.w = W; R3.h = H; R3.R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  const d = 118 * R3.zoom * (W < H ? 1.35 : 1), dt = clamp(t - (R3.ct || t), 0, 0.1); R3.ct = t;
  if (R3.fx == null) { R3.fx = s.x; R3.fz = s.z; } else if (!R3.free) { const k = 1 - Math.exp(-dt * 5); R3.fx += (s.x - R3.fx) * k; R3.fz += (s.z - R3.fz) * k; }
  { const n = Math.sin(R3.yaw), c = Math.cos(R3.yaw); cam.position.set(R3.fx + n * d * 0.7, d * 0.82, R3.fz + c * d * 0.7); cam.lookAt(R3.fx - n * 6, 0, R3.fz - c * 6); }
  { const b = $('rctr'), v = R3.free || Math.abs(R3.yaw) > 0.05 ? '' : 'none'; if (b.style.display !== v) b.style.display = v; }
  const h = clockHour(), day = clamp(Math.min(h - 5, 19.5 - h) / 2, 0, 1); R3.sun.intensity = 0.3 + 0.65 * day; R3.hemi.intensity = 0.5 + 0.3 * day; R3.sun.color.setHex(day < 0.3 ? 0x8aa6e8 : day < 0.95 ? 0xffa060 : 0xffe0b0); R3.S.background.setHex(0x16203a).lerp(new THREE.Color(0x87a6c4), day); R3.S.fog.color.copy(R3.S.background);
  R3.pel.position.set(s.x, R3.alt + Math.sin(t * 1.7) * 0.5, s.z); R3.pel.rotation.order = 'YXZ'; R3.pel.rotation.set(R3.pitch, s.hd, R3.bank); R3.pel.scale.setScalar(fleeing() ? 0.55 : 0.85);
  const air = rFlying(); R3.pel.visible = air; if (air) R3.hogs.forEach(g => g.visible = false); else rDrive(t, s, dt);
  let want = Math.max(11, rHt(s.x, s.z) + 9); for (const a of RA) if (Math.hypot(s.x - a[2], s.z - a[3]) < 32) want = Math.max(want, rHt(a[2], a[3]) + RTALL[a[0]] - 4);
  R3.alt = R3.alt ? R3.alt + (want - R3.alt) * 0.06 : want; R3.pel.position.y = air ? R3.alt : Math.max(0, rHt(s.x, s.z));
  const fights = rFights(), labs = [];
  for (const a of RA) { const m = R3.marks[a[0]], own = rArea(a[0]).own, on = fights.includes(a[0]); m.cloth.material.color.setHex(own === 'U' ? 0x4fd0ff : own === 'C' ? 0xd07cff : 0x999999); m.ring.visible = on; m.ring.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
    m.flashes.forEach((f, i) => { const k = (t * 2.3 + i * 0.37) % 1; f.visible = on && k < 0.35; if (f.visible) { const q = Math.floor(t * 2.3 + i * 0.37) * 7 + i * 13; f.position.set((q % 41) - 20, 2 + (q % 5), (q * 3 % 37) - 18); f.scale.setScalar(0.6 + k * 4); } });
    const u = Math.round(rForce(a[0], 'U')), c = Math.round(rForce(a[0], 'C'));
    const far = R3.zoom > 1.45, nums = (u ? '<span class="u">' + u + '</span>' : '') + (u && c ? ' vs ' : '') + (c ? '<span class="c">' + c + '</span>' : '') || '0';
    labs.push(['a_' + a[0], a[2], rHt(a[2], a[3]) + RTALL[a[0]], a[3], '<span class="tag ' + (on ? 'F' : own) + '">' + (on ? '\u2694 ' : '') + (far ? a[1].split(' ')[0] + ' ' : '<b>' + a[1] + '</b><br>') + nums + '</span>', () => rFlyTo(a[2], a[3])]); }
  for (const b of s.bands) { const g = R3.bands[b.id]; g.visible = !b.down; const moving = !!b.to, off = moving ? [0, 0] : [b.f === 'U' ? -27 : 27, b.id.length % 3 * 7 - 3];
    let x = b.x + off[0], z = b.z + off[1], face = 0;
    const fly = RRIDE[b.id] === 'air';
    if (moving && fly) face = Math.atan2(RAB[b.to].x - b.x, RAB[b.to].z - b.z);
    else if (moving) { const from = RAB[b.at], to = RAB[b.to], k = clamp(1 - Math.hypot(to.x - b.x, to.z - b.z) / Math.max(1, Math.hypot(to.x - from.x, to.z - from.z)), 0, 1), p = rAlong(b.at, b.to, k), q = rAlong(b.at, b.to, Math.min(1, k + 0.02)); if (p) { x = p[0]; z = p[1]; face = Math.atan2(q[0] - x, q[1] - z); } }
    const u = g.userData; if (u.x == null || Math.hypot(x - u.x, z - u.z) > 80) { u.x = x; u.z = z; } else { u.x += (x - u.x) * 0.12; u.z += (z - u.z) * 0.12; } x = u.x; z = u.z;   // ease on and off the road
    const gy = Math.max(0, rHt(x, z)); u.lift = (u.lift || 0) + ((moving && fly ? 9 : 0) - (u.lift || 0)) * 0.05;
    g.position.set(x, gy + u.lift, z); if (moving) u.face = face; else face = u.face || (b.f === 'U' ? 1.57 : -1.57); g.rotation.y += Math.atan2(Math.sin(face - g.rotation.y), Math.cos(face - g.rotation.y)) * Math.min(1, dt * 6); mapGroup(g, x, z, g.rotation.y, t, dt);
    if (R3.war) R3.war.dust[b.id].forEach((o, i) => { const k = (t * 1.3 + i / 5) % 1; o.visible = moving && !b.down && !fly; if (o.visible) { o.position.set(x - Math.sin(face) * (3 + k * 9) + Math.sin(i * 9) * 1.5, Math.max(0, rHt(x, z)) + 0.8 + k * 2, z - Math.cos(face) * (3 + k * 9)); o.scale.setScalar(0.7 + k * 2); o.material.opacity = 0.45 * (1 - k); } });
    if (moving && !b.down && R3.zoom <= 1.45) labs.push(['b_' + b.id, x, g.position.y + 9, z, '<span class="tag ' + b.f + '">' + b.n + ' \u00b7 ' + rRideName(b) + ' <span class="' + (b.f === 'U' ? 'u' : 'c') + '">' + Math.round(b.troops) + '</span></span>', () => rFlyTo(x, z)]); }
  labs.push(['me', s.x, R3.pel.position.y + 6, s.z, '<span class="tag" style="border-color:#6bff9a;color:#6bff9a">' + (fleeing() ? 'Transport' : R3.zoom > 1.45 ? 'You' : air ? 'Your Pelican' : 'Your Warthog') + ' \u00b7 ' + myTroops() + '</span>', null]);
  rWar(t, fights, s);
  R3.R.render(R3.S, cam);
  const box = $('rlabs'), v = new THREE.Vector3(), used = new Set(), top = $('rtop').offsetHeight;
  for (const [k, x, y, z, html, fn] of labs) { v.set(x, y, z).project(cam); if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 || (1 - v.y) / 2 * H < top + 24) continue; let e = R3.lab[k]; if (!e) { e = R3.lab[k] = document.createElement('div'); e.className = 'lab'; box.appendChild(e); } if (e._h !== html) { e._h = html; e.innerHTML = html; } e.onclick = fn; e.style.pointerEvents = fn ? 'auto' : 'none'; e.style.left = (v.x + 1) / 2 * W + 'px'; e.style.top = (1 - v.y) / 2 * H + 'px'; e.style.display = 'block'; used.add(k); }
  for (const k in R3.lab) if (!used.has(k)) R3.lab[k].style.display = 'none';
  rEdges(fights, W, H, top); rMini(t, fights, top, W);
}
function rEdges(fights, W, H, top) {   // arrows at the screen edge for battles you can't see; tap one to fly there
  const v = new THREE.Vector3(), els = R3.edge || (R3.edge = {}), used = new Set(), x0 = 58, x1 = W - 58, y0 = top + (W < 600 ? 150 : 176), y1 = H - 190;
  for (const id of fights) { const a = RAB[id]; v.set(a.x, rHt(a.x, a.z) + 6, a.z).project(R3.cam); const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H;
    if (v.z < 1 && sx > 20 && sx < W - 20 && sy > top + 30 && sy < H - 40) continue;
    v.set(a.x, 0, a.z).applyMatrix4(R3.cam.matrixWorldInverse); const an = Math.atan2(-v.y, v.x), cy = (y0 + y1) / 2, k = Math.min((x1 - x0) / 2 / Math.max(1e-3, Math.abs(Math.cos(an))), (y1 - y0) / 2 / Math.max(1e-3, Math.abs(Math.sin(an))));
    let e = els[id]; if (!e) { e = els[id] = document.createElement('button'); e.className = 'edge'; e.innerHTML = '<span style="display:inline-block">\u27a4</span> \u2694 ' + a.n.split(' ')[0]; $('rlabs').appendChild(e); }
    e.onclick = () => rFlyTo(a.x, a.z); e.firstChild.style.transform = 'rotate(' + an + 'rad)'; e.style.left = W / 2 + Math.cos(an) * k + 'px'; e.style.top = cy + Math.sin(an) * k + 'px'; e.style.display = 'block'; used.add(id); }
  for (const id in els) if (!used.has(id)) els[id].style.display = 'none';
}
function rMini(t, fights, top, W) {   // the whole planet at a glance: who holds what, where the fighting is, where you are
  const cv = $('rmini'), g = cv.getContext && cv.getContext('2d'); if (!g) return; const w = cv.width, h = cv.height, X = x => (x + 190) / 380 * w, Z = z => (z + 140) / 280 * h;
  const cw = W < 600 ? 116 : 152; if (cv._w !== cw) { cv._w = cw; cv.style.width = cw + 'px'; } if (cv._t !== top) { cv._t = top; cv.style.top = top + 8 + 'px'; }
  if (!R3.miniBg) { const b = R3.miniBg = document.createElement('canvas'); b.width = w; b.height = h; const q = b.getContext('2d');
    for (let j = 0; j < h; j += 4) for (let i = 0; i < w; i += 4) { const e = rHt(i / w * 380 - 190, j / h * 280 - 140); q.fillStyle = e < -0.8 ? '#2c688c' : e > 20 ? '#77716a' : e > 8 ? '#55504a' : '#35492c'; q.fillRect(i, j, 4, 4); }
    q.strokeStyle = '#8a7d62'; q.lineWidth = 2; for (const [m, n] of RROADS) { q.beginPath(); q.moveTo(X(RAB[m].x), Z(RAB[m].z)); q.lineTo(X(RAB[n].x), Z(RAB[n].z)); q.stroke(); } }
  g.drawImage(R3.miniBg, 0, 0); const s = reachState(), col = f => f === 'U' ? '#4fd0ff' : f === 'C' ? '#c77cff' : '#999';
  for (const b of s.bands) if (!b.down && b.to) { g.fillStyle = col(b.f); g.fillRect(X(b.x) - 4, Z(b.z) - 4, 8, 8); }
  for (const a of RA) { const x = X(a[2]), y = Z(a[3]); g.fillStyle = col(rArea(a[0]).own); g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); g.fill();
    if (fights.includes(a[0])) { g.strokeStyle = '#ff5a6a'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 15 + Math.sin(t * 5) * 3, 0, 7); g.stroke(); } }
  g.save(); g.translate(X(s.x), Z(s.z)); g.rotate(Math.atan2(Math.cos(s.hd), Math.sin(s.hd))); g.fillStyle = '#6bff9a'; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, 0); g.lineTo(-10, 9); g.lineTo(-10, -9); g.closePath(); g.stroke(); g.fill(); g.restore();
  if (R3.free) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(X(R3.fx) - 30, Z(R3.fz) - 22, 60, 44); }
}

function galShow() {
  if (onReach()) { reachShow(); return; }
  reachHide();
  if (camp.gv !== 3) { camp.gv = 3; camp.lib = PLANETS.map((_, i) => i < camp.done); camp.gx = 420; camp.gy = 1200; camp.hd = 0; camp.tg = null; camp.trail = [[420, 1200]]; camp.disc = {}; camp.sel = 0; camp.intro = 0; }
  let el = $('gal');
  if (!el) {
    el = document.createElement('div'); el.id = 'gal'; el.style.cssText = 'position:fixed;inset:0;z-index:8900;background:#04070e;touch-action:none;font:14px system-ui,sans-serif;color:#e6f4ff;user-select:none;-webkit-user-select:none';
    el.innerHTML = '<canvas id="galc" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div id="galtop" style="position:absolute;left:0;right:0;top:0;padding:8px 10px;background:#0a1220d9"><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><b id="galinfo" style="flex:1"></b><button class="gb" id="gpz">Pause</button><button class="gb gs" data-s="1">1x</button><button class="gb gs" data-s="2">2x</button><button class="gb gs" data-s="4">4x</button><button class="gb" id="gnw">News</button><button class="gb" id="grk">Rank</button><button class="gb" id="gar">Armor</button><button class="gb" id="gld">Loadout</button><button class="gb" id="g3d">View: 3D</button><button class="gb" id="gsk">Skills</button><button class="gb" id="gctr">Center</button><button class="gb" id="gback">Menu</button></div><div id="galcnt" style="font-size:12px;margin-top:5px;display:flex;gap:14px;flex-wrap:wrap"></div></div><div id="galcard" style="display:none;position:absolute;left:10px;bottom:12px;max-width:min(380px,calc(100% - 20px));background:#0a1220f2;border:1px solid #4a5a7a;border-radius:10px;padding:10px 12px;line-height:1.45"></div><div id="galtip" style="position:absolute;left:0;right:0;bottom:14px;text-align:center;pointer-events:none;opacity:0;transition:opacity .4s"><span style="background:#0a1220e6;border:1px solid #4a5a7a;border-radius:8px;padding:8px 14px;display:inline-block;max-width:80%"></span></div>';
    document.body.appendChild(el); const st = document.createElement('style'); st.textContent = '#gal .gb{font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:8px;padding:7px 11px;min-height:36px}#gal .gb.on{border-color:#6bff9a;background:#1d4a44}'; document.head.appendChild(st);
    gal.cv = $('galc'); $('gpz').onclick = () => { gal.pause = !gal.pause; galHud(); if (gal.pause) pmOpen('gal'); };
    el.querySelectorAll('.gs').forEach(b => b.onclick = () => { gal.spd = +b.dataset.s; gal.pause = false; galHud(); });
    $('gback').onclick = () => { galHide(); menuShow(); }; $('gctr').onclick = () => { gal.follow = true; }; $('gsk').onclick = skShow; $('grk').onclick = rankShow; $('gar').onclick = armShow; $('gld').onclick = loadShow; $('g3d').onclick = m3Toggle; $('g3d').textContent = M3.want ? 'View: 3D' : 'View: flat'; $('gnw').onclick = warLog;
    const cv = gal.cv;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); gal.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, mv: false }); gal.pn = gal.ptr.size; if (gal.ptr.size === 2) { const [a, b] = [...gal.ptr.values()]; gal.pd = Math.hypot(a.x - b.x, a.y - b.y); } });
    cv.addEventListener('pointermove', e => {
      const p = gal.ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 8) p.mv = true; p.x = e.clientX; p.y = e.clientY;
      if (gal.ptr.size === 1 && p.mv) { gal.cx -= dx / gal.z; gal.cy -= dy / gal.z / (g3on() ? Math.sin(M3.PIT) : 1); gal.follow = false; }
      else if (gal.ptr.size === 2) { const [a, b] = [...gal.ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (gal.pd > 0) galZoom(gal.z * d / gal.pd, (a.x + b.x) / 2, (a.y + b.y) / 2); gal.pd = d; for (const q of gal.ptr.values()) q.mv = true; gal.follow = false; }
    });
    const up = e => { const p = gal.ptr.get(e.pointerId); gal.ptr.delete(e.pointerId); if (p && !p.mv && gal.pn === 1) { const r = cv.getBoundingClientRect(); galClick(e.clientX - r.left, e.clientY - r.top); } if (!gal.ptr.size) gal.pn = 0; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { gal.ptr.delete(e.pointerId); });
    cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); galZoom(gal.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top); gal.follow = false; }, { passive: false });
  }
  warInit(); camp.site = null; el.style.display = 'block'; gal.on = true; if (camp.escape && camp.escape.held) captiveShow(); warOverlay(); gDiscover(); gFogBuild(); gal.cx = camp.gx; gal.cy = camp.gy; gal.follow = true; gal.sel = null; gCard('');
  if (camp.msg) { galTip(camp.msg.replace(/<br>/g, ' - ').replace(/<[^>]+>/g, ''), 6); camp.msg = ''; }
  else if (!camp.intro) { camp.intro = 1; galTip('The Covenant have broken through the Outer Colonies. Earth is behind you. ' + (camp.cruiser ? 'Command has given you the cruiser Halcyon Dawn.' : 'Command has given you a Pelican and a Marine squad.') + ' Explore, liberate the colonies and push them back.', 9); }
  document.body.classList.add('hub'); gal.last = performance.now(); galHud(); galDraw();
  if (!gal.raf) gal.raf = requestAnimationFrame(galLoop);
}
function galZoom(nz, sx, sy) { const mn = Math.min(gal.W / GW, gal.H / GH), z0 = gal.z; nz = Math.max(mn, Math.min(2.2, nz)); const wx = (sx - gal.W / 2) / z0 + gal.cx, wy = (sy - gal.H / 2) / z0 + gal.cy; gal.z = nz; gal.cx = wx - (sx - gal.W / 2) / nz; gal.cy = wy - (sy - gal.H / 2) / nz; }
function galHide() { gal.on = false; const el = $('gal'); if (el) el.style.display = 'none'; }
function galHud() {
  if (!$('gal')) return;
  $('galinfo').innerHTML = (fleeing() && !camp.escape.held ? '<span style="color:#ff8a8a">Patrols catch you in ' + escLeft().toFixed(1) + ' days</span> &middot; ' : '') + rankName() + ' &middot; lv ' + campLvl() + ' &middot; ' + camp.xp + ' XP &middot; <span style="color:#ffd9a0">' + camp.cr + ' cr</span> &middot; Day ' + clockDay() + ' &middot; ' + clockText() + (warInit().siege.earth ? ' &middot; <span style="color:#ff5a7a">EARTH FALLS IN ' + ((warInit().siege.earth.need - warInit().siege.earth.t) / DAY).toFixed(1) + ' DAYS</span>' : ''); $('gpz').classList.toggle('on', gal.pause); document.querySelectorAll('#gal .gs').forEach(b => b.classList.toggle('on', !gal.pause && +b.dataset.s === gal.spd));
  { const f = skFree(), b = $('gsk'); b.textContent = 'Skills' + (f > 0 ? ' (' + f + ')' : ''); b.classList.toggle('on', f > 0); }
  const o = gCounts(), cn = $('galcnt'), html = ['U', 'C', 'R', 'N'].map(f => '<span style="color:' + GCOL[f] + '"><b>' + GNAME[f] + '</b> ' + o[f][0] + ' planets &middot; ' + o[f][1] + ' stations</span>').join('') + jobLine() + sosLine();
  if (cn._h !== html) { cn.innerHTML = html; cn._h = html; }
  $('galcnt').onpointerdown = e => { if (e.target.closest('[data-sos]')) { e.preventDefault(); sosCourse(); } };
}
function galClick(sx, sy) {
  const W = gal.W, H = gal.H, z = gal.z;
  for (const p of NPCS) { if (!warSeen(p)) continue; const q = gNpcPos(p, gal.t), [px, py] = gScr(q[0], q[1], g3on() ? 30 : 0); if (Math.hypot(px - sx, py - sy) < 30) { gal.sel = { npc: p }; gal.pause = true; galHud(); gSelCard(); return; } }
  let best = null, bd = 1e9; for (const n of WN) { if (!camp.disc[n.id]) continue; const [px, py] = gScr(n.x, n.y), d = Math.hypot(px - sx, py - sy); if (d < Math.max(gRad(n) * z, 16) + 16 && d < bd) { bd = d; best = n; } }
  if (best) { gal.sel = { node: best }; gSelCard(); if (Math.hypot(best.x - camp.gx, best.y - camp.gy) < gRad(best) + 50) { camp.tg = null; galArrive(best); return; } camp.tg = { x: best.x, y: best.y, node: best }; gal.pause = false; galHud(); return; }
  const [ux, uy] = gWorld(sx, sy), wx = Math.max(0, Math.min(GW, ux)), wy = Math.max(0, Math.min(GH, uy)); gal.sel = null; gCard(''); camp.tg = { x: wx, y: wy, node: null }; gal.pause = false; gal.follow = true; galHud();
}
function galArrive(n) {
  camp.tab = ''; camp.here = n.id;   // a fresh port visit opens on its first tab
  const ow = gOwn(n), S = warInit().siege[n.id];
  if (fleeing()) { if (ow !== 'U') { galTip('No weapons on this transport. Get to a UNSC port.'); return; } rescued(n); }
  if (camp.sos && camp.sos.id === n.id) { sosCard(n); return; }
  if ((S && S.f === 'C') || ow === 'R' || (ow === 'C' && (n.tier === undefined ? n.f !== 'C' : !!warInit().own[n.id])) || (camp.job && camp.job.id === n.id && ow === 'C' && n.tier === undefined)) { warCard(n); return; }
  if (n.tier !== undefined && ow !== 'R') { camp.sel = n.tier; galHide(); campShow(); return; }
  if (ow === 'U') { galHide(); campShow({ n: n.n, d: n.d }); return; }
  galTip(n.n + ': ' + (n.arr || 'Nothing to do here yet.'));
}
function galTick(dt) {
  if (gal.pause) return; { const sk = $('skills'); if (sk && sk.style.display !== 'none') return; const rk = $('ranks'); if (rk && rk.style.display !== 'none') return; const am = $('armor'); if (am && am.style.display !== 'none') return; const ld = $('loadout'); if (ld && ld.style.display !== 'none') return; } rankTick(); if (warInit().lost) { warOverlay(); return; }
  const sp = gal.spd; dt *= sp; gal.t += dt; camp.t = (camp.t || 0) + dt; warStep(dt); warOverlay();
  if ((gal.saveT = (gal.saveT || 0) + dt) > 10) { gal.saveT = 0; campSave(); }
  jobTick(); sosTick(); if (escCheck()) return;
  const tg = camp.tg;
  if (tg && tg.npc) { const p = NPCB[tg.npc], s = warInit().npc[tg.npc]; if (s.down > 0) { camp.tg = null; galTip(p.ship + ' has left the area.'); return; } tg.x = s.x; tg.y = s.y; if (npcDist(p) < 160) { camp.tg = null; camp.mv = 0; if (fleeing()) { galTip('You keep your distance in this transport.'); return; } talkShow(p); return; } }
  if (tg) {
    const dx = tg.x - camp.gx, dz = tg.y - camp.gy, d = Math.hypot(dx, dz), V = galSpd(), want = Math.min(V, Math.max(V * 0.3, d * 0.8)); gal.v = want < (gal.v || 0) ? want : Math.min(want, (gal.v || 0) + V * 0.7 * dt); const st = gal.v * dt; camp.hd = Math.atan2(dz, dx); camp.mv = 1;
    const stopD = tg.node ? gRad(tg.node) + 34 : 0;
    if (d <= stopD + st) { if (!tg.node) { camp.gx = tg.x; camp.gy = tg.y; } camp.tg = null; camp.mv = 0; campSave(); if (tg.node) galArrive(tg.node); }
    else { camp.gx += dx / d * st; camp.gy += dz / d * st; if (Math.random() < 0.7) gal.wake.push([camp.gx - Math.cos(camp.hd) * 40, camp.gy - Math.sin(camp.hd) * 40, 1]); }
  } else { camp.mv = 0; gal.v = 0; }
  const lt = camp.trail[camp.trail.length - 1]; if (Math.hypot(camp.gx - lt[0], camp.gy - lt[1]) > 90) { camp.trail.push([Math.round(camp.gx), Math.round(camp.gy)]); if (camp.trail.length > 700) camp.trail.shift(); gFogPunch(camp.gx, camp.gy); }
  gDiscover();
}
function galLoop(now) {
  gal.raf = 0; if (!gal.on) return; const dt = Math.min(0.1, (now - gal.last) / 1000); gal.last = now;
  galTick(dt); if (gal.follow) { const k = Math.min(1, dt * 5); gal.cx += (camp.gx - gal.cx) * k; gal.cy += (camp.gy - gal.cy) * k; }
  if (gal.tipT > 0) { gal.tipT -= dt; const t = $('galtip'); t.style.opacity = gal.tipT > 0 ? 1 : 0; t.firstChild.textContent = gal.tip; }
  gal.hudT = (gal.hudT || 0) - dt; if (gal.hudT <= 0) { gal.hudT = 0.5; galHud(); if (gal.sel) gSelCard(); }
  for (const w of gal.wake) w[2] -= dt * 0.9; gal.wake = gal.wake.filter(w => w[2] > 0);
  galDraw(); gal.raf = requestAnimationFrame(galLoop);
}
function galDraw() {
  const cv = gal.cv; if (!cv) return; const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; gal.W = W; gal.H = H;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const mn = Math.min(W / GW, H / GH); gal.z = Math.max(mn, Math.min(2.2, gal.z)); gal.cx = Math.max(0, Math.min(GW, gal.cx)); gal.cy = Math.max(0, Math.min(GH, gal.cy));
  const c = cv.getContext('2d'), z = gal.z, t = gal.t; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (g3on() && m3Render()) { c.clearRect(0, 0, W, H); galFogDraw3(c); galOverlay3(c); return; }
  { const c3 = $('gal3'); if (c3) c3.style.display = 'none'; }
  c.fillStyle = '#04070e'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-gal.cx, -gal.cy);
  const vx0 = gal.cx - W / 2 / z - 80, vx1 = gal.cx + W / 2 / z + 80, vy0 = gal.cy - H / 2 / z - 80, vy1 = gal.cy + H / 2 / z + 80, vis = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
  for (const [x, y, r, col] of gal.neb) if (vis(x, y, r)) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',.16)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  c.fillStyle = '#fff'; for (const s of gal.stars) if (vis(s[0], s[1], 0)) { c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.5 + s[3] * 9)); c.beginPath(); c.arc(s[0], s[1], s[2] / Math.max(0.5, z * 0.9), 0, 7); c.fill(); } c.globalAlpha = 0.55; c.fillStyle = '#9a8f80'; for (const b of gal.belts) if (vis(b[0], b[1], 0)) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.fill(); } c.globalAlpha = 1;
  if (gal.fog) { c.imageSmoothingEnabled = true; c.drawImage(gal.fog, 0, 0, GW, GH); }
  for (const n of WN) if (camp.disc[n.id] && vis(n.x, n.y, 400)) { const rgb = GRGB[gOwn(n)], rr = n.k === 'p' ? 360 : 200, g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, rr); g.addColorStop(0, 'rgba(' + rgb + ',.10)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(n.x, n.y, rr, 0, 7); c.fill(); }
  for (const n of WN) {
    if (!vis(n.x, n.y, 120)) continue;
    if (!camp.disc[n.id]) { c.strokeStyle = 'rgba(160,180,210,' + (0.15 + 0.12 * Math.sin(t * 2 + n.x)) + ')'; c.lineWidth = 2 / z; c.beginPath(); c.arc(n.x, n.y, 16, 0, 7); c.stroke(); continue; }
    const ow = gOwn(n);
    if (n.k === 'p') {
      const sp = gSprite(n, ow), k = n.r / sp.R; c.drawImage(sp.cv, n.x - sp.S / 2 * k, n.y - sp.S / 2 * k, sp.S * k, sp.S * k);
      for (let m = 0; m < (n.moons || 0); m++) { const a = t * (0.25 + m * 0.12) + gHash(n.id) % 7 + m * 2.5, rr = n.r * (1.75 + m * 0.45); c.fillStyle = '#c8ccd4'; c.beginPath(); c.arc(n.x + Math.cos(a) * rr, n.y + Math.sin(a) * rr * 0.5, n.r * (0.1 + 0.03 * m), 0, 7); c.fill(); }
      if (ow !== 'N') for (let m = 0; m < 3; m++) { const a = t * (0.5 + m * 0.2) + m * 2.1 + gHash(n.id) % 5, rr = n.r * (1.3 + m * 0.12); c.fillStyle = GCOL[ow]; c.globalAlpha = 0.85; c.beginPath(); c.arc(n.x + Math.cos(a) * rr, n.y + Math.sin(a) * rr * 0.6, Math.max(1.4, n.r * 0.035), 0, 7); c.fill(); c.globalAlpha = 1; }
      if (n.tier !== undefined && camp.sel === n.tier && false) { }
    } else gStation(c, n, ow, t);
    if (gal.sel && gal.sel.node === n) { c.strokeStyle = '#fff'; c.lineWidth = 2 / z; c.setLineDash([6 / z, 6 / z]); c.beginPath(); c.arc(n.x, n.y, n.r * 1.5 + 12, 0, 7); c.stroke(); c.setLineDash([]); }
  }
  for (const id in warInit().siege) { const S = warInit().siege[id], n = WNB[id]; if (!camp.disc[id] && gOwn(n) !== 'U') continue; const rr = n.r * 1.6 + 14; c.lineWidth = 3 / z; c.strokeStyle = 'rgba(255,90,90,' + (0.35 + 0.3 * Math.abs(Math.sin(t * 3))) + ')'; c.beginPath(); c.arc(n.x, n.y, rr, 0, 7); c.stroke(); c.lineWidth = 6 / z; c.strokeStyle = GCOL[S.f]; c.beginPath(); c.arc(n.x, n.y, rr, -1.57, -1.57 + 6.283 * Math.min(1, S.t / S.need)); c.stroke(); }
  for (const p of NPCS) { if (!warSeen(p)) continue; const q = gNpcPos(p, t); if (!vis(q[0], q[1], 100)) continue; c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); const L = Math.max(22, 30 / Math.max(z, 0.4)); gSmall(c, p.f, L, t); c.restore(); if (gal.sel && gal.sel.npc === p) { c.strokeStyle = '#fff'; c.lineWidth = 2 / z; c.beginPath(); c.arc(q[0], q[1], 22 / Math.max(z, 0.4), 0, 7); c.stroke(); } }
  if (camp.sos) { const n = WNB[camp.sos.id], k = (t * 1.2) % 1; c.strokeStyle = 'rgba(255,70,100,' + (1 - k) + ')'; c.lineWidth = 3 / z; c.beginPath(); c.arc(n.x, n.y, n.r + 8 + k * 46, 0, 6.29); c.stroke(); c.fillStyle = '#ff5a7a'; c.font = 'bold ' + 16 / z + 'px system-ui'; c.textAlign = 'center'; c.fillText('SOS ' + sosDays() + 'd', n.x, n.y - n.r - 14 / z); }
  { const m = jobMark(); if (m) { const R = (13 + 2 * Math.sin(t * 4)) / z, x = m[0], y = m[1] - 62 / z - 12; c.fillStyle = '#ffd24a'; c.strokeStyle = '#3a2800'; c.lineWidth = 1.5 / z; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? R * 0.45 : R; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); } }
  const tg = camp.tg; if (tg) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.setLineDash([8 / z, 8 / z]); c.lineWidth = 2 / z; c.beginPath(); c.moveTo(camp.gx, camp.gy); c.lineTo(tg.x, tg.y); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(tg.x, tg.y, (6 + Math.sin(t * 6)) / z, 0, 7); c.stroke(); }
  for (const w of gal.wake) { c.fillStyle = 'rgba(130,200,255,' + (w[2] * 0.35) + ')'; c.beginPath(); c.arc(w[0], w[1], 5 * w[2] + 1, 0, 7); c.fill(); }
  { const hd = camp.hd || 0, f = camp.f || {}, esc = fleeing() ? [] : [f.f3 ? 0.5 : 0, f.ds ? 0.62 : 0, f.cv ? 0.9 : 0].filter(Boolean), L = Math.max(96, 70 / Math.max(z, 0.45)) * (1 + 0.08 * esc.length) * (fleeing() ? 0.45 : 1), mv = camp.mv;
    c.save(); c.translate(camp.gx, camp.gy); c.rotate(hd);
    const gl = c.createRadialGradient(0, 0, 4, 0, 0, L * 0.9); gl.addColorStop(0, 'rgba(107,255,154,.25)'); gl.addColorStop(1, 'rgba(107,255,154,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, L * 0.9, 0, 7); c.fill();
    gShip(c, L, mv, t);
    esc.forEach((s, i) => { c.save(); c.translate(-L * (0.75 + i * 0.35), (i % 2 ? 1 : -1) * L * 0.5); gShip(c, L * s, mv, t + i); c.restore(); });
    c.restore(); }
  c.restore();
  c.font = '600 13px system-ui'; c.textAlign = 'center';
  for (const n of WN) { if (!camp.disc[n.id]) continue; const sx = (n.x - gal.cx) * z + W / 2, sy = (n.y - gal.cy) * z + H / 2; if (sx < -80 || sx > W + 80 || sy < -40 || sy > H + 40) continue; if (n.k === 's' && z < 0.45) continue; const ow = gOwn(n); c.fillStyle = GCOL[ow]; c.globalAlpha = 0.95; c.fillText((n.tier !== undefined && camp.lib[n.tier] ? '\u2713 ' : '') + n.n, sx, sy + n.r * z * (n.k === 'p' ? 1.35 : 1.6) + 16); c.globalAlpha = 1; }
  if (z >= 0.5) { c.font = '600 11px system-ui'; for (const p of NPCS) { if (!warSeen(p)) continue; const q = gNpcPos(p, t), sx = (q[0] - gal.cx) * z + W / 2, sy = (q[1] - gal.cy) * z + H / 2; if (sx < -80 || sx > W + 80 || sy < -40 || sy > H + 40) continue; c.fillStyle = GCOL[p.f]; c.globalAlpha = 0.85; c.fillText(p.ship, sx, sy + 30); c.globalAlpha = 1; } }
  { const sx = (camp.gx - gal.cx) * z + W / 2, sy = (camp.gy - gal.cy) * z + H / 2; c.font = '700 13px system-ui'; c.fillStyle = '#6bff9a'; c.fillText(fleeing() ? 'Old transport (you)' : flagName(), sx, sy - 46 * Math.max(z, 0.6) - 10); }
}
// ---------------------------------------------------------------- main menu: the first screen, leads to the map

// ---------------------------------------------------------------- admin: test any combat setup without touching the campaign
const ADMMAPS = [['plains', 'Open Plains'], ['valley', 'Valley Pass'], ['ruins', 'Ashfall Ruins'], ['river', 'Highland Crossing'], [genMap('earth'), 'Grassland'], [genMap('mars'), 'Desert'], [genMap('coldanchor'), 'Snowfield'], [genMap('alexandria'), 'Ruined city'], [genMap('verdant'), 'Forest']];
function admShow() {
  let el = $('admin');
  if (!el) {
    el = document.createElement('div'); el.id = 'admin'; el.style.cssText = 'position:fixed;inset:0;z-index:9600;background:#0a0f18;color:#e6f4ff;overflow:auto;font:15px system-ui,sans-serif;padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px;';
    const st = document.createElement('style'); st.textContent = '#admin button{font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:8px;padding:8px 12px;min-height:42px;min-width:42px}#admin button.on{border-color:#6bff9a;background:#1d4a44}#admin .row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center}#admin h3{margin:6px 0 0;font-size:14px;color:#9fc4ff;letter-spacing:2px}';
    document.head.appendChild(st); document.body.appendChild(el);
  }
  const mm = $('mmenu'); if (mm) mm.style.display = 'none';
  el.style.display = 'flex'; admDraw();
}
function admDraw() {
  const el = $('admin'), cnt = k => adm.us.filter(x => x === k).length, tg = (k, t, v) => '<button data-t="' + k + '"' + (v ? ' class="on"' : '') + '>' + t + ': ' + (v ? 'ON' : 'off') + '</button>';
  const stp = (k, t, v) => '<div class="row"><span style="min-width:150px;text-align:right">' + t + '</span><button data-d="' + k + '">-</button><b style="min-width:26px;text-align:center">' + v + '</b><button data-u="' + k + '">+</button></div>';
  el.innerHTML = '<h2 style="margin:4px">Admin: combat test</h2><div style="font-size:12px;opacity:.7">Nothing here changes your campaign.</div>' +
    '<div class="row">' + [['ground', 'Ground battle'], ...(STORED.raid ? [] : [['raid', 'Outpost raid']]), ['space', 'Space battle']].map(m => '<button data-mode="' + m[0] + '"' + ((adm.mode || 'ground') === m[0] ? ' class="on"' : '') + ' style="min-width:140px">' + m[1] + '</button>').join('') + '</div>' +
    (adm.mode === 'space' ? admSpaceHtml() : adm.mode === 'raid' ? admRaidHtml() : '<h3>MAP</h3><div class="row">' + ADMMAPS.map(m => '<button data-map="' + m[0] + '"' + (adm.map === m[0] ? ' class="on"' : '') + '>' + m[1] + '</button>').join('') + '</div>' +
    '<h3>COVENANT STRENGTH (planet tier)</h3><div class="row">' + PLANETS.map((p, i) => '<button data-tier="' + i + '"' + (adm.tier === i ? ' class="on"' : '') + '>' + (i + 1) + '</button>').join('') + '</div><div style="font-size:12px;opacity:.8">' + Math.round((1.1 + 0.12 * adm.tier) * 100) + '% &middot; ' + PLANETS[adm.tier].n + '</div>' +
    '<h3>ENEMY</h3>' + stp('cov', 'Covenant squads', adm.cov) + stp('wr', 'Wraiths', adm.wr) + '<div class="row">' + tg('reb', 'Rebels', adm.reb) + tg('frz', 'Enemy AI off', adm.frz) + '</div>' +
    '<h3>TIME OF DAY</h3><div class="row">' + [[6, 'Dawn'], [12, 'Noon'], [18.5, 'Dusk'], [23, 'Night']].map(t => '<button data-hour="' + t[0] + '"' + (clockHour() === t[0] || (adm.hour === undefined && t[0] === 12) ? ' class="on"' : '') + '>' + t[1] + '</button>').join('') + '</div>' +
    '<h3>YOUR RANK</h3><div class="row">' + STAGE.map((s, i) => '<button data-stage="' + i + '"' + ((adm.stage === undefined ? 4 : adm.stage) === i ? ' class="on"' : '') + '>' + s.n + '</button>').join('') + '</div>' +
    '<h3>YOUR SIDE</h3><div class="row">' + tg('solo', 'Solo (just you)', adm.solo) + tg('god', 'God mode', adm.god) + '</div>' +
    (adm.solo ? '' : Object.keys(SQ).map(k => stp('us_' + k, SQ[k].n + ' squads', cnt(k))).join('') + '<div class="row"><button data-pre="camp">My campaign army</button><button data-pre="big">Big army</button><button data-pre="none">Just me</button></div>')) +
    '<div class="row" style="margin-top:10px"><button class="on" id="admGo" style="min-width:220px;min-height:52px">Start battle</button><button id="admX">Close</button></div>';
  const lim = (k, d) => { const o = { cov: [0, 8], wr: [0, 4] }[k]; adm[k] = Math.max(o[0], Math.min(o[1], adm[k] + d)); };
  el.querySelectorAll('[data-hour]').forEach(b => b.onclick = () => { adm.hour = +b.dataset.hour; admDraw(); });
  el.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => { adm.stage = +b.dataset.stage; admDraw(); });
  el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { adm.mode = b.dataset.mode; admDraw(); });
  el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.sp.split(':'); adm[k] = k === 'sz' ? +v : v; admDraw(); });
  el.querySelectorAll('[data-map]').forEach(b => b.onclick = () => { adm.map = b.dataset.map; admDraw(); });
  el.querySelectorAll('[data-tier]').forEach(b => b.onclick = () => { adm.tier = +b.dataset.tier; admDraw(); });
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { adm[b.dataset.t] = !adm[b.dataset.t]; admDraw(); });
  el.querySelectorAll('[data-d],[data-u]').forEach(b => b.onclick = () => {
    const k = b.dataset.d || b.dataset.u, d = b.dataset.d ? -1 : 1;
    if (k.startsWith('us_')) { const id = k.slice(3); if (d > 0 && adm.us.length < 10) adm.us.push(id); else if (d < 0) { const i = adm.us.lastIndexOf(id); if (i >= 0) adm.us.splice(i, 1); } } else lim(k, d);
    admDraw();
  });
  el.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const p = b.dataset.pre; adm.us = p === 'camp' ? (camp.roster || []).slice(0, 10) : p === 'big' ? ['marines', 'marines', 'marines', 'medics', 'medics', 'snipers', 'snipers', 'spartan', 'spartan', 'flame'] : []; admDraw(); });
  $('admX').onclick = () => { el.style.display = 'none'; menuShow(); };
  $('admGo').onclick = admStart;
}
function admRaidHtml() {
  const row = (k, d, list) => '<div class="row">' + list.map(o => '<button data-sp="' + k + ':' + o[0] + '"' + ((adm[k] ?? d) === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>').join('') + '</div>';
  return '<div style="font-size:13px;opacity:.85;max-width:520px;text-align:center">Sneak in unseen. Melee takes a guard down quietly. Stand by the core to plant the charge, then get clear. Your squads hold fire until the alarm.</div>' +
    '<h3>MAP</h3><div class="row">' + ADMMAPS.map(m => '<button data-map="' + m[0] + '"' + (adm.map === m[0] ? ' class="on"' : '') + '>' + m[1] + '</button>').join('') + '</div>' +
    '<h3>SNEAK IN FROM</h3>' + row('from', 'w', [['w', 'West'], ['n', 'North'], ['s', 'South']]) + '<h3>SQUADS WITH YOU</h3>' + row('rsq', '1', [['0', 'Just me'], ['1', 'One'], ['2', 'Two']]) +
    '<h3>GUARDS (planet tier)</h3><div class="row">' + PLANETS.map((p, i) => '<button data-tier="' + i + '"' + (adm.tier === i ? ' class="on"' : '') + '>' + (i + 1) + '</button>').join('') + '</div>' +
    '<div class="row">' + '<button data-t="god"' + (adm.god ? ' class="on"' : '') + '>God mode: ' + (adm.god ? 'ON' : 'off') + '</button></div>';
}
function admSpaceHtml() {
  const row = (k, d, list) => '<div class="row">' + list.map(o => '<button data-sp="' + k + ':' + o[0] + '"' + ((adm[k] ?? d) === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>').join('') + '</div>';
  return '<h3>SPACE MAP</h3>' + row('smap', 'field', [['open', 'Open space'], ['field', 'Asteroid field'], ['wreck', 'Wreck field'], ['orbit', 'Low orbit']]) +
    '<h3>ENEMY FLEET</h3>' + row('foe', 'C', [['C', 'Covenant'], ['R', 'Rebels']]) + '<h3>BATTLE SIZE (1 small, 5 boss)</h3>' + row('sz', 0, [0, 1, 2, 3, 4].map(i => [i, i + 1])) +
    '<h3>YOUR FLEET UPGRADES</h3>' + row('fleet', 'mine', [['none', 'None'], ['mine', 'My campaign'], ['max', 'Everything']]);
}
function admSpace() {   // a Void Line fight that reports back to admin and leaves the campaign alone
  $('admin').style.display = 'none'; const fr = document.createElement('iframe'), fl = adm.fleet || 'mine';
  fr.src = 'void.html?mission=' + (adm.sz || 0) + '&sp=1&foe=' + (adm.foe || 'C') + '&map=' + (adm.smap || 'field') + '&' + FUP.map(u => u[0] + '=' + (fl === 'max' ? u[3] : fl === 'mine' ? camp.f[u[0]] || 0 : 0)).join('&');
  fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#080c18';
  const done = ev => { const d = ev.data; if (!d || !d.zetaFleet || ev.source !== fr.contentWindow) return; window.removeEventListener('message', done); fr.remove(); admShow(); };
  window.addEventListener('message', done); document.body.appendChild(fr);
}
function admStart() {
  if (adm.mode === 'space') { admSpace(); return; }
  $('admin').style.display = 'none'; if (!adm.on) adm.snap = JSON.stringify(camp);
  const rd = adm.mode === 'raid', solo = rd ? adm.rsq === '0' : adm.solo;
  adm.on = true; camp.roster = rd ? (adm.rsq === '2' ? ['marines', 'marines'] : ['marines']) : solo || !adm.us.length ? ['marines'] : adm.us.slice(); camp.vet = []; camp.solo = solo; soloRun = solo;
  fleetRes = null; fleetSkip = true; LO.mission = 'clash'; campP = adm.tier; galHide(); const mm = $('mmenu'); if (mm) mm.style.display = 'none';
  startMission2(); if (intro) introEnd(); admUI();   // admin battles skip the drop-in
}
function admEnd(win) {
  $('ovb').innerHTML = '<h1 style="color:' + (win ? '#6bff9a' : '#ff5a7a') + '">' + (win ? 'VICTORY' : 'DEFEAT') + ' (admin test)</h1><p>UNSC losses: ' + stats.U + ' &nbsp; Covenant losses: ' + stats.C + '</p><p style="opacity:.8">No rewards. Your campaign is unchanged.</p><button class="b" id="toMap">Back to admin</button>';
  $('ov').style.display = 'flex'; $('toMap').onclick = admBack;
}
function admBack() {
  started = false; paused = true; over = false; armed = false; armedShip = null; $('ov').style.display = 'none'; document.body.classList.add('hub');
  adm.on = false; raid = null; raidHud(''); fleetSkip = false; soloRun = false; fleetRes = null;
  if (adm.snap) { camp = Object.assign(campNew(), JSON.parse(adm.snap)); adm.snap = null; }
  admUI(); admShow();
}
function admSpawn(kind) {
  const p = VW.man ? aimPoint() : ground(window.innerWidth / 2, window.innerHeight / 2) || { x: cam.x, z: cam.z }, x = p.x, z = p.z;
  if (kind === 'cov') { const r = mixCov(x, z, 5, 2, 'Spawned Covenant'); r.ai.alert = true; }
  else if (kind === 'wraith') { const r = makeReg('wraith', x, z, Object.assign({}, DEFS.wraith, { name: 'Wraith' })); r.ai.alert = true; }
  else if (kind === 'reb') { const r = makeReg('rebel', x, z); r.rebel = true; r.ai.cmd = true; r.ai.alert = true; r.name = 'Rebels'; }
  else if (kind === 'marine') makeReg('marine', x, z);
  refreshButtons(); say('Spawned: ' + kind);
}
function admAct(a) {
  if (a === 'killc') { for (const r of regs.slice()) if (r.side === 'C' && !r.gone) for (const s of r.alive.slice()) { s.hp = 0; kill(s); } }
  else if (a === 'killu') { for (const r of regs.slice()) if (r.side === 'U' && !r.gone) for (const s of r.alive.slice()) { s.hp = 0; kill(s); } }
  else if (a === 'heal') { for (const r of regs) if (r.side === 'U') for (const s of r.alive) { s.hp = s.def.hp; if (s.def.sh) s.sh = s.def.sh; } say('Healed everyone'); }
  else if (a === 'quit') admBack();
  else admSpawn(a);
}
function admUI() {
  let b = $('admBar');
  if (!b) {
    b = document.createElement('div'); b.id = 'admBar'; b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:12;display:none;flex-direction:column;gap:5px;align-items:flex-start;font:13px system-ui,sans-serif';
    b.innerHTML = '<div id="admMenu" style="display:none;flex-direction:column;gap:5px;background:#0b1220ee;border:1px solid #4a5a7a;border-radius:10px;padding:8px">' +
      [['cov', 'Spawn Covenant squad'], ['wraith', 'Spawn Wraith'], ['reb', 'Spawn Rebels'], ['marine', 'Spawn Marines'], ['heal', 'Heal my side'], ['killc', 'Kill all enemies (win)'], ['killu', 'Kill my side (lose)'], ['quit', 'Quit to admin']].map(a => '<button data-a="' + a[0] + '">' + a[1] + '</button>').join('') +
      '<button data-g="god"></button><button data-g="frz"></button></div><button id="admTog">ADM</button>';
    const st = document.createElement('style'); st.textContent = '#admBar button{font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:8px;padding:7px 10px;min-height:36px}#admBar button.on{border-color:#6bff9a;background:#1d4a44}';
    document.head.appendChild(st); document.body.appendChild(b);
    const lab = () => b.querySelectorAll('[data-g]').forEach(x => { const k = x.dataset.g; x.textContent = (k === 'god' ? 'God mode: ' : 'Enemy AI off: ') + (adm[k] ? 'ON' : 'off'); x.classList.toggle('on', !!adm[k]); });
    $('admTog').onclick = () => { const m = $('admMenu'); m.style.display = m.style.display === 'none' ? 'flex' : 'none'; lab(); };
    b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => admAct(x.dataset.a));
    b.querySelectorAll('[data-g]').forEach(x => x.onclick = () => { adm[x.dataset.g] = !adm[x.dataset.g]; lab(); });
  }
  b.style.display = adm.on ? 'flex' : 'none'; if (!adm.on) $('admMenu').style.display = 'none';
}
function menuShow() {
  let el = $('mmenu');
  if (!el) {
    el = document.createElement('div'); el.id = 'mmenu';
    el.style.cssText = 'position:fixed;inset:0;z-index:9500;color:#e6f4ff;font:16px system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:20px;overflow:auto;background:radial-gradient(ellipse at 20% 30%,#1a2c5a 0,transparent 55%),radial-gradient(ellipse at 80% 75%,#3a1858 0,transparent 55%),#05080f';
    const st = document.createElement('style'); st.textContent = '#mmenu button{font:inherit;color:#fff;background:#1b2740;border:1px solid #4a5a7a;border-radius:10px;padding:12px 18px;min-height:48px;min-width:260px}#mmenu button.on{border-color:#6bff9a;background:#1d4a44}#mmenu h1{margin:0;font-size:46px;letter-spacing:12px;font-weight:800}#mmenu .sub{letter-spacing:6px;opacity:.75;font-size:13px}'; document.head.appendChild(st);
    document.body.appendChild(el);
  }
  const prog = !!(camp.done > 0 || camp.xp > 0 || (camp.t || 0) > 5);
  el.innerHTML = '<div class="sub">UNSC &nbsp;VS&nbsp; COVENANT</div><h1>ZETA FRONT</h1><div class="sub" style="margin-bottom:18px">COMMAND THE WAR AS A SPARTAN</div>' +
    (prog ? '<button class="on" id="mmCont">Continue</button><div style="font-size:12px;opacity:.7;margin-top:-6px">Captain level ' + campLvl() + ' &middot; ' + camp.cr + ' credits &middot; Day ' + campDay() + ' &middot; ' + camp.done + '/' + PLANETS.length + ' planets liberated</div>' : '') +
    '<button' + (prog ? '' : ' class="on"') + ' id="mmNew">New campaign</button><button id="mmCtl">Controls</button><button id="mmPad">Controller settings</button><button id="mmAdm" style="min-width:120px;min-height:36px;font-size:13px;opacity:.7">Admin</button>' +
    '<div id="mmCtlTxt" style="display:none;max-width:560px;font-size:13px;line-height:1.6;opacity:.9;text-align:left;background:#0b1220cc;border:1px solid #2b3a5a;border-radius:10px;padding:10px 14px">Touch: tap a regiment, tap ground to move, tap an enemy to attack. Drag pans, pinch zooms and twists to rotate. Drag a box on empty ground to select many. The order bar has Move, Attack-move, Hold, Retreat and Stop.<br>Views: the View button (or E) cycles top-down, tabletop and third-person with your Spartan.<br>Xbox, controlling your Spartan: left stick move, right stick look, RT fire, LT aim, X reload, L3 sprint, Y or View changes view. D-pad: up attack there, down follow me, left hold, right fall back. Hold RB and use the D-pad to pick a squad (left/right), Assault (up) or Defend here (down). LB lean left, RB lean right, LB+RB together supply drop. Change this under Controller settings (also Y on the pause menu).<br>Xbox, other views: left stick pan, right stick rotate and zoom, LB/RB cycle, A order.<br>Keyboard: WASD, Q/E, A/B/T/R, 1-5 groups, Space.</div>';
  el.style.display = 'flex'; document.body.classList.add('hub'); galHide();
  const go = () => { el.style.display = 'none'; galShow(); };
  if ($('mmCont')) $('mmCont').onclick = go;
  $('mmNew').onclick = e => { if (prog && !$('mmNew').dataset.sure) { $('mmNew').dataset.sure = 1; e.target.textContent = 'Tap again to erase your campaign'; return; } camp = campNew(); campSave(); go(); };
  $('mmAdm').onclick = admShow;
  if ($('mmPad')) $('mmPad').onclick = padSettings;
  $('mmCtl').onclick = () => { const t = $('mmCtlTxt'); t.style.display = t.style.display === 'none' ? 'block' : 'none'; };
}
function startMission() {
  if (LO.mission === 'clash' && !fleetSkip && window.addEventListener) { galShow(); return; }
  campP = Math.min(campP, PLANETS.length - 1); startMission2();
}
// ---------------------------------------------------------------- cinematic: opening flyover, slow-motion finish
let cine = null, lastKill = null;
function cineBars(on, title) {
  let b = $('cbars'); if (!b) { b = document.createElement('div'); b.id = 'cbars'; b.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:8;transition:opacity .6s;opacity:0'; b.innerHTML = '<div style="position:absolute;left:0;right:0;top:0;height:11%;background:#000"></div><div style="position:absolute;left:0;right:0;bottom:0;height:11%;background:#000"></div><div id="ctitle" style="position:absolute;left:0;right:0;bottom:15%;text-align:center;color:#e6f4ff;font:600 26px system-ui;letter-spacing:6px;text-shadow:0 2px 8px #000;opacity:0"></div>'; document.body.appendChild(b); }
  document.body.classList.toggle('cine', !!on); if (shroudMesh) shroudMesh.visible = !on; if (!document.getElementById('cstyle')) { const st = document.createElement('style'); st.id = 'cstyle'; st.textContent = 'body.cine #top,body.cine #spd,body.cine #side,body.cine #cards,body.cine #mm,body.cine #ship,body.cine #hint,body.cine #sndBtn,body.cine #obj{display:none!important}'; document.head.appendChild(st); }
  b.style.opacity = on ? 1 : 0; if (title !== undefined) $('ctitle').innerHTML = title;
}
const ease = u => u * u * (3 - 2 * u);
function cineStart(k) {
  const c0 = { x: cam.x, z: cam.z, dist: cam.dist, pitch: cam.pitch, yaw: cam.yaw }; cine = { k, t: 0, c0, win: true };
  if (k === 'open') { cineBars(true, (camp.site ? camp.site.n : PLANETS[campP].n).toUpperCase() + '<div style="font-size:13px;letter-spacing:4px;opacity:.8;margin-top:6px">' + (camp.site && camp.site.kind === 'npc' ? 'FLEET ASSAULT' : camp.site && camp.site.kind === 'sos' ? 'DISTRESS CALL' : fleetRes === 'inv' ? 'INVASION' : 'LIBERATION') + '</div>'); const sk = $('skipIntro'); if (sk) { sk.textContent = 'Skip flyover \u00bb'; sk.style.display = 'block'; } }
}
function cineEnd() {
  const k = cine.k, c0 = cine.c0; cine = null; cineBars(false); const sk = $('skipIntro'); if (sk) { sk.textContent = 'Skip \u00bb'; sk.style.display = 'none'; }
  if (k === 'open') { Object.assign(cam, c0); deployBegin(); } else campEnd(true);
}
function cineStep(rdt) {
  cine.t += rdt;
  if (cine.k === 'open') {
    const T = 8, u = Math.min(1, cine.t / T), e = ease(u), c0 = cine.c0;
    cam.x = lerp(-112, c0.x, e); cam.z = lerp(34, c0.z, e); cam.dist = lerp(22, c0.dist, e); cam.pitch = lerp(0.2, c0.pitch, e); cam.yaw = lerp(c0.yaw + 1.1, c0.yaw, e);
    const t = $('ctitle'); if (t) t.style.opacity = Math.max(0, Math.min(1, cine.t < 0.8 ? cine.t / 0.8 : cine.t < 3.4 ? 1 : (4.2 - cine.t) / 0.8));
    if (u >= 1) cineEnd();
  } else {
    const T = 4.5, u = Math.min(1, cine.t / T), k = lastKill || { x: cam.x, z: cam.z };
    cam.x += (k.x - cam.x) * Math.min(1, rdt * 3); cam.z += (k.z - cam.z) * Math.min(1, rdt * 3); cam.dist = lerp(cam.dist, 34, Math.min(1, rdt * 1.6)); cam.pitch = lerp(cam.pitch, 0.42, Math.min(1, rdt * 1.6)); cam.yaw += rdt * 0.45;
    if (u >= 1) cineEnd();
  }
}
function startMission2() {
  { const mm = MISSIONS.find(x => x.id === LO.mission); loadMap(adm.on ? adm.map : LO.mission === 'clash' && camp.site ? genMap(camp.site.id) : (mm && mm.map) || 'valley'); }
  applyTime(clockHour()); initBattle(); const flyover = LO.mission === 'clash' && !fleetSkip; if (flyover) cineStart('open');
  document.body.classList.remove('hub'); $('ov').style.display = 'none';
  started = true; paused = false; refreshButtons(); if (!flyover) { if (raid) raidBegin(); else deployBegin(); }
  $('hint').style.opacity = 1; $('hint').textContent = 'Tap regiment > tap ground to move > tap enemy to attack';
  setTimeout(() => { if (!armedShip && !armed) $('hint').style.opacity = 0; }, 9000);
}
{ const sk = $('skipIntro'); if (sk) sk.onclick = () => { if (cine && cine.k === 'open') cineEnd(); else if (intro) introEnd(); }; }
$('deploy').onclick = () => { if (LO.squads.length) startMission(); };
{ const gm = $('goMissions'); if (gm) gm.onclick = () => showTab('scrMap'); }
$('ldBack').onclick = () => showTab('scrMap');
let retreatT = 0;
$('bRetreat').onclick = () => {
  const b = $('bRetreat');
  if (b.textContent === 'Retreat') { b.textContent = 'Sure?'; retreatT = setTimeout(() => { b.textContent = 'Retreat'; }, 2500); }
  else { clearTimeout(retreatT); b.textContent = 'Retreat'; if (rw && camp.site && camp.site.kind === 'reach') { rwSettle(false); campSave(); } showHub(); }
};

// ---------------------------------------------------------------- input: pointer
const P = new Map(); let pinch = null;
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  P.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, btn: e.button });
  if (started && !over && e.button !== 2 && P.size === 1) {   // tap-drag lines: walls in the base, sandbags for troops
    const g0 = ground(e.clientX, e.clientY), pp = P.get(e.pointerId);
    if (g0 && base && base.armed === '@wall' && !armed && !armedDig) { pp.line = { a: g0 }; base.wpend = false; wallBtns(false); }
    else if (g0 && armedDig === 1) pp.dline = { a: g0 };
    else if (!armed && !armedDig && !armedFollow && !armedBoard && !armedShip && !patrolMode && !(base && base.armed)) {
      if (boxMode || e.shiftKey) pp.box = { x: e.clientX, y: e.clientY };
      else if (omode && sel.length && g0) pp.ord = { a: g0, sx: e.clientX, sy: e.clientY };
    }
  }
  if (P.size === 2) { const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), my: (a.y + b.y) / 2 }; }
});
canvas.addEventListener('pointermove', e => { if (armedDig === 2 && e.pointerType === 'mouse') digHover = ground(e.clientX, e.clientY); });
canvas.addEventListener('pointermove', e => {
  const p = P.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (P.size === 1) {
    if (!p.moved && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 10) p.moved = true;
    if (p.moved && p.box) { const r = $('obx'); r.setAttribute('x', Math.min(p.box.x, e.clientX)); r.setAttribute('y', Math.min(p.box.y, e.clientY)); r.setAttribute('width', Math.abs(e.clientX - p.box.x)); r.setAttribute('height', Math.abs(e.clientY - p.box.y)); r.setAttribute('visibility', 'visible'); }
    else if (p.moved && p.ord) { const l = $('oln'); l.setAttribute('x1', p.ord.sx); l.setAttribute('y1', p.ord.sy); l.setAttribute('x2', e.clientX); l.setAttribute('y2', e.clientY); l.setAttribute('visibility', 'visible'); const dt = $('odt'); dt.setAttribute('cx', p.ord.sx); dt.setAttribute('cy', p.ord.sy); dt.setAttribute('visibility', 'visible'); p.ord.ex = e.clientX; p.ord.ey = e.clientY; }
    else if (p.moved && p.line) { const g = ground(e.clientX, e.clientY); if (g) { p.line.b = g; setGhostW(p.line.a.x, p.line.a.z, true, g); } }
    else if (p.moved && p.dline) { const g = ground(e.clientX, e.clientY); if (g) { digA = p.dline.a; digHover = g; armedDig = 2; $('hint').textContent = 'Let go to start the sandbag wall'; } }
    else if (p.moved && VW.v === 'fp' && VW.vb > 0.5 && p.btn !== 2 && !(base && base.armed)) { const sl = VW.slow || 1; VW.hd -= dx * 0.005 * sl; const p0 = VW.fpPit; VW.fpPit = clamp(VW.fpPit - dy * 0.004 * sl, -0.7, 0.7); if (VW.fpPit < p0) VW.kickAcc = Math.max(0, (VW.kickAcc || 0) - (p0 - VW.fpPit)); }
    else if (p.moved) { if (p.btn === 2) cam.yaw -= dx * 0.006; else if (base && base.armed && !armed && !armedDig && !armedFollow && !armedBoard && !patrolMode) { const g = ground(e.clientX, e.clientY); if (g) setGhost(g.x, g.z, true); } else panCam(dx, dy); }   // while placing a building, one finger drags the ghost
  }
  p.x = e.clientX; p.y = e.clientY;
  if (P.size === 2 && pinch) {
    const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), an = Math.atan2(b.y - a.y, b.x - a.x);
    let da = an - pinch.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const my = (a.y + b.y) / 2; cam.pitch = clamp(cam.pitch - (my - pinch.my) * 0.006, 0.25, 1.5); pinch.my = my;   // two fingers up or down: tilt
    cam.dist = clamp(cam.dist * pinch.d / d, 16, 170); cam.yaw -= da; pinch.d = d; pinch.a = an;
    for (const q of P.values()) q.moved = true;
  }
});
function endPtr(e) {
  const p = P.get(e.pointerId); if (!p) return;
  P.delete(e.pointerId);
  for (const id of ['obx', 'oln', 'odt']) { const el = $(id); if (el) el.setAttribute('visibility', 'hidden'); }
  if (p.box && p.moved) { if (e.type === 'pointerup') boxSelect(p.box.x, p.box.y, e.clientX, e.clientY); return; }
  if (p.ord) {
    if (e.type !== 'pointerup') return;
    const am = omode === 'am';
    if (p.moved && p.ord.ex !== undefined) { const gb = ground(p.ord.ex, p.ord.ey); if (gb) { issueMove(p.ord.a, { x: gb.x - p.ord.a.x, z: gb.z - p.ord.a.z }, am); return; } }
    issueMove(p.ord.a, null, am); return;
  }
  if (p.line && p.moved) { if (e.type === 'pointerup' && p.line.b) setGhostW(p.line.a.x, p.line.a.z, true, p.line.b, true); else { base.wpend = false; setGhostW(p.line.a.x, p.line.a.z, true); } return; }
  if (p.dline && p.moved) { const a = digA, b = digHover; armedDig = 0; digA = null; digHover = null; $('hint').textContent = ''; if (e.type === 'pointerup' && a && b) startDig(a, b); refreshButtons(); return; }
  if (e.type === 'pointerup' && !p.moved && P.size === 0 && p.btn !== 2) tapWorld(ground(e.clientX, e.clientY));
  if (P.size < 2) pinch = null;
}
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', e => { e.preventDefault(); cam.dist = clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.1), 16, 170); }, { passive: false });

// keyboard (desktop)
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); $('bPause').click(); }
  else if (VW.man && (k === 'z' || (k === 'x' && !tut))) { if (!e.repeat) leanPress(k === 'z' ? -1 : 1, true); }
  else if (VW.man && k === 'n') { if (!e.repeat) meleeStrike(); }
  else if (VW.man && k === 'm') { if (!e.repeat) boardPress(); }
  else if (VW.man && k === 't') { if (!e.repeat) swapWeapon(); }
  else if (VW.man && k === 'r') { VW.rl = true; }
  else if (VW.man && k === 'c') { if (!e.repeat) stanceBtn(true); }
  else if (k === 'f') toggleForm(); else if (k === 'g') abilityBtn(); else if (k === 'h') stopSel();
  else if (k === 'z') armShip('strike'); else if (k === 'x') armShip('pod'); else if (k === 'c') armShip('supply'); else if (k === 'v') armShip('patrol');
  else if (k === 'escape') { sel = []; armed = false; armedShip = null; omode = null; boxMode = false; ordHint(); }
  else if (k === 'e') cycleView();
  else if (k === 'a' && sel.length) { omode = omode === 'am' ? null : 'am'; boxMode = false; ordHint(); refreshButtons(); }
  else if (k === 'b') { boxMode = !boxMode; omode = null; ordHint(); refreshButtons(); }
  else if (k === 't' && sel.length) ordHold(); else if (k === 'r' && sel.length) ordRetreat();
  else if (VW.man && k === 'i') cmdSquads('attack'); else if (VW.man && k === 'k') cmdSquads('follow'); else if (VW.man && k === 'l') cmdSquads('hold'); else if (VW.man && k === 'o') cmdSquads('back');
  else if (k === '6') skUse('rapid'); else if (k === '7') skUse('rally'); else if (k === '8') skUse('wind');
  else if (k >= '1' && k <= '5') { if (e.ctrlKey || e.metaKey) { e.preventDefault(); if (sel.length) cgrpSave(+k - 1); } else if (cgrp[+k - 1].some(r => !r.gone)) cgrpTap(+k - 1); else { const u = regs.filter(r => r.side === 'U'); if (u[+k - 1]) select([u[+k - 1]]); } }
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; if (e.key.toLowerCase() === 'c') stanceBtn(false); if (VW.man && (e.key === 'z' || e.key === 'x')) leanPress(e.key === 'z' ? -1 : 1, false); });
window.addEventListener('keydown', e => { if (e.key === 'Shift') VW.spr = true; }); window.addEventListener('keyup', e => { if (e.key === 'Shift') VW.spr = false; });
function moveCamInput(mx, mz, dt) {
  const sp = cam.dist * 0.9 * dt, rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw), fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  cam.x = clamp(cam.x + (rx * mx + fx * -mz) * sp, -HALF, HALF); cam.z = clamp(cam.z + (rz * mx + fz * -mz) * sp, -HALF, HALF);
}

// gamepad
const padPrev = {};
// top-down command wheel: hold LT, point the right stick, let go
const WHEEL = [['Select all', () => select(regs.filter(r => r.side === 'U'))], ['Attack-<br>move', p => { if (p && ordUnits().length) issueMove(p, null, true); else say('Select a squad first'); }],
  ['Hold', () => ordUnits().length ? ordHold() : say('Select a squad first')], ['Retreat', () => ordUnits().length ? ordRetreat() : say('Select a squad first')], ['Follow', () => followBtn()], ['Sandbags', () => digBtn()]];
let wheelEl = null, wheelPick = -1, wheelOn = false;
function wheelShow(on) {
  if (on && !wheelEl) {
    wheelEl = document.createElement('div'); wheelEl.style.cssText = 'position:fixed;left:50%;top:46%;width:0;height:0;z-index:30;pointer-events:none;font:600 15px system-ui';
    const box = (x, y, w) => 'position:absolute;left:' + (x - w / 2) + 'px;top:' + (y - 30) + 'px;width:' + w + 'px;height:60px;display:flex;align-items:center;justify-content:center;text-align:center;border:2px solid #4cc9ff;border-radius:14px;';
    wheelEl.innerHTML = WHEEL.map((w, i) => { const a = i / 6 * Math.PI * 2; return '<div style="' + box(Math.round(Math.sin(a) * 135), Math.round(-Math.cos(a) * 135), 112) + '">' + w[0] + '</div>'; }).join('') +
      '<div style="' + box(0, 0, 92) + 'background:rgba(8,24,34,.9);color:#fff;font-size:12px">Right<br>stick</div><div style="position:absolute;left:-190px;top:180px;width:380px;text-align:center;color:#fff;font-size:12px;text-shadow:0 1px 3px #000">Let go of LT to use it<br>A Move/attack &middot; B Stop &middot; X Ability &middot; Y Form &middot; LB/RB Squad</div>';
    document.body.appendChild(wheelEl);
  }
  if (wheelEl) { wheelEl.style.display = on ? 'block' : 'none'; if (on) for (let i = 0; i < 6; i++) { const e = wheelEl.children[i]; e.style.background = i === wheelPick ? '#4cc9ff' : 'rgba(8,24,34,.9)'; e.style.color = i === wheelPick ? '#06202c' : '#fff'; } }
}
// ---------------------------------------------------------------- controller in the top-down view: crosshair, tap A to pick, hold A to sweep, X to order
const PT = { a: null, b: null, ring: null, hov: null, r: 0 };
function ptRing(key, col) {
  let m = PT[key]; if (!m || m.parent !== battle) { m = PT[key] = new THREE.Group();
    const edge = new THREE.Mesh(new THREE.RingGeometry(key === 'ring' ? 0.975 : 0.9, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthTest: false }));
    const fill = new THREE.Mesh(new THREE.RingGeometry(0.001, key === 'ring' ? 0.975 : 0.9, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: key === 'ring' ? 0.16 : 0, depthTest: false, depthWrite: false }));
    edge.renderOrder = fill.renderOrder = 7; m.add(edge, fill); battle.add(m); }
  return m;
}
const ptMine = () => regs.filter(r => r.side === 'U' && !r.gone && !r.ally && !r.struct && !r.routing);
function ptUnder(p) {   // your squad under the crosshair
  let best = null, bd = 3 + cam.dist * 0.035; for (const r of ptMine()) for (const q of r.alive) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = r; } } return best;
}
function ptOrder(p) {   // X: attack what's there, or go there (posts, walls and Warthogs still work)
  if (deploy || armedShip || patrolMode || armedDig || armedFollow || armedBoard || armed || (base && base.armed)) { tapWorld(p); return; }
  if (!sel.length) { say('Select a squad first (A)'); return; }
  const fr = ptUnder(p); if (fr && fr.key !== 'troop') moveSel(p.x, p.z); else tapWorld(p);
  ringFx(p.x, p.z, 2.6, 0.7, nearestSoldier(army.C.filter(q => visAt(q.x, q.z) && q.reg.spotU), p, 4) ? 0xff5a5a : 0x6bff9a);
}
function padTop(dt, gp, b, edge, ret) {
  if (!started || over || paused) { PT.a = PT.b = null; return; }
  if (edge(0)) PT.a = 0;
  if (PT.a !== null) {
    if (b(0)) { PT.a += dt; if (PT.a > 0.25 && ret && !deploy) {
        PT.r = Math.min(55, 5 + (PT.a - 0.25) * 24); const hit = ptMine().filter(r => r.alive.some(q => Math.hypot(q.x - ret.x, q.z - ret.z) < PT.r));
        if (hit.length !== sel.length || hit.some(r => !sel.includes(r))) select(hit); } }
    else { if (PT.a <= 0.25 && ret) { if (deploy || armedShip || patrolMode || armedDig || armedFollow || armedBoard || armed || (base && base.armed)) tapWorld(ret); else { const r = ptUnder(ret); select(r ? [r] : []); } } PT.a = null; }
  }
  if (edge(1)) PT.b = 0;
  if (PT.b !== null) {
    if (b(1)) { if (PT.b >= 0) { PT.b += dt; if (PT.b > 0.35) { stopSel(); say(sel.length ? 'Stopped' : 'Nothing selected'); PT.b = -1; } } }
    else { if (PT.b >= 0) { if (armedFollow || armedDig || armed || armedShip) { armedFollow = false; armedDig = 0; armed = false; armedShip = null; digA = null; $('hint').textContent = ''; refreshButtons(); } else select([]); } PT.b = null; }
  }
  if (edge(2) && ret) ptOrder(ret);
  if (edge(7)) { const rs = sel.filter(r => r.def.ab && r.abCd <= 0); if (rs.length) for (const r of rs) useAbility(r, ret); else say('No ability ready'); }
}
function padHud(gp) {   // a clean screen for the controller: what's selected, what's under the crosshair, and the buttons
  const top = !!gp && !VW.man && VW.v !== 'fp' && started && !over && !paused;
  if (document.body.classList) document.body.classList.toggle('padtop', top && !deploy && !base && !VW.allBtns);
  if (battle) {
    const ret = top ? ground(window.innerWidth / 2, window.innerHeight / 2) : null;
    if (top && ret && PT.a !== null && PT.a > 0.25 && !deploy) { const m = ptRing('ring', 0x3ee0c0); m.visible = true; m.position.set(ret.x, H(ret.x, ret.z) + 0.5, ret.z); m.scale.set(PT.r, 1, PT.r); } else if (PT.ring) PT.ring.visible = false;
    const h = ret ? ptUnder(ret) : null; if (h && PT.a === null) { const m = ptRing('hov', 0xffffff); m.visible = true; m.position.set(h.x, H(h.x, h.z) + 0.5, h.z); const r = 2 + Math.sqrt(h.alive.length) * 1.3; m.scale.set(r, 1, r); } else if (PT.hov) PT.hov.visible = false;
    PT.under = h;
  }
  let el = $('padbar');
  if (!el) { if (!top || !document.head) return; el = document.createElement('div'); el.id = 'padbar'; el.style.cssText = 'position:fixed;left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;gap:8px;pointer-events:none;z-index:6;font:600 13px system-ui;color:#fff';
    el.innerHTML = '<div id="padSel" style="background:#0a1220d9;border-radius:10px;padding:8px 12px"></div><div id="padKeys" style="background:#0a1220d9;border-radius:10px;padding:8px 12px;text-align:right"></div>'; document.body.appendChild(el); }
  el.style.display = top ? 'flex' : 'none'; if (!top) return;
  const names = [...new Set(sel.map(r => r.def.name))], n = sel.reduce((t, r) => t + r.alive.length, 0);
  const a = sel.length ? sel.length + (sel.length === 1 ? ' squad' : ' squads') + ' \u00b7 ' + n + (n === 1 ? ' soldier' : ' soldiers') + ' \u00b7 ' + names.slice(0, 2).join(', ') + (names.length > 2 ? '\u2026' : '') : 'Nothing selected';
  const k = deploy ? 'A pick / place \u00b7 X place' : 'A select (hold: sweep) \u00b7 X move / attack \u00b7 B clear (hold: stop)<br><span style="opacity:.7">LT orders \u00b7 RT ability \u00b7 LB RB squads \u00b7 Y spread \u00b7 Menu pause</span>';
  if (el._a !== a) $('padSel').textContent = el._a = a; if (el._k !== k) $('padKeys').innerHTML = el._k = k;
}
function padWheel(gp) {   // true while the wheel is open
  const lt = !!(gp && !VW.man && !paused && !over && gp.buttons[6] && gp.buttons[6].value > 0.4);
  if (lt) { if (!wheelOn) { wheelOn = true; wheelPick = -1; } const x = gp.axes[2], y = gp.axes[3]; if (Math.hypot(x, y) > 0.5) wheelPick = Math.round(Math.atan2(x, -y) / (Math.PI / 3) + 6) % 6; wheelShow(true); return true; }
  if (wheelOn) { wheelOn = false; wheelShow(false); if (gp && !VW.man && wheelPick >= 0 && !paused && !over) WHEEL[wheelPick][1](ground(window.innerWidth / 2, window.innerHeight / 2)); wheelPick = -1; }
  return false;
}
// ---------------------------------------------------------------- controller settings and leaning
const PCFG = { lookX: 1, lookY: 1, adsSens: 1, dzL: 0.18, dzR: 0.18, curve: 'standard', invert: false, swap: false, layout: 'siege', leanMode: 'hold' };
try { Object.assign(PCFG, JSON.parse(localStorage.getItem('zeta.pad')) || {}); } catch (e) {}
const PDEF = { lookX: 1, lookY: 1, adsSens: 1, dzL: 0.18, dzR: 0.18, curve: 'standard', invert: false, swap: false, layout: 'siege', leanMode: 'hold' };
const stepR = (a, b, d) => { const o = []; for (let v = a; v <= b + 1e-9; v += d) o.push(Math.round(v * 100) / 100); return o; };
const PROWS = [
  ['lookX', 'Look speed, side to side', stepR(0.4, 2.2, 0.1), v => Math.round(v * 100) + '%'],
  ['lookY', 'Look speed, up and down', stepR(0.4, 2.2, 0.1), v => Math.round(v * 100) + '%'],
  ['adsSens', 'Aim-down-sights speed', stepR(0.4, 1.8, 0.1), v => Math.round(v * 100) + '%'],
  ['dzL', 'Left stick dead zone', stepR(0.04, 0.34, 0.02), v => Math.round(v * 100) + '%'],
  ['dzR', 'Right stick dead zone', stepR(0.04, 0.34, 0.02), v => Math.round(v * 100) + '%'],
  ['curve', 'Stick response', ['standard', 'linear', 'fine'], v => ({ standard: 'Standard', linear: 'Linear (direct)', fine: 'Fine (soft centre)' })[v]],
  ['invert', 'Invert look up/down', [false, true], v => v ? 'On' : 'Off'],
  ['swap', 'Swap sticks', [false, true], v => v ? 'On' : 'Off'],
  ['layout', 'Button layout', ['siege', 'classic'], v => v === 'siege' ? 'Siege: LB / RB lean, LB+RB supply' : 'Classic: LB / R3 lean, RB supply'],
  ['leanMode', 'Lean', ['hold', 'toggle'], v => v === 'hold' ? 'Hold' : 'Tap to toggle']
];
function pcSave() { try { localStorage.setItem('zeta.pad', JSON.stringify(PCFG)); } catch (e) {} }
function stickZ(v, d) { const a = Math.abs(v || 0); return a <= d ? 0 : Math.sign(v) * Math.min(1, (a - d) / (1 - d)); }
const stickCurve = v => PCFG.curve === 'linear' ? v : PCFG.curve === 'fine' ? v * Math.abs(v) : v * (0.4 + 0.6 * Math.abs(v));
let PS = null;   // the settings panel, when open
function psStep(i, dir, wrap) {
  const [k, , vals] = PROWS[i]; let j = 0, best = 1e9;
  vals.forEach((v, n) => { const q = typeof v === 'number' ? Math.abs(v - PCFG[k]) : v === PCFG[k] ? 0 : 1; if (q < best) { best = q; j = n; } });
  j = wrap ? (j + dir + vals.length) % vals.length : clamp(j + dir, 0, vals.length - 1); PCFG[k] = vals[j]; VW.lnT = 0; pcSave(); psDraw();
}
function psDraw() {
  if (!PS) return; const el = PS.el, n = PROWS.length;
  el.innerHTML = '<div style="max-width:640px;margin:0 auto"><div style="font-weight:800;font-size:18px;letter-spacing:.08em;margin-bottom:8px">CONTROLLER SETTINGS</div>' +
    PROWS.map((r, i) => '<div data-r="' + i + '" style="display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:10px;border:2px solid ' + (i === PS.i ? '#4fd0ff' : 'transparent') + ';background:' + (i === PS.i ? '#16324a' : 'transparent') + '"><span style="flex:1">' + r[1] + '</span><button data-d="-1">&#8249;</button><span style="min-width:120px;max-width:200px;text-align:center;font-weight:700">' + r[3](PCFG[r[0]]) + '</span><button data-d="1">&#8250;</button></div>').join('') +
    '<div style="display:flex;gap:8px;margin-top:10px"><button data-reset="1" style="border-color:' + (PS.i === n ? '#4fd0ff' : '#2b3a5a') + '">Reset to defaults</button><button data-done="1" style="border-color:' + (PS.i === n + 1 ? '#4fd0ff' : '#2b3a5a') + '">Done</button></div>' +
    '<div style="opacity:.7;font-size:12px;margin-top:8px">D-pad or left stick: pick and change &middot; A: select &middot; B: close</div></div>';
  for (const b of el.querySelectorAll('button')) { b.style.cssText += ';font:inherit;color:#fff;background:#111a2b;border-width:2px;border-style:solid;border-radius:10px;min-width:46px;min-height:40px;padding:4px 12px'; if (!b.style.borderColor) b.style.borderColor = '#2b3a5a';
    b.onclick = () => { if (b.dataset.done) return psClose(); if (b.dataset.reset) { Object.assign(PCFG, PDEF); pcSave(); return psDraw(); } PS.i = +b.parentNode.dataset.r; psStep(PS.i, +b.dataset.d); }; }
}
function padSettings() {
  if (!document.body || !document.body.appendChild) return;
  let el = $('padset');
  if (!el) { el = document.createElement('div'); el.id = 'padset'; el.style.cssText = 'position:fixed;inset:0;z-index:9600;background:#070c16f5;color:#e6f4ff;font:15px system-ui,sans-serif;overflow:auto;padding:max(12px,env(safe-area-inset-top)) 14px 14px'; document.body.appendChild(el); }
  el.style.display = 'block'; PS = { el, i: 0, hold: {} }; psDraw();
}
function psClose() { if (PS) PS.el.style.display = 'none'; PS = null; VW.padHold = true; }
function psPad(gp, dt) {   // the panel is driven by the controller while it is open
  const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), n = PROWS.length;
  const rep = (name, on) => { const h = PS.hold; if (!on) { h[name] = undefined; return false; } if (h[name] === undefined) { h[name] = 0.35; return true; } h[name] -= dt; if (h[name] <= 0) { h[name] = 0.11; return true; } return false; };
  const edge = i => { const v = b(i), o = padPrev[i]; padPrev[i] = v; return v && !o; };
  const up = rep('u', b(12) || gp.axes[1] < -0.6), dn = rep('d', b(13) || gp.axes[1] > 0.6), lf = rep('l', b(14) || gp.axes[0] < -0.6), rt = rep('r', b(15) || gp.axes[0] > 0.6), a = edge(0), back = edge(1), start = edge(9);
  if (PS.hold.first === undefined) { PS.hold.first = 1; return; }   // the button that opened it does not also press something
  if (back || start) return psClose();
  if (up || dn) { PS.i = (PS.i + (dn ? 1 : -1) + n + 2) % (n + 2); psDraw(); const row = PS.el.querySelector && PS.el.querySelector('[data-r="' + PS.i + '"]'); if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' }); return; }
  if (PS.i < n) { if (lf) psStep(PS.i, -1); else if (rt) psStep(PS.i, 1); else if (a) psStep(PS.i, 1, true); return; }
  if (lf || rt) { PS.i = PS.i === n ? n + 1 : n; psDraw(); }
  else if (a) { if (PS.i === n) { Object.assign(PCFG, PDEF); pcSave(); psDraw(); } else psClose(); }
}
// which way you are leaning: -1 left, 0 upright, 1 right
function leanPress(side, on) {
  if (PCFG.leanMode === 'toggle') { if (on) VW.lnT = VW.lnT === side ? 0 : side; }
  else if (on) VW.lnT = side; else if (VW.lnT === side) VW.lnT = 0;
}
function leanOff(s, f) {   // how far your head and gun move sideways, stopping short of walls
  let d = (VW.ln || 0) * 0.62; const rx = -Math.cos(f), rz = Math.sin(f);
  if (MAP.boxes && d) for (let i = 0; i < 6; i++) { const x = s.x + rx * d * 1.25, z = s.z + rz * d * 1.25; if (!MAP.boxes.some(q => x > q[0] && x < q[1] && z > q[2] && z < q[3] && q[4] > 1.2)) break; d *= 0.6; }
  return [rx * d, rz * d];
}
function pollPad(dt) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null; for (const g of pads) if (g && g.connected) { gp = g; break; }
  $('reticle').style.display = VW.man ? 'block' : gp ? 'block' : 'none'; const gp0 = gp;
  if (document.body.classList) document.body.classList.toggle('padon', !!gp0 && !VW.allBtns);
  { let h = $('sndHint'); const need = !!gp0 && !SND.muted && (!SND.ctx || SND.ctx.state !== 'running');   // a controller alone cannot switch a browser's sound on
    if (need && !h && document.body.appendChild) { h = document.createElement('div'); h.id = 'sndHint'; h.textContent = 'Tap the screen once for sound'; h.style.cssText = 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:9700;pointer-events:none;background:#0b1a22ee;color:#fff;border:1px solid #3ec6ff;border-radius:8px;padding:6px 12px;font:13px system-ui,sans-serif'; document.body.appendChild(h); }
    if (h && h.style) h.style.display = need ? 'block' : 'none'; }
  let mx = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0), mz = (keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0);
  if (VW.man && !gp0) { VW.mv = [mx, -mz]; mx = 0; mz = 0; }
  if (PS) { VW.fire = false; VW.aimP = false; VW.spr = false; VW.lx = VW.ly = 0; VW.mv = [0, 0]; if (gp) psPad(gp, dt); return; }
  if (gp && paused) { const pmv = $('pmenu'); if (pmv && pmv.style.display === 'block') { const y = !!(gp.buttons[3] && gp.buttons[3].pressed); if (y && !padPrev[3]) { padPrev[3] = true; padSettings(); return; } } }
  if (keys['r']) cam.pitch = clamp(cam.pitch + 0.9 * dt, 0.25, 1.5); if (keys['f']) cam.pitch = clamp(cam.pitch - 0.9 * dt, 0.25, 1.5); if (keys['q']) cam.yaw += 1.4 * dt; if (keys['e']) cam.yaw -= 1.4 * dt;
  if (keys['t']) cam.pitch = clamp(cam.pitch - 0.8 * dt, 0.2, 1.4); if (keys['g']) cam.pitch = clamp(cam.pitch + 0.8 * dt, 0.2, 1.4);
  if (keys['='] || keys['+']) cam.dist = clamp(cam.dist - 50 * dt, 22, 130); if (keys['-']) cam.dist = clamp(cam.dist + 50 * dt, 22, 130);
  if (gp && VW.padHold) { if (gp.buttons.some(q => q && q.value > 0.3) || gp.axes.some(v => Math.abs(v) > 0.3)) gp = null; else VW.padHold = false; }   // let go first, so held sticks and triggers do not carry over
  const wheel = padWheel(gp);
  if (gp) {
    const L = PCFG.swap ? 2 : 0, R = PCFG.swap ? 0 : 2, lsx = stickZ(gp.axes[L], PCFG.dzL), lsy = stickZ(gp.axes[L + 1], PCFG.dzL), rsx = stickZ(gp.axes[R], PCFG.dzR), rsy = stickZ(gp.axes[R + 1], PCFG.dzR);
    if (VW.man) { VW.mv = [lsx, -lsy];
      const sk = Math.min(1, dt * 16); VW.lx = (VW.lx || 0) + (stickCurve(rsx) - (VW.lx || 0)) * sk; VW.ly = (VW.ly || 0) + (stickCurve(rsy) - (VW.ly || 0)) * sk;
      const sl = VW.slow || 1, p0 = VW.fpPit, am = 1 - (1 - 0.5 * PCFG.adsSens) * VW.ads; VW.hd -= VW.lx * 2.8 * PCFG.lookX * dt * am * sl; VW.fpPit = clamp(VW.fpPit - VW.ly * (PCFG.invert ? -1 : 1) * 1.7 * PCFG.lookY * dt * am * sl, -0.7, 0.7); if (VW.fpPit < p0) VW.kickAcc = Math.max(0, (VW.kickAcc || 0) - (p0 - VW.fpPit)); VW.fire = !!(gp.buttons[7] && gp.buttons[7].value > 0.3); }
    else { mx += stickZ(gp.axes[0], PCFG.dzL); mz += stickZ(gp.axes[1], PCFG.dzL);
    if (!wheel) { cam.yaw -= stickZ(gp.axes[2], PCFG.dzR) * 1.8 * dt; cam.dist = clamp(cam.dist + stickZ(gp.axes[3], PCFG.dzR) * 60 * dt, 22, 130); } }
    const b = i => gp.buttons[i] && gp.buttons[i].pressed;
    const edge = i => { const n = b(i), o = padPrev[i]; padPrev[i] = n; return n && !o; };
    if (edge(8)) cycleView(); VW.spr = VW.man && b(10) || !!keys['shift']; if (VW.man) { { const x = b(2); if (x && VW.xT === undefined) VW.xT = 0; if (x && VW.xT >= 0) { VW.xT += dt; if (VW.xT > 0.35) { swapWeapon(); VW.xT = -1; } } if (!x) { if (VW.xT >= 0) VW.rl = true; VW.xT = undefined; } } if (edge(3)) meleeStrike(); }
    const ret = VW.man ? aimPoint() : ground(window.innerWidth / 2, window.innerHeight / 2);
    if (!VW.man) padTop(dt, gp, b, edge, ret);
    if (VW.man && edge(0) && !boardPress()) { if (ret && !VW.man && (armedFollow || armedDig)) tapWorld(ret); else if (ret) { const en = nearestSoldier(army.C, ret, 5); if (en && sel.length) for (const r of sel) r.order = { type: 'attack', target: en.reg }; else if (sel.length) moveSel(ret.x, ret.z); } }
    if (!VW.man) {
    if (edge(3)) toggleForm(); }
    const U = regs.filter(r => r.side === 'U' && !r.gone && !r.routing);
    const cyc = dir => { if (!U.length) return; const i = sel.length ? U.indexOf(sel[0]) : -1; select([U[(i + dir + U.length) % U.length]]); };
    if (edge(9)) $('bPause').click();
    if (VW.man) {   // controlling your Spartan: D-pad commands your squads, bumpers call the ship
      VW.aimP = !!(gp.buttons[6] && gp.buttons[6].value > 0.3); stanceBtn(b(1));
      const siege = PCFG.layout === 'siege', lb = !!b(4), rb = !!b(5), r3 = !!b(11);
      if (rb && !VW.rbOn) VW.rbUsed = false;
      if (rb) { if (edge(14)) { cyclePick(-1); VW.rbUsed = true; } if (edge(15)) { cyclePick(1); VW.rbUsed = true; } if (edge(12)) { setRole('assault'); VW.rbUsed = true; } if (edge(13)) { setRole('defend'); VW.rbUsed = true; } }
      else { if (edge(12)) cmdSquads('attack'); if (edge(13)) cmdSquads('follow'); if (edge(14)) cmdSquads('hold'); if (edge(15)) cmdSquads('back'); }
      if (siege) {   // bumpers lean; both together call the supply drop
        if (lb && rb && !VW.both) { VW.both = true; VW.lnT = 0; }
        if (!VW.both) { if (lb !== !!VW.lbOn) leanPress(-1, lb); if (rb !== !!VW.rbOn) leanPress(1, rb); if (rb && VW.rbUsed) VW.lnT = 0; }
        if (VW.both && !lb && !rb) { if (!VW.rbUsed) shipCall('supply', ret); VW.both = false; }
        if (edge(11)) shipCall('pod', ret);
      } else {
        if (lb !== !!VW.lbOn) leanPress(-1, lb);
        if (tut) { if (edge(11)) shipCall('pod', ret); } else if (r3 !== !!VW.r3On) leanPress(1, r3);
        if (VW.rbOn && !rb && !VW.rbUsed) shipCall('supply', ret);
      }
      VW.lbOn = lb; VW.rbOn = rb; VW.r3On = r3; padPrev[4] = lb; padPrev[5] = rb;
    } else {
      if (edge(4)) cyc(-1); if (edge(5)) cyc(1);
      if (edge(14)) shipCall('strike', ret); if (edge(15)) shipCall('supply', ret); if (edge(10)) shipCall('pod', ret);
      if (edge(12)) { speed = SPEEDS[Math.min(3, SPEEDS.indexOf(speed) + 1)]; refreshButtons(); }
      if (edge(13)) { speed = SPEEDS[Math.max(0, SPEEDS.indexOf(speed) - 1)]; refreshButtons(); }
    }
  }
  if (mx || mz) moveCamInput(mx, mz, dt);
  padHud(gp0);
}

// ---------------------------------------------------------------- main loop
let last = performance.now();
const PERF = { acc: 0, n: 0, max: Math.min(window.devicePixelRatio || 1, 2), pr: Math.min(window.devicePixelRatio || 1, 2) };
function setPR(v) { PERF.pr = Math.max(0.75, Math.min(PERF.max, v)); renderer.setPixelRatio(PERF.pr); renderer.setSize(window.innerWidth, window.innerHeight, false); }
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(0.05, (now - last) / 1000); last = now;
  pollPad(rdt);
  if (cine) cineStep(rdt);
  if (deploy && (!started || over || document.body.classList.contains('hub'))) deployClear();
  if (started && !paused && !deploy && (!over || (cine && cine.k === 'end')) && !(cine && cine.k === 'open')) {
    const dt = rdt * speed * (cine && cine.k === 'end' ? 0.25 : 1), n = Math.max(1, Math.ceil(dt / 0.034));
    for (let i = 0; i < n; i++) step(dt / n);
  }
  viewStep(rdt); visuals(); updateCam(); fpTick(rdt); hudTick(rdt); atmoTick(paused && started && !deploy ? 0 : rdt);
  renderer.render(scene, camera); fpDraw();
  // adaptive resolution: drop render scale if frames run slow, raise it back when there is room
  PERF.acc += rdt; PERF.n++;
  if (PERF.acc >= 1.5) {
    const ms = PERF.acc / PERF.n * 1000; PERF.acc = 0; PERF.n = 0;
    if (ms > 26 && PERF.pr > 0.75) setPR(PERF.pr - 0.25); else if (ms < 17 && PERF.pr < PERF.max) setPR(PERF.pr + 0.25);
  }
}
function setWorld(h) {   // maps can be different sizes: nav grid, fog-of-war grid and limits follow
  HALF = h; NN = Math.ceil(HALF * 2 / NC); navI = new Uint8Array(NN * NN); navV = new Uint8Array(NN * NN); gS = new Float32Array(NN * NN); gF = new Int32Array(NN * NN); gSt = new Int32Array(NN * NN); gStamp = 0;
  VN = Math.round(HALF * 2 / 4); VC = HALF * 2 / VN; visNow = new Uint8Array(VN * VN); visExp = new Uint8Array(VN * VN); navReady = false;
}
let curMap = null;
function loadMap(id) {
  if (curMap === id) return; curMap = id; FLATC = null; FLATC2 = null; FLATX = []; MAP = MAPS[id]; setWorld(MAP.half || 150);
  const make = () => { if (terrainGroup) scene.remove(terrainGroup); OBS.length = 0; POSTS.length = 0; TREES = null; navReady = false; RIDGE.gaps = MAP.gaps.slice(); buildTerrain(); };
  setMood(MAP.theme || 'day'); buildGround(); make();
  if (MAP.theme) for (MAP.retry = 0; !mapOpen() && MAP.retry < 5;) { MAP.retry++; make(); }   // never hand over a map that walls troops off
  buildShroud();
}
loadMap('valley');
initBattle();
if (window.addEventListener) menuShow();
requestAnimationFrame(frame);
window.__game = { meleeStrike, boardPress, boardTarget, vw: VW, setView, cmdrSoldier, killC: () => { const s = cmdrSoldier(); if (s) { s.hp = 0; kill(s); } }, gal: { show: galShow, tick: galTick, draw: galDraw, st: () => gal, nodes: () => WN, tap: galClick }, ord: { move: (p, fv, am) => issueMove(p, fv, am), hold: ordHold, ret: ordRetreat, stop: ordStop, box: boxSelect, grp: cgrpTap, save: cgrpSave, q: v => { oq = v; }, fm: v => { ofm = v; }, mode: v => { omode = v; boxMode = v === 'box'; } }, sel: () => sel, camp: () => camp, setP: v => { campP = v; }, fleet: v => { fleetSkip = v === 'skip'; fleetRes = v === 'skip' ? null : v; }, SND: () => SND, barrier: (a, b, c, d) => makeBarrier(a, b, c, d), proj: (x, z) => { const v = new THREE.Vector3(x, H(x, z), z).project(camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, lineFree, findPath, get navI() { return navI; }, get navV() { return navV; }, buildNav, ghostAt: (x, z) => setGhost(x, z, true), placeP: () => placePreset(), saveLay: () => saveLayout(), wallCheck, nodes: () => NODES, aip: () => AIP, conMk: () => conMk, con: () => CON, ren: renderer, scn: scene, boardHog, unloadHog: h => unloadHog(h), credit: (r, v) => creditKill(r, v), projs: () => projs, hurt: (s, a) => hurt(s, a, 0, 0), abil: (r, pt) => useAbility(r, pt), projN: () => projs.length, tree: (sq, id) => buyTree(save.squads.find(q => q.id === sq), id), saveO: () => save, roster: () => renderRoster(), patrolBtn: () => patrolBtn(), patrolAdd: p => patrolAdd(p), pat: () => patrolMode, train: k => startTrain(k), panel: m => openPanel(m), pm: () => pmode, bupg: t => buyBupg(t), bpanel: b => openBldPanel(b), pbld: () => pbld, armb: t => { setArm(t); }, ghost: () => base.gp, hitw: (i, d) => hitWall(base.wall.secs[i], d), H: (x, z) => H(x, z), water: () => MAP.water, wall: () => base && base.wall, wmove: wallMove, LO: LO, board: (a, b) => startBoard(a, b), kill: s => kill(s), obs: () => OBS, cam, select: select, ship: () => ship, call: (n, p) => shipCall(n, p), step: dt => step(dt), regs: () => regs, army: () => army, start: () => { started = true; paused = false; }, over: () => over, sel: () => sel, tap: tapWorld, tut: () => tut, mis: () => mis, map: id => loadMap(id), cur: () => curMap, shroud: () => shroudMesh, bars: () => hbM, intro: () => intro, skip: () => { if (intro) introEnd(); }, nav: (a, b, c, d, v) => findPath(a, b, c, d, v), los: (a, b, c, d) => shotClear(a, b, c, d), pelican: () => buildPelican(), dig: (a, b) => startDig(a, b), posts: () => POSTS, tg: () => base && base.tg, wave: n => launchWave(n), phantom: () => buildPhantom(), air: () => covAir, base: () => base, mix: (x, z, g, e, n) => mixCov(x, z, g, e, n), mk: (k, x, z) => makeReg(k, x, z), simT: () => simT, build: (t, x, z, inst) => inst ? spawnBld(t, x, z, true) : placeBld(t, x, z), cantBuild: (t, x, z) => canBuild(t, x, z), mission: m => { LO.mission = m; }, launch: () => startMission() };
