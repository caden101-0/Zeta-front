// Small jobs between the missions. Optional, a few minutes each, and nobody's story waits for them.
// JOBS.plan and JOBS.build make the ground for Night watch (layout 'gate'). TALE.jobs lists them, TALE.fights holds the missions.
(function () {
  const J = window.JOBS = {}, F = () => camp.st && camp.st.f || {}, F_ = TALE.fights, S_ = TALE.scenes;
  const pad = () => !!(navigator.getGamepads && [...navigator.getGamepads()].some(Boolean));
  TALE.who.odell = { n: 'Odell', key: 's_odell', c: '#b8d8a0' };
  TALE.jobs = [{ id: 'watch', ch: 'JOBS', k: 'fight', w: 'reach', at: 'aszod', t: 'Night watch', alone: 1, d: 'Private Odell has the gate tonight and nobody to share it with. Bring your Marines.', open: () => !!F().b_tone, where: 'Talk to Private Odell by the gate of any UNSC base on Reach.' }];
  J.has = id => TALE.jobs.find(j => j.id === id); J.on = () => { const j = camp.site && J.has(camp.site.sm); return j || null; };
  J.list = () => !camp.st || !camp.st.on ? [] : TALE.jobs.filter(j => j.open() && !F()['j_' + j.id]);

  // ---------------------------------------------------------------- the ground: a wall across the road, a yard behind it and bare earth in front
  const WX = -60, GZ = 5.2, END = 47, GEN = [-84, -27], POST = [-56.2, 6.2];
  J.plan = (M, L, K) => {
    const f0 = K.roll(0.9), E = (x, z) => { const a = sstep(-34, 14, x), b = sstep(52, 92, Math.abs(z)); return Math.max(a, b); };
    L.f = (x, z) => 2 + (f0(x, z) - 2) * E(x, z) + 3.2 * sstep(70, 150, x) * (0.6 + 0.4 * Math.sin(z / 30)); K.road([[-190, 0], [-60, 0], [30, 3], [90, -8], [190, 4]], 7);
    K.road([[-100, 0], [-34, 0]], 58); L.sc = { rocks: 18, trees: 190, bush: 150, tufts: 1500, rub: 40 }; L.cp = [[20, -80], [10, 0], [20, 80]];
  };
  J.build = K => {
    const { T, addObs, bagLine, bagArc } = K, B = (x, y, z, w, h, d, c, ry, tx) => { const m = part(T, w, h, d, mat(c), x, y, z); if (ry) m.rotation.y = ry; if (tx) m.userData.tx = tx; return m; }, box = (x, z, w, d, h) => { const nx = Math.ceil(w / 3), nz = Math.ceil(d / 3); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) addObs(x - w / 2 + (i + 0.5) * w / nx, z - d / 2 + (j + 0.5) * d / nz, Math.max(w / nx, d / nz) * 0.62, h, true); MAP.boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, 0]); };
    for (const e of [-1, 1]) {   // concrete slabs, each with a foot and a cap, and wire along the top
      for (let z = GZ + 1.9; z < END; z += 3.8) { B(WX, 1.55, e * z, 0.55, 3.3, 3.7, 0x8a8c86, 0, 'conc'); B(WX, 0.3, e * z, 1.15, 0.7, 3.74, 0x74766f, 0, 'conc'); B(WX, 3.25, e * z, 0.75, 0.16, 3.78, 0x666860, 0, 'conc'); if ((z / 3.8 | 0) % 3 === 1) B(WX + 0.29, 1.75, e * z, 0.03, 0.9, 2.2, 0xb89a3a); for (const o of [-1.4, 1.4]) { const p = B(WX + 0.1, 3.65, e * z + o, 0.06, 0.8, 0.06, 0x3a3e40, 0, 'metal'); p.rotation.z = -0.35; } for (const y of [3.55, 3.8]) B(WX + 0.1 + (y - 3.4) * 0.35, y, e * z, 0.025, 0.025, 3.8, 0x9aa0a4); }
      for (let z = GZ + 0.5; z <= END; z += 1.05) { addObs(WX, e * z, 0.7, 3.3, true); OBS[OBS.length - 1].hard = true; } MAP.boxes.push([WX - 0.5, WX + 0.5, e > 0 ? GZ : -END, e > 0 ? END : -GZ, 3.3, 0]);
      B(WX, 2.2, e * GZ, 1.3, 4.6, 1.3, 0x6c6e68, 0, 'conc'); B(WX, 4.6, e * GZ, 1.6, 0.25, 1.6, 0x54564f, 0, 'conc'); part(T, 0.16, 0.5, 0.5, glow(0xff5a3a), WX + 0.7, 3.7, e * GZ);   // gate posts
      { const z = e * (GZ + 6.4), g = new THREE.Group(); g.position.set(WX - 3.2, 0, z); T.add(g); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { part(g, 0.18, 8.4, 0.18, mat(0x4a5054), u * 0.8, 4.2, v * 0.8).rotation.set(v * -0.035, 0, u * 0.035); } for (let y = 1.4; y < 8; y += 1.6) for (const v of [-1, 1]) { part(g, 1.7, 0.08, 0.08, mat(0x4a5054), 0, y, v * 0.75); part(g, 0.08, 0.08, 1.7, mat(0x4a5054), v * 0.75, y, 0); } part(g, 2.4, 0.16, 2.4, mat(0x3a4044), 0, 8.4, 0); for (const v of [-0.7, 0, 0.7]) { const q = part(g, 0.5, 0.62, 0.6, mat(0x2a2e31), 0.95, 8.95, v); q.rotation.z = -0.5; } addObs(WX - 3.2, z, 1, 8, true); }
      bagLine(WX + 6, e * 3.4, WX + 6, e * 12.4); bagLine(WX + 5.4, e * 12.9, WX + 2.6, e * 14.8); bagArc(WX + 15, e * 19, 2.6, -1.4, 1.4); B(WX + 4.6, 0.45, e * 10.6, 1.1, 0.9, 0.9, 0x5a6250, 0.2); B(WX + 4.5, 1.1, e * 10.5, 0.8, 0.4, 0.7, 0x6b5038, -0.3); addObs(WX + 4.6, e * 10.6, 0.7, 1.2, true);
      for (const [x, z] of [[-18, 13], [-10, 24], [-26, 30], [-2, 8]]) for (const r of [0, 1.05, 2.1]) { const m = B(x, 0.75, e * z, 0.2, 0.2, 2.5, 0x4a4e50, r, 'metal'); m.rotation.x = 0.6; }   // tank stops
      for (const [x, z] of [[-18, 13], [-10, 24], [-26, 30], [-2, 8]]) addObs(x, e * z, 0.8, 1.2, true);
    }
    B(WX + 0.2, 1.15, 0, 0.16, 0.16, 9.2, 0xd8d0c0); for (let z = -4; z <= 4; z += 2) B(WX + 0.21, 1.15, z, 0.18, 0.18, 0.9, 0xc03a2a);   // the bar across the road
    for (const [x, z, w, d] of [[-92, 20, 15, 9], [-108, -14, 9, 16], [-88, 38, 13, 8]]) { B(x, 1.6, z, w, 3.6, d, 0x6a7058, 0, 'metal'); B(x, 3.5, z, w + 0.6, 0.3, d + 0.6, 0x4a5040, 0, 'metal'); for (let u = -w / 2 + 1.6; u < w / 2 - 1; u += 2.8) for (const v of [-1, 1]) part(T, 1, 0.7, 0.08, glow(0xffd890), x + u, 1.9, z + v * (d / 2 + 0.03)); box(x, z, w, d, 3.6); }
    { const [x, z] = GEN; B(x, 0.95, z, 3, 1.7, 1.6, 0x7a7a3a, 0, 'metal'); B(x, 1.9, z, 3.1, 0.16, 1.7, 0x3a3e40, 0, 'metal'); for (let i = 0; i < 5; i++) B(x - 0.9 + i * 0.32, 1, z + 0.82, 0.12, 0.9, 0.04, 0x26282a); const p = B(x - 1.1, 2.5, z - 0.3, 0.2, 1.2, 0.2, 0x3a3e40, 0, 'metal'); B(x + 1, 1.2, z + 0.83, 0.6, 0.5, 0.05, 0x1e2224); addObs(x - 0.7, z, 0.95, 1.7, true); addObs(x + 0.7, z, 0.95, 1.7, true); for (let i = 1; i < 14; i++) { const k = i / 14; B(x + (WX - 3.2 - x) * k, 0.05, z + (-GZ - 6.4 - z) * k, 1.9, 0.07, 0.07, 0x1a1c1e, -0.65); } }
    { const g = new THREE.Group(); g.position.set(-74, 0, 14); g.rotation.y = 0.5; T.add(g); const h = BUILD.hog(); for (const k of ['driver', 'gunner']) if (h.rig[k]) h.rig[k].visible = false; if (h.rig.crew) h.rig.crew.forEach(q => { q.visible = false; }); if (h.rig.muzzle) h.rig.muzzle.visible = false; g.add(h.g); addObs(-74, 14, 1.7, 1.6, true); }
    for (const [x, z] of [[-80, -8], [-79, -9.2], [-81, -10], [-70, 30], [-71, 31.4], [-98, 6]]) { B(x, 0.5, z, 1, 1, 1, [0x5a6250, 0x6b5038][(z * 3 | 0) & 1], z); addObs(x, z, 0.75, 1, true); }
  };

  // ---------------------------------------------------------------- Night watch
  F_.watch = { lay: 'gate', skin: 'grass', hour: 23, tail: 2.2, win: 'THE GATE HELD', fx: 'set j_watch, cr 180, xp 90', msg: 'Private Odell is in your squad now. He asked. Twice.', lost: 'The gate went, and the relief had to take it back. Odell will ask you again.', done: () => {
    const q = SQM.sync().find(e => SQ[e.id] && !DEFS[SQ[e.id].b].veh && e.m.includes(null)), m = SQM.man('marine'); m.n = 'Odell'; m.star = 'odell'; if (q) { const j = q.m.indexOf(null); q.m[j] = m; q.was[j] = 'marine'; } else (camp.bench || (camp.bench = [])).push(m);
    let h = clockHour(); h = (30.2 - h) % 24; camp.t = (camp.t || 0) + h / 24 * DAY; }, go(SM, R) {
    const od = SM.hero('s_odell', WX + 3.6, -7.5, { name: 'Odell', hp: 210 }), mine = () => regs.filter(r => r.sqM && !r.gone && !r.routing), n = mine().reduce((t, r) => t + r.alive.length, 0), k = clamp(n / 3, 1, 3), N = q => Math.round(q * k), lamps = [], sq = mine().length;
    for (const e of [-1, 1]) { const s = new THREE.SpotLight(0xfff0c8, 2.6, 78, 0.5, 0.55, 1.1), z = e * (GZ + 6.4); s.position.set(WX - 2.2, H(WX, z) + 9, z); s.target.position.set(-26, 1, e * 9); battle.add(s, s.target); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 9, 36, 24, 1, true).translate(0, -18, 0), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); c.position.copy(s.position); c.lookAt(s.target.position); c.rotateX(-Math.PI / 2); battle.add(c); const f = []; for (const v of [-0.7, 0, 0.7]) { const m = part(battle, 0.08, 0.48, 0.48, glow(0xfff6d8), WX - 1.98, H(WX, z) + 8.82, z + v); m.material = m.material.clone(); f.push(m); } lamps.push({ s, c, f, e }); }
    R.f.pw = 1; R.f.lv = 1; const sk = skyDome && skyDome.material.color, c0 = { sun: sun.color.clone(), hemi: hemi.color.clone(), fog: scene.fog.color.clone(), sky: sk && sk.clone(), si: sun.intensity, hi: hemi.intensity }, c1 = { sun: new THREE.Color(0xffb070), hemi: new THREE.Color(0xb8b0c0), fog: new THREE.Color(0xc89a80), sky: new THREE.Color(0.92, 0.72, 0.66) }; if (!SY.dim0) SY.dim0 = [sun.intensity, hemi.intensity];
    SM.anim((dt, t) => { R.f.lv += ((R.f.pw ? 1 : 0) - R.f.lv) * Math.min(1, dt * (R.f.pw ? 5 : 9)); const fl = R.f.flick > 0 ? (R.f.flick -= dt, Math.sin(t * 41) * Math.sin(t * 17) > 0 ? 1 : 0.15) : 1, a = R.f.lv * fl, d = R.f.dawn || 0; for (const l of lamps) { l.s.intensity = 2.6 * a * (1 - d * 0.7); l.c.material.opacity = 0.045 * a * (1 - d); l.s.target.position.z = l.e * (9 + 7 * Math.sin(t * 0.23 + l.e)); l.c.lookAt(l.s.target.position); l.c.rotateX(-Math.PI / 2); for (const m of l.f) m.material.color.setHex(0xfff6d8).multiplyScalar(0.12 + 0.88 * a); }
      if (R.f.sun) { R.f.dawn = Math.min(1, d + dt / 85); const e = R.f.dawn; sun.color.copy(c0.sun).lerp(c1.sun, e); hemi.color.copy(c0.hemi).lerp(c1.hemi, e); scene.fog.color.copy(c0.fog).lerp(c1.fog, e * 0.8); if (sk) sk.copy(c0.sky).lerp(c1.sky, e); sun.intensity = c0.si * (1 + 1.1 * e); hemi.intensity = c0.hi * (1 + 0.25 * e); } });
    const ody = () => { const s = od.soldiers[0]; return s && !s.dead; }, O = (d, t) => [d, 'odell', t];
    return [
      { k: 'go', o: 'Take your post at the gate', at: () => POST, r: 3.4, m: 'Your post', say: [O(1, 'You came. I put your name on the sheet, but I put it in pencil.'), O(8, 'I\u2019m Odell. I normally do the laundry.')] },
      { k: 'task', o: () => 'Tell your Marines to stay here (' + (pad() ? 'D-pad left' : 'tap Defend here') + ')', tick: () => !sq || !mine().length || R.pt > 45 || mine().some(r => r.hold || r.role === 'defend'), off: () => { mine().forEach((r, i) => { if (r.x < WX + 1.5) { r.order = { type: 'move', x: WX + 3.9, z: (i % 2 ? -1 : 1) * (8 + i * 2) }; openGoal(r); } }); }, say: [O(1, 'Your lot follow you about. It\u2019s sweet. Somebody should stay by the bags, though, if you walk off.')] },
      { k: 'task', o: () => 'Get down behind the sandbags (' + (pad() ? 'press B' : 'tap CROUCH') + ')', tick: () => { const c = cmdrSoldier(); return R.pt > 40 || !!c && VW.st > 0 && c.x > WX && c.x < WX + 9 && Math.abs(c.z) < 16; }, say: [O(1, 'The last man on this post was tall. They told me that as if it was a tip.')] },
      { k: 'wait', o: 'Watch the road', s: 17, say: [O(1.5, 'It\u2019s all right, this. Quiet. You can hear the river.'), O(8, 'You can\u2019t normally hear the river.'), O(12.5, 'Why can I hear the river? Where are the frogs?')], off: () => { R.f.flick = 1.1; } },
      { k: 'kill', o: 'Something is on the road', on: () => { SM.foe(N(3), 24, -5, 1); SM.foe(N(2), 30, 12, 1); }, say: [O(0.6, 'Contact! That\u2019s the word, isn\u2019t it? CONTACT!'), O(9, 'Heads down till they stop, then up. That\u2019s what the poster says.')], off: () => { SM.say('odell', 'Is that it? Was that it? I counted, and then I stopped counting.', 0.5); } },
      { k: 'wait', o: 'Listen', s: 8, off: () => { R.f.pw = 0; snd('boom', undefined, undefined, 0.35); } },
      { k: 'use', o: 'The lights are out. Start the generator again', at: () => [GEN[0] + 1, GEN[1] + 2], m: 'Generator', l: 'start the generator', s: 3.2, on: () => { SM.foe(N(3), 18, -44, 1); SM.foe(N(2), 26, 6, 1); }, say: [O(0.8, 'That\u2019s the generator. It\u2019s behind us, by the huts. One of us has to go.'), O(6, 'I\u2019ll hold the gate. I can\u2019t believe I just said that.'), O(16, 'They\u2019re coming round by the trees!')], off: () => { R.f.pw = 1; R.f.flick = 0.9; snd('done'); } },
      { k: 'kill', o: 'Hold the gate until it gets light', on: () => { R.f.sun = 1; SM.foe(N(3), 26, -10, 1); SM.pool(N(3)); SM.drop(N(3)); }, say: [O(0.8, 'Light! Oh, that\u2019s worse. I can see all of them.'), O(12, 'It\u2019s getting pale over there. That\u2019s morning. That\u2019s actual morning!'), O(26, 'Nobody tell my mum about this bit.')] },
      { k: 'wait', o: 'Listen', s: 10, on: () => { R.f.sun = 1; }, say: [O(1.5, ody() ? 'Frogs. Listen. The frogs are back.' : 'I\u2019m all right. I\u2019m sitting down. Listen, the frogs are back.'), O(6, 'I don\u2019t want to do the laundry any more.')] }]; } };

  // ---------------------------------------------------------------- asking for it
  S_.watch_ask = { set: 'radio', t: `
odell: Sorry. Are you busy? You don't look busy. I mean that nicely.
odell: I've got the gate tonight. Eleven till dawn. There were two of us on the sheet, and the other one's got a temperature.
* What do you need? => need
* Is he really ill? => ill
= ill
odell: He's got a temperature of being scared. I looked in on him. He's under the bed.
= need
odell: Just somebody else. You've got two Marines. I counted. That would make four of us, and four's a watch. One's just a man standing outside.
? j_lost -> again
* I'll stand it with you. => yes ~ set job_go
* Not tonight. => no
= again
odell: I know how it went last time. I've put sandbags out. More sandbags.
* Same again, then. => yes ~ set job_go
* Not tonight. => no
= yes
odell: Really? Right. Good. I'll find you a cup.
-> end
= no
odell: No, that's fair. I'll be by the gate. That's sort of the point of me.` };
  TALE.talks.odell = [['watch_ask', 'b_tone&!j_watch']];
  const go = id => { delete F().job_go; const j = J.has(id); if (HUB.on) hubLeave(); STORY.fight(j.id); };
  const hl0 = SY.hubLive; SY.hubLive = function (S) { const r = hl0.apply(this, arguments), CP = STORY.CP; if (!CP || camp.planet !== 'reach' || !J.list().some(j => j.id === 'watch')) return r; const x = 5.2, z = 23.6, w = STORY.actorMake('odell', x, z, -2.2, {}); w.home = -2.2; S.add(w.m.g); CP.folk.push(w); HUB.walls.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3]); return r; };
  const u0 = SY.use; SY.use = function (k) { if (k !== 'odell') return u0.apply(this, arguments); if (STORY.SC) return; STORY.play('watch_ask', () => { if (F().job_go) setTimeout(() => go('watch'), 150); }, { mode: 'radio' }); };
  const d0 = SY.done; SY.done = function (s, win) { const r = d0.apply(this, arguments), j = s && J.has(s.sm); if (j && !win && camp.st) F()['j_lost'] = 1; return r; };
  const c0 = capture; capture = function () { return J.on() && !adm.on ? 'The relief finds you at first light and carries you in.' : c0.apply(this, arguments); };
  const sb0 = SY.sub; SY.sub = () => J.on() ? 'JOB' : sb0();
  const jr0 = SY.journal; SY.journal = box => { const h = jr0(box); return h + J.list().map(j => box('<small style="letter-spacing:.14em;color:#9fe8b8;font-weight:700">JOB</small><br><b>' + j.t + '</b><small>' + j.d + ' <span style="color:#ffe2a0">' + j.where + '</span></small>')).join(''); };
  // a new game is told about it, once, after the two Marines
  const t0 = EARLY.tick; EARLY.tick = function () { const r = t0.apply(this, arguments), f = F(); if (EARLY.on() && f.b_tone && !f.j_told) { f.j_told = 1; EARLY.q.push(['odell', 'Night watch', 'Hello. I\u2019m on the gate tonight. On my own, as it turns out. If you\u2019re about.', 'Find Private Odell by the gate of any base. It pays, and it is up to you.', 'A JOB, IF YOU WANT IT']); } return r; };
})();
