'use strict';
/* The Strays' own place: an old dairy farm south of Aszod that nobody came back for. A walk-around base like the others (town.js), with its own plan and nobody else in it.
   HOME.plan says how the land lies, HOME.build puts it up, HOME.live adds what can change (names, whose bed it is), HOME.seat says where everybody sits. */
const HOME = window.HOME = (() => {
  const FX = 0, FZ = -13.4, W = 11, Z0 = -22, Z1 = -6, EA = 5.2, RI = 10.2;   // the fire, and the barn: half its width, back, front, eaves, ridge
  const F = () => camp.st && camp.st.f || {}, seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - ax - dx * t, z - az - dz * t); }, rect = (x, z, x0, x1, z0, z1) => Math.max(x0 - x, x - x1, z0 - z, z - z1);
  const PEL = [21.5, 2], TRUCK = [-13.5, 4.5], GRV = [-23.5, 18], PLOT = [-24, 1.5];
  // how far from anything trodden, so the grass knows where to stop
  const off = (x, z) => Math.min(rect(x, z, -W - 0.5, W + 0.5, Z0 - 0.5, Z1 + 0.8), seg(x, z, 0, 34, 0, -4) - 2.3, seg(x, z, 0, 4, TRUCK[0], TRUCK[1]) - 1.9, seg(x, z, 0, 9, PEL[0], PEL[1]) - 1.6, Math.hypot(x - PEL[0], z - PEL[1]) - 7.5, rect(x, z, PLOT[0] - 4, PLOT[0] + 4, PLOT[1] - 4.5, PLOT[1] + 4.5), rect(x, z, -29, -18, -25, -13), Math.hypot(x - 15, z + 19) - 2.6, Math.hypot(x - 14.5, z - 17.5) - 5.2);
  function plan(M, L, q) {
    const { road, rr } = q; q.out(); road([[-150, 52], [0, 58], [150, 50]], 6, 'dirt');
    for (const [x, z, w, d, c] of [[-72, 4, 46, 44, 0], [68, 4, 42, 42, 0], [-76, -74, 56, 40, 1], [0, -78, 66, 50, 0], [76, -80, 54, 40, 2], [-74, 98, 52, 48, 0], [30, 98, 48, 44, 0], [-120, 10, 40, 60, 2], [116, 20, 40, 60, 0]]) L.fields.push({ x, z, w, d, k: c });
    q.add('mill', 58, 44, 7, 7, { g: 3 }); q.add('barn', -58, 40, 14, 9); q.add('cottage', 96, -34, 10, 8); L.orch = []; for (let x = -128; x < -92; x += 8) for (let z = 70; z < 112; z += 8) L.orch.push([x, z]);
    L.sc = { rocks: 8, trees: 90, bush: 90, tufts: 900, rub: 30 }; L.keepOut = (x, z) => Math.abs(x) < 34 && z > -34 && z < 34;
  }
  const paint = (k, w, h, f) => { const t = canvasTex(w, h, f); return new THREE.MeshLambertMaterial({ map: t }); };
  function map2(c, r) {   // the map on the planning table: fields, the river, and too many pins
    c.fillStyle = '#cdbf94'; c.fillRect(0, 0, 512, 320); const G = ['#a9b06c', '#c6b264', '#b7a86a', '#9aa566']; for (let i = 0; i < 34; i++) { c.fillStyle = G[i % 4]; c.save(); c.translate(r() * 512, r() * 320); c.rotate(r() * 0.6 - 0.3); c.fillRect(-34, -22, 40 + r() * 46, 26 + r() * 34); c.restore(); }
    c.strokeStyle = '#5f8aa0'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 210); c.bezierCurveTo(140, 150, 220, 290, 330, 210); c.bezierCurveTo(410, 150, 460, 190, 512, 130); c.stroke(); c.strokeStyle = '#7a5a3a'; c.lineWidth = 3; for (const p of [[0, 60, 260, 150, 512, 60], [250, 0, 260, 150, 200, 320], [260, 150, 380, 260, 512, 300]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); }
    c.strokeStyle = '#6a563a55'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * 86, 0); c.lineTo(i * 86, 320); c.stroke(); } for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * 80); c.lineTo(512, i * 80); c.stroke(); }
    c.strokeStyle = '#a8322a'; c.lineWidth = 5; for (const [x, y, q] of [[150, 96, 22], [368, 118, 26], [430, 238, 20]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(150, 96); c.lineTo(368, 118); c.lineTo(430, 238); c.stroke(); c.fillStyle = '#3a2c1c'; c.font = 'italic 700 19px Georgia,serif'; c.fillText('us', 246, 176); c.fillText('NOT this way', 66, 64); c.fillText('Doc says no', 372, 288);
  }
  const paw = (c, x, y, s) => { const P = (u, v, r) => { c.beginPath(); c.ellipse(x + u * s, y + v * s, r * s, r * 1.2 * s, 0, 0, 7); c.fill(); }; c.beginPath(); c.ellipse(x, y, 17 * s, 14 * s, 0, 0, 7); c.fill(); P(-22, -16, 6.5); P(-8, -26, 7); P(8, -26, 7); P(22, -16, 6.5); };
  const signT = (c, r) => { c.fillStyle = '#54635f'; c.fillRect(0, 0, 512, 144); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? '#4a5956' : '#5d6d68'; c.fillRect(i * 8, 0, 8, 144); } c.fillStyle = '#f0e6c8'; c.font = '900 88px Impact,"Arial Narrow",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(196, 76); c.rotate(-0.025); c.fillText('STRAYS', 0, 0); c.restore(); c.fillStyle = '#d8823a'; paw(c, 448, 86, 1.45); c.fillStyle = '#7a3a22cc'; for (let i = 0; i < 40; i++) c.fillRect((i * 67) % 512, (i * 31) % 144, 2 + i % 5, 5 + (i * 7) % 20); };

  function build(U) {
    const { T, B, C, lit, ball, bar, pic, crate, stack, drum, tree, plant, wire, lamp0, solid, decal, tr, V, W: WL, dish, pallet } = U, WD = 0x8a6236, WD2 = 0x7a5634, BM = 0x5a4028, MT = 0x7a8084, DK = 0x2a2d30, box2 = (x0, x1, z0, z1, h) => solid((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, h);
    const grp = (x, y, z, r) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r || 0; T.add(g); return g; }, P = (g, w, h, d, c, x, y, z, tx, r) => { const m = part(g, w, h, d, mat(c), x, y, z); if (tx) m.userData.tx = tx; if (r) m.rotation.set(...r); return m; }, R = (g, r0, r1, h, c, x, y, z, tx, r, n) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, n || 14), mat(c)); m.position.set(x, y, z); m.userData.tx = tx || 'metal'; if (r) m.rotation.set(...r); g.add(m); return m; };
    const BF = (x, y, z, w, h, d, c, ry, tx) => { const n = v => Math.max(1, Math.round(v / 1.1)), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, n(w), n(h), n(d)), mat(c)); m.position.set(x, y, z); m.userData.tx = tx; T.add(m); return m; };   // cut small, so lamplight lands on it (lights are worked out at the corners)
    // ---- the barn: board walls, a gable at each end, an iron roof you can see the underside of
    BF(0, -0.02, (Z0 + Z1) / 2, W * 2, 0.12, Z1 - Z0, 0x86643e, 0, 'wood'); for (let i = 0; i < 9; i++) decal((tr() - 0.5) * 18, Z0 + 2 + tr() * 12, 2 + tr() * 3, 2 + tr() * 2, 0xc9a94e, 0.35);
    const wall = (x0, x1, z0, z1, y0, y1) => { B((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.max(0.22, x1 - x0), y1 - y0, Math.max(0.22, z1 - z0), 0x8a3428, 0, 'wood'); if (y0 < 1) { B((x0 + x1) / 2, 0.22, (z0 + z1) / 2, Math.max(0.4, x1 - x0 + 0.1), 0.6, Math.max(0.4, z1 - z0 + 0.1), 0x8f8372, 0, 'stone'); box2(x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2, EA); } };
    wall(-W, W, Z0, Z0, -0.1, EA); wall(-W, -W, Z0, Z1, -0.1, EA); wall(W, W, Z0, Z1, -0.1, EA); wall(-W, -3.6, Z1, Z1, -0.1, EA); wall(3.6, W, Z1, Z1, -0.1, EA); wall(-3.6, 3.6, Z1, Z1, 4.1, EA);
    for (const z of [Z0, Z1]) { const sh = new THREE.Shape([[-W, EA], [W, EA], [0, RI]].map(q => new THREE.Vector2(q[0], q[1]))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }), mat(0x8a3428)); m.position.z = z - 0.11; m.userData.tx = 'wood'; T.add(m); } const sl = Math.atan2(RI - EA, W), SL = Math.hypot(RI - EA, W) + 0.9;
    for (const e of [-1, 1]) { const m = BF(e * (W / 2 + 0.3), (EA + RI) / 2 - 0.05, (Z0 + Z1) / 2, SL, 0.14, Z1 - Z0 + 1.5, 0x6f4a3c, 0, 'corr'); m.rotation.z = -e * sl; for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.22, q = B(e * W * u, RI - (RI - EA) * u + 0.17, Z0 + 2 + (i * 5 + (e > 0 ? 2 : 0)) % 13, 2.1, 0.06, 1.7, [0x6a7a7e, 0x9aa0a2, 0x7a5a48, 0x8a8f96][i], 0, 'corr'); q.rotation.z = -e * sl; } } B(0, RI + 0.1, (Z0 + Z1) / 2, 0.5, 0.16, Z1 - Z0 + 1.6, 0x6a4a3a, 0, 'corr');
    for (const [x, z] of [[-W, Z0], [W, Z0], [-W, Z1], [W, Z1], [-3.7, Z1], [3.7, Z1]]) B(x, EA / 2, z, 0.34, EA + 0.1, 0.34, 0xd8cdb4, 0, 'beam'); B(0, 4.12, Z1 + 0.02, 7.8, 0.3, 0.36, 0xd8cdb4, 0, 'beam'); B(0, EA, Z1 + 0.04, W * 2, 0.18, 0.3, 0xd8cdb4, 0, 'beam');
    for (const e of [-1, 1]) { const g = grp(e * 5.55, 0, Z1 + 0.32); P(g, 3.6, 3.9, 0.12, 0x6a4430, 0, 2.05, 0, 'wood'); for (const y of [0.25, 3.85]) P(g, 3.6, 0.2, 0.06, 0xd8cdb4, 0, y, 0.09, 'beam'); for (const x of [-1.7, 1.7]) P(g, 0.2, 3.8, 0.06, 0xd8cdb4, x, 2.05, 0.09, 'beam'); P(g, 0.18, 4.8, 0.05, 0xd8cdb4, 0, 2.05, 0.08, 'beam', [0, 0, 0.74]); } B(0, 4.45, Z1 + 0.36, 14.6, 0.08, 0.1, DK, 0, 'metal');   // the sliding doors, pushed back and left there
    { B(0, 7.5, Z1 + 0.16, 1.7, 1.9, 0.1, DK, 0, 'wood'); lit(0, 7.5, Z1 + 0.22, 1.1, 1.3, 0.04, 0xffd890); for (const e of [-1, 1]) B(e * 0.9, 7.5, Z1 + 0.22, 0.14, 2, 0.12, 0xd8cdb4, 0, 'beam'); bar(0, 9.3, Z1 - 0.4, 0, 9.3, Z1 + 1.7, 0.2, BM, 'beam'); bar(0, 9.2, Z1 + 1.5, 0, 8.3, Z1 + 1.5, 0.03, DK); lamp0(0, 7.5, Z1 + 0.6, 0xffc070, 5); const m = pic(5.4, 1.52, paint('s', 512, 144, signT), 0, 5.36, Z1 + 0.42, 0); B(0, 5.36, Z1 + 0.36, 5.6, 1.7, 0.06, 0x3a2a20, 0, 'beam'); for (const e of [-1, 1]) { bar(e * 2.2, 6.4, Z1 + 0.2, e * 2.2, 6.5, Z1 + 1.1, 0.05, DK); C(e * 2.2, 6.42, Z1 + 1.1, 0.24, 0.1, 0.2, DK, 12, 'metal'); lit(e * 2.2, 6.32, Z1 + 1.1, 0.2, 0.05, 0.2, 0xffe0a0); lamp0(e * 2.2, 6.2, Z1 + 1.1, 0xffc880, 3.4); } }
    // the inside was never painted: old grey boards, studs, light through the gaps
    const IN2 = 0xa88e6a, y1 = EA; BF(0, y1 / 2, Z0 + 0.17, W * 2 - 0.2, y1, 0.08, IN2, 0, 'wood'); for (const e of [-1, 1]) { BF(e * (W - 0.17), y1 / 2, (Z0 + Z1) / 2, 0.08, y1, Z1 - Z0 - 0.2, IN2, 0, 'wood'); BF(e * 7.3, y1 / 2, Z1 - 0.17, 7.3, y1, 0.08, IN2, 0, 'wood'); for (let z = Z0 + 2.6; z < Z1 - 1; z += 2.1) B(e * (W - 0.24), y1 / 2, z, 0.14, y1, 0.14, 0x5e4a34, 0, 'beam'); } B(0, 4.65, Z1 - 0.17, 7.4, 1.1, 0.08, IN2, 0, 'wood');
    for (const z of [Z0 + 0.15, Z1 - 0.15]) { const sh = new THREE.Shape([[-W + 0.3, EA - 0.05], [W - 0.3, EA - 0.05], [0, RI - 0.15]].map(q => new THREE.Vector2(q[0], q[1]))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), mat(IN2)); m.position.z = z - 0.02; m.userData.tx = 'wood'; T.add(m); }
    if (clockHour() > 6.5 && clockHour() < 18.5) for (let i = 0; i < 12; i++) lit(-9.6 + i * 1.75, 1.2 + (i * 7 % 5) * 0.3, Z0 + 0.22, 0.035, 1.3 + (i % 3) * 0.6, 0.02, 0xcfc8b0);
    // posts, ties and rafters
    for (const z of [-18.2, -14, -9.8]) { for (const e of [-1, 1]) { B(e * 5.8, EA / 2, z, 0.28, EA, 0.28, BM, 0, 'beam'); solid(e * 5.8, z, 0.26, 0.26, 1); bar(e * 5.8, 4.0, z, e * 4.5, 5.2, z, 0.14, BM, 'beam'); bar(e * 5.8, EA, z, 0, RI - 0.4, z, 0.16, BM, 'beam'); bar(e * 10.9, EA - 0.1, z, e * 5.8, EA + 2.3, z, 0.14, BM, 'beam'); } B(0, EA + 0.05, z, W * 2 - 0.2, 0.26, 0.24, BM, 0, 'beam'); bar(0, EA, z, 0, RI - 0.2, z, 0.18, BM, 'beam'); }
    // the hay loft along the back, and Cas's ladder
    B(0, 3.12, -20.1, W * 2 - 0.2, 0.14, 3.7, 0x7a6248, 0, 'wood'); B(0, 3.0, -18.28, W * 2 - 0.2, 0.24, 0.16, BM, 0, 'beam'); for (let x = -9.6; x <= 9.7; x += 1.2) if (Math.abs(x + 3.2) > 1) B(x, 3.6, -18.3, 0.08, 0.9, 0.08, BM, 0, 'beam'); for (const [a, b] of [[-10.8, -4.1], [-2.3, 10.8]]) B((a + b) / 2, 4.02, -18.3, b - a, 0.09, 0.1, BM, 0, 'beam'); const hay = (x, y, z, r) => { const g = grp(x, y, z, r); P(g, 1.15, 0.5, 0.6, 0xc9a94e, 0, 0.25, 0, 'hay'); for (const e of [-0.32, 0.32]) P(g, 0.02, 0.52, 0.62, 0x8a6a3a, e, 0.25, 0, 'grit'); };
    for (let i = 0; i < 15; i++) hay(2.4 + (i % 5) * 1.55, 3.2 + (i / 5 | 0) * 0.5, -21.2 + (i % 2) * 0.12, (i * 7 % 5 - 2) * 0.05); for (let i = 0; i < 4; i++) hay(-9.9 + i * 1.3, 3.2, -21.3, 0.04 * i); { const g = grp(-3.2, 0, -17.8); for (const e of [-0.3, 0.3]) P(g, 0.08, 4.5, 0.08, 0x9a7a50, e, 2.15, 0, 'beam', [-0.12, 0, 0]); for (let i = 0; i < 10; i++) P(g, 0.6, 0.05, 0.05, 0x9a7a50, 0, 0.35 + i * 0.4, 0.22 - i * 0.048, 'beam'); }
    P(grp(-7.4, 3.2, -19.6, 0.1), 0.9, 0.12, 2, 0x5a5a40, 0, 0.08, 0, 'cloth'); lit(-6.4, 3.36, -19.3, 0.09, 0.16, 0.09, 0xffc060); lamp0(-6.4, 3.5, -19.3, 0xffb050, 2); crate(-8.8, -19.4, 0.5, 1, 0.2, 3.2);
    // ---- the fire: half an oil drum with a grate, a pot over it, and everything that has ever been sat on
    { const g = grp(FX, 0, FZ); R(g, 1.15, 1.2, 0.1, 0x8f8372, 0, 0.06, 0, 'stone', null, 24); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; P(g, 0.36, 0.22, 0.24, i % 2 ? 0x8f8a7c : 0x7d786c, Math.sin(a) * 0.92, 0.2, Math.cos(a) * 0.92, 'stone', [0, a, 0]); } R(g, 0.5, 0.55, 0.5, 0x5a3422, 0, 0.36, 0, 'metal', null, 18); R(g, 0.47, 0.47, 0.04, 0x1a1612, 0, 0.6, 0, 'grit', null, 18); for (let i = 0; i < 4; i++) R(g, 0.055, 0.05, 0.8, 0x3a2a1c, Math.sin(i * 1.6) * 0.12, 0.7, Math.cos(i * 1.6) * 0.12, 'beam', [1.2, i * 1.6, 0], 8); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, x = Math.sin(a) * 0.95, z = Math.cos(a) * 0.95; bar(FX + x, 0.1, FZ + z, FX, 2.15, FZ, 0.05, DK); } bar(FX, 2.15, FZ, FX, 1.62, FZ, 0.02, DK); lamp0(FX, 0.8, FZ, 0xff9a4a, 8); lamp0(FX, 0.8, FZ + 0.1, 0xff8a3a, 5); R(g, 0.2, 0.26, 0.3, 0x2e3236, 0, 1.42, 0, 'metal', null, 18); solid(FX, FZ, 0.95, 0.95, 1); }
    { const m = BF(FX, 0.055, FZ, 6.6, 0.02, 4.8, 0x7a2f28, 0.12, 'cloth'); for (const e of [-1, 1]) B(FX + e * 0.25, 0.062, FZ + e * 1.9, 6.2, 0.02, 0.24, 0xd8b878, 0.12, 'cloth'); }
    { const g = grp(2.3, 0, -14.2, -1.9 + Math.PI * 0); P(g, 0.95, 0.24, 0.85, 0x6a4a34, 0, 0.32, 0, 'cloth'); P(g, 0.95, 0.85, 0.24, 0x74523a, 0, 0.75, -0.42, 'cloth', [-0.16, 0, 0]); for (const e of [-1, 1]) P(g, 0.2, 0.5, 0.9, 0x62442f, e * 0.55, 0.42, 0, 'cloth'); P(g, 0.6, 0.02, 0.5, 0xb8a070, 0.1, 0.46, 0.05, 'cloth', [0, 0.3, 0.05]); solid(2.45, -14.25, 0.7, 0.7, 1); }   // Roark's armchair, with the stuffing coming out
    { const g = grp(-0.7, 0, -16.0, 0.12); P(g, 2.5, 0.24, 0.8, 0x4a5a48, 0, 0.32, 0, 'cloth'); P(g, 2.5, 0.75, 0.22, 0x53644f, 0, 0.72, -0.4, 'cloth', [-0.14, 0, 0]); for (const e of [-1, 1]) P(g, 0.2, 0.46, 0.85, 0x43523f, e * 1.3, 0.4, 0, 'cloth'); for (const [x, c] of [[-0.7, 0xb0532e], [0.8, 0xc9a24a]]) P(g, 0.42, 0.4, 0.14, c, x, 0.62, -0.2, 'cloth', [-0.3, 0, x * 0.2]); solid(-0.7, -16.05, 1.4, 0.55, 1); }   // the sofa: more tape than sofa
    { const g = grp(-2.5, 0, -12.5, 2.0); P(g, 0.62, 0.2, 0.56, 0x33302c, 0, 0.3, 0, 'cloth'); P(g, 0.62, 0.66, 0.18, 0x3b3833, 0, 0.68, -0.27, 'cloth', [-0.22, 0, 0]); P(g, 0.3, 0.2, 0.13, 0x3b3833, 0, 1.1, -0.37, 'cloth', [-0.22, 0, 0]); for (const e of [-1, 1]) P(g, 0.05, 0.2, 0.5, DK, e * 0.24, 0.1, 0, 'metal'); solid(-2.5, -12.5, 0.4, 0.4, 1); }   // Cas's car seat
    crate(1.5, -11.6, 0.5, 0, 0.4); crate(2.9, -12.4, 0.44, 1, 1.2); { const g = grp(1.5, 0.47, -11.6); R(g, 0.045, 0.04, 0.1, 0xc8ccd0, 0.08, 0.05, 0.05); R(g, 0.045, 0.04, 0.1, 0x3a6a8a, -0.1, 0.05, -0.06); }
    crate(-2.75, -6.75, 0.5, 0, 0.35);   // where Cas sits, in the door, where he can see the road
    // ---- Theo's wall: every radio he has ever felt sorry for
    { const g = grp(-10.2, 0, -13.2, Math.PI / 2); P(g, 5.4, 0.08, 0.95, 0x8a6a48, 0, 0.82, 0, 'wood'); for (const x of [-2.5, -0.9, 0.9, 2.5]) P(g, 0.12, 0.8, 0.8, BM, x, 0.41, 0, 'beam'); const rad = (x, y, w, h, c, z) => { P(g, w, h, 0.4, c, x, y + h / 2, z || -0.18, 'metal'); P(g, w * 0.9, h * 0.84, 0.02, DK, x, y + h / 2, (z || -0.18) + 0.2, 'grit'); for (let i = 0; i < 4; i++) R(g, 0.028, 0.028, 0.03, 0xb8b4a8, x - w * 0.32 + i * w * 0.2, y + h * 0.28, (z || -0.18) + 0.225, 'metal', [Math.PI / 2, 0, 0], 10); part(g, w * 0.45, h * 0.24, 0.012, glow([0x7be3a0, 0xffb347, 0x6fc8ff][Math.abs(Math.round(x * 7 + y * 5)) % 3]), x + w * 0.12, y + h * 0.68, (z || -0.18) + 0.215); };
      [[-2.2, 0.62, 0.36, 0x4c5a48], [-1.5, 0.5, 0.3, 0x5a5f66], [-0.85, 0.52, 0.42, 0x3f4a55], [-0.1, 0.7, 0.34, 0x6a5a44], [0.7, 0.56, 0.46, 0x46525c], [1.45, 0.6, 0.32, 0x5a4a3a], [2.2, 0.62, 0.4, 0x4a5a58]].forEach(q => rad(q[0], 0.87, q[1], q[2], q[3])); [[-2.0, 0.6, 0.3, 0x5a5f66], [-1.0, 0.56, 0.28, 0x6a5a44], [-0.1, 0.5, 0.32, 0x4c5a48], [1.0, 0.72, 0.3, 0x3f4a55], [2.05, 0.5, 0.34, 0x46525c]].forEach(q => rad(q[0], 1.34, q[1], q[2], q[3], -0.24));
      for (let j = 0; j < 3; j++) { P(g, 5.2, 0.05, 0.24, BM, 0, 1.95 + j * 0.42, -0.5, 'beam'); for (let i = 0; i < 34; i++) if ((i * 7 + j * 5) % 11) P(g, 0.1, 0.24 + (i % 3) * 0.03, 0.17, [0xb0532e, 0x3f7f86, 0xc9a24a, 0x5a6a48, 0xd8cdb4, 0x7a3a6a, 0x40597a][(i * 5 + j * 3) % 7], -2.5 + i * 0.15, 2.1 + j * 0.42, -0.5, 'grit'); }   // the tapes: rain, kettles, doors
      for (let i = 0; i < 9; i++) bar(-10.8, 1.5 + (i % 3) * 0.3, -15.6 + i * 0.6, -10.8, 5, -14.8 + i * 0.3, 0.02, [DK, 0x7a2f28, 0x3f5a46][i % 3], 'grit'); P(g, 0.34, 0.02, 0.24, 0xeae4d2, 0.4, 0.875, 0.25, 'grit', [0, 0.2, 0]); { const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 16), mat(DK)); h.position.set(-0.5, 0.9, 0.24); h.rotation.x = Math.PI / 2; g.add(h); } part(g, 0.05, 0.05, 0.05, glow(0xff2a20), -0.95, 0.9, 0.3); R(g, 0.16, 0.05, 0.14, 0x3f5a46, 0.0, 1.9, 0.2); bar(-10.0, 1.98, -13.2, -10.9, 2.5, -13.2, 0.03, DK); lit(-10.0, 1.84, -13.2, 0.2, 0.04, 0.2, 0xffe0a0); lamp0(-9.9, 1.75, -13.2, 0xffd090, 3.4); solid(-10.2, -13.2, 0.55, 2.8, 1.2); const s = grp(-8.9, 0, -13.1); R(s, 0.2, 0.2, 0.06, 0x6b5038, 0, 0.45, 0, 'wood'); for (let i = 0; i < 3; i++) P(s, 0.05, 0.45, 0.05, BM, Math.sin(i * 2.1) * 0.13, 0.22, Math.cos(i * 2.1) * 0.13, 'beam'); }
    // the mast out through the roof, held up by hope
    C(-9.2, 9.6, -12, 0.07, 0.045, 7, MT, 8, 'metal'); for (let i = 0; i < 4; i++) B(-9.2, 11 + i * 0.5, -12, 1.8 - i * 0.3, 0.05, 0.05, MT, 0.4, 'metal'); lit(-9.2, 13.2, -12, 0.14, 0.14, 0.14, 0xff4a3a); V.lamps.push([-9.2, 13.2, -12, 0xff4a3a, 2, 1]); try { dish(-6.4, 7.6, -9, 0.9, 0.7, 0.1); } catch (e) { }
    // ---- Doc's corner: a loose box, scrubbed until it gave up
    { B(8.3, 1.0, -11.3, 5.2, 2, 0.12, 0xd8cdb4, 0, 'wood'); solid(8.3, -11.3, 2.6, 0.2, 1); B(8.3, 2.05, -11.3, 5.3, 0.12, 0.2, BM, 0, 'beam'); const g = grp(9.9, 0, -14.6, -Math.PI / 2); P(g, 1.2, 1.9, 0.5, 0xe8e4d8, 1.6, 0.95, 0, 'metal'); P(g, 0.36, 0.1, 0.02, 0xb03a2e, 1.6, 1.4, 0.26, 'grit'); P(g, 0.1, 0.36, 0.02, 0xb03a2e, 1.6, 1.4, 0.265, 'grit'); P(g, 0.02, 1.7, 0.02, 0x9aa0a4, 1.6, 0.9, 0.26); P(g, 2.2, 0.1, 0.95, 0xd8d4c4, -0.6, 0.72, 0.05, 'cloth'); P(g, 0.5, 0.12, 0.7, 0xf0ece0, -1.4, 0.82, 0.05, 'cloth'); for (const x of [-1.5, 0.3]) for (const z of [-0.3, 0.4]) R(g, 0.035, 0.035, 0.7, 0xb8bcbe, x, 0.35, z, 'metal', null, 8); solid(9.9, -14.6, 0.6, 2.3, 1.2);
      const t = grp(7.3, 0, -16.9, 0.2); P(t, 1.3, 0.07, 0.6, 0x8a6a48, 0, 0.78, 0, 'wood'); for (const x of [-0.55, 0.55]) P(t, 0.07, 0.78, 0.5, BM, x, 0.39, 0, 'beam'); P(t, 0.5, 0.03, 0.32, 0xb8bcbe, -0.3, 0.83, 0); for (let i = 0; i < 5; i++) P(t, 0.02, 0.02, 0.2, 0xe8ecee, -0.46 + i * 0.08, 0.855, 0); P(t, 0.18, 0.04, 0.25, 0x1c1a18, 0.32, 0.835, 0.05, 'cloth', [0, 0.3, 0]); for (let i = 0; i < 4; i++) R(t, 0.04, 0.04, 0.14 + (i % 2) * 0.05, [0x8a5a2a, 0x3a6a4a, 0xd8d4c4, 0x5a3a6a][i], 0.0 + i * 0.1, 0.9, -0.18, 'grit', null, 10); solid(7.3, -16.9, 0.7, 0.4, 1); lit(7.75, 0.98, -16.9, 0.1, 0.2, 0.1, 0xffc870); lamp0(7.75, 1.1, -16.9, 0xffc070, 3); bar(6.6, 2.1, -11.2, 6.6, 1.3, -11.05, 0.03, 0x6a3a22, 'grit'); const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 6, 18), mat(0x6a3a22)); h.position.set(6.6, 1.2, -11.1); T.add(h);   // the halter he never put away
      const sh = [0.0, 0.7, 1.4]; for (const u of sh) { const q = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 14, 4.4), mat(0x9aa0a4)); q.position.set(7.8 + u, 1.75, -11.22); q.rotation.z = 2.5; T.add(q); } }
    // ---- the table where you plan things that then go wrong
    { const x = 6.0, z = -8.4, g = grp(x, 0, z, 0.06); P(g, 3.0, 0.09, 1.6, 0x7a5634, 0, 0.88, 0, 'wood'); for (const e of [-1.2, 1.2]) { P(g, 0.1, 0.9, 0.1, BM, e, 0.44, 0.55, 'beam', [0.16, 0, 0]); P(g, 0.1, 0.9, 0.1, BM, e, 0.44, -0.55, 'beam', [-0.16, 0, 0]); } const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.42).rotateX(-Math.PI / 2), paint('m', 512, 320, map2)); m.position.set(-0.1, 0.94, 0); g.add(m); for (const [u, v, c] of [[-0.55, -0.28, 0xc0392b], [0.42, -0.18, 0xc0392b], [0.7, 0.34, 0xc0392b], [-0.02, 0.1, 0x3a8ad0], [0.1, 0.12, 0x3a8ad0]]) { R(g, 0.012, 0.012, 0.12, 0xc8ccd0, u, 1.0, v, 'metal', null, 6); const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mat(c)); b.position.set(u, 1.07, v); g.add(b); } R(g, 0.05, 0.045, 0.11, 0xd8d4c4, 1.25, 0.98, 0.4, 'grit'); R(g, 0.05, 0.045, 0.11, 0x3a6a8a, 1.3, 0.98, -0.45, 'grit'); P(g, 0.26, 0.03, 0.34, 0xeae4d2, -1.3, 0.94, -0.3, 'grit', [0, 0.4, 0]); solid(x, z, 1.55, 0.85, 1); bar(x, 5.1, z, x, 2.75, z, 0.02, DK); C(x, 2.7, z, 0.34, 0.08, 0.26, 0x3f5a46, 14, 'metal'); lit(x, 2.55, z, 0.26, 0.05, 0.26, 0xffe6b0); lamp0(x, 2.45, z, 0xffd090, 4.4); for (const [a, b] of [[4.4, -7.2], [7.7, -7.1]]) crate(a, b, 0.48, 0, a); }
    // the drum they play cards on
    { const g = grp(-6.2, 0, -8.6); R(g, 0.55, 0.55, 0.06, 0x6b5038, 0, 0.74, 0, 'wood', null, 20); R(g, 0.3, 0.3, 0.72, 0x40597a, 0, 0.37, 0, 'metal', null, 16); for (let i = 0; i < 9; i++) P(g, 0.07, 0.006, 0.1, i % 3 ? 0xf0ead8 : 0x8a2f28, -0.24 + (i % 5) * 0.11, 0.775, -0.16 + (i % 3) * 0.15, 'grit', [0, i * 1.1, 0]); solid(-6.2, -8.6, 0.6, 0.6, 1); crate(-7.3, -8.9, 0.46, 0, 0.3); crate(-5.3, -7.7, 0.46, 1, 1.1); crate(-6.5, -9.8, 0.46, 0, 0.1); }
    // ---- beds under the loft: one each, and one that was empty
    [[-9.6, 0x5a6a48], [-7.3, 0x7a3a30], [0.4, 0x4a5a6a], [2.7, 0x6a5a40], [5.0, 0x3f7f86]].forEach(([x, c], i) => { const g = grp(x, 0, -20.7); for (const u of [-0.45, 0.45]) for (const v of [-0.95, 0.95]) P(g, 0.07, v < 0 ? 0.95 : 0.6, 0.07, 0x4a5054, u, v < 0 ? 0.47 : 0.3, v, 'metal'); P(g, 0.95, 0.06, 1.95, 0x4a5054, 0, 0.34, 0, 'metal'); P(g, 0.9, 0.18, 1.9, 0xd8d4c4, 0, 0.45, 0, 'cloth'); P(g, 0.98, 0.1, 1.3, c, 0, 0.53, 0.32, 'cloth'); P(g, 0.6, 0.13, 0.34, 0xf0ece0, 0, 0.6, -0.72, 'cloth', [0.15, 0, 0]); solid(x, -20.7, 0.6, 1.1, 1); crate(x + 0.05, -19.2, 0.42, i % 2, 0.05 * i); }); for (const x of [-8.45, 1.55, 3.85]) { lit(x, 0.62, -21.4, 0.09, 0.16, 0.09, 0xffc060); B(x, 0.27, -21.4, 0.4, 0.54, 0.36, 0x6b5038, 0, 'wood'); } lamp0(1.55, 0.8, -21.2, 0xffb050, 2.4);
    // ---- a hook for everybody's coat, and the board with the names
    B(-10.82, 1.85, -8.4, 0.08, 0.3, 3.6, 0x9a7a50, 0, 'beam'); [0x5a6240, 0x6a4a34, 0x8a7a5a, 0x3f5a68].forEach((c, i) => { const z = -9.8 + i * 0.68; bar(-10.76, 1.78, z, -10.6, 1.82, z, 0.03, 0xb8a060); P(grp(-10.62, 0, z), 0.16, 1.05, 0.46, c, 0, 1.22, 0, 'cloth'); }); for (const z of [-9.7, -9.0, -8.3]) for (const e of [-0.12, 0.12]) B(-10.55, 0.18, z + e, 0.32, 0.3, 0.13, 0x3a2a20, 0, 'cloth');
    { const g = grp(10.8, 0, -7.6, -Math.PI / 2); for (let i = 0; i < 6; i++) P(g, 0.36, 1.5, 0.05, i % 2 ? 0x6b5038 : 0x8a6a48, -0.92 + i * 0.37, 1.75, 0, 'beam'); for (let i = 0; i < 12; i++) { const x = -0.8 + (i % 6) * 0.3, y = 2.2 - (i / 6 | 0) * 0.45; P(g, 0.006, 0.12, 0.004, 0x9a9a9a, x, y, 0.04); P(g, 0.05, 0.08, 0.008, 0xc8ccd0, x, y - 0.1, 0.045, 'metal', [0, 0, (i % 3 - 1) * 0.12]); } for (const [x, y, r] of [[-0.6, 1.28, 0.1], [0, 1.24, -0.08], [0.6, 1.3, 0.14]]) { P(g, 0.24, 0.3, 0.008, 0xeae4d2, x, y, 0.04, 'grit', [0, 0, r]); P(g, 0.19, 0.19, 0.009, 0x6a7a86, x, y + 0.03, 0.043, 'grit', [0, 0, r]); } P(g, 2.3, 0.06, 0.2, BM, 0, 0.98, 0.08, 'beam'); for (const x of [-0.8, 0.1, 0.85]) { R(g, 0.035, 0.04, 0.1, 0xd8cdb0, x, 1.06, 0.1, 'grit'); part(g, 0.02, 0.04, 0.02, glow(0xffc060), x, 1.13, 0.1); } lamp0(10.5, 1.2, -7.6, 0xffb050, 2.2); }
    for (const z of [-16.1, -11.9, -8]) wire(-W + 0.4, 4.7, z, W - 0.4, 4.7, z, 0.9, 1); pallet(9.7, -9.6, 0.1, 1);
    // ================ the yard
    decal(0, 14, 5.4, 38, 0x7a6248, 0.85); for (const e of [-1, 1]) decal(e * 1.1, 14, 0.8, 38, 0x5e4a34, 0.6); decal(-7, 4.4, 15, 4.4, 0x7a6248, 0.7); decal(0, -2.5, 15, 7, 0x7a6248, 0.8); decal(10, 5.5, 14, 3.8, 0x7a6248, 0.55); decal(PEL[0], PEL[1], 17, 17, 0x6a563e, 0.75);
    const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 2.7); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, y = H(x, z); B(x, y + 0.6, z, 0.16, 1.5, 0.16, 0x7a6248, tr() * 0.2, 'beam'); if (i && tr() < 0.94) for (const v of [0.5, 1.0]) { const px = x0 + (x1 - x0) * (i - 1) / n, pz = z0 + (z1 - z0) * (i - 1) / n; bar(px, H(px, pz) + v + (tr() - 0.5) * 0.08, pz, x, y + v + (tr() - 0.5) * 0.08, z, 0.09, 0x8a7250, 'beam'); } } };
    rail(-33.4, 29.8, -4.2, 29.8); rail(4.2, 29.8, 33.4, 29.8); for (const e of [-1, 1]) rail(e * 33.4, 29.8, e * 33.4, -31.6); rail(-33.4, -31.6, 33.4, -31.6);
    for (const e of [-1, 1]) { B(e * 3.8, 2.3, 29.8, 0.36, 4.9, 0.36, BM, 0, 'beam'); solid(e * 3.8, 29.8, 0.3, 0.3, 1); } B(0, 4.6, 29.8, 8.8, 0.32, 0.32, BM, 0, 'beam'); { const g = grp(0, 0, 29.8); P(g, 3.0, 0.9, 0.06, 0x3a2a20, 0, 3.75, 0, 'beam'); for (const e of [-1, 1]) P(g, 0.03, 0.4, 0.03, DK, e * 1.2, 4.35, 0); pic(2.8, 0.79, paint('g', 512, 144, signT), 0, 3.75, 29.84, 0); pic(2.8, 0.79, paint('g2', 512, 144, signT), 0, 3.75, 29.76, Math.PI); } { const g = grp(5.4, 0, 30.4, 0.3); P(g, 0.12, 1.1, 0.12, BM, 0, 0.5, 0, 'beam'); P(g, 0.26, 0.26, 0.46, 0x3f6a8a, 0, 1.2, 0); P(g, 0.02, 0.2, 0.05, 0xb03a2e, 0.15, 1.4, -0.1); }   // a letterbox. Theo insisted
    // the house. It burned before anybody here got to it
    { const x = -23.5, z = -19, S = (u, v, w, h, d) => B(x + u, h / 2 - 0.1, z + v, w, h, d, 0x8f8372, 0, 'stone'); for (const [u, v, w, h, d] of [[-4.8, 0, 0.5, 2.6, 9], [-1.6, -4.4, 6.6, 3.2, 0.5], [3.4, -4.4, 2.6, 1.3, 0.5], [4.7, -1.6, 0.5, 1.9, 5.8], [4.7, 3, 0.5, 0.9, 3], [-3.2, 4.4, 3.4, 1.5, 0.5], [2.4, 4.4, 4, 0.8, 0.5]]) { S(u, v, w, h, d); solid(x + u, z + v, w / 2 + 0.15, d / 2 + 0.15, h); } for (let i = 0; i < 26; i++) { const a = tr() * 6.28, q = tr() * 4; B(x + Math.cos(a) * q, 0.1, z + Math.sin(a) * q, 0.3 + tr() * 0.4, 0.3, 0.3 + tr() * 0.3, tr() < 0.5 ? 0x8f8372 : 0x4a403a, tr() * 3, 'stone'); } B(x - 3.4, 3.6, z - 4, 1.4, 7.4, 1.1, 0x8a5a46, 0, 'brick'); B(x - 3.4, 7.4, z - 4, 1.7, 0.3, 1.4, 0x8f8372, 0, 'conc'); for (const [a, b, c, d, e, f] of [[-4, 0.2, 3, 3.4, 2.6, -3], [-2, 0.2, -3, 1, 3, 3.6], [0.5, 0.2, 2.6, 4.4, 1.9, -2.6], [-4.6, 2.6, -2, 2.4, 0.3, 1.4]]) bar(x + a, b, z + c, x + d, e, z + f, 0.26, 0x241c18, 'beam'); decal(x, z, 9.5, 9, 0x2a2420, 0.7); }
    // silo, woodpile, pump, washing
    C(15.2, 5, -19, 2.3, 2.3, 11, 0xb8bcbe, 22, 'metal'); ball(15.2, 10.4, -19, 2.35, 0x8a9094, 'metal', 1); for (let y = 1.5; y < 10; y += 1.7) C(15.2, y, -19, 2.36, 2.36, 0.14, MT, 22, 'metal'); solid(15.2, -19, 2.4, 2.4, 11); for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - (j % 2); i++) { const m = C(-12.0, 0.2 + j * 0.3, -18.6 + i * 0.34 + (j % 2) * 0.17, 0.16, 0.16, 1.0, i % 3 ? 0x8a6a48 : 0x7a5c3e, 9, 'beam'); m.rotation.z = Math.PI / 2; } solid(-12, -17.2, 0.7, 1.7, 1); B(-14, 0.4, -13.4, 0.6, 0.8, 0.6, 0x7a5c3e, 0.3, 'beam'); bar(-14, 0.8, -13.4, -13.6, 1.5, -13.3, 0.05, 0x9a7a50, 'beam'); B(-13.98, 0.86, -13.4, 0.1, 0.16, 0.28, 0x9aa0a4, 0.4, 'metal');
    { const g = grp(7.6, 0, 1.4); P(g, 2.2, 0.5, 0.9, 0x8f8372, 0, 0.22, 0.9, 'stone'); P(g, 1.9, 0.04, 0.6, 0x35506a, 0, 0.46, 0.9, 'metal'); R(g, 0.13, 0.1, 1.5, 0x3f5a46, 0, 0.75, 0); R(g, 0.05, 0.05, 0.5, 0x3f5a46, 0, 1.2, 0.25, 'metal', [Math.PI / 2, 0, 0]); bar(7.6, 1.5, 1.4, 7.6, 1.15, 0.6, 0.05, 0x3f5a46); solid(7.6, 2.1, 1.2, 1, 1); }
    { const z = -1.6; for (const x of [13.4, 19.6]) { B(x, 1.1, z, 0.12, 2.3, 0.12, BM, 0, 'beam'); B(x, 2.15, z, 0.1, 0.1, 1, BM, 0, 'beam'); } for (const v of [-0.35, 0.35]) wire(13.4, 2.18, z + v, 19.6, 2.18, z + v, 0.14); [[14.2, 0x5a6240, 0.62, 0.75], [15.0, 0xd8d4c4, 0.62, 0.75], [15.9, 0x7a2f28, 0.24, 1.1], [16.6, 0x3f5a68, 0.62, 0.75], [17.5, 0xe8e2d0, 1.1, 0.9], [18.7, 0x8a7a5a, 0.42, 0.9]].forEach(([x, c, w, h], i) => { const m = B(x, 2.08 - h / 2, z + (i % 2 ? 0.35 : -0.35), w, h, 0.03, c, 0, 'cloth'); m.rotation.x = 0.06 * (i % 3 - 1); }); }
    // the vegetable patch, and a scarecrow in a dead Elite's helmet
    { const [x, z] = PLOT; B(x, -0.02, z, 7.4, 0.16, 8.6, 0x5a4430, 0, 'dirt'); for (let r = 0; r < 5; r++) { B(x - 2.9 + r * 1.45, 0.08, z, 0.7, 0.14, 8, 0x4a3626, 0, 'dirt'); for (let i = 0; i < 9; i++) plant(r === 2 ? 'corn' : r % 2 ? 'crop' : 'leafB', x - 2.9 + r * 1.45, 0.12, z - 3.6 + i * 0.9, r === 2 ? 0.95 : 0.42, r % 2 ? 0x7ab04a : 0x5a8a3c, r === 2 ? 1.4 : 1.4, r === 2 ? 1.9 : 1.1, 5); } const g = grp(x + 0.7, 0, z + 0.4, 0.5); P(g, 0.1, 2.3, 0.1, BM, 0, 1.1, 0, 'beam'); P(g, 1.7, 0.09, 0.09, BM, 0, 1.62, 0, 'beam'); P(g, 0.62, 0.8, 0.3, 0x5a6240, 0, 1.35, 0, 'cloth'); for (const e of [-1, 1]) { P(g, 0.6, 0.24, 0.22, 0x5a6240, e * 0.55, 1.6, 0, 'cloth', [0, 0, -e * 0.12]); P(g, 0.12, 0.2, 0.1, 0xc9a94e, e * 0.9, 1.5, 0, 'hay'); } const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), mat(0x3a4a8a)); b.position.set(0, 2.15, 0.02); b.scale.set(0.9, 0.95, 1.35); b.userData.tx = 'metal'; g.add(b); P(g, 0.08, 0.34, 0.4, 0x2c3a70, 0, 2.38, -0.1, 'metal', [-0.5, 0, 0]); for (const e of [-1, 1]) P(g, 0.05, 0.1, 0.26, 0x2c3a70, e * 0.12, 1.98, 0.28, 'metal', [0.3, 0, 0]); part(g, 0.24, 0.03, 0.03, glow(0x7fd8ff), 0, 2.18, 0.33); solid(x + 0.7, z + 0.4, 0.3, 0.3, 1); }
    // Cas's wall: six bottles, most of them alive
    { const z = 24.5; B(18, 0.45, z, 6, 0.9, 0.5, 0x8f8372, 0, 'stone'); solid(18, z, 3.1, 0.4, 1); for (let i = 0; i < 7; i++) if (i !== 3) C(15.6 + i * 0.8, 1.04, z, 0.055, 0.03, 0.28, [0x3a6a4a, 0x8a4a2a, 0x4a6a9a][i % 3], 10, 'grit'); for (let i = 0; i < 9; i++) B(15 + tr() * 6, 0.03, z - 1 + tr() * 0.8, 0.09, 0.03, 0.06, 0x3a6a4a, tr() * 3, 'grit'); }
    tree(GRV[0] - 4.6, GRV[1] - 2.6, 1.3); solid(GRV[0], GRV[1] - 0.1, 2.2, 0.35, 1);
    // what they drive
    try { const h = (BUILD.lorry || BUILD.hog)(); for (const k of ['driver', 'gunner', 'muzzle']) if (h.rig[k]) h.rig[k].visible = false; if (h.rig.crew) h.rig.crew.forEach(q => { q.visible = false; }); joinVeh(h); h.g.position.set(TRUCK[0], 0, TRUCK[1]); h.g.rotation.y = 0.95; shade(h.g, true); V.G.add(h.g); V.truck = h.g; solid(TRUCK[0], TRUCK[1], 2.7, 2.3, 2); } catch (e) { oops(e); }
    try { const p = buildPelican(); p.scale.setScalar(0.78); p.position.set(PEL[0], 2.25, PEL[1]); p.rotation.y = 2.75; if (p.userData.pel) { p.userData.pel.hold = 0; for (const q of p.userData.pel.f) q.visible = false; } p.traverse(q => { if (q.isMesh && !q.material.transparent) q.castShadow = q.receiveShadow = true; }); V.G.add(p); V.pel = p; solid(PEL[0], PEL[1], 4.2, 6.6, 3); } catch (e) { oops(e); }
    stack(12.6, 8.6, 0.3); drum(14.6, 9.9, 0x8a3428); drum(15.3, 9.8, 0x3f5a46); solid(15, 9.9, 0.8, 0.5, 1); for (const [x, z, s] of [[29, 26, 1.1], [29, -26, 1.2], [-30, 9, 0.9], [27, 13.6, 0.8], [-16, 26, 0.9]]) tree(x, z, s); for (const [x, z] of [[-29, -4], [-30, 24], [30, 20], [10, 25], [-9, 26], [31, -14], [24, -22], [-13, -26], [4, -27]]) { plant('leafA', x, 0, z, 0.9, 0x9aa04a, 1.9, 1.4, 9); plant('dry', x + 1, 0, z + 0.7, 0.8, 0xc8b080, 1.6, 1.2, 7); }
    for (const [x, z] of [[-4.6, 13], [4.6, 3], [-4.6, 24]]) { C(x, 1.7, z, 0.08, 0.06, 3.5, BM, 8, 'beam'); bar(x, 3.2, z, x - Math.sign(x) * 0.6, 3.35, z, 0.05, DK); lit(x - Math.sign(x) * 0.6, 3.1, z, 0.16, 0.26, 0.16, 0xffd890); lamp0(x - Math.sign(x) * 0.6, 3.05, z, 0xffc070, 4.6); solid(x, z, 0.15, 0.15, 1); }
  }
  // a roof's shadow swallows lamplight here, so stepping inside warms the light everywhere instead. relight() may change the light under us, so notice that
  let LB = null; const WARM = new THREE.Color(0xffc48a), WG = new THREE.Color(0x8a5a34);
  function tick(dt) {
    if (!HUB.tw) return; if (!LB || Math.abs(hemi.intensity - LB.last) > 1e-6) LB = { i: hemi.intensity, c: hemi.color.clone(), g: hemi.groundColor.clone(), k: LB ? LB.k : 0, last: 0 };
    const c = HUB.cam.position, d = Math.max(rect(HUB.x, HUB.z, -W, W, Z0, Z1), rect(c.x, c.z, -W, W, Z0, Z1) * 0.6), want = clamp(1 - d / 2.5, 0, 1), h = clockHour(), nt = clamp((Math.abs(h - 12.3) - 5) / 1.5, 0, 1); LB.k += (want - LB.k) * Math.min(1, dt * 4);
    if (HV.hens.length) henTick(dt); if (HV.key) { HV.key.rotation.y += dt * 0.7; HV.key.position.y = 0.2 + 0.015 * Math.sin(HUB.t * 2.2); } if (DEP) depart1(dt);
    const f = 1 + 0.035 * Math.sin(HUB.t * 7) * Math.sin(HUB.t * 3.1), I = nt ? lerp(0.95, 0.82, nt) : 0.95; hemi.color.copy(LB.c).lerp(WARM, LB.k * (0.45 + 0.4 * nt)); hemi.groundColor.copy(LB.g).lerp(WG, LB.k * 0.7); hemi.intensity = LB.last = lerp(LB.i, I * f, LB.k);
  }
  const quit = () => { DEP = null; HV = { S: null, hens: [], key: null }; if (camp.st && camp.st.f) delete camp.st.f.at_home; if (LB) { hemi.intensity = LB.i; hemi.color.copy(LB.c); hemi.groundColor.copy(LB.g); LB = null; } };
  // ---- what can change from one visit to the next
  const HK = [['ROARK', '#c84a3a'], ['DOC', '#e8e2cc'], ['CAS', '#d8b04a'], ['THEO', '#5ab0c8']];
  function label(S, t, col, w, h, x, y, z, ry, bg) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ transparent: !bg, map: canvasTex(256, Math.round(256 * h / w), c => { const W2 = 256, H2 = Math.round(256 * h / w); c.clearRect(0, 0, W2, H2); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + Math.min(H2 * 0.8, 330 / Math.max(3, t.length)) + 'px "Comic Sans MS","Marker Felt",system-ui,sans-serif'; [...t].forEach((q, i) => { c.fillStyle = Array.isArray(col) ? col[i % col.length] : col; c.save(); c.translate(W2 * (i + 0.5) / t.length * 0.86 + W2 * 0.07, H2 * 0.52 + (i % 2 ? 3 : -3)); c.rotate((i % 3 - 1) * 0.07); c.fillText(q, 0, 0); c.restore(); }); }) })); m.position.set(x, y, z); m.rotation.y = ry; S.add(m); }
  function live(S) {
    const nt = clockHour() < 6.5 || clockHour() > 18.2; for (const [x, y, z, c, i, d] of [[0, 2.6, -13, 0xffa860, nt ? 0.8 : 0.4, 17], [6.2, 2.9, -9.6, 0xffd090, nt ? 0.35 : 0.2, 11], [-8.2, 2.7, -12.6, 0xffc890, nt ? 0.35 : 0.2, 11]]) { const l = new THREE.PointLight(c, i, d, 1.4); l.position.set(x, y, z); S.add(l); }
    const st = camp.st || {}, nm = (st.nm || 'you').toUpperCase(), tag = (...a) => label(S, ...a); HV = { S, hens: [], key: null };
    HK.concat([[nm, ['#e85a4a', '#f0c040', '#6ac070', '#5ab0e0', '#c080e0']]]).forEach(([t, c], i) => tag(t, c, 0.6, 0.17, -10.77, 2.1, -9.8 + i * 0.68, Math.PI / 2, '#6a4c30'));   // Theo does the letters. Yours are in every colour he had
    [['ROARK', -9.6], ['CAS', -7.3], [nm, 0.4], ['THEO', 2.7], ['DOC', 5.0]].forEach(([t, x]) => tag(t, '#e8e2cc', 0.7, 0.2, x, 1.35, -21.86, 0, '#2c3a34'));
    if (st.f) try { things(S); } catch (e) { oops(e); }
  }
  // ---- things that turn up as the story goes on. Each one is there because of something you did
  function things(S) {
    const f = F(), T = new THREE.Group(), st = camp.st || {}, BM = 0x5a4028, P = (g, w, h, d, c, x, y, z, tx, r) => { const m = part(g, w, h, d, mat(c), x, y, z); if (tx) m.userData.tx = tx; if (r) m.rotation.set(...r); return m; }, R = (g, r0, r1, h, c, x, y, z, tx, r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 14), mat(c)); m.position.set(x, y, z); m.userData.tx = tx || 'metal'; if (r) m.rotation.set(...r); g.add(m); return m; }, grp = (x, y, z, r) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r || 0; T.add(g); return g; };
    const crate = (x, z, s, r, y) => { const g = grp(x, y || 0, z, r); P(g, s, s * 0.9, s, 0x7a5c3c, 0, s * 0.45, 0, 'wood'); for (const e of [-1, 1]) for (const v of [0.08, 0.82]) P(g, s * 1.04, 0.07, 0.04, BM, 0, s * v, e * s * 0.5, 'beam'); };
    if (f.dog) { P(grp(-1.75, 0, -14.6, 0.4), 1.05, 0.1, 0.8, 0x8a6a50, 0, 0.12, 0, 'cloth'); R(grp(-2.5, 0, -14.9), 0.13, 0.15, 0.08, 0x8a959c, 0, 0.1, 0); }   // the dog's bed. It used to be somebody's good jacket
    if (f.home_in) graves(T);
    if (f.b_farm) { const g = grp(0.1, 0, -9.5, 0.3); crate(4.9, -4.9, 0.7, 0.2); crate(5.75, -4.8, 0.62, -0.15); for (let i = 0; i < 6; i++) { R(T, 0.09, 0.09, 0.16, [0xb0402a, 0xd8a62c, 0x6a8a3a][i % 3], 4.72 + (i % 3) * 0.19, 0.72, -5.05 + (i / 3 | 0) * 0.2, 'grit'); } T.remove(g); const c = grp(14.6, 0, 14.4, -0.5); P(c, 2.2, 1.1, 1.3, 0x8a6a48, 0, 0.95, 0, 'wood'); for (const e of [-1, 1]) { P(c, 2.5, 0.06, 0.95, 0x7a3a2a, 0, 1.68, e * 0.38, 'corr', [e * 0.6, 0, 0]); for (const u of [-1, 1]) P(c, 0.1, 0.5, 0.1, BM, u * 1.0, 0.25, e * 0.55, 'beam'); } P(c, 0.4, 0.45, 0.04, 0x1a1410, 0.5, 0.75, 0.66); P(c, 0.42, 0.04, 1.2, 0x7a5c3c, 0.5, 0.24, 1.1, 'beam', [0.42, 0, 0]); HUB.walls.push([13.3, 15.9, 13.4, 15.4]); }   // jars from the people at Harmony Farms, and a hen house
    if (f.b_relay) { const g = grp(-10.35, 0, -16.7, Math.PI / 2); P(g, 1.0, 1.55, 0.6, 0x4a5648, 0, 0.78, 0, 'metal'); P(g, 0.86, 1.3, 0.02, 0x23282b, 0, 0.82, 0.305, 'grit'); for (let i = 0; i < 3; i++) part(g, 0.6, 0.12, 0.015, glow([0xffb347, 0x7be3a0, 0x6fc8ff][i]), 0, 1.28 - i * 0.24, 0.32); for (let i = 0; i < 5; i++) R(g, 0.045, 0.045, 0.04, 0xc8c4b4, -0.3 + i * 0.15, 0.42, 0.325, 'metal', [Math.PI / 2, 0, 0]); label(S, 'GERALD', '#2a2420', 0.5, 0.12, -10.03, 1.5, -16.7, Math.PI / 2, '#d8cdb0'); HUB.walls.push([-10.9, -9.8, -17.3, -16.1]); }   // the big one. Theo doesn't have favourites
    if (f.b_tea) { const g = grp(7.55, 0.82, -16.75, 0.4); R(g, 0.07, 0.05, 0.07, 0xf0ece0, 0, 0.035, 0.05, 'grit'); R(g, 0.1, 0.1, 0.012, 0xf0ece0, 0, 0.006, 0.05, 'grit'); R(g, 0.07, 0.07, 0.13, 0x2f5a48, -0.22, 0.065, 0, 'metal'); }   // the major's tea. Doc keeps the tin where he can see it
    if (f.key1 || f.b_key) { const g = grp(5.35, 0.93, -8.05, 0.5); P(g, 0.3, 0.05, 0.3, 0x4a3a2a, 0, 0.02, 0, 'cloth'); const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), glow(0xc07aff)); m.position.y = 0.2; m.scale.set(0.8, 1.5, 0.8); HV.key = m; g.updateMatrixWorld(); const k = new THREE.Group(); k.position.copy(g.position); k.add(m); S.add(k); }   // it hums. Nobody eats at this table any more
    if (f.roark_dead) { const g = grp(2.3, 0, -14.2, -1.9); P(g, 0.5, 0.05, 0.36, 0xb03a2e, 0.05, 0.49, 0.05, 'cloth', [0, 0.3, 0.05]); P(g, 0.2, 0.05, 0.62, 0xb03a2e, -0.5, 0.7, 0.05, 'cloth'); R(g, 0.045, 0.05, 0.12, 0xd8cdb0, 0.62, 0.74, 0.1, 'grit'); part(g, 0.025, 0.05, 0.025, glow(0xffc060), 0.62, 0.83, 0.1); }   // nobody sits here
    else if (f.roark_hurt) { const g = grp(3.1, 0, -14.9, 0.5); for (const e of [-0.12, 0.12]) { P(g, 0.05, 1.25, 0.05, 0x9a7a50, e, 0.62, -0.1, 'beam', [-0.14, 0, 0]); } P(g, 0.32, 0.06, 0.08, 0x6a4a34, 0, 1.24, -0.19, 'cloth'); P(g, 0.26, 0.04, 0.05, 0x9a7a50, 0, 0.72, -0.12, 'beam'); }
    if (f.b_docks) for (let i = 0; i < 14; i++) P(T, 0.16, 0.2, 0.006, i % 3 ? 0xeae2cc : 0xc8d4d8, -6.5 + (i % 7) * 0.24, 1.75 + (i / 7 | 0) * 0.28, Z1 - 0.23, 'grit', [0, 0, ((i * 5) % 7 - 3) * 0.05]);   // thank-you drawings from the boats
    if (f.j_watch) { R(T, 0.055, 0.05, 0.12, 0x3a6a8a, -6.55, 0.83, -8.35, 'grit'); } if (f.j_convoy) { crate(9.6, 6.6, 0.9, 0.2); crate(10.7, 6.9, 0.8, -0.3); crate(10.1, 6.7, 0.7, 0.5, 0.82); HUB.walls.push([9, 11.3, 6, 7.5]); }
    if (f.eli_in || f.b_brother) { const g = grp(7.4, 0, -20.7); for (const u of [-0.45, 0.45]) for (const v of [-0.95, 0.95]) P(g, 0.07, v < 0 ? 0.95 : 0.6, 0.07, 0x4a5054, u, v < 0 ? 0.47 : 0.3, v, 'metal'); P(g, 0.95, 0.06, 1.95, 0x4a5054, 0, 0.34, 0, 'metal'); P(g, 0.9, 0.18, 1.9, 0xd8d4c4, 0, 0.45, 0, 'cloth'); P(g, 0.98, 0.1, 1.3, 0xd8b04a, 0, 0.53, 0.32, 'cloth'); P(g, 0.6, 0.13, 0.34, 0xf0ece0, 0, 0.6, -0.72, 'cloth'); HUB.walls.push([6.8, 8, -21.8, -19.6]); }
    try { mergeStatic(T, new Set(), 1e6); } catch (e) { } S.add(T); if (f.b_farm) hens(S);
  }
  function graves(T) {   // three helmets under a tree: the squad you came in with
    const [x, z] = GRV, P = (g, w, h, d, c, X, y, Z, tx, r) => { const m = part(g, w, h, d, mat(c), X, y, Z); m.userData.tx = tx; if (r) m.rotation.set(...r); return m; };
    [['TULL', -1.7], ['JUKE', 0], ['OAKES', 1.7]].forEach(([n, u], i) => { const g = new THREE.Group(); g.position.set(x + u, 0, z + (i % 2) * 0.12); g.rotation.y = Math.PI + (i - 1) * 0.06; T.add(g); P(g, 0.8, 0.14, 1.6, 0x6a5236, 0, 0, -0.9, 'dirt'); P(g, 0.13, 1.15, 0.09, 0x9a7a50, 0, 0.55, 0, 'beam'); P(g, 0.72, 0.13, 0.09, 0x9a7a50, 0, 0.84, 0, 'beam'); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 9, 0, 6.2832, 0, 1.75), mat(0x5f6a48)); hl.position.set(0, 1.1, 0); hl.scale.set(1, 0.95, 1.2); hl.rotation.x = 0.12; hl.userData.tx = 'metal'; g.add(hl); P(g, 0.28, 0.03, 0.12, 0x525c3e, 0, 1.09, 0.22, 'metal', [0.25, 0, 0]); for (const [a, c] of [[-0.18, 0xf0e8d0], [0, 0xe8a0a0], [0.17, 0xe8c060]]) { P(g, 0.02, 0.16, 0.02, 0x5a7a3a, a, 0.12, 0.2, 'grit'); P(g, 0.08, 0.05, 0.08, c, a, 0.21, 0.2, 'grit'); }
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.13), paint('gr' + n, 160, 34, c => { c.fillStyle = '#a08258'; c.fillRect(0, 0, 160, 34); c.fillStyle = '#2a1c12'; c.font = '700 27px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 80, 18); })); m.userData.keep = 1; const s = Math.sin(g.rotation.y), k = Math.cos(g.rotation.y); m.position.set(g.position.x + s * 0.06, 0.84, g.position.z + k * 0.06); m.rotation.y = g.rotation.y; HV.S.add(m); });
  }
  let HV = { S: null, hens: [], key: null };
  function hens(S) {   // five of them, a present from Harmony Farms. Doc knows their names
    HV.hens = [0xe8e0cc, 0xa85a2c, 0x3a2e28, 0xc88a4a, 0xe8e0cc].map((c, i) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 9), mat(c)); b.scale.set(0.85, 0.95, 1.25); b.position.y = 0.26; g.add(b); const tl = part(g, 0.05, 0.2, 0.16, mat(c), 0, 0.38, -0.2); tl.rotation.x = -0.5; for (const e of [-1, 1]) { part(g, 0.03, 0.14, 0.24, mat(c), e * 0.135, 0.27, -0.02); part(g, 0.018, 0.14, 0.018, mat(0xd89a3a), e * 0.05, 0.07, 0); part(g, 0.05, 0.012, 0.08, mat(0xd89a3a), e * 0.05, 0.008, 0.02); } const h = new THREE.Group(); h.position.set(0, 0.36, 0.13); g.add(h); part(h, 0.07, 0.17, 0.07, mat(c), 0, 0.06, 0); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.062, 9, 7), mat(c)); hd.position.set(0, 0.16, 0.02); h.add(hd); part(h, 0.02, 0.05, 0.08, mat(0xc0302a), 0, 0.225, 0.015); part(h, 0.024, 0.02, 0.05, mat(0xe0a83a), 0, 0.155, 0.09); part(h, 0.02, 0.04, 0.02, mat(0xc0302a), 0, 0.115, 0.07); for (const e of [-1, 1]) part(h, 0.01, 0.014, 0.014, mat(0x14100c), e * 0.055, 0.17, 0.045); g.traverse(q => { if (q.isMesh) q.castShadow = true; }); const o = { g, h, x: 12.5 + i * 0.9, z: 16.5 + (i * 7 % 4), a: i * 1.7, t: i * 0.8, go: 0, v: 0, i }; S.add(g); return o; });
  }
  function henTick(dt) {
    const free = (x, z) => x > 6 && x < 27 && z > 10.5 && z < 24 && !HUB.walls.some(w => x > w[0] && x < w[1] && z > w[2] && z < w[3]);
    for (const h of HV.hens) { const dx = h.x - HUB.x, dz = h.z - HUB.z, d = Math.hypot(dx, dz); h.t -= dt; if (d < 2.2) { h.a += Math.atan2(Math.sin(Math.atan2(dx, dz) - h.a), Math.cos(Math.atan2(dx, dz) - h.a)) * Math.min(1, dt * 9); h.go = 2.6; h.t = 0.5; } else if (h.t <= 0) { h.go = h.go ? 0 : 0.45 + Math.random() * 0.4; h.t = h.go ? 0.6 + Math.random() * 1.6 : 1 + Math.random() * 3.5; if (h.go) h.a += (Math.random() - 0.5) * 2.4; }
      h.v += (h.go - h.v) * Math.min(1, dt * 8); const x = h.x + Math.sin(h.a) * h.v * dt, z = h.z + Math.cos(h.a) * h.v * dt; if (free(x, z)) { h.x = x; h.z = z; } else { h.a += 1.7; } h.g.position.set(h.x, h.v > 0.05 ? Math.abs(Math.sin(HUB.t * 14 + h.i)) * 0.02 : 0, h.z); h.g.rotation.y = h.a; const pk = !h.go && Math.sin(HUB.t * 1.3 + h.i * 2) > 0.2; h.h.rotation.x += ((pk ? 1.7 + 0.3 * Math.sin(HUB.t * 11 + h.i) : h.v > 0.05 ? 0.15 * Math.sin(HUB.t * 14 + h.i) : 0) - h.h.rotation.x) * Math.min(1, dt * 9); h.h.position.y = pk ? 0.31 : 0.36; }
  }
  // where they are. When there is something to talk about they come to the fire
  const SEATS = { roark: [2.15, -0.8, { sit: 0.46, a: -1.95 }], theo: [-8.75, 0.3, { sit: 0.46, a: -1.571 }], doc: [8.1, -1.6, { idle: 'listen', a: 1.9 }], cas: [-2.75, 6.6, { sit: 0.5, a: 0.35 }], sael: [4.6, 1.9, { idle: 'listen' }], eli: [-3.4, -2.2, {}] }, FIRE = { roark: SEATS.roark, theo: [-0.25, -2.45, { sit: 0.46, a: 0.12 }], doc: [1.5, 1.8, { sit: 0.46, a: -2.45 }], cas: [-2.5, 0.92, { sit: 0.42, a: 1.95 }], sael: [3.6, 0.9, { idle: 'listen' }], eli: [-3.2, -1.4, {}] };
  const TABLE = { roark: [7.15, 3.6, { idle: 'listen', a: -0.1 }], theo: [3.75, 4.5, { idle: 'listen', a: 1.4 }], doc: [8.3, 4.95, { idle: 'listen', a: -1.5 }], cas: [3.2, 6.3, { idle: 'listen', a: 2.0 }], sael: SEATS.sael, eli: SEATS.eli };
  const tapeDue = () => open() && has('b_after') && !has('cas_known') && !pending();
  const OUT = { cas: [-10.5, 15.9, { idle: 'listen', a: 2.6 }] };   // if the whole squad has heard the tape, he keeps to the yard
  const seat = near => { const Q = seat0(near); return has('cas_squad') && Q !== TABLE ? Object.assign({}, Q, OUT) : Q; };
  const seat0 = near => tapeDue() ? SEATS : pending() && F().home_in ? TABLE : !F().home_in && open() ? FIRE : near ? FIRE : SEATS, SPOTS = [['cards', -6.2, -8.6, 'Play cards'], ['radio', -9.2, -11.2, 'Listen to the radio'], ['board', 9.9, -7.6, 'Look at the names']];
  const stub = () => { if (!RAB.home) RAB.home = { id: 'home', n: 'The Old Dairy', x: 0, z: 0 }; };
  // ---- how it joins up with the story
  const has = k => !!F()[k], PIN = { id: 'home', n: 'The Old Dairy', x: -104, z: 122 };
  const open = () => !adm.on && !!camp.st && !!camp.st.on && camp.planet === 'reach' && has('b_ride') && !fleeing();
  const pending = () => { if (!open()) return null; const b = STORY.beat(); return b && b.k === 'fight' && b.brief && TALE.scenes[b.id + '_brief'] ? b : null; };
  const words = t => t.replace(/tent pegs/g, 'nails in that door').replace(/There\u2019s a tent peg|There's a tent peg/g, 'There\u2019s a loose board').replace(/tent pole/g, 'post').replace(/The tent has no door/g, 'The barn door does not shut').replace(/\btent\b/g, 'barn');
  // where you stand when a scene starts, and where the camera stands for the wide shots
  const mark = id => id === 'theo_tape' ? { x: -7.55, z: -12.45, at: [-8.75, -13.1], wide: [-2.6, 2.3, -9.6, -7.2, 0.9, -11.2, 50] } : /_brief$/.test(id) ? { x: 6.4, z: -6.75, at: [7.1, -9.8], wide: [1.5, 2.2, 7.1, 6.3, 0.95, 4.1, 46] } : id === 'home_in' || id === 'home_late' || (STORY.beat() && [STORY.beat().id, STORY.beat().scene].includes(id)) ? { x: -0.35, z: -10.75, at: [0.6, -14], wide: [-4.4, 2.1, 5.0, 0.4, 0.85, -0.7, 46] } : { x: HUB.x, z: HUB.z, wide: [HUB.x - FX - 3, 2.2, HUB.z - FZ + 3.2, HUB.x - FX, 1, HUB.z - FZ, 44] };
  function reseat() {   // everybody up: they walk to wherever the next thing is while the picture is dark
    const CP = STORY.CP; if (!CP) return; const Q = seat(['roark', 'theo', 'doc', 'cas', 'sael', 'eli'].some(k => STORY.newTalk(k) === 2)); for (const w of CP.folk) { const q = Q[w.k]; if (!q) continue; w.x = FX + q[0]; w.z = FZ + q[1]; w.home = w.a = q[2].a !== undefined ? q[2].a : Math.atan2(-q[0], -q[1]); delete w.sit; delete w.idle; Object.assign(w, q[2]); w.m.g.position.set(w.x, 0, w.z); w.m.g.rotation.y = w.a; const r = w.m.rig; for (const k of ['lT', 'rT', 'lS', 'rS', 'lF', 'rF', 'torso']) if (r[k]) r[k].rotation.set(0, 0, 0); }
  }
  const dark = (cb, ms) => { let e = $('hmdark'); if (!e) { e = document.createElement('div'); e.id = 'hmdark'; e.style.cssText = 'position:fixed;inset:0;z-index:9290;background:#000;opacity:0;pointer-events:none;transition:opacity .35s'; document.body.appendChild(e); } SY.busy = true; e.style.opacity = 1; setTimeout(() => { SY.busy = false; try { cb(); } catch (x) { oops(x); } setTimeout(() => { e.style.opacity = 0; }, 120); }, ms || 420); };
  const welcome = () => { if (!HUB.on || HUB.id !== 'home' || STORY.SC || has('home_in')) return false; const late = has('b_farm') || !pending(); STORY.play(late ? 'home_late' : 'home_in', () => dark(() => { try { const T = new THREE.Group(); graves(T); mergeStatic(T, new Set(), 1e6); HV.S.add(T); } catch (e) { oops(e); } reseat(); if (!late) brief(); })); return true; };
  const tape = () => { if (!HUB.on || HUB.id !== 'home' || STORY.SC || !tapeDue() || !has('home_in')) return false; STORY.play('theo_tape', () => dark(reseat)); return true; };
  function enter() { stub(); if (HUB.on) hubLeave(); const s = open() ? reachState() : null; if (s) { s.x = PIN.x; s.z = PIN.z + 9; R3.fx = R3.fz = null; } hubEnter('home'); if (open()) setTimeout(() => { if (HOME.shy) return; if (!welcome()) tape(); }, 650); }
  const arrive = () => { if (HOME.shy || HUB.on || !R3.on || !open() || STORY.SC) return; dark(enter); };
  function go(b) { if (HUB.on && HUB.id === 'home') { if (welcome()) return; if (pending() === b) brief(); else STORY.play(b.scene || b.id, STORY.next); return; } dark(() => { enter(); if (has('home_in')) setTimeout(() => { if (HUB.id === 'home' && HUB.on && !STORY.SC) go(b); }, 900); }); }
  function brief() { const b = pending(); if (!b || STORY.SC) return; delete F().go_by; STORY.play(b.id + '_brief', () => { F()['bf_' + b.id] = 1; const k = has('go_truck') ? 'truck' : has('go_pel') ? 'pel' : ''; delete F().go_truck; delete F().go_pel; campSave(); if (k) depart(k, () => STORY.fight(b.id)); }); }
  // ---- leaving: the truck pulls out of the gate, or the Pelican lifts off, with everybody in it
  let DEP = null; const BZ = (a, b, c, d, u) => { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; };
  function depart(k, cb) { const V = MAP.tv, o = k === 'truck' ? V.truck : V.pel; if (!o || !HUB.tw) { cb(); return; } dark(() => { SY.busy = true; DEP = { k, o, cb, t: 0, y: o.position.y, a: o.rotation.y }; HUB.me.g.visible = false; for (const w of STORY.CP.folk) w.m.g.visible = false; if (STORY.CP.dog) STORY.CP.dog.g.visible = k !== 'truck' && k !== 'pel'; const u = $('hubui'); if (u) u.style.visibility = 'hidden'; if (k === 'pel' && o.userData.pel) for (const q of o.userData.pel.f) q.visible = true; const sk = () => { if (DEP && DEP.t > 0.5) DEP.t = Math.max(DEP.t, 5.2); }; DEP.sk = sk; document.addEventListener('pointerdown', sk); }); }
  function depart1(dt) {
    const D = DEP, c = HUB.cam; D.t += dt; const t = D.t; HUB.me.g.visible = false;
    { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (gp && gp.buttons[0] && gp.buttons[0].pressed) D.sk(); }
    if (D.k === 'truck') { const u = Math.min(1, (Math.max(0, t - 0.5) / 5.4) ** 1.5), p = q => [BZ(TRUCK[0], -7, 0.4, 0, q), BZ(TRUCK[1], 9.2, 11, 46, q)], a = p(u), b = p(Math.min(1.02, u + 0.02)); D.o.position.set(a[0], 0.015 * Math.sin(t * 23), a[1]); if (u > 0 && u < 0.99) D.o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); D.o.rotation.z = 0.012 * Math.sin(t * 9); c.position.set(8.4 - t * 0.12, 1.5, 17.5); c.lookAt(a[0], 1.35, a[1]); }
    else { const u = Math.max(0, t - 0.7), y = D.y + Math.min(26, u * u * 0.9), f = Math.max(0, t - 2.2) ** 2 * 1.7; D.o.position.set(PEL[0] + Math.sin(D.a) * f, y, PEL[1] + Math.cos(D.a) * f); D.o.rotation.x = 0.12 * clamp((t - 2) / 1.4, 0, 1); D.o.rotation.z = 0.03 * Math.sin(t * 1.7) * Math.min(1, u); c.position.set(6.2, 1.5, 17); c.lookAt(D.o.position.x, D.o.position.y + 1, D.o.position.z); if (typeof puff === 'function' && t < 2.6 && Math.random() < dt * 16) try { puff(PEL[0] + Math.random() * 10 - 5, PEL[1] + Math.random() * 10 - 5); } catch (e) { } }
    c.fov = 46; c.updateProjectionMatrix(); if (t > 5.3 && !D.end) { D.end = 1; document.removeEventListener('pointerdown', D.sk); dark(() => { DEP = null; const u = $('hubui'); if (u) u.style.visibility = ''; D.cb(); }, 480); }
  }
  // ---- buttons, the planet map
  function join() {
    const t0 = SY.tick; SY.tick = function (dt, c, panel) { const r = t0.apply(this, arguments); if (!HUB.on || HUB.id !== 'home' || STORY.SC) return r; const b = pending(); if (b && Math.hypot(HUB.x - 6, HUB.z + 8.4) < 3.1) return { k: 'brief', t: (has('bf_' + b.id) ? 'Set off: ' : 'Hear the plan: ') + b.t }; return r; };
    const u0 = SY.use; SY.use = function (k) { if (STORY.SC) return; if (HUB.id === 'home' && HUB.on && k === 'theo' && tape()) return; if (HUB.id === 'home' && HUB.on && pending() && (k === 'brief' || k === 'roark')) { brief(); return; } return u0.apply(this, arguments); };
    const nearH = () => { const s = reachState(); return Math.hypot(s.x - PIN.x, s.z - PIN.z) < 17; };
    const l0 = SY.labs; SY.labs = function (labs, t) { const r = l0.apply(this, arguments); if (!open()) { if (R3.homeM) R3.homeM.visible = false; return r; } const y = Math.max(0, rHt(PIN.x, PIN.z)); let m = R3.homeM; if (!m || m.parent !== R3.S) { m = R3.homeM = toy(); R3.S.add(m); } m.visible = true; m.position.set(PIN.x, y, PIN.z); labs.push(['home', PIN.x, y + 13, PIN.z, '<span class="tag" style="border-color:#d8823a;color:#ffdcb8">The Strays\u2019 farm</span>', () => rFlyTo(PIN.x, PIN.z)]); return r; };
    const c0 = SY.card; SY.card = function () { if (c0.apply(this, arguments)) return true; if (!open() || !nearH() || evNear() || rfNear()) return false; const b = pending(), s = STORY.beat(), el = $('rcard'), tx = b ? 'Roark has a map out on the table: <b>' + b.t + '</b>.' : s && s.k === 'camp' && (!s.w || s.w === 'reach') ? 'They\u2019re waiting for you: <b>' + s.t + '</b>.' : 'An old dairy, a fire, and a hook with your name on it.', h = '<div style="background:#1d130bf2;border:1px solid #d8823a;border-radius:10px;padding:10px 12px"><div style="font-size:11px;letter-spacing:.14em;color:#ffb070;font-weight:700">HOME</div><b style="font-size:17px">The Strays\u2019 farm</b><div style="font-size:13px;opacity:.85;margin:3px 0 8px">' + tx + '</div><button class="rb go" id="rbase">Go in</button></div>'; if (el._h !== h) { el._h = h; el.innerHTML = h; } $('rbase').onclick = () => dark(enter); return true; };
  }
  function toy() {   // a little red barn on the planet map
    const g = new THREE.Group(), b = (w, h, d, c, x, y, z) => part(g, w, h, d, mat(c), x, y, z); b(5, 2.6, 6.4, 0x9a3428, 0, 1.3, 0); const sh = new THREE.Shape([[-2.9, 2.5], [2.9, 2.5], [0, 4.6]].map(q => new THREE.Vector2(q[0], q[1]))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 6.8, bevelEnabled: false }), mat(0x6a4438)); m.position.z = -3.4; g.add(m); b(1.6, 1.9, 0.1, 0x2a1c14, 0, 0.95, 3.23); part(g, 0.7, 0.6, 0.1, glow(0xffd890), 0, 3.1, 3.42); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 5, 14), mat(0xb8bcbe)); s.position.set(4, 2.5, -1.6); g.add(s); const dm = new THREE.Mesh(new THREE.SphereGeometry(0.92, 12, 6, 0, 6.3, 0, 1.571), mat(0x8a9094)); dm.position.set(4, 5, -1.6); g.add(dm); return g;
  }
  return { join, open, pending, PIN, tape, words, mark, reseat, arrive, go, brief, depart, plan, build, live, tick, quit, seat, off, SPOTS, CX: FX, CZ: FZ, stub, enter, on: () => HUB.id === 'home' };
})();
HOME.join();
Object.assign(TALE.scenes, {
  home_in: { set: 'camp', t: `
@ wide
note: An old dairy, south of Aszod. A red barn, a burned house, and a sign that somebody painted standing on a chair.
roark: Here we are. It leaks, it smells of cow, and nobody in Command knows it's here. That last one is why we like it.
doc: The family got out. I asked around. We leave the house alone, all the same.
theo: We've got power! Sort of. Don't use the kettle and the lights at the same time.
cas: He's not joking. Doc lost an eyebrow.
@ roark
roark: Fire. Bunks. Five bunks, four of us. That fifth one's been getting on my nerves.
theo(smile): There's a hook for your coat, too. It's got your name on. I did it just now, while you were staring at the door. I used all the colours.
* Whose bunk was it? => b ~ +roark 1
* All the colours? => a ~ +theo 1
* I might not be staying. => c ~ +cas 1
= a
theo: There were only five. But yes.
-> z
= b
roark: Nobody's. Doc put one too many up. Said somebody would come along. He's unbearable when he's right.
-> z
= c
cas: That's what I said. My first night. Mind the third rung on the ladder.
= z
@ roark
roark(warm): You're welcome here, {nm}. Not just for tonight. As long as there's a roof on it. I only say that once, so I hope you were listening.
* Thank you. => t ~ +roark 1
* (Nod.) => t
= t
doc(sad): There's a good tree at the edge of the yard. For your three. We could do it now, if you like. There's no wrong time.
note: You take the tags out of your top pocket. It isn't far to the tree. All four of them come with you, and nobody says anything clever.
~ set home_in
note: You are walking back when Theo stops, and points. South, over the fields. Smoke. A lot of it.
theo(sad): Sarge. People live down there.
roark(hard): Table. Now.` },
  home_late: { set: 'camp', t: `
@ wide
note: An old dairy, south of Aszod. A red barn, a burned house, and a sign that somebody painted standing on a chair.
theo: You've never SEEN it! How have you never seen it? Come in. Mind the wire. Mind the other wire.
doc: This is where we go when nobody's looking for us. We leave the house alone. The family got out.
? roark_dead -> d
roark: It leaks, and it smells of cow. There's been a bunk with your name on it since that hill. I kept meaning to say.
-> z
= d
doc(sad): Abel wanted to bring you himself. He kept saying "after the next one".
= z
theo(smile): And that's your hook. I did the letters. I used all the colours.
cas: There were five.
doc: There's a good tree, out past the truck. We put your three there. I hope that was right.
* It was right. => e ~ +doc 1
* You should have asked me. => f
= f
doc: Yes. I should. I'm sorry, {nm}.
= e
cas: You're welcome here. That's what everybody's trying to say. It takes them a while.
~ set home_in` },
  farm_brief: { set: 'camp', t: `
? bf_farm -> again
@ wide
note: The table used to be a door. The map on it has been corrected in four different hands, and they don't agree.
roark: Harmony Farms. Who calls a place that? You might as well paint a target on it. Forty people were having breakfast there an hour ago.
* What's down there now? => foe
* Where are the forty? => ppl
= foe
cas: Raiders. Small ones, mostly, and a couple of tall ones telling them what to burn. They aren't stealing anything. I don't like that.
-> go
= ppl
doc: There's a barn, and there's a cellar. If they've any sense they're in one or the other. If they're frightened, they're in both.
= go
theo: And there's a radio on down there. I keep getting bits of it. It's a really strange station.
@ roark
roark: Helmets on. Stay close, shoot what I shoot. If you feel something noble coming on, lie down till it passes.
-> how
= again
roark: Still burning, {nm}. Truck or Pelican?
= how
* Take the truck. => end ~ set go_truck
* Take the Pelican. => end ~ set go_pel
* Give me a minute. => no
= no
roark: One minute. I'm counting, and I count quickly.` },
  relay_brief: { set: 'camp', t: `
? bf_relay -> again
@ wide
theo: Visgrad Relay! It writes down every signal on the planet and keeps it for a year. If there's a hand behind that mark, it's in there. Three desks, three logs.
? nd -> n
-> c
= n
theo: So if it IS your brother... he's in there too. A whole year of him.
* Then we're going. => c ~ +theo 1
* Don't. Not yet. => c
= c
cas: It's up a mountain, it's snowing, and it's full of Covenant. They've put a fence round it. There's a hole in the fence.
roark: There's always a hole in the fence. Who made the hole?
cas(smile): I was out for a walk.
@ roark
roark: Right. We go in quiet. It won't stay quiet, it never does, but let's enjoy it while it lasts.
-> how
= again
roark: Your mountain's still there. Truck or Pelican?
= how
* Take the truck. => end ~ set go_truck
* Take the Pelican. => end ~ set go_pel
* Give me a minute. => no
= no
doc: Take two. And put a jumper on.` }
});
