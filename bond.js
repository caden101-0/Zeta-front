'use strict';
/* Zeta Front - what the squad's trust gets you, and the places the brain (brain.js, minds.js) plugs into the game */
(() => {
  const st = () => camp.st, on = k => !adm.on && camp.st && camp.st.on && camp.st.f.squad && !!BRAIN.P[k] && !camp.st.f[k + '_dead'];
  const TIER = [[-9, 'Keeps you at arm\u2019s length'], [2, 'Puts up with you'], [5, 'Trusts you'], [8, 'Would hand you the squad']];
  const tier = k => { let t = 0; for (let i = 1; i < TIER.length; i++) if (BRAIN.trust(k) >= TIER[i][0]) t = i; return t; };
  const tname = (k, t) => BRAIN.P[k].tiers ? BRAIN.P[k].tiers[t] : TIER[t][1];
  const mind = k => {   // saves from the first version of Roark keep what he had already told you
    const o = st().sq, m = BRAIN.mind(k); if (o && k === 'roark') { m.n = o.n || 0; m.seen = o.r && o.r.seen || 0; const t = o.r && o.r.told || {}; if (t.letters) m.lv.letters = 1; if (t.stims) m.lv.stims = 1; if (t.ramp) Object.assign(m.lv, { scarf: 2, ramp: 1, lead: 1 }); delete st().sq; } return m;
  };
  SY.bondFresh = k => on(k) && mind(k).n > mind(k).seen ? 1 : 0;
  const start = k => { mind(k); const a = tier(k); return BRAIN.talk(k, () => { const t = tier(k); if (t > a) { STORY.note(TALE.who[k].n + ': ' + tname(k, t), '#8fe0a8'); const b = bonus(); if (b.t && k === 'roark') STORY.note(b.t, '#7fd8ff'); } }); };
  SY.bondUse = k => SY.bondFresh(k) ? start(k) : false;   // something happened: he has something to say about it
  SY.mindTalk = k => on(k) ? start(k) : false;            // nothing new: talk anyway
  SY.after = (win, lost, down) => {   // every battle, before the game is saved
    const e = { win, lost, down, kills: stats.C, medown: SY.meDown || 0, place: camp.site && camp.site.n || '' }; let any = ''; for (const k in BRAIN.P) if (on(k)) { mind(k); BRAIN.battle(k, e); any += (any ? ' and ' : '') + TALE.who[k].n; }
    return any ? '<p style="color:#8fd8ff;margin:4px 0">' + any + (any.includes(' and ') ? ' want' : ' wants') + ' a word. Find the Strays at the farm, or at any base.</p>' : '';
  };
  function bonus() {
    if (!on('roark') || tier('roark') < 2) return { nerve: 0, hp: 1, t: '' };
    return tier('roark') === 2 ? { nerve: 0.08, hp: 1, t: 'Steady line: your squads hold their nerve 8% better' } : { nerve: 0.14, hp: 1.2, t: 'Steady line: your squads hold 14% better, and the Strays are 20% tougher' };
  }
  SY.bond = bonus;
  SY.bondLine = k => {   // under his face in the journal
    if (!on(k)) return ''; mind(k); const b = k === 'roark' ? bonus() : { t: '' }, v = BRAIN.view(k); return tname(k, tier(k)) + '<br>Today: ' + BRAIN.mood(k) + (v ? '<br><i>' + v + '</i>' : '') + (b.t ? '<br><span style="color:#7fd8ff">' + b.t + '</span>' : '');
  };
})();
