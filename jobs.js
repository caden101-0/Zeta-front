// Small jobs between the missions. Optional, a few minutes each, and nobody's story waits for them.
// JOBS.plan and JOBS.build make the ground for Night watch (layout 'gate'). TALE.jobs lists them, TALE.fights holds the missions.
(function () {
  const J = window.JOBS = {}, F = () => camp.st && camp.st.f || {}, F_ = TALE.fights, S_ = TALE.scenes;
  const pad = () => !!(navigator.getGamepads && [...navigator.getGamepads()].some(Boolean));
  Object.assign(TALE.who, { odell: { n: 'Odell', key: 's_odell', c: '#b8d8a0' }, maddox: { n: 'Corporal Maddox', key: 's_maddox', c: '#e8c088' }, bray: { n: 'Bray', key: 's_bray', c: '#f0a878' }, ansel: { n: 'Ansel', key: 's_ansel', c: '#ff9f94' }, wick: { n: 'Wick', key: 's_wick', c: '#a8ccf0' }, dunmore: { n: 'Sergeant Dunmore', key: 's_dunmore', c: '#e0d080' }, perrin: { n: 'Perrin', key: 's_perrin', c: '#f0b070' } });
  TALE.jobs = [{ id: 'watch', ch: 'JOBS', k: 'fight', w: 'reach', at: 'aszod', t: 'Night watch', alone: 1, d: 'Private Odell has the gate tonight and nobody to share it with. Bring your Marines.', open: () => !!F().b_tone, who: 'odell', at: [5.2, 23.6, -2.2], ask: 'watch_ask', where: 'Talk to Private Odell by the gate of any UNSC base on Reach.' },
    { id: 'patrol', ch: 'JOBS', k: 'fight', w: 'reach', at: 'aszod', t: 'Missing patrol', alone: 1, d: 'Four Marines went into the woods north of the river yesterday. One corporal walked out to get help. He is still looking for some.', open: () => !!F().b_relay, who: 'maddox', at: [-3.7, 19.4, 1.6], ask: 'patrol_ask', where: 'Talk to Corporal Maddox by the gate of any UNSC base on Reach.' },
    { id: 'convoy', ch: 'JOBS', k: 'fight', w: 'reach', at: 'aszod', t: 'Supply run', alone: 1, d: 'A truck full of supplies, one long road, and every raider south of the river waiting beside it. Perrin has the keys.', open: () => !!F().b_key, who: 'perrin', at: [4.2, 19.6, -1.7], ask: 'convoy_ask', where: 'Talk to Perrin by the gate of any UNSC base on Reach.' }];
  J.has = id => TALE.jobs.find(j => j.id === id); J.on = () => { const j = camp.site && J.has(camp.site.sm); return j || null; };
  J.list = () => !camp.st || !camp.st.on ? [] : TALE.jobs.filter(j => j.open() && !F()['j_' + j.id]);

  // ---------------------------------------------------------------- the ground: a wall across the road, a yard behind it and bare earth in front
  const WX = -60, GZ = 5.2, END = 47, GEN = [-84, -27], POST = [-56.2, 6.2];
  J.plan = (M, L, K) => { if (M.lay === 'convoy') { road(M, L, K); return; } if (M.lay === 'trail') { woods(M, L, K); return; }
    const f0 = K.roll(0.9), E = (x, z) => { const a = sstep(-34, 14, x), b = sstep(52, 92, Math.abs(z)); return Math.max(a, b); };
    L.f = (x, z) => 2 + (f0(x, z) - 2) * E(x, z) + 3.2 * sstep(70, 150, x) * (0.6 + 0.4 * Math.sin(z / 30)); K.road([[-190, 0], [-60, 0], [30, 3], [90, -8], [190, 4]], 7);
    K.road([[-100, 0], [-34, 0]], 58); L.sc = { rocks: 18, trees: 190, bush: 150, tufts: 1500, rub: 40 }; L.cp = [[20, -80], [10, 0], [20, 80]];
  };
  J.build = K => { if (MAP.lay === 'trail') { woodsBuild(K); return; } if (MAP.lay === 'convoy') depot(K);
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

  J.join = (star, role) => { const q = SQM.sync().find(e => SQ[e.id] && !DEFS[SQ[e.id].b].veh && e.m.includes(null)), m = SQM.man(role || 'marine'); m.n = TALE.who[star].n.split(' ').pop(); m.star = star; if (q) { const j = q.m.indexOf(null); q.m[j] = m; q.was[j] = m.k; } else (camp.bench || (camp.bench = [])).push(m); return !!q; };
  // ---------------------------------------------------------------- Night watch
  F_.watch = { lay: 'gate', skin: 'grass', hour: 23, tail: 2.2, win: 'THE GATE HELD', fx: 'set j_watch, cr 180, xp 90', msg: 'Private Odell is in your squad now. He asked. Twice.', lost: 'The gate went, and the relief had to take it back. Odell will ask you again.', done: () => {
    J.join('odell');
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
  for (const j of TALE.jobs) TALE.talks[j.who] = [[j.ask, 'squad&!j_' + j.id]];
  const go = j => { delete F().job_go; delete F().j_lost; if (HUB.on) hubLeave(); STORY.fight(j.id); };
  const hl0 = SY.hubLive; SY.hubLive = function (S) { const r = hl0.apply(this, arguments), CP = STORY.CP; if (!CP || camp.planet !== 'reach' || HUB.id === 'home') return r; for (const j of J.list()) { const [x, z, a] = j.at, w = STORY.actorMake(j.who, x, z, a, {}); w.home = a; S.add(w.m.g); CP.folk.push(w); HUB.walls.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3]); } return r; };
  const u0 = SY.use; SY.use = function (k) { const j = TALE.jobs.find(q => q.who === k); if (!j) return u0.apply(this, arguments); if (STORY.SC) return; F().j_lost = F()['l_' + j.id] || 0; if (!F().j_lost) delete F().j_lost; STORY.play(j.ask, () => { if (F().job_go) setTimeout(() => go(j), 150); }, { mode: 'radio' }); };
  const d0 = SY.done; SY.done = function (s, win) { const r = d0.apply(this, arguments), j = s && J.has(s.sm); if (j && !win && camp.st) F()['l_' + j.id] = 1; return r; };
  const c0 = capture; capture = function () { return J.on() && !adm.on ? 'The relief finds you at first light and carries you in.' : c0.apply(this, arguments); };
  const sb0 = SY.sub; SY.sub = () => J.on() ? 'JOB' : sb0();
  const jr0 = SY.journal; SY.journal = box => { const h = jr0(box); return h + J.list().map(j => box('<small style="letter-spacing:.14em;color:#9fe8b8;font-weight:700">JOB</small><br><b>' + j.t + '</b><small>' + j.d + ' <span style="color:#ffe2a0">' + j.where + '</span></small>')).join(''); };
  // a new game is told about each job, once, when it opens
  const TOLD = { watch: ['b_tone', ['odell', 'Night watch', 'Hello. I\u2019m on the gate tonight. On my own, as it turns out. If you\u2019re about.', 'Find Private Odell by the gate of any base. It pays, and it is up to you.', 'A JOB, IF YOU WANT IT']], patrol: ['b_relay', ['maddox', 'Missing patrol', 'You\u2019ve got a dog. I need somebody with a dog. Please.', 'Find Corporal Maddox by the gate of any base. How many come home is up to you.', 'A JOB, IF YOU WANT IT']], convoy: ['b_key', ['perrin', 'Supply run', 'You drive, I shoot? Or I drive, you shoot? I\u2019m easy. Somebody has to come, though.', 'Find Perrin by the gate of any base. You get paid for every crate that makes it.', 'A JOB, IF YOU WANT IT']] };
  const t0 = EARLY.tick; EARLY.tick = function () { const r = t0.apply(this, arguments), f = F(); if (EARLY.on()) for (const k in TOLD) if (f[TOLD[k][0]] && !f['t_' + k]) { f['t_' + k] = 1; if (k === 'watch' && f.j_told) continue; EARLY.q.push(TOLD[k][1]); } return r; };

  // ---------------------------------------------------------------- Missing patrol: the woods. A trail from the road, a fork, and a clearing where the two halves meet again
  const T0 = [-66, 0], N1 = [-30, -13], FK = [-4, -5], A2 = [15, -50], A3 = [21, 42], CL = [70, 2], EX = [106, 8];
  const PATH = { a: [[-66, 0], [-52, -9], [-40, -8], N1], b: [N1, [-20, -16], [-12, -6], FK], c: [FK, [2, -20], [12, -32], A2], d: [FK, [6, 8], [10, 26], A3], e: [A2, [34, -46], [48, -26], CL], f: [A3, [38, 36], [52, 18], CL], g: [CL, [86, 0], EX] };
  function woods(M, L, K) {
    const f0 = K.roll(1.5), P = Object.values(PATH); L.f = (x, z) => { let d = 1e9; for (const q of P) d = Math.min(d, lPath(x, z, q)); return 2 + (f0(x, z) - 2) * (0.35 + 0.65 * sstep(3, 16, d)) + 1.8 * sstep(8, 26, d); };
    K.road([[-76, -190], [-72, 0], [-78, 190]], 7); K.road([[112, -190], [108, 6], [114, 190]], 7); for (const q of P) K.road(q, 2.4); K.road([[CL[0] - 7, CL[1]], [CL[0] + 7, CL[1]]], 15); L.sc = { rocks: 40, trees: 640, bush: 330, tufts: 1700, rub: 0 }; L.wood = r => { const q = P[Math.floor(r() * P.length)], i = 1 + Math.floor(r() * (q.length - 1)), u = r() * 1.3 - 0.15, a = r() * 6.283, d = 3.4 + 23 * r() ** 1.5; return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * u + Math.sin(a) * d, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * u + Math.cos(a) * d]; }; L.cp = [[15, -50], [70, 2], [21, 42]];
  }
  const truck = (g, T, addObs, x, z, a) => { const h = BUILD.hog(); for (const k of ['driver', 'gunner']) if (h.rig[k]) h.rig[k].visible = false; if (h.rig.crew) h.rig.crew.forEach(q => { q.visible = false; }); if (h.rig.muzzle) h.rig.muzzle.visible = false; g.position.set(x, 0, z); g.rotation.y = a; g.add(h.g); T.add(g); addObs(x, z, 1.8, 1.6, true); for (const s of [-1, 1]) part(g, 0.24, 0.14, 0.05, glow(0xfff2c0), s * 0.55, 1, 1.95); };
  function woodsBuild(K) {
    const { T, addObs } = K, C = (x, y, z, r0, r1, h, c, n) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, n || 12), mat(c)); m.position.set(x, y, z); m.userData.tx = 'beam'; T.add(m); return m; };
    truck(new THREE.Group(), T, addObs, -73, -7, 0.25);
    { const m = C(N1[0] - 1.1, 0.42, N1[1] - 1.3, 0.5, 0.44, 5.6, 0x5a4530); m.rotation.set(Math.PI / 2, 0, 0.5); for (const o of [-1.8, 0, 1.8]) addObs(N1[0] - 1.1 + o * 0.45, N1[1] - 1.3 + o * 0.85, 0.7, 0.8, true); }   // the log Bray is behind
    { const m = C(A2[0] + 1.4, 1, A2[1] - 1.5, 0.75, 0.6, 2.2, 0x4e3c2a); m.rotation.z = 0.1; addObs(A2[0] + 1.4, A2[1] - 1.5, 0.9, 2, true); }
    for (const [x, z, s] of [[1.6, 1.4, 1.5], [3.1, 0.2, 1.1], [0, 2.9, 1.0]]) K.rock(A3[0] + x, A3[1] + z, s);
    { const x = CL[0] + 1, z = CL[1] - 1.5; C(x, 4.5, z, 0.95, 0.6, 10, 0x5a4632, 14); for (const a of [0.4, 1.7, 2.9, 4.1, 5.3]) { const q = C(x + Math.sin(a) * 0.9, 0.3, z + Math.cos(a) * 0.9, 0.34, 0.16, 1.7, 0x4e3c2a, 8); q.rotation.set(Math.cos(a) * 1.15, 0, -Math.sin(a) * 1.15); } for (const [a, y, l] of [[Math.PI * 1.45, 4.6, 3.6], [0.6, 5.6, 3], [2.3, 6.4, 2.8], [4.0, 7.3, 2.4], [5.4, 8.0, 2.2]]) { const q = C(x + Math.sin(a) * l / 2, y + 0.25, z + Math.cos(a) * l / 2, 0.24, 0.13, l, 0x5a4632, 9); q.rotation.set(Math.PI / 2 - 0.12, 0, 0, 'YXZ'); q.rotation.order = 'YXZ'; q.rotation.y = a; } const lf = new THREE.MeshLambertMaterial({ color: 0x3c5a2c, flatShading: true }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 1.2 + (i % 5) * 0.62, m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 + (i % 3) * 0.35, 1), lf); m.position.set(x + Math.sin(a) * r, 8.4 + (i * 7 % 6) * 0.62, z + Math.cos(a) * r); m.scale.y = 0.7; T.add(m); } addObs(x, z, 1.1, 9, true); }
  }
  // boot prints and dropped things along the way. They fade in as you come near, so you follow them rather than see them all at once
  const trail = (SM, P, o) => { const M = [], G = new THREE.CircleGeometry(0.1, 8).rotateX(-Math.PI / 2); G.scale(1, 1, 1.9); let s = 0, k = 0; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az), h = Math.atan2(bx - ax, bz - az); for (; s < l; s += o.gap || 0.95) { k++; const u = s / l, e = k % 2 ? 1 : -1, x = ax + (bx - ax) * u + Math.cos(h) * e * 0.2 + Math.sin(k * 1.7) * 0.12, z = az + (bz - az) * u - Math.sin(h) * e * 0.2 + Math.cos(k * 2.1) * 0.12, m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: o.c, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); if (o.spot) m.scale.set(0.5 + (k * 7 % 5) * 0.17, 1, 0.3 + (k * 3 % 4) * 0.1); m.position.set(x, H(x, z) + 0.05, z); m.rotation.y = h + (o.spot ? k : 0); m.renderOrder = 2; battle.add(m); M.push(m); } s -= l; } SM.anim(() => { const c = cmdrSoldier(); if (!c) return; for (const m of M) { const d = Math.hypot(m.position.x - c.x, m.position.z - c.z); m.visible = d < 17; if (m.visible) m.material.opacity = clamp((17 - d) / 9, 0, 1) * o.o; } }); };
  const drop = (SM, x, z, f) => { const g = new THREE.Group(); f(g); g.position.set(x, H(x, z), z); g.rotation.y = x * 3; battle.add(g); g.traverse(q => { if (q.isMesh) q.castShadow = true; }); return g; };
  const B1 = (g, w, h, d, c, x, y, z, rx, ry) => { const m = part(g, w, h, d, mat(c), x, y, z); m.rotation.set(rx || 0, ry || 0, 0); return m; };

  F_.patrol = { lay: 'trail', skin: 'grass', hour: 20.4, tail: 2.2, win: 'THE PATROL COMES HOME', fx: 'set j_patrol, xp 140', msg: '', lost: 'You had to leave the woods without them. Maddox has not sat down since.', done: (T, R) => {
    const f = F(), a = !!R.f.ansel, w = !!R.f.wick, n = 2 + a + w; camp.cr += 60 * n; if (a) { f.saved_ansel = 1; J.join('ansel', 'medic'); } if (w) { f.saved_wick = 1; J.join('wick', 'sniper'); } const h = (30.5 - clockHour()) % 24; camp.t = (camp.t || 0) + h / 24 * DAY;
    EARLY.q.push(['maddox', n === 4 ? 'All four' : n === 3 ? 'Three of four' : 'Two of four', n === 4 ? 'I counted them off the truck. Then I counted them again. Four. I don\u2019t know what to say to you, so I\u2019m going to go and sleep.' : n === 3 ? 'Three. That\u2019s three more than I had this morning. I\u2019ll write the letter for ' + (a ? 'Wick' : 'Ansel') + '. You shouldn\u2019t have to do that as well.' : 'Bray\u2019s asking for the other two. I told him in the morning. ...You went in. Nobody else did. I won\u2019t forget that part.', (a && w ? 'Ansel, a medic, and Wick, a sniper, want to serve with you.' : a ? 'Ansel, a medic, wants to serve with you.' : w ? 'Wick, a sniper, wants to serve with you.' : 'Bray and Dunmore are going home.') + ' +' + 60 * n + ' credits.', 'MISSING PATROL']); }, go(SM, R) {
    const mine = () => regs.filter(r => r.sqM && !r.gone && !r.routing), k = clamp(mine().reduce((t, r) => t + r.alive.length, 0) / 4, 0.8, 2.5), N = q => Math.max(1, Math.round(q * k)), dog = SM.dog(T0[0] - 4, T0[1] + 2), say = (w, t, d) => SM.say(w, t, d || 0.1), f = R.f; dog.a = 1.6;
    // ---- dusk under the trees, and the lamp on your shoulder
    const fg = scene.fog, ff = [fg.near, fg.far]; fg.near = 10; fg.far = 92; if (!SY.dim0) SY.dim0 = [sun.intensity, hemi.intensity]; sun.intensity *= 0.72; hemi.intensity *= 0.95; SY.undo = () => { fg.near = ff[0]; fg.far = ff[1]; }; const lamp = new THREE.SpotLight(0xfff2d8, 2.9, 52, 0.42, 0.6, 1.1); battle.add(lamp, lamp.target); SM.anim(() => { const c = cmdrSoldier(); if (!c) return; const y = H(c.x, c.z) + 1.55, s = Math.sin(VW.hd), q = Math.cos(VW.hd); lamp.position.set(c.x + q * -0.25 + s * 0.3, y, c.z + s * 0.25 + q * 0.3); lamp.target.position.set(c.x + s * 14, y - 1.1 + VW.fpPit * 12, c.z + q * 14); });
    // ---- what they left behind
    trail(SM, PATH.a, { c: 0x1c140c, o: 0.62 }); trail(SM, PATH.b, { c: 0x1c140c, o: 0.62 }); trail(SM, PATH.c, { c: 0x4a1210, o: 0.7, spot: 1, gap: 1.7 }); trail(SM, PATH.c, { c: 0x1c140c, o: 0.5, gap: 1.3 }); trail(SM, PATH.d, { c: 0x1c140c, o: 0.62 }); trail(SM, PATH.e, { c: 0x1c140c, o: 0.4, gap: 1.6 }); trail(SM, PATH.f, { c: 0x1c140c, o: 0.4, gap: 1.6 });
    drop(SM, -51, -8, g => { const q = part(g, 0.34, 0.2, 0.4, mat(0x566048), 0, 0.1, 0); q.rotation.z = 0.4; B1(g, 0.36, 0.05, 0.44, 0x3a4232, 0.02, 0.06, 0, 0, 0.1); }); drop(SM, -39.4, -8.6, g => { B1(g, 0.08, 0.1, 1.05, 0x2a2e30, 0, 0.06, 0); B1(g, 0.07, 0.2, 0.14, 0x33383a, 0, 0.05, 0.1, 0.3); }); drop(SM, -19, -15.4, g => { B1(g, 0.5, 0.26, 0.36, 0x4c5638, 0, 0.13, 0, 0, 0.3); for (let i = 0; i < 5; i++) B1(g, 0.05, 0.05, 0.14, 0xb89a4a, 0.4 + i * 0.09, 0.03, Math.sin(i * 2) * 0.2, 0, i); }); drop(SM, 2.6, -20.6, g => { B1(g, 0.5, 0.02, 0.16, 0xd8d0c0, 0, 0.02, 0, 0, 0.5); B1(g, 0.2, 0.02, 0.2, 0x7a2420, 0.1, 0.03, 0.05, 0, 0.9); }); drop(SM, 6.6, 8.6, g => { for (let i = 0; i < 9; i++) B1(g, 0.03, 0.03, 0.1, 0xc8a850, Math.sin(i * 3) * 0.4, 0.02, Math.cos(i * 2) * 0.4, 0, i); });
    // ---- the four of them
    const man = (k2, x, z, a, o) => SM.person(k2, x, z, a, Object.assign({ sit: 0.02, legs: 0.22 }, o)), W = { bray: man('bray', N1[0] + 0.2, N1[1] - 0.5, 0.9), ansel: man('ansel', A2[0] + 0.4, A2[1] - 0.7, -0.5), wick: man('wick', A3[0] + 0.3, A3[1] + 0.4, -2.6), dunmore: man('dunmore', CL[0] - 0.1, CL[1] - 1.9, -1.7, { sit: 0.3, legs: 0.1 }) }; W.dunmore.dy = 4.55; const HP = { bray: 120, ansel: 90, wick: 110, dunmore: 170 }, up = {};
    const rise = k2 => { const w = W[k2]; w.gone = true; w.m.g.visible = false; const r = SM.hero('s_' + k2, w.x, w.z, { name: TALE.who[k2].n.split(' ').pop(), hp: HP[k2] }); up[k2] = r; f[k2] = 1; r.fT = 0; };
    SM.anim((dt, t) => { const c = cmdrSoldier(); if (!c) return; let i = 0; for (const k2 in up) { const r = up[k2]; i++; if (r.gone || (r.fT -= dt) > 0) continue; r.fT = 1.2; const tx = f.at ? f.at[0] : c.x - Math.sin(VW.hd) * (2 + i * 1.3) + (i % 2 ? 1.6 : -1.6), tz = f.at ? f.at[1] : c.z - Math.cos(VW.hd) * (2 + i * 1.3); r.home.x = tx; r.home.z = tz; if (Math.hypot(r.x - tx, r.z - tz) > (f.at ? 7 : 5)) { r.order = { type: 'move', x: tx, z: tz }; r.dirT = simT + 1.5; } } });
    // ---- the dog leads. He goes on ahead along the trail, and waits for you when you fall behind
    let lead = null; const along = P => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, S, L: S[S.length - 1], s: 0, at(s) { s = clamp(s, 0, this.L); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const u = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; } }; }, follow = P => { lead = P ? along(P) : null; dog.to = null; };
    SM.anim(() => { const c = cmdrSoldier(); if (!lead || !c) { dog.to = null; return; } let bs = lead.s, bd = 1e9; for (let s = lead.s; s <= lead.L; s += 1) { const q = lead.at(s), d = Math.hypot(q[0] - c.x, q[1] - c.z); if (d < bd) { bd = d; bs = s; } } if (bd < 15) lead.s = bs; dog.to = lead.at(lead.s + 8.5); if (Math.hypot(dog.x - c.x, dog.z - c.z) > 30) { const q = lead.at(Math.max(0, lead.s - 2)); dog.x = q[0]; dog.z = q[1]; } });
    const lost = (Q, p) => { if (Q.pt > 40 && Q.lm !== Q.ph) { Q.lm = Q.ph; SM.mark(p, 'This way'); } };   // nobody gets stuck in the woods: after a while the way is marked
    const end = (p, r) => { const c = cmdrSoldier(); return !!c && Math.hypot(c.x - p[0], c.z - p[1]) < r; }, walk = (o, P, p, r, lines, x) => Object.assign({ k: 'task', o, on: () => { f.at = null; follow(P); }, tick: Q => { lost(Q, p); return end(p, r); }, say: lines }, x);
    // ---- the two in the middle: your squad can take one while you take the other
    const send = p => { for (const r of mine()) { r.hold = false; r.role = 'defend'; r.anchor = { x: p[0] - 1.5, z: p[1] + 1 }; r.order = { type: 'move', x: p[0] - 1.5, z: p[1] + 1 }; openGoal(r); } }, crew = m => mine().filter(r => r.alive.some(s => Math.hypot(s.x - m.x, s.z - m.z) < 5)).length && army.C.filter(s => !s.dead && Math.hypot(s.x - m.x, s.z - m.z) < 26).length === 0, left = (n, l) => (Q, m) => n + '<div style="font-size:15px">' + Math.max(0, Math.ceil(l - Q.pt)) + 's</div>';
    const gone = (k2, t) => () => { f['x' + k2] = 1; const w = W[k2]; w.end = null; const i = R.folk.indexOf(w); if (i >= 0) R.folk.splice(i, 1); if (w.m.rig.head) w.m.rig.head.rotation.set(0.55, 0, 0.12); w.m.rig.torso.rotation.x += 0.1; say('note', t); }, saved = (k2, w, t) => () => { rise(k2); say(w, t); };
    return [
      { k: 'go', o: 'Look at the truck they left', at: () => [-70.6, -4], r: 4.5, m: 'Their truck', say: [[1, 'maddox', 'That\u2019s our truck. The engine was warm when I got back to it. It isn\u2019t now.'], [8, 'maddox', 'I\u2019m going round by the east road with a driver. I\u2019ve got one good arm and it\u2019s the wrong one. Follow the dog.']] },
      walk('Follow {dog} and the boot prints', PATH.a, N1, 4.6, [[1.5, 'maddox', 'Four sets of boots, going in. If you see mine coming out, I was running.'], [12, 'maddox', 'Bray drops things. Follow the things.']]),
      { k: 'use', o: 'Patch him up', at: () => [N1[0] + 1.1, N1[1] + 0.3], m: 'Bray', l: 'patch him up', s: 3.5, on: () => { follow(null); }, say: [[0.4, 'bray', 'Don\u2019t shoot. Is that a dog? Oh, thank God. I thought you were the other thing.'], [6, 'bray', 'Leg. It went in one side and got bored. I can walk if I swear.']], off: () => { rise('bray'); SM.foe(N(3), 6, 2, 1); } },
      { k: 'kill', o: 'They heard you', say: [[0.3, 'bray', 'That\u2019s the other thing!']], off: () => { for (const r of mine()) r.role = 'follow'; } },
      walk('Keep following the prints', PATH.b, FK, 5, [[1, 'bray', 'We split up. I\u2019d like it written down that I said it was a bad idea.'], [8, 'bray', 'Ansel was hit. He\u2019s our medic. That\u2019s the sort of day it was.']], { off: () => { follow(null); SM.foe(N(2), A2[0] + 10, A2[1] + 6); SM.foe(N(3), A3[0] + 4, A3[1] - 24, 1); SM.ask('patrol_fork', () => { const q = F(), c = f.send = q.pfl ? 'l' : q.pfr ? 'r' : 0; delete q.pfl; delete q.pfr; if (c === 'l') send(A2); else if (c === 'r') send(A3); follow(c === 'l' ? PATH.d : PATH.c); }); } }),
      { k: 'both', o: () => f.ansel || f.xansel ? 'Get to Wick' : f.wick || f.xwick ? 'Get to Ansel' : 'Two men, two trails. Neither of them has long', on: () => {}, a: { at: () => [A2[0] - 0.4, A2[1] + 0.3], m: left('Blood trail', 85), l: 'stop the bleeding', s: 4, t: 85, c: 0xff8a7a, crew, ok: () => { saved('ansel', 'ansel', 'You\u2019ve got it on backwards. No, leave it. It\u2019s working. It\u2019s lovely.')(); if (!f.wick && !f.xwick && f.send !== 'r') follow([A2, [6, -22], FK, [6, 8], [10, 26], A3]); }, late: gone('ansel', 'Ansel stopped answering a minute ago. He used the last of his bandages on somebody else. You take his tags.') }, b: { at: () => [A3[0] - 0.7, A3[1] - 0.4], m: left('Gunfire', 125), l: 'get him up', s: 2.6, t: 125, c: 0x8fd0ff, crew, ok: () => { saved('wick', 'wick', 'I had one round left. I\u2019d named it.')(); if (!f.ansel && !f.xansel && f.send !== 'l') follow([A3, [10, 26], FK, [2, -20], A2]); }, late: gone('wick', 'The shooting from the rocks has stopped. Wick is sitting with his back to the biggest one, looking the right way. You take his tags.') }, say: [[4, 'wick', 'Anybody? Wick. I\u2019m in the rocks. I can hold them for a bit. It\u2019s a small bit.'], [40, 'ansel', 'It\u2019s Ansel. I\u2019m getting quite cold. That\u2019s not a complaint, it\u2019s a symptom.']], off: () => { for (const r of mine()) { r.role = 'follow'; r.hold = false; } SM.say('dunmore', 'This is Dunmore. If anybody is left. I am in a tree.', 1.5); SM.say('dunmore', 'I have been in the tree since yesterday. They are camped underneath it. Please hurry, and please don\u2019t shoot the tree.', 2); } },
      { k: 'task', o: 'Follow {dog} to the clearing', on: () => { const c = cmdrSoldier(); follow(c && c.z > 0 ? PATH.f : PATH.e); SM.foe(N(4), CL[0] + 3, CL[1] + 5); SM.foe(N(3), CL[0] - 2, CL[1] - 7); }, tick: Q => { lost(Q, CL); return end(CL, 34); } },
      { k: 'kill', o: 'Clear them away from the tree', on: () => { follow(null); }, say: [[1, 'dunmore', 'I can see you. Don\u2019t wave.'], [14, 'dunmore', 'That one owes me an apology. He sang.']] },
      { k: 'use', o: 'Get Dunmore down', at: () => [CL[0] - 1.6, CL[1] - 2.2], m: 'Dunmore', l: 'help him down', s: 2, say: [[0.5, 'dunmore', 'I may have to be talked through this. I went up a great deal faster.']], off: () => { const w = W.dunmore; let t = 0; w.sit = 0; SM.anim(dt => { if (w.gone) return; t += dt; w.dy = 4.55 * (1 - Math.min(1, t / 1.6) ** 2); if (t > 1.7) { rise('dunmore'); say('dunmore', 'Right. Ground. Hello. {ds}'.replace('{ds}', f.xansel || f.xwick ? 'Where\u2019s ' + (f.xansel && f.xwick ? 'everybody' : f.xansel ? 'Ansel' : 'Wick') + '? ...No. All right. Later. Walk.' : 'Four. Is that four? That\u2019s all of us. I\u2019m not crying, it\u2019s sap.')); } }); } },
      { k: 'go', o: 'Get them to the east road', at: () => EX, r: 8, m: 'Maddox\u2019s truck', on: () => { follow(PATH.g); if (!f.trk) { f.trk = 1; truck(new THREE.Group(), battle, (x, z, r, h) => SM.solid(x, z, r, h), EX[0] + 2.5, EX[1] - 5, Math.PI); const m = SM.person('maddox', EX[0] - 0.4, EX[1] - 3.4, -1.6, {}); m.idle = 'listen'; } SM.foe(N(4), CL[0] - 32, CL[1] + 12, 1); SM.foe(N(3), CL[0] - 30, CL[1] - 16, 1); }, say: [[2.4, 'maddox', 'I\u2019m on the east road. I can see torches in the trees behind you, and they aren\u2019t yours!']] },
      { k: 'hold', o: 'Hold them off while they climb in', at: () => EX, r: 11, m: 'The truck', s: 26, on: () => { f.at = [EX[0] + 1, EX[1] - 2]; follow(null); }, say: [[0.6, 'maddox', 'Get in, get in, mind the arm, GET IN!'], [9, 'bray', 'There\u2019s a dog on my leg. The bad leg. Nobody move him.'], [18, 'maddox', 'That\u2019s everybody. That\u2019s everybody there is. Drive!']] }]; } };

  S_.patrol_fork = { set: 'radio', t: `
note: {dog} stops where the trail splits. He looks left, and whines. He looks right, and his ears go up.
bray: Left's blood. That'll be Ansel. He's not got long, he was the colour of paper.
note: On the right, a long way off, somebody is firing one shot at a time.
bray: And that's Wick, counting. You've got a squad. You could be in two places.
* Squad, follow the blood. I'll go to the shooting. => l ~ set pfl
* Squad, go to the shooting. I'll follow the blood. => r ~ set pfr
* We stay together. The blood first. => s
= l
bray: Right you are. Run, would you? I can't.
-> end
= r
bray: Right you are. Run, would you? I can't.
-> end
= s
bray: Then we'd better be quick twice.` };
  S_.patrol_ask = { set: 'radio', t: `
maddox: You're the one with the dog.
? j_lost -> again
note: One arm is strapped across his chest. He has mud up to the collar, and he hasn't washed it off.
maddox: Four of my lot are in the woods north of the river. Bray, Ansel, Wick, and the sergeant. We walked into something yesterday. They told me to run for help, so I ran.
* And did you get any? => help
* You did what they told you. => told
= help
maddox: I got a form. I've filled it in. It asks if they're "essential".
-> ask
= told
maddox: Yeah. That's what I keep saying to it.
= again
maddox: You came out without them. I'm not blaming you. I'd be quick to blame, if I hadn't done it first.
= ask
maddox: They left prints. A dog could follow it. I'll meet you on the far road with a truck. Some of them were hurt, so it'll matter how fast you go.
* Show me where. => yes ~ set job_go
* I can't, not today. => no
= yes
maddox: Now? You mean now. Right. Yes. This way.
-> end
= no
maddox: No. Course. I'll be here. I haven't really worked out where else to be.` };

  // ---------------------------------------------------------------- Supply run: one long road that doubles back on itself, from the depot to the gate
  const RW = [[176, -166], [120, -160], [60, -146], [0, -156], [-60, -146], [-112, -150], [-146, -128], [-140, -96], [-96, -84], [-40, -96], [20, -86], [76, -98], [128, -88], [162, -56], [158, -4], [170, 48], [150, 104], [100, 132], [44, 120], [-10, 138], [-68, 130], [-98, 100], [-78, 72], [-20, 76], [34, 66], [78, 74], [104, 48], [84, 14], [40, 2], [0, 0], [-60, 0], [-84, 0]];
  const RP = (() => { const P = [], c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); for (let i = 0; i < RW.length - 1; i++) { const a = RW[Math.max(0, i - 1)], b = RW[i], d = RW[i + 1], e = RW[Math.min(RW.length - 1, i + 2)]; for (let k = 0; k < 4; k++) P.push([c(a[0], b[0], d[0], e[0], k / 4), c(a[1], b[1], d[1], e[1], k / 4)]); } P.push(RW[RW.length - 1]); return P; })(), RS = RP.reduce((S, p, i) => { S.push(i ? S[i - 1] + Math.hypot(p[0] - RP[i - 1][0], p[1] - RP[i - 1][1]) : 0); return S; }, []), RL = RS[RS.length - 1];
  const at = s => { s = clamp(s, 0, RL - 0.01); let i = 1; while (RS[i] < s) i++; const a = RP[i - 1], b = RP[i], u = (s - RS[i - 1]) / (RS[i] - RS[i - 1] || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])]; };
  const near = (x, z, s0, w) => { let bs = s0, bd = 1e9; for (let s = Math.max(0, s0 - (w || 25)); s <= Math.min(RL, s0 + (w || 60)); s += 1.5) { const p = at(s), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; bs = s; } } return [bs, bd]; };
  function road(M, L, K) {
    M.direct = true; const f0 = K.roll(0.8); L.f = (x, z) => { const d = lPath(x, z, RP), g = sstep(-34, 0, x) + sstep(52, 80, Math.abs(z)), e = Math.min(1, g); return 2 + ((f0(x, z) - 2) * sstep(3, 18, d) + (4.5 + 3 * Math.sin(x * 0.04 + z * 0.03)) * sstep(9, 30, d)) * e; };
    K.road(RP, 9); K.road([[-100, 0], [-34, 0]], 58); K.road([[186, -166], [160, -166]], 34); L.sc = { rocks: 120, trees: 150, bush: 190, tufts: 1400, rub: 60 }; L.cp = [[20, -40], [60, -30], [20, 30]];
  }
  function depot(K) {
    const { T, addObs } = K, B = (x, y, z, w, h, d, c, ry, tx) => { const m = part(T, w, h, d, mat(c), x, y, z); if (ry) m.rotation.y = ry; if (tx) m.userData.tx = tx; return m; };
    for (const [x, z, a] of [[186, -178, 0], [186, -152, 0]]) { B(x, 1.5, z, 11, 3.2, 7, 0x6a7058, a, 'metal'); B(x, 3.25, z, 11.8, 0.3, 7.8, 0x4a5040, a, 'metal'); B(x - 5.55, 1.3, z, 0.1, 2.6, 3.4, 0x2a2e2a); for (let i = -1; i <= 1; i++) for (let j = 0; j < 2; j++) addObs(x + i * 3.6, z - 1.6 + j * 3.2, 2.3, 3.2, true); MAP.boxes.push([x - 5.5, x + 5.5, z - 3.5, z + 3.5, 3.2, 0]); }
    for (const [x, z, n] of [[172, -178, 3], [176, -180, 2], [174, -153, 3], [168, -152, 1]]) for (let i = 0; i < n; i++) { B(x + Math.sin(i * 2) * 0.12, 0.55 + i * 1.06, z, 1.4, 1.04, 1.2, [0x5a6250, 0x6b5038, 0x4d5a3a][i % 3], i * 0.2, 'wood'); if (!i) addObs(x, z, 0.95, n, true); }
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.1, 14), mat(i % 2 ? 0x8a3a2a : 0x3a4a5a)); m.position.set(180 + (i % 3) * 0.85, 0.55, -159.5 + (i / 3 | 0) * 0.85); m.userData.tx = 'metal'; T.add(m); } addObs(181, -159, 1.3, 1.1, true);
  }
  // ---- the truck: six wheels, a cab, an open bed, and a Warthog's gun on a post behind the cab
  BUILD.lorry = () => {
    const h = BUILD.hog(), g = new THREE.Group(), bm = bmat(0x5e6444), P = mat(0x4a5038), D = mat(0x1e2022), M = mat(0x767c72), W = mat(0x7a5c3a), gl = mat(0x27485c), rig = { wheels: [] }, ch = new THREE.Group(); g.add(ch); rig.ch = ch;
    const body = hull(ch, bm, [[1.0, 0.95, 1.12], [3.7, 0.9, 1.0], [3.86, 1.3, 1.0], [3.66, 1.66, 1.0], [2.55, 1.82, 1.08], [1.0, 1.82, 1.14]]); hull(ch, D, [[-3.5, 0.72, 0.5], [3.5, 0.66, 0.5], [3.5, 0.98, 0.56], [-3.5, 1.02, 0.56]]);
    hull(ch, bm, [[1.0, 1.8, 1.1], [2.6, 1.78, 1.04], [2.2, 2.72, 0.92], [1.08, 2.76, 0.96]]); hull(ch, P, [[1.0, 2.72, 0.98], [2.3, 2.68, 0.94], [2.2, 2.84, 0.88], [1.06, 2.88, 0.92]]);
    { const w = part(ch, 1.66, 0.62, 0.05, gl, 0, 2.26, 2.45); w.rotation.x = -0.4; part(ch, 0.06, 0.7, 0.07, D, 0, 2.26, 2.48).rotation.x = -0.4; } for (let i = 0; i < 6; i++) part(ch, 0.09, 0.42, 0.06, M, -0.5 + i * 0.2, 1.3, 3.84); part(ch, 2.3, 0.26, 0.2, D, 0, 0.86, 3.9); part(ch, 1.3, 0.06, 0.9, P, 0, 1.8, 3.1);
    for (const e of [-1, 1]) { part(ch, 0.04, 0.5, 0.78, gl, e * 1.03, 2.26, 1.66).rotation.z = e * 0.12; part(ch, 0.34, 0.24, 0.1, glow(0xfff2c0), e * 0.78, 1.28, 3.86); part(ch, 0.24, 0.12, 0.06, glow(0xff4030), e * 0.95, 1.06, -3.76); part(ch, 0.1, 0.4, 0.26, D, e * 1.34, 2.1, 2.45); hull(ch, P, [[1.5, 1.05, 0.28], [1.8, 1.42, 0.28], [2.9, 1.42, 0.28], [3.2, 1.05, 0.28], [3.0, 1.05, 0.28], [2.75, 1.28, 0.28], [1.95, 1.28, 0.28], [1.7, 1.05, 0.28]], e * 1.16, 0, 0); part(ch, 0.1, 0.62, 4.5, W, e * 1.2, 1.55, -1.5); for (let i = 0; i < 4; i++) part(ch, 0.14, 0.9, 0.14, D, e * 1.22, 1.5, 0.6 - i * 1.4); part(ch, 0.3, 0.5, 1.0, M, e * 0.95, 0.86, 0.35); }
    part(ch, 2.5, 0.14, 4.6, W, 0, 1.2, -1.5); part(ch, 2.4, 0.6, 0.1, W, 0, 1.52, -3.74); part(ch, 0.12, 1.4, 0.12, D, 0.95, 2.5, 0.88);
    for (const e of [-1, 1]) for (const z of [2.35, -1.3, -2.75]) { const st = new THREE.Group(); st.position.set(e * 1.16, 0.62, z); g.add(st); const f = z > 0, sp = f ? new THREE.Group() : st; if (f) st.add(sp); wheelKit(sp, e, 0.62, 0.44, { sp: 8 }); rig.wheels.push({ spin: sp, r: 0.62, steer: f ? st : null, front: f }); }
    const hr = h.rig, tur = hr.tur; ch.add(tur); tur.position.set(0, 2.3, 0.28); part(ch, 0.9, 1.0, 0.9, P, 0, 1.75, 0.3); rig.tur = tur; rig.brl = hr.brl; rig.muzzle = hr.muzzle; rig.gunner = hr.gunner; rig.gRig = hr.gRig; ch.add(hr.driver); hr.driver.position.y += 0.62; hr.driver.position.z = 1.62; hr.driver.position.x = -0.48; rig.driver = hr.driver; rig.dRig = hr.dRig; return { g, body, rig };
  };
  BUILD.rcar = () => { const b = BUILD.hog(), cs = [0x7a4a2c, 0x6a5a44, 0x5a3a30][Math.random() * 3 | 0], c = new THREE.Color(cs), S = new Map(); b.g.traverse(o => { if (!o.isMesh || !o.material || !o.material.color || o.material.isMeshBasicMaterial) return; if (!S.has(o.material)) { const m = o.material.clone(); m.color.lerp(c, m.color.r + m.color.g + m.color.b < 0.45 ? 0.12 : 0.62); S.set(o.material, m); } o.material = S.get(o.material); }); return b; };
  const veh0 = { mLoss: 38, hh: 2.8, veh: true }; DEFS.lorry = Object.assign({}, DEFS.hog, veh0, { key: 'lorry', name: 'Supply truck', n: 1, hp: 820, spd: 5, turn: 1.4, range: 46, dmg: 11, hr: 2.5, hh: 3.2, aimY: 1.6, ab: null, abName: null, targeted: false }); DEFS.rcar = Object.assign({}, DEFS.hog, veh0, { key: 'rcar', name: 'Raiders', tag: 'REB', side: 'C', n: 1, hp: 150, dmg: 2.6, range: 38, spd: 8, acc2: 8, hr: 1.8, aimY: 1.2, ab: null, abName: null, targeted: false });
  DRV.lorry = [14.5, 7, 1.75]; CHASE.lorry = 12.5; ENGK.lorry = 'truck'; ENGK.rcar = 'car'; DSEAT.lorry = [-0.48, 1.92, 1.62]; SEATS.lorry = [[0.6, 1.62, -0.6, 1.2, 'stand'], [-0.6, 1.62, -0.6, -1.2, 'stand'], [0.95, 1.9, -2.5, 1.7, 'sit'], [-0.95, 1.9, -2.5, -1.7, 'sit'], [0.3, 1.95, -3.4, 3.14, 'sit'], [-0.4, 1.95, -3.4, 3.14, 'sit'], [0.95, 1.9, -1.6, 1.6, 'sit'], [-0.95, 1.9, -1.6, -1.6, 'sit']];

  // ---- two seats. At the wheel, one of your men works the gun. On the gun, Perrin keeps her on the road
  let Rn = null; J.run = () => Rn && VW.ride === Rn.w ? Rn : null; J.seat = () => { const r = J.run(); return r ? r.gun ? 'WHEEL' : 'GUN' : ''; };
  const sw0 = swapWeapon; swapWeapon = function () { const r = J.run(); if (!r) return sw0.apply(this, arguments); r.gun = !r.gun; r.sw = (r.sw || 0) + 1; VW.fire = VW.tfire = false; snd('clack'); say(r.gun ? 'You take the gun. Perrin drives' : 'You take the wheel. Perrin takes the gun'); if (!r.gun) { VW.hd = r.w.ang; VW.fpPit = -0.08; } };
  const dv0 = driveVeh; driveVeh = function (s, dt) { const r = J.run(); if (!r || s !== r.w) return dv0.apply(this, arguments); const mv = VW.mv, hd = VW.hd; if (r.stall) VW.mv = [0, 0]; else if (r.gun) { const q = at(r.s + 9 + Math.abs(s.vs) * 0.55), w = Math.atan2(q[0] - s.x, q[1] - s.z), b = Math.abs(angDiff(s.ang, w)); VW.hd = w; VW.mv = [0, clamp(0.86 - b * 0.45, 0.4, 0.86)]; } try { dv0(s, dt); } finally { VW.mv = mv; VW.hd = hd; } };
  const vf0 = vehFire; vehFire = function (s) { const r = J.run(); if (!r || s !== r.w || r.gun) { VW.gunT = null; return vf0.apply(this, arguments); } let b = null, bd = 46; for (const e of army.C) { if (e.dead) continue; const d = Math.hypot(e.x - s.x, e.z - s.z) - (e.def.veh ? 8 : 0); if (d < bd) { bd = d; b = e; } } r.gt = b; if (!b) { VW.gunT = null; return; } const j = Math.sin(simT * 3.1) * 0.9, A = VW.gunT = { x: b.x + j, z: b.z + Math.cos(simT * 2.3) * 0.9, y: H(b.x, b.z) + (b.def.aimY || 1), elv: b.elv || 0, def: b.def, vx: b.vx || 0, vz: b.vz || 0 }, f = VW.fire, t = VW.tfire, a = VW.at, d0 = s.def; VW.fire = Math.sin(simT * 2.6) > -0.1; VW.tfire = false; VW.at = A; s.def = Object.assign({}, d0, { dmg: d0.dmg * 0.55 }); try { vf0(s); } finally { VW.fire = f; VW.tfire = t; VW.at = a; s.def = d0; } };
  const dp0 = drivePlayer; drivePlayer = function (s, w) { dp0.apply(this, arguments); const r = J.run(); if (!r || w !== r.w) return; if (r.gun) { s.g.visible = false; s.showR = false; } if (w.rig.driver) w.rig.driver.visible = !!r.gun; CHASE.lorry += ((r.gun ? 8.6 : 12.5) - CHASE.lorry) * 0.06; };
  const vh0 = vehHud; vehHud = function (w) { vh0.apply(this, arguments); const r = J.run(); if (!w || !r || w !== r.w) return; const e = $('vhT'), t = r.stall ? 'She will not go' : r.gun ? (w.reloadT > 0 ? 'Reloading ' + w.reloadT.toFixed(1) + 's' : w.mag + ' / ' + w.def.mag) + '  \u00b7  ' + (pad() ? 'Y' : 'WHEEL') + ': drive' : 'You drive, Perrin shoots  \u00b7  ' + (pad() ? 'Y' : 'GUN') + ': swap seats'; if (e && e._t !== t) e.textContent = e._t = t; };

  F_.convoy = { lay: 'convoy', skin: 'desert', hour: 17.2, foe: 'R', name: 'Raiders', tail: 2.4, win: 'THE TRUCK MADE IT', fx: 'set j_convoy, xp 140', msg: '', lost: 'The truck burned on the road. Perrin walked home and has not stopped talking about it.', done: (T, R) => { const n = R.f.crates; camp.cr += 60 * n; J.join('perrin'); EARLY.q.push(['perrin', n + ' of 6 crates', n === 6 ? 'Six. All six! Do you know what I normally get home with? The truck. If that.' : n > 2 ? 'I\u2019ve told the quartermaster the others were empty. They weren\u2019t. One was cake.' : 'Well. The truck\u2019s here. We\u2019re here. The road\u2019s got a lovely lot of crates on it.', 'Perrin wants to serve with you. +' + 60 * n + ' credits.', 'SUPPLY RUN']); Rn = null; }, go(SM, R) {
    const mine = () => regs.filter(r => r.sqM && !r.gone && !r.routing), f = R.f, S = at(14), say2 = (w, t, d) => SM.say(w, t, d || 0.1);
    { let n = 0; for (const s of army.U) { const c = s.reg.cmdr, a = n * 2.4, q = c ? 0 : 1.6 + Math.sqrt(n) * 1.3; if (!c) n++; const x = 170 + (c ? 0 : Math.cos(a) * q), z = -170.5 + (c ? 0 : Math.sin(a) * q); s.x = s.px = s.slotX = x; s.z = s.pz = s.slotZ = z; s.ang = S[2]; s.g.position.set(x, H(x, z), z); } for (const r of regs) if (r.side === 'U') { const s = r.alive[0]; if (s) { r.x = s.x; r.z = s.z; r.facing = S[2]; r.order = null; r.role = 'follow'; } } VW.hd = S[2]; }
    const tr = makeReg('lorry', S[0], S[1], Object.assign({}, DEFS.lorry)), w = tr.soldiers[0], run = Rn = { w, s: 14, gun: false, stall: false }; tr.hold = true; if (tr.banner) tr.banner.visible = false; w.ang = tr.facing = S[2]; w.x = w.slotX = S[0]; w.z = w.slotZ = S[1]; f.crates = 6; J.dbg = { run, at, RL, near };
    // ---- six crates on the bed. A hard enough beating shakes one loose
    const box = i => { const g = new THREE.Group(), c = [0x5a6250, 0x6b5038, 0x4d5a3a][i % 3]; part(g, 0.86, 0.8, 0.8, mat(c), 0, 0, 0); for (const e of [-1, 1]) { part(g, 0.9, 0.09, 0.84, mat(0x3a3a2e), 0, e * 0.3, 0); } part(g, 0.3, 0.2, 0.02, glow(0xffc93a), 0, 0.02, 0.41); g.traverse(q => { if (q.isMesh) q.castShadow = true; }); return g; }, CR = []; for (let i = 0; i < 6; i++) { const g = box(i); g.position.set((i % 2 ? 1 : -1) * 0.5, 1.68, -0.75 - (i >> 1) * 0.98); g.rotation.y = (i * 7 % 3 - 1) * 0.06; w.rig.ch.add(g); CR.push(g); }
    const fly = []; const toss = (g, x, y, z, vx, vy, vz) => { battle.add(g); g.position.set(x, y, z); fly.push({ g, vx, vy, vz, r: Math.random() * 5, t: 0 }); };
    const shed = () => { const g = CR.pop(); if (!g) return; f.crates = CR.length; const v = new THREE.Vector3(); g.getWorldPosition(v); w.rig.ch.remove(g); toss(g, v.x, v.y, v.z, Math.sin(w.ang) * w.vs * 0.4 + 2, 5, Math.cos(w.ang) * w.vs * 0.4); snd('clack'); say2('perrin', ['There goes one!', 'That was a crate! That was a CRATE!', 'We are getting lighter, and I don\u2019t like why!', 'Stop posting it to people!'][CR.length % 4]); };
    // ---- the raiders: they come up behind on the road, weave, shoot, and fall back
    const cars = f.cars = [], car = (ds, lane) => { const q = at(run.s + ds), r = makeReg('rcar', q[0], q[1], Object.assign({}, DEFS.rcar)), s = r.soldiers[0]; r.ai.alert = true; r.ai.cmd = true; r.spotU = true; if (r.banner) r.banner.visible = false; s.ang = r.facing = q[2]; const c = { r, s, p: run.s + ds, v: 15, lane, gap: ds > 0 ? 9 : -9 - cars.length % 3 * 4, k: Math.random() * 6, t: 0 }; cars.push(c); return c; }, alive = () => cars.filter(c => !c.s.dead && !c.r.gone).length;
    let nx = 0, want = 0, sent = 0, max = 0; const wave = (n, m) => { max = m; want = n; sent = 0; nx = 0.5; };
    SM.anim((dt, t) => {
      const c = cmdrSoldier(); if (w.dead) { if (!R.lose) { R.lose = 1; } return; } if (VW.ride !== w) { tr.order = null; tr.hold = true; w.vs = 0; w.slotX = w.x; w.slotZ = w.z; tr.x = w.x; tr.z = w.z; } if (VW.cmdr.cmDown && !mine().length) { f.dn = (f.dn || 0) + dt; if (f.dn > 21) R.lose = 1; } else f.dn = 0;
      const n = near(w.x, w.z, run.s); if (n[1] < 26) run.s = n[0]; run.off = n[1]; const lim = w.def.hp * (CR.length - 0.35) / 6; if (w.hp < lim && CR.length > 1 && t > (f.sh || 0)) { f.sh = t + 2.5; shed(); }
      if (VW.ride === w && !run.stall && Math.abs(w.vs) < 0.7 && (run.gun || Math.hypot(VW.mv[0], VW.mv[1]) > 0.4)) { f.st = (f.st || 0) + dt; if (f.st > 3.2) { f.st = 0; const q = at(run.s + 3); w.x = w.px = q[0]; w.z = w.pz = q[1]; w.ang = q[2]; w.vs = 2; if (!run.gun) VW.hd = q[2]; say('Back on the road'); } } else f.st = 0;
      if (run.stall && Math.random() < dt * 9) puff(w.x + Math.sin(w.ang) * 3.4 + Math.random() - 0.5, w.z + Math.cos(w.ang) * 3.4 + Math.random() - 0.5);
      if (R.mk && R.mk[0] && R.mk[0].q.road) { const m = R.mk[0], q = at(run.s + 46); m.x = q[0]; m.z = q[1]; m.g.position.set(q[0], H(q[0], q[1]), q[1]); }
      if (sent < want && (nx -= dt) <= 0 && alive() < max && VW.ride === w) { nx = 4.5; sent++; car(-46, sent % 2 ? 2.6 : -2.6); }
      for (const q of cars) { const s = q.s, r = q.r; if (s.dead || r.gone || q.park) continue; q.t += dt; r.order = null; r.routing = false; r.morale = 100; r.spotU = true; const gap = q.p - run.s, tg = q.gap + Math.sin(t * 0.5 + q.k) * 6, lead = clamp((tg - gap) * 0.55, -9, 7), v = clamp(Math.max(0, w.vs) + lead, q.back ? -4 : 0, 19); q.v += clamp(v - q.v, -14 * dt, 9 * dt); q.p = clamp(q.p + q.v * dt, 1, RL - 34); const near2 = Math.abs(q.p - run.s) < 8, lat = q.lane * (near2 ? 1.35 : 1) + Math.sin(t * 0.9 + q.k) * 0.7, u = at(q.p), a = u[2], x = u[0] + Math.cos(a) * lat, z = u[1] - Math.sin(a) * lat; const ox = s.x, oz = s.z; s.px = ox; s.pz = oz; s.x = s.slotX = r.x = x; s.z = s.slotZ = r.z = z; const mv = Math.hypot(x - ox, z - oz), wa = mv > 0.03 ? Math.atan2(x - ox, z - oz) : a; s.ang = turnToward(s.ang, Math.abs(angDiff(a, wa)) < 1 ? wa : a, 3 * dt); r.facing = s.ang; s.vs = 0; s.g.position.set(x, H(x, z), z); if (s.rig.wheels) for (const o of s.rig.wheels) o.spin.rotation.x += q.v * dt / o.r; if (q.v > 6 && Math.random() < dt * 5) puff(x - Math.sin(a) * 2, z - Math.cos(a) * 2); }
      for (let i = fly.length - 1; i >= 0; i--) { const q = fly[i], p = q.g.position; q.t += dt; q.vy -= 14 * dt; p.x += q.vx * dt; p.y += q.vy * dt; p.z += q.vz * dt; q.g.rotation.x += q.r * dt; q.g.rotation.z += q.r * 0.7 * dt; const y = H(p.x, p.z) + 0.4; if (p.y < y) { p.y = y; if (Math.abs(q.vy) > 3) { q.vy *= -0.35; q.vx *= 0.6; q.vz *= 0.6; q.r *= 0.6; } else fly.splice(i, 1); } }
      for (const b of f.wall || []) { if (b.hit || Math.hypot(b.x - w.x, b.z - w.z) > 3.6) continue; b.hit = 1; toss(b.g, b.g.position.x, b.g.position.y, b.g.position.z, Math.sin(w.ang) * w.vs * 0.8 + Math.random() * 4 - 2, 4 + Math.random() * 4, Math.cos(w.ang) * w.vs * 0.8 + Math.random() * 4 - 2); w.vs *= 0.94; jolt(0.2); snd('hurt', b.x, b.z); }
    });
    const RD = { k: 'task', at: () => at(run.s + 46), m: 'The road', r: 0.6, road: 1 }, st = (o, s1, x) => Object.assign({}, RD, { o: () => o + ' (truck ' + Math.max(1, Math.round(w.hp / w.def.hp * 100)) + '%, ' + CR.length + ' crates)', tick: () => run.s > s1 }, x), sit = o => ({ k: 'task', o, at: () => [w.x, w.z], m: 'The truck', r: 3.4, tick: () => VW.ride === w });
    const S1 = 520, S2 = 830, S3 = RL - 150;
    return [
      { k: 'use', o: 'Load the last crate', at: () => { const q = at(15.5); return [q[0] - Math.sin(q[2]) * 6.4, q[1] - Math.cos(q[2]) * 6.4]; }, m: 'Tailgate', l: 'load it', s: 2, say: [[0.8, 'perrin', 'Six crates. Medical, rounds, boots, and one that just says "Do not shake".'], [8, 'perrin', 'It\u2019s a mile and a half. It\u2019s only the middle bit that\u2019s dreadful.']] },
      Object.assign(sit('Get in the truck'), { say: [[0.5, 'perrin', 'In you get. Your lot can ride on the crates. Everybody does.']] }),
      st('Drive', 150, { say: [[1, 'perrin', 'Swap seats whenever you like. I can do both. I can\u2019t do both at once, that\u2019s been established.'], [9, 'perrin', 'Dust behind us. Tell me that\u2019s ours.']], off: () => wave(4, 2) }),
      st('Get away from the raiders', S1 - 60, { say: [[0.6, 'perrin', 'It isn\u2019t ours!'], [14, 'perrin', 'If they pull alongside, lean on them!']], off: () => { max = 1; f.wall = []; const q = at(S1), a = q[2]; for (let i = -4; i <= 4; i++) for (let j = 0; j < 2; j++) { const x = q[0] + Math.cos(a) * i * 1.05, z = q[1] - Math.sin(a) * i * 1.05, g = box(i + 9 + j); g.position.set(x, H(x, z) + 0.45 + j * 0.82, z); g.rotation.y = a + i * 0.1; battle.add(g); f.wall.push({ g, x, z }); } for (const e of [-1, 1]) { const u = at(S1 + 9), c = car(S1 + 9 - run.s, 0); c.park = 1; const x = u[0] + Math.cos(u[2]) * e * 7.5, z = u[1] - Math.sin(u[2]) * e * 7.5; Object.assign(c.s, { x, z, px: x, pz: z, slotX: x, slotZ: z, ang: u[2] + 1.57 * e }); c.r.x = x; c.r.z = z; c.r.hold = true; c.r.facing = c.s.ang; c.s.g.position.set(x, H(x, z), z); } SM.foe(4, at(S1 + 16)[0] + 3, at(S1 + 16)[1] + 5, 1); } }),
      st('A roadblock. Go straight through it', S1 + 45, { say: [[0.3, 'perrin', 'They\u2019ve put boxes across the road. BOXES. Don\u2019t you dare slow down.']], off: () => { say2('perrin', 'HA! Did you see that? Did you SEE that?'); wave(4, 2); } }),
      st('Keep going', S2, { say: [[12, 'perrin', 'That noise is new. I know all her noises, and that\u2019s a new one.']], off: () => { want = sent; run.stall = true; } }),
      { k: 'task', o: 'She is slowing down', tick: () => Math.abs(w.vs) < 0.4, say: [[0.2, 'perrin', 'Radiator! They\u2019ve put a hole in the radiator!']] },
      { k: 'use', o: () => VW.ride === w ? 'Get out and patch the radiator (' + (pad() ? 'A' : 'EXIT') + ')' : 'Patch the radiator', at: () => [w.x + Math.sin(w.ang) * 5.1, w.z + Math.cos(w.ang) * 5.1], m: 'Radiator', l: 'patch it', s: 5, on: () => { const q = at(run.s - 40), a = q[2]; SM.foe(3, q[0] + Math.cos(a) * 24, q[1] - Math.sin(a) * 24, 1); SM.foe(3, q[0] - Math.cos(a) * 26, q[1] + Math.sin(a) * 26, 1); }, say: [[1.2, 'perrin', 'There\u2019s tape under the seat. I\u2019ll stay on the gun. You\u2019ve got nicer hands.'], [10, 'perrin', 'They\u2019re coming down off the rocks. On FOOT. That\u2019s just rude.']], off: () => { run.stall = false; w.hp = Math.min(w.def.hp, w.hp + 90); say2('perrin', 'She\u2019s going! She\u2019s going! Get in!'); } },
      sit('Get back in'),
      st('Get her home', S3, { on: () => wave(8, 3), say: [[3, 'perrin', 'Nearly there. That\u2019s what I always say here. It isn\u2019t, but it helps.'], [22, 'perrin', 'There\u2019s the wall! I can see the wall!']], off: () => { SM.ally(4, -52, 9); SM.ally(4, -52, -9); max = 0; want = sent; for (const c of cars) c.gap = -34; } }),
      st('Through the gate', RL - 27, { say: [[0.4, 'odell', F().j_watch ? 'Gate\u2019s open! I opened it! Mind the paint!' : 'Gate\u2019s open! Keep to the middle! Oh, that\u2019s fast!']] }),
      { k: 'wait', o: 'Home', s: 5, on: () => { run.stall = true; for (const c of cars) if (!c.s.dead) { c.s.hp = 0; kill(c.s); } }, say: [[0.6, 'perrin', 'And breathe. And count the crates. And breathe.']] }]; } };

  S_.convoy_ask = { set: 'radio', t: `
perrin: You look like somebody who can drive.
* I can drive. => a
* I can shoot. => b
= a
perrin: Good, because I can shoot.
-> c
= b
perrin: Good, because I can drive.
= c
? j_lost -> again
perrin: There's a truck at the river depot, and it wants to be here. Six crates. There's one road, and it goes round every hill there is, and there's a raider behind each of them.
* Why hasn't somebody else gone? => why
* What do I get? => get
= why
perrin: Somebody else has. Two somebodies. They've each got a lovely photograph in the canteen.
-> go
= get
perrin: Sixty a crate. For the ones that get here. I don't pay for the ones on the road, I've been caught like that.
-> go
= again
perrin: They found us another truck. I've told it nothing.
= go
perrin: So. Are you coming?
* Get the keys. => yes ~ set job_go
* Not today. => no
= yes
perrin: I've GOT the keys. I sleep with the keys. Come on.
-> end
= no
perrin: Suit yourself. I'll be here, looking hopeful.` };
})();
