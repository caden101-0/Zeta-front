'use strict';
/* Zeta Front - the end of the Tithe: the room behind the last door, the way out, and what they give you for it.
   Scenes: brother (the room), bars (the morning after). Mission: out. The floor plan is deck.js, the shared ship code is TALE.deck in tale.js. */
(() => {
  const S = TALE.scenes, T = STORY, { bx, cy, sp } = T;
  // ================================================================ the room, for the scene
  T.SETS.choir = O => {
    const Q = O.S, W = 0x4c4654, H = 0x5a5260, B = 0x8a7c6e, D = 0x2a2530; Q.background = new THREE.Color(0x07050b); Q.fog = new THREE.Fog(0x07050b, 7, 20); O.eyeI = 0.7; Q.add(new THREE.HemisphereLight(0xb09cc8, 0x4a3428, 0.62));
    const fl = new THREE.Mesh(new THREE.CircleGeometry(7.4, 40).rotateX(-Math.PI / 2), mat(0x4a4450)); Q.add(fl); const cl = new THREE.Mesh(new THREE.CircleGeometry(7.6, 40).rotateX(Math.PI / 2), mat(0x1c1822)); cl.position.y = 5.2; Q.add(cl);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, x = Math.sin(a), z = Math.cos(a), g = new THREE.Group(); g.position.set(x * 6.6, 0, z * 6.6); g.rotation.y = a; Q.add(g); bx(g, 3.1, 5.2, 0.25, W, 0, 2.6, 0.35, { noc: 1 }); bx(g, 0.6, 3.2, 0.6, H, 0, 1.6, 0, { r: [0.08, 0, 0], noc: 1 }); bx(g, 0.5, 2.6, 0.5, H, 0, 4.1, -0.45, { r: [0.5, 0, 0], noc: 1 }); bx(g, 0.85, 0.3, 0.85, B, 0, 0.15, -0.05); if (i % 3 === 1) part(g, 0.08, 1.2, 0.06, glow(0xffa860), 0.5, 2.1, -0.1); }
    // the people round the walls. They are alive. They are singing
    const L = []; for (let i = 0; i < 15; i++) { const a = 0.62 + i * 0.36; L.push({ c: [Math.sin(a) * 4.9, 0, Math.cos(a) * 4.9], do: 'husk', a: a + Math.PI, ph: i * 1.7, sk: (i * 0.37 + 0.11) % 1, side: 0 }); } const P = HOLD.people(L, { k: 1, flat: 1 }); Q.add(P);
    // the chair, with its back to you
    const c = new THREE.Group(); c.position.set(0, 0, -1.3); Q.add(c); cy(c, 1.25, 1.4, 0.16, D, 0, 0.08, 0, 28); cy(c, 0.3, 0.42, 0.34, H, 0, 0.3, 0, 14); bx(c, 0.86, 0.12, 0.8, B, 0, 0.5, 0); bx(c, 0.94, 0.72, 0.12, H, 0, 0.92, 0.42, { r: [0.1, 0, 0] }); bx(c, 1.02, 0.1, 0.18, B, 0, 1.3, 0.46, { r: [0.1, 0, 0] }); for (const s of [-1, 1]) { bx(c, 0.12, 0.09, 0.72, B, s * 0.5, 0.82, 0.02); bx(c, 0.1, 0.34, 0.1, H, s * 0.5, 0.64, -0.26); bx(c, 0.1, 0.9, 0.2, B, s * 0.48, 0.92, 0.44, { r: [0.1, 0, s * 0.06] }); }
    for (let i = 0; i < 5; i++) { const q = cy(c, 0.03, 0.03, 2.9, 0x1c1a20, (i - 2) * 0.16, 3.7, 0.9 + (i % 2) * 0.1, 6); q.rotation.z = (i - 2) * 0.07; }
    // he is in it. Only ever seen from behind: a sleeve, a hand, the back of his head. He does not move
    const w = T.actorMake('eli', 0, -1.3, Math.PI, { y: 0 }); { const r = w.m.rig; r.hips.position.y = 0.62; for (const [t, s, q] of [[r.lT, r.lS, 1], [r.rT, r.rS, -1]]) if (t) { t.rotation.set(-1.42, 0, q * -0.12); s.rotation.x = 1.36; } r.torso.rotation.x = 0.14; r.torso.rotation.z = 0.07; r.head.rotation.set(0.62, 0.1, 0.3); r.lU.rotation.set(-0.42, 0, 0.16); r.lL.rotation.set(-0.5, 0, 0); r.rU.rotation.set(0.05, 0, -0.34); r.rL.rotation.set(-0.12, 0, 0); } Q.add(w.m.g);
    // Cas's coat, once he has put it over the chair
    const co = T.SETS.choir.coat = new THREE.Group(); co.position.copy(c.position); co.visible = false; Q.add(co); { const g = new THREE.PlaneGeometry(1.7, 2.5, 22, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = 0.5 - p.getY(i) / 2.5, f = Math.sin(x * 9 + u * 3) * 0.035 * (0.4 + u); const over = Math.min(1, u / 0.2); const ax = Math.abs(x); p.setXYZ(i, x * (0.74 + 0.1 * u), (1.7 + 0.18 * Math.exp(-x * x * 26)) - ax * 0.22 - (u > 0.2 ? (u - 0.2) * 1.6 : 0) + (u < 0.2 ? -(0.2 - u) * 1.6 : 0) + f * 0.4, (u < 0.2 ? -0.35 + over * 0.95 : 0.6 + (u - 0.2) * 0.12) - ax * ax * 0.34 + f); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x8a7a58, side: THREE.DoubleSide })); co.add(m); const n = m.clone(); n.material = new THREE.MeshLambertMaterial({ color: 0x94845f, side: THREE.DoubleSide }); n.scale.set(0.98, 1, -0.9); n.position.set(0, -0.03, 0.05); co.add(n); }
    // the radio he made, and the shelf of tapes
    const r = new THREE.Group(); r.position.set(0.86, 0, -0.95); r.rotation.y = 0.5; Q.add(r); bx(r, 0.42, 0.05, 0.3, 0x9aa0a6, 0, 0.1, 0); bx(r, 0.42, 0.04, 0.02, 0xb4babf, 0, 0.14, 0.15); bx(r, 0.16, 0.08, 0.12, 0x2a2e33, -0.08, 0.17, 0); cy(r, 0.012, 0.012, 0.5, 0xb87a3a, 0.16, 0.36, -0.08, 6, { r: [0, 0, -0.3] }); const led = part(r, 0.03, 0.03, 0.03, glow(0x7fe8ff), 0.08, 0.16, 0.08), rl = new THREE.PointLight(0x7fe8ff, 0.7, 2.4); rl.position.set(0.86, 0.5, -0.8); Q.add(rl);
    const sh = new THREE.Group(); sh.position.set(-2.1, 0, -3.1); sh.rotation.y = 0.5; Q.add(sh); for (let y = 0; y < 4; y++) { bx(sh, 1.5, 0.05, 0.3, 0x6b5038, 0, 0.35 + y * 0.42, 0); for (let i = 0; i < 15; i++) { const h = 0.24 + (i * 7 + y) % 3 * 0.01; bx(sh, 0.075, h, 0.17, [0x2c3036, 0x3a3f46, 0x4a4238][(i + y) % 3], -0.66 + i * 0.094, 0.375 + y * 0.42 + h / 2, 0.02); bx(sh, 0.05, 0.12, 0.004, 0xe8e2d0, -0.66 + i * 0.094, 0.5 + y * 0.42, 0.108); } } for (const s of [-1, 1]) bx(sh, 0.06, 1.75, 0.3, 0x5a4430, s * 0.77, 0.87, 0);
    const key = new THREE.SpotLight(0xffb468, 2.3, 14, 0.62, 0.7, 1.2); key.position.set(0.3, 4.6, -4.2); key.target.position.set(0, 0.9, -0.9); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0012; Q.add(key, key.target); const wm = new THREE.PointLight(0xffa060, 1.25, 11, 1.3); wm.position.set(0, 2.6, 2.2); Q.add(wm); const m = T.motes(Q, 70, 6, 3.4, 6, 0.2, 0xffd8a0, 0.013);
    O.tick = (dt, t) => { m(dt); P.userData.tick(dt, t, null, false); led.visible = Math.sin(t * 5) > -0.3; rl.intensity = led.visible ? 0.7 : 0.25; key.intensity = 2.25 + 0.08 * Math.sin(t * 9); }; O.wide = [0.95, 1.62, 3.5, -0.1, 1.02, -1.3, 48];
    O.who = { you: [-0.95, 0.9, Math.PI - 0.35, {}], doc: [2.05, -0.1, Math.PI + 1.0, { idle: 'listen' }], cas: [-2.15, 0.1, 2.2, { idle: 'listen' }], theo: [2.75, 1.15, Math.PI + 0.9, { idle: 'listen' }], sael: [-2.5, 1.7, 2.6, { idle: 'listen', if: 'sael_in&!sael_gone' }] };
  };
  TALE.act.coat = () => { if (T.SETS.choir.coat) T.SETS.choir.coat.visible = true; };
  TALE.act.hush = () => T.toneOff();
  S.brother = { set: 'choir', t: `
@ set
# tone 14
note: It isn't a big room. You had been expecting a big room.
note: There are people round the walls, shoulder to shoulder, with their mouths a little open. The sound is coming out of them. All of them, one note, falling. None of them seem to know.
theo(sad): It's the tone. It was never a machine. It's PEOPLE.
doc(sad): They're being taught to sing it.
@ set
note: In the middle there's one chair. It's facing away from you. Somebody is sitting in it.
note: On the floor by his hand is a radio made out of a food tray. Its little light is on. It's still sending.
desk: ...so if the birds stop, you stop. If the birds start again, count ten. That's the lot. I'll keep the desk open. Night.
note: Click. The tape turns itself over. The man in the chair doesn't move.
* Eli? => a
* (Walk round the chair.) => b
* (Stay where you are.) => c
= a
@ set
note: You say it the way you'd say it through a bedroom door.
-> d
= b
@ set
note: You get as far as his shoulder. Cas gets there first. He puts one hand flat on your chest, and he doesn't push.
-> d
= c
@ set
note: It's eight steps. You were always the one who ran ahead.
= d
@ doc
doc: Let me, {nm}. Let me do this one.
@ set
note: Doc kneels down in front of the chair, where you can't see. He's there for a long time. He takes his gloves off to do it.
@ doc
doc(sad): Nine days. Maybe ten.
@ theo
theo(sad): No. No, he was on LAST NIGHT. I heard him. He did the weather.
@ cas
cas(sad): Theo.
@ theo
theo(sad): He did the WEATHER, Cas.
@ set
note: Behind the chair there's a shelf of tapes. There must be sixty. Every one has a date on it, in handwriting you'd know anywhere. The last one is for next spring.
@ doc
doc: They wanted his voice. The one everybody trusts. If people heard that note in HIS voice, they'd have walked up to the lift on their own.
doc(sad): He wouldn't give it to them. That's all this is, {nm}. He said no. And then he went on saying it.
* He said no. => p ~ set eli_proud
* Who did this? => r ~ set eli_rage
* I was nine days late. => g ~ set eli_guilt
= p
@ cas
cas(warm): That's twice. Twice in one life. Most people never manage it the once.
-> k
= r
@ cas
cas(hard): The one who runs the choir. The Precentor. He went out through the guard room when he heard the door.
-> k
= g
@ doc
doc(hard): No. Look at me. You came. He knew you'd come. He left you SOCKS.
= k
@ set
note: Cas takes his coat off. It's the good one. He puts it over the chair, all of it, and he tucks in the side, the way you would for somebody asleep.
# act coat
# coat
note: Nobody says anything. It's the only quiet thing in the room.
note: On top of the shelf there's one tape with no date. It has your name on it.
* (Play it.) => t
* (Put it in your pocket. Not here.) => u ~ set eli_pocket
= t
@ you
eli: Hello, you. So, if you're hearing this one, you skipped ahead. I KNEW you'd skip ahead.
eli: I've had a good long think, and there isn't anybody I'd rather be late for.
eli: How to shut the wells is all on the other tapes. Valves, keys, the lot. Give them to your radio lad. He wrote to me once. He's got lovely handwriting.
eli(warm): Don't stay angry for me. You're awful at it, you get hiccups. Go and be a boring person somewhere nice. Keep the desk open. Night.
@ theo
note: Theo has both hands over his mouth.
-> v
= u
@ theo
theo(sad): These ones aren't the weather. "Wells, how to shut. One of eleven." He's numbered them. {nm}, he's left us INSTRUCTIONS.
= v
~ log last
# hush
# snd boom
# shake 1
@ set
note: The singing stops. All at once, in the middle.
note: Every head in the room turns. They aren't looking at you. They're looking at the door.
@ cas
cas(hard): That's the whole ship awake. Theo, the tapes. All of them. I've got Eli. I'll carry him. Nobody argue with me.
@ doc
doc: And these people? They won't move. You saw them.
* They'll move. (Take the nearest one's hand.) => w1 ~ set hold_on, +doc 1
* I'm going to kill every last thing on this ship. => w2 ~ set rage_on, +cas 1
= w1
@ set
note: You take his hand. You tell him your name, and you ask him his. It takes him a long time to find it.
husk: ...Arthur.
@ doc
doc(warm): There you are, Arthur. Left boot, Arthur. That's it. Now ask the man next to you.
-> z
= w2
@ cas
cas(sad): I know you are. Do it walking backwards. We've got people to get out.
@ doc
doc: Up. Everybody UP. What's your name? Arthur? Good. Arthur, ask the man next to you.
= z
@ set
note: You pick up the tray radio. It's still warm. It's still on.` };
  TALE.logs.last = { n: 'The tape with your name on it', t: 'eli: Hello, you. If you\u2019re hearing this one, you skipped ahead. I KNEW you\u2019d skip ahead.\neli: I\u2019ve had a good long think, and there isn\u2019t anybody I\u2019d rather be late for.\neli: Don\u2019t stay angry for me. You\u2019re awful at it, you get hiccups. Go and be a boring person somewhere nice.\neli: Keep the desk open. Night.' };
  // ================================================================ the way out
  const LIMIT = 360, WAY = [[51, -45], [28, -45], [4, -45], [-26, -45], [-30, -41], [-30, -11], [-30, -2], [-40, 0], [-74, 0], [-84, 0]];   // the road to the lift, for everybody who has to walk it
  TALE.fights.out = { then: 'Carry on', lay: 'deck', skin: 'ash', hour: 12, tail: 2.8, win: 'KEEP THE DESK OPEN', fx: 'xp 700, cr 600', msg: '', lost: 'The charges went before you did. Eli would say you never could tell the time. Try again.', go(SM, R) {
    const K = TALE.deck(SM, R, { at: [58, -45, 5.5] }), BX = DECK.BX, V = K.V, rnd2 = (a, b) => a + Math.random() * (b - a); R.f.go = R.f.free = 1; DECK.unlock(); let men = null, rear = 0, rt = 6, PW = null;
    // everybody who can walk: the choir, and the people in the cells on this floor
    const mk = (p, ox, oz, i, tag) => ({ p, ox, oz, i, tag, lane: (i % 3 - 1) * 1.15 + rnd2(-0.2, 0.2), v: rnd2(2.7, 3.5), at: tag ? 0 : 3, lag: (i % 9) * 0.55, end: [BX + Math.cos(i * 2.4) * (2 + Math.sqrt(i) * 1.02), Math.sin(i * 2.4) * (2 + Math.sqrt(i) * 1.02)] }), CW = V.choir.userData.who.map((p, i) => mk(p, 0, 0, i, 1)), BW = V.block.userData.who.filter(p => p.c[1] < 1).map((p, i) => mk(p, 26.5, 45, i + CW.length, 0)), ALL = CW.concat(BW);
    const walk = dt => { for (const w of ALL) { const lim = w.tag ? R.f.safe || 0 : (R.f.safe || 0) >= 3 ? R.f.safe : -1; if (lim < 0 || lim === 0 || (w.lag -= dt) > 0) continue; const p = w.p, x = p.c[0] - w.ox, z = p.c[2] - w.oz, done = w.at >= WAY.length; if (w.stop) continue; const g = done ? w.end : WAY[w.at], q = WAY[Math.min(WAY.length - 1, w.at + 1)], b = WAY[Math.max(0, w.at - 1)], along = Math.abs(q[0] - b[0]) > Math.abs(q[1] - b[1]); if (!w.tag && w.at === 3 && Math.abs(z + 45) > 1.6 + Math.abs(w.lane) && !w.out) { const d = -45 + w.lane - z; p.a = d > 0 ? 0 : Math.PI; p.do = 'walk'; p.mv = 1; p.c[2] += Math.sign(d) * w.v * dt; if (Math.abs(d) < 2) w.out = 1; continue; }
      if (!done && w.at > lim) { p.mv = Math.max(0, (p.mv || 0) - dt * 3); if (!p.mv) p.do = 'watch'; continue; } const tx = g[0] + (done || along ? 0 : w.lane), tz = g[1] + (done || !along ? 0 : w.lane), dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz); if (l < 0.5) { if (done) { w.stop = 1; p.mv = 0; p.do = 'watch'; } else w.at++; continue; } p.do = 'walk'; p.mv = 1; p.a = Math.atan2(dx, dz); p.c[0] += dx / l * w.v * dt; p.c[2] += dz / l * w.v * dt; } };
    const clock = () => { const n = Math.max(0, Math.ceil(LIMIT - (R.t - R.f.T0))); return R.f.T0 ? '   ' + (n / 60 | 0) + ':' + String(n % 60).padStart(2, '0') : ''; }, o = t => () => t + clock();
    SM.anim((dt, t) => {
      walk(dt); V.choir.userData.tick(dt, t, null, false); if (ALL.some(w => !w.tag && w.p.mv)) V.block.userData.men(dt, t, null, false);
      if (R.f.T0 && !R.win) { const left = LIMIT - (R.t - R.f.T0); if (left <= 0) R.lose = 1; else if (left < 60 && Math.ceil(left) !== R.bp && (left < 11 || Math.ceil(left) % 10 === 0)) { R.bp = Math.ceil(left); T.blip(); } }
      if (PW && !R.f.back && rear < 5 && (rt -= dt) <= 0) { rt = 13; rear++; K.foe(3, 40, -45, 0).order = { type: 'move', x: 14, z: -45 }; }   // they keep coming from behind, and six men with rifles keep the door
    });
    const arm = () => { const D = DEFS.rebel, r = makeReg('rebel', 0, -45, Object.assign({}, D, { side: 'U', n: 6, name: 'Arthur\u2019s lot', mLoss: 6, hp: 105, hero: 's_civ0', heroes: ['s_civ0', 's_civ1', 's_civ2', 's_civ3', 's_civ1', 's_civ0'] })); r.soldiers.forEach((s, i) => { s.x = s.px = i < 3 ? 0 : -2.4; s.z = s.pz = -45 + (i % 3 - 1) * 2; }); PW = freeUnit(r, 'hold'); R.f.PW = 1; }, alive = () => PW ? PW.soldiers.filter(s => !s.dead).length : 0; R.alive = alive; R.all = ALL.length;
    const boss = {}, bAt = () => { const s = boss.r && boss.r.soldiers[0]; return s ? [s.x, s.z] : [-30, 0]; };
    return [
      { k: 'kill', o: 'Hold the door', on: () => { K.foe(4, 40, -45, 1); K.foe(4, 34, -38, 1); }, say: [[0.8, 'cas', 'Through the door, from the hall! Keep them out of this room!'], [9, 'doc', 'On your feet, all of you! That\u2019s it! Hold on to the one in front!']] },
      { k: 'use', o: 'Start the charges', at: () => [53.4, -42.8], m: 'Charges', l: 'start the timer', s: 1.8, say: [[0.6, 'cas', 'Six minutes on the charges. It\u2019s all I\u2019ve got. When you turn that key, nobody stops to admire anything.']], off: () => { R.f.T0 = R.t; R.f.safe = 1; snd('clang', 53, -43, 1); } },
      { k: 'kill', o: o('Clear the sorting hall'), on: () => { K.foe(4, 34, -52, 1); K.foe(4, 32, -40, 1); }, say: [[0.8, 'theo', 'Six minutes! It\u2019s a hundred and fifty metres! We did it in about an HOUR last time!'], [9, 'cas', 'Last time nobody was in a hurry.']] },
      { k: 'kill', o: o('Break through to the cells'), on: () => { K.foe(5, 17, -45, 1); K.foe(4, 23, -45, 1); timers.push({ t: 5, fn: () => { if (T.SM.R !== R) return; arm(); SM.say('theo', 'Somebody\u2019s shooting BEHIND them! Who\u2019s behind them?', 0.6); SM.say('cas', 'Six rifles and a sidearm. I did lay the table.', 1); SM.say('husk', 'It\u2019s Friday!', 1.4); } }); }, say: [[0.8, 'cas', 'Corridor\u2019s full. Straight at them.']], off: () => { R.f.safe = 3; } },
      { k: 'go', o: o('Go back through the cells'), at: () => [-22, -45], r: 3.6, m: 'Out', say: [[0.6, 'doc', 'Look. Look at them. They\u2019re coming OUT.'], [5, 'husk', 'You take them down. We\u2019ll keep the door a bit.'], [10, 'cas', 'A bit, Arthur. Then you come after us. That\u2019s an order. I\u2019m not allowed to give those, so make it count.']] },
      { k: 'task', o: o('Bring down the Precentor'), on: () => { boss.r = LIFE.lord(SM, 'The Precentor', -30, 1, 2.3, 'minor'); const s = boss.r.soldiers[0], q = DECK.back(-32, 2); s.x = s.px = q[0]; s.z = s.pz = q[1]; boss.r.ai.alert = true; K.foe(4, -34, -7, 1); K.foe(3, -26, 8, 1); }, at: bAt, m: 'The Precentor', r: 3, tick: () => boss.r && (boss.r.gone || boss.r.soldiers.every(s => s.dead)), say: [[0.8, 'theo', 'That\u2019s him! That\u2019s the voice! That\u2019s the one who was TEACHING them!'], [7, 'doc', T.has('hold_on') ? '{nm}. Breathe. In, and out. Then shoot.' : '{nm}! Don\u2019t you go in there on your own!']], off: () => { R.f.safe = 9; SM.say('cas', 'He\u2019s down. It doesn\u2019t help, does it? No. It never does. Come on.', 1); } },
      { k: 'go', o: o('Get to the lift'), at: () => [BX + 2, 0], r: 6, m: 'The lift', on: () => { K.foe(4, -52, 0, 1); }, say: [[4, 'theo', 'They\u2019re walking faster. Doc! They\u2019re nearly RUNNING!'], [10, 'doc', 'Then keep out of their way!']] },
      { k: 'hold', o: o('Hold the lift'), at: () => [BX, 0], r: 9, m: 'The lift', s: 26, on: () => { R.f.back = 1; if (alive()) { PW.dir = null; PW.home = { x: BX + 5, z: 0 }; PW.soldiers.forEach((s, i) => { if (s.dead) return; const q = [-46 - i * 1.6, (i % 3 - 1) * 1.6]; s.x = s.px = q[0]; s.z = s.pz = q[1]; }); PW.x = -50; PW.z = 0; PW.order = { type: 'move', x: BX + 5, z: 0 }; } K.foe(4, -44, 0, 1); timers.push({ t: 11, fn: () => { if (T.SM.R === R && !R.win) K.foe(4, -45, 0, 1); } }); for (const w of ALL) if (!w.stop && w.at < 7) { w.at = 7; w.p.c[0] = -44 + w.ox - w.i * 0.25; w.p.c[2] = w.oz + w.lane; } }, say: [[0.8, 'theo', 'How do we make it go DOWN?'], [4, 'desk', 'Right. Lifts. They\u2019re very stupid. Push it twice, like you mean it.'], [10, 'theo', 'He\u2019s on tape FOUR! He did a tape about the LIFT!'], [16, 'doc', 'Forty. Forty-one. Mind his arm. Forty-two.']] },
      { k: 'wait', o: () => '', s: 6.5, on: () => { R.f.T0 = 0; for (const r of regs) if (r.side === 'C' && !r.gone && !r.routing) startRout(r); snd('clang', BX, 0, 1); }, tick: () => { if (R.pt > 3.6) R.f.shut = 1; }, say: [[0.5, 'cas', 'That\u2019s everybody. Twice. Push it TWICE.'], [4, 'doc', 'We said we\u2019d come back. Look at that. We came back.']] }]; },
    done(_, R) { const n = R && R.alive ? R.alive() : 0; if (n) T.st().f.arthur = 1; TALE.fights.out.msg = 'You brought ' + ((R && R.all || 40) + n) + ' people down out of the sky, and your brother. ' + (n ? (n > 1 ? n + ' of them are' : 'One of them is') + ' still carrying a rifle.' : 'The six at the door did not come down. Doc has their names.'); } };
  // ================================================================ the morning after
  TALE.fx.ship = a => { T.st().ship = a; T.note('She is called the ' + a, '#7fd8ff'); };
  TALE.fx.promote = () => { camp.f = camp.f || {}; if (!camp.f.f3) camp.f.f3 = 1; LIFE.earn(1); const q = LIFE.pend; if (!q) return; LIFE.pend = null; const go = () => { if (T.SC) { setTimeout(go, 120); return; } LIFE.scene(q, () => { }); }; setTimeout(go, 60); };
  S.bars = { set: 'camp', guest: 'haldane -1.7 -0.9', t: `
@ wide
note: The Tithe comes down over the hills for most of the night. It takes its time. From here it sounds like somebody moving furniture.
note: By morning Theo has a list of names. Every one of them was said out loud by the person it belongs to. That was Doc's rule.
? arthur -> ar
doc(sad): And six I had to write down myself. They kept that door until the lift was gone.
-> bu
= ar
doc(warm): Arthur won't put the rifle down. But he's let me tie his bootlace.
= bu
note: You bury Eli on the ridge, where there's a signal. Cas digs. He won't let anyone help. {dog} lies down on the turned earth afterwards and won't be moved.
@ theo
theo(sad): I've got tonight's one ready. The tape. It's got the date on and everything. Do I... should I play it? People will be waiting.
* Play it. Keep the desk open. => pl ~ set desk_on, +theo 2
* Tell them who he was first. => tl ~ set desk_truth, +theo 2
= pl
desk: Evening, all. This is the Night Desk. I don't know what sort of day you've had. I hope somebody was nice to you in it.
note: All over Freeport, people turn it up.
-> hl
= tl
theo(sad): Um. Hello. This is... I'm not him. His name was Eli. He's been late to this for nine days, and he did it anyway. So. Here he is.
note: Then he presses the button, and he holds it down for a long time after he needs to.
= hl
@ wide
note: The officer has been standing outside the light for a while. He took his cap off before he came in.
@ haldane
haldane: I'm looking for the marine who broke INTO a prison ship.
cas: Depends who's asking.
haldane: Captain Haldane. Don't get up. People have been getting up for me all week.
haldane: I won't tell you he'd be proud of you. I never met him. But I had him on, on the bridge, with the lights down. Every night for two years. I'm not supposed to say that.
haldane: The drop troops have asked for you. ODST. It isn't a reward. It's a faster way of getting to worse places.
haldane: And there's a frigate. She's old, she's ugly, and they were going to cut her up. She's yours. I'd like her to belong to somebody who goes back for people.
* Why me? => y
* I don't want a medal. => m
* When do we leave? => l
= y
haldane: I've got forty captains who'd have blown that ship up from here. I've got one marine who counted the windows first.
-> n
= m
haldane(smile): Good. I didn't bring one. I brought a ship.
-> n
= l
haldane(smile): Tomorrow. Sleep first. That is also an order. Your first one as a trooper.
= n
haldane: She hasn't got a name. Somebody painted over the last one.
* The Porch Light. => s1 ~ ship Porch Light
* The Night Desk. => s2 ~ ship Night Desk
* The Lakeside. => s3 ~ ship Lakeside
= s1
doc(warm): So somebody always knows which way is home. Yes. That'll do.
-> z
= s2
theo(smile): She'll need a good microphone. I know where there's a good microphone.
-> z
= s3
cas: Watch out for geese, then.
note: It's a second before anybody laughs. Then it's all of you, and it goes on too long, and nobody minds.
= z
@ cas
cas: We've got a ship. Somebody tell the dog.
~ promote` };
})();
