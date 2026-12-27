'use strict';
/* Zeta Front - the brain. One machine for everybody who can be talked to; a person is only a set of words and weights (minds.js).
   Each time something happens or you say something:
     notice   -> facts: the last battle, how you did, the hour, what the story has done
     feel     -> six feelings, 0 to 10, that rise with events and drift back to what this person is normally like
     remember -> what you did, what you said and when, what you promised, what he has already told you
     want     -> what he is after in this talk (to sting, brood, teach, tease, check on you, ask you something)
     answer   -> open up, dodge or bite, from how much the subject costs him against how he feels about you
     speak    -> of every line that fits, the one that fits most closely and has been used least
     judge    -> what he now thinks of you. The same words land differently on different people
   Nothing here calls anything outside the game. */
const BRAIN = (() => {
  const P = {}, YOU = {}, FEEL = ['anger', 'grief', 'dread', 'warm', 'tired', 'high'], EYES = ['honest', 'kind', 'brash', 'steady'];
  const st = () => camp.st, num = v => v === true ? 1 : typeof v === 'number' ? v : v ? 1 : 0;
  // ---------------------------------------------------------------- reading the words: [section], then "when | what he says // next line >> what it changes"
  function read(text) {
    const B = {}; let sec = null;
    for (let q of text.split('\n')) {
      q = q.trim(); if (!q || q.startsWith('//')) continue; const h = q.match(/^\[([\w.]+)\]$/); if (h) { sec = B[h[1]] = B[h[1]] || []; sec.n = h[1]; continue; }
      const L = { id: sec.n + '#' + (gHash(q) >>> 0).toString(36), c: '', x: '', fx: [], cn: 0 }; let m = q.indexOf(' | '); if (m >= 0) { L.c = q.slice(0, m).trim(); q = q.slice(m + 3).trim(); } else if (q.startsWith('| ')) q = q.slice(2);
      m = q.indexOf(' => '); if (m >= 0) { L.re = part2(q.slice(m + 4)); q = q.slice(0, m); L.x = q.trim(); } else Object.assign(L, part2(q));
      const w = L.c.split(' '); if (sec.n.startsWith('opts.') || sec.n.startsWith('you.') || sec.n === 'judge') { L.act = w[0]; if (sec.n.startsWith('opts.')) { L.key = w[1]; L.c = w.slice(2).join(' '); } else L.c = w.slice(1).join(' '); }
      L.cn = L.c ? L.c.split('&').length : 0; sec.push(L);
    }
    return B;
  }
  function part2(q) { const i = q.lastIndexOf('>>'), fx = i >= 0 ? q.slice(i + 2).split(',').map(s => s.trim()).filter(Boolean) : []; if (i >= 0) q = q.slice(0, i); return { x: q.trim(), fx }; }
  function person(k, D) { D.b = read(D.words); P[k] = D; }
  // ---------------------------------------------------------------- what he carries from one day to the next (saved with the story)
  function mind(k) {
    const S = st(), M = S.mind || (S.mind = {}), D = P[k]; if (M[k]) return M[k];
    const f = {}, you = {}; for (const e of FEEL) f[e] = D.base[e] || 0; for (const e of EYES) you[e] = 0;
    return M[k] = { f, you, use: {}, lv: {}, act: {}, said: {}, n: 0, seen: 0, talks: 0, tr: 0, last: null, run: 0, want: '' };
  }
  const trust = k => (st().b[k] || 0);
  function facts(k, T) {
    const m = mind(k), L = m.last || {}, h = clockHour(), F = { trust: trust(k), n: m.n, due: m.n > m.seen ? 1 : 0, talks: m.talks, fought: m.last ? 1 : 0, win: L.win || 0, loss: m.last && !L.win ? 1 : 0, lost: L.lost || 0, kills: L.kills || 0, down: L.down || 0, medown: L.medown || 0, place: L.place || '', heavy: L.lost >= 22 ? 1 : 0, light: m.last && L.lost <= 9 ? 1 : 0, run: m.run, kept: L.prom === 1 ? 1 : 0, broke: L.prom === 0 ? 1 : 0, night: h < 5 || h >= 21 ? 1 : 0, dawn: h >= 5 && h < 8 ? 1 : 0, day: clockDay() };
    for (const e of FEEL) F[e] = m.f[e]; for (const e of EYES) F[e] = m.you[e]; for (const a in m.act) F['ago_' + a] = m.n - m.act[a]; for (const q in m.said) F['said_' + q] = m.said[q]; for (const q in m.lv) F['lv_' + q] = m.lv[q];
    if (T) { F.mv = T.mv; F.act = T.act; F.say = T.say || ''; F.turn = T.turn; F.pushed = T.pushed || 0; } if (P[k].more) P[k].more(F, st().f); return F;
  }
  function one(q, F) {
    if (q[0] === '!') return !one(q.slice(1), F); const m = q.match(/^([\w]+)(>=|<=|>|<|=)([\w-]+)$/);
    if (m) { let v = F[m[1]]; if (v === undefined) { if (m[1].startsWith('ago_')) v = 999; else if (m[1].startsWith('said_')) v = ''; else v = 0; } if (isNaN(+m[3])) return String(v) === m[3]; v = num(v); const n = +m[3]; return m[2] === '>' ? v > n : m[2] === '<' ? v < n : m[2] === '>=' ? v >= n : m[2] === '<=' ? v <= n : v === n; }
    return q in F ? num(F[q]) > 0 : !!st().f[q];
  }
  const fits = (c, F) => !c || c.split('&').every(p => p.split('|').some(q => one(q.trim(), F)));
  // ---------------------------------------------------------------- choosing words: the closest fit, the least worn
  function pick(L, F, use, not) {
    let best = null, bs = -1e9; for (const l of L || []) { if (not && not(l) || !fits(l.c, F)) continue; const s = l.cn * 1.7 + Math.random() * 2.2 - Math.min(4, use[l.id] || 0) * 5; if (s > bs) { bs = s; best = l; } }
    if (best) use[best.id] = Math.min(9, (use[best.id] || 0) + 1); return best;
  }
  const oneOf = a => a[Math.random() * a.length | 0];
  const WORDS = 'no,one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve'.split(','), say = (n, cap) => { let w = n === 0 && cap ? 'none' : WORDS[n] || String(n); return cap ? w[0].toUpperCase() + w.slice(1) : w; };
  function slots(t, k, F) {
    const D = P[k], tier = F.trust >= 8 ? 3 : F.trust >= 5 ? 2 : F.trust >= 2 ? 1 : 0;
    return t.replace(/\{pet\}/g, () => oneOf(D.pets[tier])).replace(/\{(lost|kills|down|place|n|day|run)\}/g, (_, q, i, all) => q === 'place' ? F.place : say(q === 'run' ? Math.abs(F.run) : F[q], !/[a-z,]\s*$/.test(all.slice(0, i))));
  }
  // ---------------------------------------------------------------- feeling and judging
  function feel(k, list, T) {   // "anger+2", "trust-1", "honest+1", "set flag", "ask name", "lv scarf 2"
    const m = mind(k); for (const q of list) {
      const a = q.match(/^(\w+)([+-])([\d.]+)$/); if (a) { const n = (a[2] === '+' ? 1 : -1) * +a[3], e = a[1]; if (e === 'trust') warmTo(k, n, T); else if (e in m.f) m.f[e] = clamp(m.f[e] + n, 0, 10); else if (e in m.you) m.you[e] = clamp(m.you[e] + n, -5, 10); else if (e === 'pat' && T) T.pat += n; continue; }
      const p = q.split(' '); if (p[0] === 'ask' && T) T.opts = p[1]; else if (p[0] === 'move' && T) T.mv = p[1]; else if (p[0] === 'lv') m.lv[p[1]] = Math.max(m.lv[p[1]] || 0, +p[2]); else if (p[0] === 'promise') m.promise = m.n; else if (p[0] === 'end' && T) T.pat = -9; else if (p[0] === 'topic' && T) T.next = p[1]; else STORY.fx(q);
    }
  }
  function warmTo(k, n, T) {   // trust moves slowly, and only so far in one sitting
    const m = mind(k); if (T) { if (n > 0) { if (!T.due) n *= 0.4; n *= 0.95 * (1 - clamp(trust(k), 0, 10) / 18); n = Math.min(n, Math.max(0, 1.5 - T.got)); } else { if (trust(k) < -1) n *= 0.4; n = Math.max(n, Math.min(0, -1 - T.got)); } T.got += n; } m.tr += n;
    while (m.tr >= 0.999) { m.tr -= 1; STORY.fx('+' + k + ' 1'); } while (m.tr <= -0.999) { m.tr += 1; STORY.fx('-' + k + ' 1'); }
  }
  // ---------------------------------------------------------------- after a battle
  function battle(k, e) {   // e: { win, lost, kills, down, medown, place }
    const D = P[k], m = mind(k); m.n++; m.talks = 0; m.run = e.win ? Math.max(1, m.run + 1) : Math.min(-1, m.run - 1); for (const q of FEEL) m.f[q] += ((D.base[q] || 0) - m.f[q]) * (D.drift[q] || 0.35);
    m.last = Object.assign({}, e, { win: e.win ? 1 : 0 }); if (m.promise !== undefined && m.promise !== null) { m.last.prom = e.down ? 0 : 1; m.promise = null; }
    const F = facts(k); for (const [c, fx] of D.events) if (fits(c, F)) feel(k, fx.split(',').map(s => s.trim()));
  }
  // ---------------------------------------------------------------- what does he want out of this?
  function want(k, F) {
    const D = P[k], m = mind(k); let best = '', bs = -1e9; const all = []; for (const w in D.wants) { const W = D.wants[w]; if (W.if && !fits(W.if, F)) continue; let s = W.base || 0; for (const q in W) if (q !== 'base' && q !== 'if') s += num(F[q]) * W[q]; if (w === m.want) s -= 3.5; if (w === m.want2) s -= 1.5; s += Math.random() * 3; all.push([w, +s.toFixed(1)]); if (s > bs) { bs = s; best = w; } }
    m.want2 = m.want; m.want = best; m.why = all.sort((a, b) => b[1] - a[1]).slice(0, 3); return best;
  }
  // ---------------------------------------------------------------- a talk
  let T = null;
  function script(l) {   // a line from the bank, as lines for the scene player
    const F = facts(T.k, T), x = l.re ? l.re.x : l.x, out = []; for (let b of x.split(' // ')) { b = slots(b.trim(), T.k, F); if (b[0] === '_') out.push('note: ' + b.slice(1).trim()); else { const m = b.match(/^\((\w+)\)\s*(.*)$/); out.push(T.k + (m ? '(' + m[1] + ')' : '') + ': ' + (m ? m[2] : b)); } } return out;
  }
  function speak(sec, mv, F) { const m = mind(T.k), l = pick(P[T.k].b[sec], F || facts(T.k, T), m.use); if (!l) return []; T.mv = mv; const s = script(l); feel(T.k, l.fx, T); T.log.push(sec); return s; }
  const open = (k, F) => F.trust + F.warm * 0.45 + F.grief * 0.2 + F.high * 0.3 + F.tired * 0.15 - F.anger * 0.45 + (F.night ? 0.8 : 0);   // how easily he talks right now
  const deep = (k, t) => P[k].b['t.' + t + '.' + ((mind(k).lv[t] || 0) + 1)];
  function topic(t) {   // you asked. Does he tell you, dodge, or bite?
    const D = P[T.k], m = mind(T.k), F = facts(T.k, T), W = D.topics[t], lv = m.lv[t] || 0, ez = open(T.k, F) + (T.pushed === t ? 0.6 : 0); T.asked.push(t);
    if (deep(T.k, t) && !T.deep && ez >= W.cost[lv] && F.trust >= Math.round(W.cost[lv] * 0.62)) { T.deep = 1; m.lv[t] = lv + 1; T.pat = Math.max(T.pat, 2); return speak('t.' + t + '.' + (lv + 1), 'confess'); }
    if (W.wound && deep(T.k, t) && T.last === t) { m.f.anger = clamp(m.f.anger + 1.5, 0, 10); const s = speak('bite.' + t, 'bite'); return s.length ? s : speak('bite', 'bite'); }
    if (W.wound && deep(T.k, t) && (F.anger >= 6 || Math.random() < 0.25)) { T.last = t; const g = F.anger >= 6 ? 'bite' : 'dodge', s = speak(g, g); if (s.length) return s; }
    T.last = t; const e = speak('t.' + t, W.wound ? 'dodge' : 'tell'); if (e.length) return e; return speak(F.anger >= 6 ? 'bite' : 'dodge', F.anger >= 6 ? 'bite' : 'dodge');
  }
  const ripe = (k, t, F) => { const W = P[k].topics[t], c = W.cost[mind(k).lv[t] || 0]; return !!deep(k, t) && open(k, F) >= c && F.trust >= Math.round(c * 0.62); };   // he would tell you, if you asked now
  const worn = (k, t, F) => { let w = 9; for (const l of P[k].b['t.' + t] || []) if (fits(l.c, F)) w = Math.min(w, mind(k).use[l.id] || 0); return w; };   // how often you have had everything he has to say about it
  function options() {
    const k = T.k, D = P[k], F = facts(k, T), S = st(), U = S.mind.you || (S.mind.you = {}), O = [], m0 = mind(k);
    if (T.opts) { const n = T.opts; T.opts = null; T.set = n; for (const l of D.b['opts.' + n]) if (fits(l.c, F) && O.length < 4) O.push({ l, x: l.x, act: l.act, key: l.key, set: n }); T.ops = O; return O.map((o, i) => '* ' + o.x + ' ~ mind ' + i); }
    for (let i = 0; i < 2; i++) { const l = pick((YOU.b['you.' + T.mv] || []).concat(YOU.b['you.any']), F, U, q => O.some(o => o.act === q.act) || T.acts.includes(q.act)); if (l) O.push({ x: slots(l.x, k, F), act: l.act, say: (l.fx[0] || '').replace('say ', '') }); }
    const nt = T.pat >= 3 || !T.turn ? 2 : 1, C = Object.keys(D.topics).filter(t => !T.asked.includes(t) && fits(D.topics[t].if, F) && (ripe(k, t, F) || worn(k, t, F) < 1 || worn(k, t, F) < 2 && m0.n - (T.kn[t] || 0) > 5)).map(t => [t, (ripe(k, t, F) ? 2.8 : 0) - (T.k0[t] || 0) * 1.2 + Math.random() * 2.5 + (D.topics[t].now && fits(D.topics[t].now, F) ? 2.5 : 0)]).sort((a, b) => b[1] - a[1]);
    for (const [t] of C.slice(0, nt)) { const A = D.topics[t].ask, lv = mind(k).lv[t] || 0; O.push({ x: slots(A[Math.min(A.length - 1, lv)], k, F), t }); if (O.length > 3) break; }
    if (O.length < 4) { const l = pick(YOU.b['you.leave'], F, U); O.push({ x: l.x, act: 'leave' }); } T.ops = O; return O.map((o, i) => '* ' + o.x + ' ~ mind ' + i);
  }
  function hear(i) {
    if (!T) return; const o = T.ops[i], k = T.k, m = mind(k); if (!o) return; let out = []; T.turn++; T.pat--;
    if (o.t) { T.k0[o.t] = (T.k0[o.t] || 0) + 1; T.kn[o.t] = m.n; T.say = ''; out = topic(o.t); }
    else {
      T.act = o.act; T.say = o.say || ''; T.acts.push(o.act); const F = facts(k, T), j = pick(P[k].b.judge.filter(l => l.act === o.act), F, {}); if (o.set) m.said[o.set] = o.key; if (j) feel(k, j.fx, T);
      if (o.set) { T.mv = 'tell'; out = script(o.l); feel(k, o.l.re.fx, T); } else if (o.act === 'leave') { out = speak('close', 'close', F); m.act.leave = m.n; return end(out); }
      else { if (o.act === 'push' && T.last) T.pushed = T.last; if (o.act === 'push' && T.last && (T.mv === 'dodge' || T.mv === 'bite')) out = topic(T.last); else out = speak('hear.' + o.act, 'tell', F); }
      if (o.act === 'promise') m.promise = m.n; m.act[o.act] = m.n;
    }
    if (T.next) { const t = T.next; T.next = null; out = out.concat(topic(t)); }
    if (!T.opts && T.pat <= 0) return end(out.concat(speak('close', 'close'))); STORY.more(out.concat(options()).join('\n'));
  }
  function end(out) { STORY.more(out.join('\n')); T.over = 1; }
  function talk(k, done) {
    const m = mind(k), F = facts(k), due = F.due; T = { k, due, turn: 0, mv: '', act: '', acts: [], asked: [], k0: m.k0 || (m.k0 = {}), kn: m.kn || (m.kn = {}), say: '', log: [], got: 0, deep: 0, pushed: 0, last: '', opts: null, pat: Math.round(clamp(2.4 + F.trust * 0.3 + F.warm * 0.15 - F.anger * 0.15 - m.talks * 0.8, 1, 5)) };
    let out; if (!due && m.talks) { out = speak('open.again', 'tease', F); m.why = [['again', m.talks]]; } else { const w = want(k, F); out = speak('open.' + w, w, F); } if (!out.length) out = speak('open.any', 'tease', F);
    m.seen = m.n; m.talks++; const id = '_mind_' + k; TALE.scenes[id] = { set: 'camp', t: ['@ ' + k].concat(out, options()).join('\n') }; STORY.fresh(id); campSave(); return STORY.play(id, () => { delete st().heard[id]; T = null; campSave(); if (done) done(); });
  }
  TALE.fx = Object.assign(TALE.fx || {}, { mind: i => hear(+i) });
  function mood(k) { const f = mind(k).f, b = P[k].base; let w = '', d = 1.2; for (const e of FEEL) { const q = f[e] - (b[e] || 0); if (q > d) { d = q; w = e; } } return P[k].moods[w] || P[k].moods.none; }
  function view(k) { const y = mind(k).you; let w = '', d = 1.5; for (const e of EYES) for (const s of [1, -1]) if (y[e] * s > d) { d = y[e] * s; w = (s < 0 ? 'not_' : '') + e; } return P[k].views[w] || ''; }
  return { P, person, talk, battle, mind, facts, mood, view, trust, hear, want, open, fits, you: t => { YOU.b = read(t); }, YOU, get T() { return T; } };
})();
