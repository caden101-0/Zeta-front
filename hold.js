'use strict';
/* Zeta Front - the Tithe: the Covenant prison hauler that hangs over the stronghold, its gravity lift, and the pad underneath.
   Our own design: a hunched, plated thing with a hooked prow and holding pods in rows under its ribs. Nose on +x, about 125 long, built once and merged. */
const HOLD = (() => {
  let TX = null; const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function skin() {   // plates, seams, scratches, soot. Used as colour and as relief
    if (TX) return TX; const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = rnd(77); x.fillStyle = '#a4a2a8'; x.fillRect(0, 0, N, N);
    const cut = (X, Y, W, H, d) => { if (d > 0 && (W > 150 || H > 110 || r() < 0.55) && W > 50 && H > 34) { if (W > H * 1.3) { const q = Math.round(W * (0.3 + r() * 0.4)); cut(X, Y, q, H, d - 1); cut(X + q, Y, W - q, H, d - 1); } else { const q = Math.round(H * (0.3 + r() * 0.4)); cut(X, Y, W, q, d - 1); cut(X, Y + q, W, H - q, d - 1); } return; }
      const v = 128 + r() * 62 | 0; x.fillStyle = 'rgb(' + v + ',' + (v - 3) + ',' + (v + 3) + ')'; x.fillRect(X + 2, Y + 2, W - 4, H - 4); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X + 3, Y + 3, W - 6, 2); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X + 3, Y + H - 6, W - 6, 3); x.fillStyle = '#26242a'; x.fillRect(X, Y, W, 2); x.fillRect(X, Y, 2, H);
      if (r() < 0.3) { x.fillStyle = 'rgba(20,18,24,.55)'; for (let i = 0; i < 5; i++) x.fillRect(X + W * 0.2, Y + H * (0.22 + i * 0.12), W * 0.6, 3); } };
    cut(0, 0, N, N, 9);
    for (let i = 0; i < 46; i++) { const X = r() * N, Y = r() * N, R = 14 + r() * 60, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(10,8,10,.75)'); g.addColorStop(0.5, 'rgba(18,14,16,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X - R, Y - R, R * 2, R * 2); }
    for (let i = 0; i < 260; i++) { const X = r() * N, Y = r() * N, L = 8 + r() * 60, a = r() * 0.6 - 0.3; x.strokeStyle = r() < 0.5 ? 'rgba(225,220,230,.28)' : 'rgba(15,12,18,.4)'; x.lineWidth = 0.6 + r() * 1.4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); }
    for (let i = 0; i < 70; i++) { const X = r() * N, Y = r() * N, L = 30 + r() * 120, g = x.createLinearGradient(0, Y, 0, Y + L); g.addColorStop(0, 'rgba(52,30,22,.4)'); g.addColorStop(1, 'rgba(52,30,22,0)'); x.fillStyle = g; x.fillRect(X, Y, 3 + r() * 7, L); }
    TX = new THREE.CanvasTexture(c); TX.wrapS = TX.wrapT = THREE.RepeatWrapping; TX.anisotropy = 4; return TX;
  }
  class Bag {   // collects painted geometry
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
    geo(g, col, m, uk) { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m), C = new THREE.Color(col), K = g.attributes.color; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.u.push(U.getX(i) * uk, U.getY(i) * uk); const k = K ? K.getX(i) : 1; this.c.push(C.r * k, C.g * k, C.b * k); } g.dispose(); return this; }
    put(g, col, x, y, z, rx, ry, rz, uk) { return this.geo(g, col, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)).setPosition(x, y, z), uk || 0.3); }
    box(w, h, d, col, x, y, z, rx, ry, rz) { return this.put(new THREE.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz, Math.max(w, h, d) / 26); }
    rod(a, b, h, col, x, y, z, rx, ry, rz, n) { return this.put(new THREE.CylinderGeometry(a, b, h, n || 12), col, x, y, z, rx, ry, rz, 0.4); }
    mesh(m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return new THREE.Mesh(g, m); }
  }
  const ease = (a, b, t) => a + (b - a) * (t * t * (3 - 2 * t));
  // a skin stretched over cross-sections [x, half width, up, down, y]. a0..a1: how much of the way round (0 = right side, PI/2 = top)
  function loft(S, a0, a1, o) {
    o = o || {}; const nx = o.nx || 44, na = o.na || 30, P = [], U = [], I = [], C = [], r = rnd(o.s || 5), x0 = S[0][0], x1 = S[S.length - 1][0];
    for (let i = 0; i <= nx; i++) { const X = x0 + (x1 - x0) * i / nx; let k = 0; while (k < S.length - 2 && X > S[k + 1][0]) k++; const t = (X - S[k][0]) / (S[k + 1][0] - S[k][0]), q = [1, 2, 3, 4].map(j => ease(S[k][j], S[k + 1][j], t)); let run = 0, py = 0, pz = 0;
      for (let j = 0; j <= na; j++) { const a = a0 + (a1 - a0) * j / na, ca = Math.cos(a), sa = Math.sin(a), z = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72) * q[0], y = q[3] + (sa > 0 ? Math.pow(sa, 1.25) * q[1] : -Math.pow(-sa, 0.6) * q[2]); if (j) run += Math.hypot(y - py, z - pz); py = y; pz = z; P.push(X, y, z); U.push(X / 26, run / 26); const w = 0.8 + 0.2 * sa + r() * 0.05; C.push(w, w, w); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  const HULL = 0x5a5260, PLATE = 0x6e6472, DARK = 0x3a3540, BONE = 0x8a7c6e, ID = new THREE.Matrix4();
  const LX = 4;   // where the lift comes out of the belly
  // a cage: bars, a lamp, a light behind, and whoever is inside standing dark against it
  function cage(h, L, B, FG, x, y, z, r) {
    const R = 1.55, H = 4.2, PI = Math.PI; h.rod(0.2, 0.2, 1.6, DARK, x, y + 0.9, z, 0, 0, 0, 5); h.rod(0.7, R + 0.2, 0.7, BONE, x, y - 0.1, z, 0, 0, 0, 10); h.rod(R + 0.2, R - 0.2, 0.4, BONE, x, y - H - 0.4, z, 0, 0, 0, 10); h.rod(0.9, 0.2, 0.9, DARK, x, y - H - 1.0, z, 0, 0, 0, 8);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; h.rod(0.075, 0.075, H, HULL, x + Math.cos(a) * R, y - H / 2 - 0.3, z + Math.sin(a) * R, 0, 0, 0, 4); } h.put(new THREE.TorusGeometry(R + 0.02, 0.08, 5, 18), HULL, x, y - H * 0.72, z, Math.PI / 2);
    const full = r() < 0.7, c = full ? 0xff9a4a : 0x4a3a78; B.put(new THREE.CylinderGeometry(R - 0.1, R - 0.1, H - 0.3, 14, 1, true), c, x, y - H / 2 - 0.3, z); L.rod(0.5, 0.5, 0.1, full ? 0xffc080 : 0x5a4a90, x, y - 0.5, z, 0, 0, 0, 8); if (!full) return;
    const two = r() < 0.4; for (let n = 0; n < (two ? 2 : 1); n++) { const q = ['shake', 'sit', 'call', 'watch', 'still', 'shake', 'sit', 'watch', 'call', 'sit'][FG.length % 10]; FG.push({ c: [x, y - H - 0.2, z], do: q, a: r() * 6.28 + n * 3, ph: r() * 9, sk: r(), side: two ? (n ? 1 : -1) : 0 }); }
  }
  // the people in the cages. One small body, instanced; every frame each of them is posed from what he is doing and whether you are near
  const PART = ['body', 'arms', 'hips', 'head', 'hair', 'ual', 'uar', 'fal', 'far', 'tl', 'tr', 'sl', 'sr'];
  function bodyPart(k) {
    const g = new Bag(), PI = Math.PI, W = 0xffffff, lat = (P, sx, sz, c) => { const q = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), 12); q.scale(sx, 1, sz); g.put(q, c || W, 0, 0, 0); }, ball = (r, x, y, z, sx, sy, sz, c) => { const q = new THREE.SphereGeometry(r, 9, 7); q.scale(sx, sy, sz); g.put(q, c || W, x, y, z); }, tube = (a, b, h, x, y, z, c) => g.rod(a, b, h, c || W, x, y, z, 0, 0, 0, 8);
    if (k === 'body') { lat([[0.001, -0.33], [0.17, -0.32], [0.165, -0.2], [0.185, -0.02], [0.21, 0.12], [0.18, 0.22], [0.1, 0.27], [0.08, 0.275]], 1.04, 0.66); for (const s of [-1, 1]) g.box(0.055, 0.12, 0.15, W, s * 0.12, 0.27, 0, 0, 0, s * -0.35); ball(0.075, 0.06, 0.0, 0.112, 0.9, 1.2, 0.2, 0xc4b8aa); ball(0.05, -0.07, -0.17, 0.1, 1.1, 0.8, 0.2, 0xa89488); }
    else if (k === 'arms') { ball(0.2, 0, 0.2, -0.005, 1.0, 0.52, 0.58); for (const s of [-1, 1]) ball(0.085, s * 0.225, 0.2, 0, 1, 1, 1); tube(0.058, 0.075, 0.16, 0, 0.33, 0); }
    else if (k === 'hips') { lat([[0.001, 0.13], [0.168, 0.13], [0.18, 0], [0.17, -0.1], [0.05, -0.14]], 1.04, 0.72); lat([[0.176, 0.13], [0.184, 0.11], [0.176, 0.085]], 1.04, 0.74, 0x7a7a7a); }
    else if (k === 'head') { ball(0.115, 0, 0.02, 0, 0.92, 1.18, 1.02); ball(0.085, 0, -0.07, 0.022, 0.92, 0.85, 0.95); g.box(0.03, 0.055, 0.035, 0xe8e0e0, 0, -0.005, 0.12); for (const s of [-1, 1]) { ball(0.017, s * 0.042, 0.022, 0.104, 1.2, 0.8, 0.6, 0x2a2220); g.box(0.045, 0.011, 0.015, 0x3a2c26, s * 0.043, 0.05, 0.11, 0, 0, s * -0.22); ball(0.026, s * 0.107, 0, 0, 0.5, 1.2, 0.8); ball(0.024, s * 0.042, -0.002, 0.094, 1.2, 0.8, 0.5, 0x9a7a72); } g.box(0.055, 0.018, 0.012, 0x4a2a28, 0, -0.082, 0.1); }
    else if (k === 'hair') { const q = new THREE.SphereGeometry(0.123, 10, 6, 0, 6.284, 0, 1.55); q.scale(0.96, 1.16, 1.06); g.put(q, W, 0, 0.032, -0.012, -0.22); ball(0.09, 0, 0, -0.06, 1.1, 1.05, 0.8); ball(0.066, 0, -0.112, 0.045, 1.0, 0.55, 0.85, 0xd8d8d8); for (const s of [-1, 1]) ball(0.03, s * 0.075, -0.065, 0.03, 0.6, 1.5, 1); }
    else if (k[0] === 'u') tube(0.058, 0.046, 0.34, 0, -0.16, 0); else if (k[0] === 'f') { tube(0.047, 0.033, 0.28, 0, -0.14, 0); ball(0.047, 0, 0, 0, 1, 1, 1); ball(0.045, 0, -0.31, 0.004, 0.75, 1.25, 1); tube(0.041, 0.041, 0.035, 0, -0.25, 0, 0x8a4a44); }
    else if (k[0] === 't') { tube(0.098, 0.07, 0.46, 0, -0.22, 0); g.box(0.045, 0.13, 0.11, 0xd0d0d0, k === 'tl' ? 0.085 : -0.085, -0.24, 0); } else { tube(0.07, 0.058, 0.3, 0, -0.14, 0); ball(0.071, 0, 0, 0, 1, 1, 1); tube(0.063, 0.066, 0.17, 0, -0.33, 0, 0x4a4038); g.box(0.115, 0.085, 0.25, 0x4a4038, 0, -0.415, 0.045); g.box(0.125, 0.025, 0.265, 0x2a2420, 0, -0.455, 0.045); }
    return g.mesh(new THREE.MeshBasicMaterial()).geometry;
  }
  function people(L) {
    const n = L.length, G = new THREE.Group(), M = {}, mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1a120c }), C = new THREE.Color(), skin = [0xc89a78, 0x8a5a3e, 0xe0b494, 0x5e3c2a, 0xb07c58], hair = [0x1c1612, 0x3a2618, 0x6a5a4c, 0x8a8480]; for (const k of PART) { const m = M[k] = new THREE.InstancedMesh(bodyPart(k), mat, n); m.frustumCulled = false; L.forEach((p, i) => m.setColorAt(i, C.setHex(k === 'body' ? [0xb8b2a2, 0x8a857a, 0xa89e8c][i % 3] : /^(hips|t)/.test(k) ? 0x5a6246 : /^s/.test(k) ? 0x545c42 : k === 'hair' ? hair[p.sk * 17 % 4 | 0] : skin[p.sk * 5 | 0]))); G.add(m); }
    const R = new THREE.Matrix4(), A = new THREE.Matrix4(), T = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), J = (to, from, x, y, z, rx, ry, rz) => to.multiplyMatrices(from, A.makeRotationFromEuler(E.set(rx || 0, ry || 0, rz || 0)).setPosition(x, y, z)), root = new THREE.Matrix4(), spine = new THREE.Matrix4(), up = new THREE.Matrix4(), W = {}, put = (k, i, m) => M[k].setMatrixAt(i, m);
    // what a body does with itself: h hip height, b lean, tw twist, hx hy head, arms [shoulder swing, out, elbow], legs [hip, knee], r how far from the middle
    const POSE = {
      shake: (t, p, c) => { const w = Math.sin(t * 11 + p.ph) * (0.5 + 0.5 * Math.sin(t * 0.7 + p.ph)); return { h: 0.94, b: 0.16 + w * 0.12, hx: -0.15 - w * 0.1, hy: Math.sin(t * 0.8) * 0.3, L: [-1.12 + w * 0.2, 0.12, -0.72 - w * 0.35], R: [-1.12 + w * 0.2, 0.12, -0.72 - w * 0.35], l: [-0.1, 0.12], q: [0.28, 0.1], r: 0.95 + w * 0.05 }; },
      call: (t, p, c) => { const w = Math.sin(t * 4.2 + p.ph), y = Math.max(0, Math.sin(t * 1.1 + p.ph)); return { h: 0.94, b: 0.22, hx: -0.1 - y * 0.25, hy: 0, L: [-1.1, 0.15, -0.8], R: [-1.5 - 0.5 * y, 0.1 + w * 0.35 * y, -0.12 - 0.3 * (1 - y)], l: [-0.1, 0.12], q: [0.22, 0.12], r: 0.9 }; },
      sit: (t, p, c) => ({ h: 0.17, b: 0.28 + Math.sin(t * 0.9 + p.ph) * 0.05, hx: 0.75 - c * 1.1, hy: 0, L: [-0.95, 0.12, -0.75], R: [-0.95, 0.12, -0.75], l: [-2.15, 2.25], q: [-2.05, 2.2], r: -0.75 }),
      still: (t, p, c) => ({ h: 0.15, b: 0.12, lz: 0.5, hx: 0.85, hy: 0.2, hz: 0.5, L: [0.1, 0.35, -0.2], R: [-0.2, 0.5, -0.1], l: [-1.45, 0.1], q: [-1.6, 0.35], r: -0.8 }),
      watch: (t, p, c) => ({ h: 0.95, b: 0.04 + Math.sin(t * 1.2 + p.ph) * 0.015, hx: 0.12, hy: 0, L: [0.05 - c * 1.7, 0.1, -0.15 - c * 0.45], R: [0.05, 0.1, -0.15], l: [0, 0.05], q: [0.05, 0.05], r: 0.3 + c * 0.45 }) };
    const K = 1.3; let e = [0, 0, 0]; const v = new THREE.Vector3(), now = L.map(() => null);
    // me: where your eyes are, in the ship's own space. scare: something has just come loose
    G.userData.tick = (dt, t, me, scare) => {
      L.forEach((p, i) => {
        const dx = me ? me.x - p.c[0] : 0, dz = me ? me.z - p.c[2] : 0, dy = me ? me.y - p.c[1] : -40, fl = Math.hypot(dx, dz), near = me && Math.hypot(fl, dy) < 62; p.see = clamp((p.see || 0) + (near ? dt * (0.35 + p.sk) : -dt * 0.5), 0, 1); const c = p.see * p.see * (3 - 2 * p.see), want = p.do === 'still' ? p.a : near && (p.do !== 'sit' || p.see > 0.3) ? Math.atan2(dx, dz) : p.a + (p.do === 'watch' ? Math.sin(t * 0.13 + p.ph) * 0.9 : 0); if (p.yaw === undefined) p.yaw = p.a; let d = want - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += p.do === 'sit' ? 0 : d * Math.min(1, dt * 2.2); p.fl = p.do === 'still' ? 0 : clamp((p.fl || 0) + (scare ? dt * 5 : -dt * 0.6), 0, 1);
        const q = POSE[p.do](t, p, c), f = p.fl; if (!now[i]) now[i] = {}; const lk = p.do === 'still' ? 0 : c, hx = q.hx + lk * (near ? clamp(Math.atan2(-dy, fl) * 0.7, -0.2, 0.75) * (p.do === 'sit' ? 0.5 : 1) : 0) + f * 0.35, hy = p.do === 'sit' ? clamp(d, -1.2, 1.2) * c : q.hy * (1 - c);
        const sx = p.side * 0.38, off = q.r * (p.side && q.r > 0.4 ? 0.95 : 1), ya = p.yaw; root.compose(v.set(p.c[0] + Math.sin(ya) * off + Math.cos(ya) * sx, p.c[1] + (q.h - f * (q.h > 0.5 ? 0.2 : 0)) * K, p.c[2] + Math.cos(ya) * off - Math.sin(ya) * sx), new THREE.Quaternion().setFromEuler(E.set(0, ya, 0)), new THREE.Vector3(K, K, K));
        put('hips', i, root); J(spine, root, 0, 0.1, 0, q.b + f * 0.3, 0, q.lz || 0); J(T, spine, 0, 0.32, 0); put('body', i, T); put('arms', i, T); J(up, spine, 0, 0.78, 0.02, hx, hy, q.hz || 0); put('head', i, up); put('hair', i, up);
        for (const [s, ua, fa, a] of [[1, 'ual', 'fal', q.L], [-1, 'uar', 'far', q.R]]) { J(up, spine, s * 0.235, 0.53, 0, a[0] - f * 0.9, 0, s * a[1]); put(ua, i, up); J(T, up, 0, -0.32, 0, a[2] - f * 0.9, 0, 0); put(fa, i, T); }
        for (const [s, th, sh, a] of [[1, 'tl', 'sl', q.l], [-1, 'tr', 'sr', q.q]]) { J(up, root, s * 0.095, -0.06, 0, a[0] - (q.h > 0.5 ? f * 0.45 : 0), 0, 0); put(th, i, up); J(T, up, 0, -0.44, 0, a[1] + (q.h > 0.5 ? f * 0.8 : 0), 0, 0); put(sh, i, T); }
      }); for (const k in M) M[k].instanceMatrix.needsUpdate = true;
    };
    G.userData.tick(0.01, 0, null, false); return G;
  }
  // a drop pod: sealed, pointed, one red eye. About 5 long, hung by its tail with the point down
  let PG = null; function podGeo() {
    if (PG) return PG; const h = new Bag(), L = new Bag(), PI = Math.PI; h.rod(1.05, 1.3, 1.2, PLATE, 0, -0.9, 0, 0, 0, 0, 12); h.rod(1.3, 1.15, 1.6, HULL, 0, -2.3, 0, 0, 0, 0, 12); h.rod(1.15, 0.1, 2.2, DARK, 0, -4.2, 0, 0, 0, 0, 12); h.rod(1.36, 1.36, 0.18, BONE, 0, -1.55, 0, 0, 0, 0, 12); h.rod(1.22, 1.22, 0.16, BONE, 0, -3.05, 0, 0, 0, 0, 12);
    for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + 0.4; h.box(1.1, 1.9, 0.14, PLATE, Math.cos(a) * 1.35, -0.7, Math.sin(a) * 1.35, 0, -a, -0.35); L.box(0.1, 0.9, 0.2, 0xff3a2a, Math.cos(a + 0.785) * 1.27, -2.3, Math.sin(a + 0.785) * 1.27, 0, -a - 0.785, 0); }
    L.rod(1.0, 1.0, 0.1, 0xff4a30, 0, -0.26, 0, 0, 0, 0, 12); const m = new THREE.MeshBasicMaterial(); return PG = [h.mesh(m), L.mesh(m)];
  }
  function ship() {
    const G = new THREE.Group(), h = new Bag(), L = new Bag(), HL = new Bag(), B = new Bag(), FG = [], r = rnd(31), PI = Math.PI, pods = [];
    const S = [[-58, 9, 5, 5, 3], [-48, 17, 9, 8, 2], [-30, 23, 13, 9, 1], [-6, 25, 15, 8, 1], [18, 20, 13, 8, 1], [36, 12, 10, 7, 0], [50, 6, 6.5, 5, -3], [61, 1.6, 2.6, 2.2, -10]]; h.geo(loft(S, 0, PI * 2, { nx: 70, na: 40 }), DARK, ID, 1);
    // the back: great overlapping shells, each one lifting clear of the next at its tail
    [[-56, -30, 1.12], [-38, -10, 1.11], [-18, 10, 1.1], [2, 28, 1.1], [21, 44, 1.12], [38, 58, 1.16]].forEach(([a, b, k], n) => { const at = x => { let q = 0; while (q < S.length - 2 && x > S[q + 1][0]) q++; const t = (x - S[q][0]) / (S[q + 1][0] - S[q][0]); return [1, 2, 3, 4].map(j => ease(S[q][j], S[q + 1][j], t)); }, sec = [0, 0.12, 0.5, 1].map((t, i) => { const x = a + (b - a) * t, q = at(x), m = [k + 0.07, k + 0.06, k, 1.0][i]; return [x, q[0] * m, q[1] * m + [1.5, 1.2, 0.5, -0.4][i], 1, q[3]]; });
      for (const sd of [0, 1]) h.geo(loft(sec, sd ? PI * 0.53 : -0.02, sd ? PI * 1.02 : PI * 0.47, { nx: 14, na: 16, s: n * 7 + sd + 3 }), n % 2 ? PLATE : HULL, ID, 1);
      for (const sd of [-1, 1]) { const q = sec[0]; for (let i = 0; i < 9; i++) { const t0 = i / 9 * 1.45 + 0.03, t1 = (i + 1) / 9 * 1.45 + 0.03, f = t => [Math.pow(Math.cos(t), 0.72) * q[1] * sd, q[4] + Math.pow(Math.sin(t), 1.25) * q[2]], A = f(t0), B = f(t1), l = Math.hypot(A[0] - B[0], A[1] - B[1]); h.box(1.5, l * 1.05, 0.7, BONE, q[0] - 0.1, (A[1] + B[1]) / 2, (A[0] + B[0]) / 2, Math.atan2(B[0] - A[0], B[1] - A[1]), 0, 0); } } });
    for (let i = 0; i < 11; i++) { const x = -50 + i * 8.4, y = 9 + Math.sin((i + 1) / 12 * PI) * 9; h.box(5.4, 3 + Math.sin(i / 10 * PI) * 2.6, 0.9, DARK, x, y, 0, 0, 0, 0.36); }   // spines down the middle
    // the prow: a hooked beak with a slit of light behind it
    for (const s of [-1, 1]) { h.box(20, 1.5, 1.2, BONE, 50, -8, s * 5.2, 0, s * 0.27, -0.42); h.box(13, 3.4, 1, DARK, 45, -4, s * 8.2, 0, s * 0.42, -0.25); L.box(7, 0.4, 0.3, 0xff5a3a, 45.5, -1.6, s * 8.7, 0, s * 0.42, -0.25); }
    // the belly: a keel, ribs, and the pods. This is what it is for
    h.box(78, 3, 6, DARK, -8, -9, 0); for (const s of [-1, 1]) { h.box(80, 1.6, 1.6, BONE, -8, -9.6, s * 10); h.box(64, 1.2, 1.2, BONE, -8, -7.6, s * 18.5); }
    for (let i = 0; i < 13; i++) { const x = -46 + i * 6.4; if (Math.abs(x - LX) < 8) continue; const w = 0.75 + 0.25 * Math.sin((i + 1) / 14 * PI); for (const s of [-1, 1]) { h.box(1.3, 1.5, 12, HULL, x, -9.6, s * 6.5 * w); h.box(1.2, 1.4, 11, HULL, x, -7.7, s * 15.4 * w, s * -0.32); h.rod(0.12, 0.5, 5, BONE, x, -9.4, s * 21 * w, s * 0.5, 0, 0, 7);
        cage(h, L, B, FG, x + 3.1, -11.4, s * 6.6 * w, r); if (i % 2) cage(h, L, B, FG, x + 3.1, -11.2, s * 12.2 * w, r); pods.push([x + 3.1, -9.2, s * 18.4 * w]); h.rod(0.25, 0.25, 2.4, DARK, x + 3.1, -8.2, s * 18.4 * w, 0, 0, 0, 6); h.rod(1.3, 1.1, 0.5, BONE, x + 3.1, -9.2, s * 18.4 * w, 0, 0, 0, 10); } }
    // the throat of the lift
    h.rod(8.6, 7.2, 3.4, HULL, LX, -9.8, 0, 0, 0, 0, 28); h.rod(7.4, 7.9, 1, BONE, LX, -11.7, 0, 0, 0, 0, 28); L.rod(6.2, 6.2, 0.3, 0x9a74ff, LX, -12.2, 0, 0, 0, 0, 28); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.2; h.box(1.2, 5.2, 0.9, DARK, LX + Math.cos(a) * 7.6, -13, Math.sin(a) * 7.6, 0, -a, -0.35); L.box(0.14, 2.6, 0.24, 0xb48cff, LX + Math.cos(a) * 6.85, -13, Math.sin(a) * 6.85, 0, -a, -0.35); }
    // engines, heavy and half dead
    for (const [y, z, R] of [[4, 8, 3.2], [4, -8, 3.2], [-2, 13, 2.4], [-2, -13, 2.4]]) { h.rod(R * 1.25, R, 9, HULL, -54, y, z, 0, 0, PI / 2, 14); h.rod(R * 1.4, R * 1.4, 1.6, BONE, -57, y, z, 0, 0, PI / 2, 14); L.rod(R * 0.98, R * 0.98, 0.3, 0x7a3cff, -58.7, y, z, 0, 0, PI / 2, 14); h.rod(R * 0.5, R * 0.5, 1, DARK, -58.6, y, z, 0, 0, PI / 2, 10); }
    for (const s of [-1, 1]) { h.box(26, 1.6, 8, HULL, -34, 0, s * 25, s * -0.3, s * 0.16, 0); h.box(20, 1, 3, BONE, -36, -1.4, s * 29, s * -0.3, s * 0.16, 0); for (const x of [-22, 0, 20]) { const z = s * (x > 10 ? 19.5 : 24.5); h.put(new THREE.SphereGeometry(1.9, 12, 8), HULL, x, 0, z); h.rod(0.35, 0.5, 6, DARK, x + 1, -1.4, z + s * 2.6, s * 1.2, 0, -0.3, 8); L.put(new THREE.SphereGeometry(0.4, 8, 6), 0xb48cff, x + 1.8, -2.4, z + s * 5.2); } }
    for (const s of [-1, 1]) for (let i = 0; i < 34; i++) { const x = -44 + i * 2.5 + r(); if (r() < 0.45) L.box(0.9, 0.16, 0.12, r() < 0.12 ? 0xff5a3a : 0x9a7ad0, x, -2.4 - r() * 1.4, s * (24.9 - Math.pow(Math.abs(x + 8) / 34, 2.4) * 11)); }
    // where somebody hit it, once
    for (const [x, y, z, k] of [[-14, 9, 21, 1], [26, 9, 12.5, 0.8], [-40, 7, -17, 0.9]]) { for (let i = 0; i < 9; i++) h.box(2 + r() * 2.4, 0.3, 1 + r() * 1.6, 0x141216, x + (r() - 0.5) * 7 * k, y + (r() - 0.5) * 4, z + (r() - 0.3) * 1.6, r() * 3, r() * 3, r() * 3); HL.put(new THREE.SphereGeometry(1.3 * k, 8, 6), 0xff7a30, x, y, z); }
    const m = h.mesh(new THREE.MeshPhongMaterial({ map: skin(), bumpMap: skin(), bumpScale: 0.35, vertexColors: true, specular: 0x3a3442, shininess: 18, emissive: 0x0c0912, side: THREE.DoubleSide })), bm = new THREE.MeshBasicMaterial({ vertexColors: true }); G.add(m, L.mesh(bm), HL.mesh(bm), B.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending })));
    const men = people(FG); G.add(men);
    const [pg, pl] = podGeo(), D = [new THREE.InstancedMesh(pg.geometry, m.material, pods.length), new THREE.InstancedMesh(pl.geometry, bm, pods.length)], X = new THREE.Matrix4(), set = (i, k) => { X.makeScale(k, k, k).setPosition(pods[i][0], pods[i][1], pods[i][2]); for (const q of D) { q.setMatrixAt(i, X); q.instanceMatrix.needsUpdate = true; } }; pods.forEach((_, i) => set(i, 1)); for (const q of D) { q.frustumCulled = false; G.add(q); }
    G.userData = { men: men.userData.tick, who: FG, hull: m, pods, left: pods.map((_, i) => i), cut: i => set(i, 0.0001), skin: m.material, lit: bm, pod: () => { const q = new THREE.Group(); q.add(new THREE.Mesh(pg.geometry, m.material), new THREE.Mesh(pl.geometry, bm)); return q; } }; return G;
  }
  // the beam: two sleeves of slow rising light, motes, and a cold lamp
  const dot = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.4, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); };
  function beam(h) {
    const G = new THREE.Group(), u = { t: { value: 0 } }, sh = (R0, R1, a) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R0, R1, h, 40, 1, true), new THREE.ShaderMaterial({ uniforms: { t: u.t, a: { value: a } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q; varying float f; void main(){ q = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); f = abs(dot(n, normalize(p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float t, a; varying vec2 q; varying float f; void main(){ float s = .5 + .5 * sin(q.y * 46. - t * 2.4 + sin(q.x * 12.566) * 1.4), w = .5 + .5 * sin(q.x * 75.4 + sin(q.y * 9. - t) * 2.); float k = (.22 + .38 * s * s + .25 * w * w) * (.25 + f * .75) * (1. - .45 * q.y); gl_FragColor = vec4(mix(vec3(.36, .2, .9), vec3(.72, .6, 1.), s * f) * k * a, 1.); }' })); m.position.y = h / 2; G.add(m); };
    sh(6, 3.9, 0.46); sh(3.2, 2.2, 0.5); const n = 170, P = new Float32Array(n * 3), r = rnd(9); for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 3.4; P[i * 3] = Math.cos(a) * q; P[i * 3 + 1] = r() * h; P[i * 3 + 2] = Math.sin(a) * q; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.add(new THREE.Points(g, new THREE.PointsMaterial({ map: dot(), color: 0xc8b4ff, size: 0.2, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })));
    G.userData.tick = dt => { u.t.value += dt; for (let i = 0; i < n; i++) { P[i * 3 + 1] += dt * (3 + i % 5); if (P[i * 3 + 1] > h) P[i * 3 + 1] = 0; } g.attributes.position.needsUpdate = true; }; return G;
  }
  // the pad it comes down on: a stepped ring with claws round it
  function pad() {
    const G = new THREE.Group(), h = new Bag(), L = new Bag(), PI = Math.PI; h.rod(10.5, 11.2, 1.2, DARK, 0, -0.5, 0, 0, 0, 0, 40); h.rod(8.2, 8.5, 0.5, HULL, 0, -0.08, 0, 0, 0, 0, 40); h.rod(5.6, 5.6, 0.12, 0x1c1922, 0, 0.15, 0, 0, 0, 0, 40); L.put(new THREE.TorusGeometry(5.8, 0.1, 6, 48), 0xa88aff, 0, 0.2, 0, PI / 2); L.put(new THREE.TorusGeometry(9.5, 0.06, 6, 48), 0x7a4cd8, 0, 0.12, 0, PI / 2);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.52, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 5; k++) { const t = k / 4, R = 10.6 + Math.sin(t * PI) * 1.5 - t * 1.9; h.box(1.9 - t * 1.15, 2.1, 1.5 - t * 0.9, k % 2 ? HULL : PLATE, c * R, 0.9 + k * 1.72, s * R, 0, -a, [0.12, -0.12, 0.14, 0.42, 0.66][k]); } L.box(0.1, 3.4, 0.26, 0xa88aff, c * 10.9, 3.6, s * 10.9, 0, -a, 0.05); h.box(2.8, 0.7, 2.6, BONE, c * 10.9, 0.5, s * 10.9, 0, -a, 0); }
    G.add(h.mesh(new THREE.MeshPhongMaterial({ map: skin(), bumpMap: skin(), bumpScale: 0.12, vertexColors: true, specular: 0x2a2630, shininess: 20 })), L.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }))); return G;
  }
  return { ship, beam, pad, skin, Bag, loft, LX };
})();
