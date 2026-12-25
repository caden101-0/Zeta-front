'use strict';
/* Zeta Front - getting close to the squad. Trust, moods, a word after every battle, secrets and what they give you in a fight.
   Roark is the first one built. Friendship only. The talks are written in the same little script as tale.js */
(() => {
  const st = () => camp.st, on = () => !adm.on && camp.st && camp.st.on && camp.st.f.squad && !camp.st.f.roark_dead;
  const sq = () => { const S = st(); return S.sq || (S.sq = { n: 0, last: null, wins: 0, r: { seen: 0, told: {} } }); };
  const trust = () => st().b.roark || 0;
  const TIER = [[-9, 'Keeps you at arm\u2019s length'], [2, 'Puts up with you'], [5, 'Trusts you'], [8, 'Would hand you the squad']];
  const tier = () => { let t = 0; for (let i = 1; i < TIER.length; i++) if (trust() >= TIER[i][0]) t = i; return t; };
  // ---------------------------------------------------------------- what he is like today
  function mood() {
    const L = sq().last; if (!L) return 'steady';
    if (!L.win) return 'raw'; if (L.lost >= 22 || L.down >= 2) return 'grim'; if (L.lost <= 10 && tier() >= 2) return 'warm'; return 'steady';
  }
  const MOOD = { raw: 'Raw', grim: 'Grim', steady: 'Steady', warm: 'Easy' };
  // ---------------------------------------------------------------- the word after a battle
  const TIPS = [
    'Before you go forward, put a squad on Defend behind something solid. Then you have somewhere to fall back to that isn\u2019t the ground.',
    'When you go down you have twenty seconds. Keep somebody close enough to reach you, or don\u2019t go down.',
    'One squad shoots and keeps their heads down. The other walks round the side. That\u2019s the whole war. The rest is noise.',
    'Take the strongpoints. Command pays for ground, not for courage.',
    'Don\u2019t send everyone on Assault because you\u2019re angry. I have buried angry.'
  ];
  const OPEN = {
    raw: ['We ran. Don\u2019t dress it up.', 'Don\u2019t. Whatever you were going to say.', 'We left ground out there. We left people on it.'],
    grim: ['I\u2019ve counted twice. The number doesn\u2019t get better.', 'You\u2019ve got somebody else\u2019s blood on your collar. Leave it, you\u2019ll only spread it.', 'Theo hasn\u2019t said a word since. That\u2019s how you know.'],
    steady: ['You\u2019re still standing. That\u2019s the job, mostly.', 'Sit, if you\u2019re sitting.', 'Today went about how days go.'],
    warm: ['Clean work. I almost didn\u2019t recognise us.', 'Nobody bled much. Doc\u2019s furious, he had it all laid out.', 'You did that well. Don\u2019t make me say it twice.']
  };
  const COLD = ['Report to me or don\u2019t. I\u2019m not your mother.', 'You want something, Marine?', 'Don\u2019t get friendly. The last kid did, and I had to write to his mother.'];
  function debrief() {
    const Q = sq(), t = tier(), m = mood(), n = Q.n, L = ['@ roark'];
    L.push('roark' + (m === 'warm' ? '(smile)' : m === 'steady' ? '' : '(sad)') + ': ' + (t === 0 && m === 'steady' ? COLD[n % COLD.length] : OPEN[m][n % OPEN[m].length]));
    const opt = [], sec = [], add = (label, text, fx, lines) => { opt.push('* ' + text + ' => ' + label + (fx ? ' ~ ' + fx : '')); sec.push('= ' + label, ...lines, '-> end'); };
    if (m === 'raw') {
      add('a', 'That one is on me.', '+roark 1', t < 2 ? ['roark: It\u2019s not. You haven\u2019t got the rank to lose a battle. Carry your own share and leave mine.'] : ['roark(sad): Some of it. Half of it\u2019s mine. That\u2019s what the stripes are for, so hand it up.']);
      add('b', 'We\u2019ll take it back.', '', t < 2 ? ['roark(hard): With what? Them? You?', 'note: He turns his back and starts cleaning a rifle that is already clean.'] : ['roark: Yeah. We will. Say it again when Theo can hear you.']);
      if (t >= 1) add('c', 'Somebody gave a bad order out there.', '+roark 1', ['roark: Somebody did.', 'roark(sad): It was me. I held us too long. You\u2019re the first one this year with the nerve.']);
    } else if (m === 'grim') {
      add('a', 'How many?', '+roark 1', ['roark(sad): ' + (Q.last ? Q.last.lost : 'Too many') + '. I don\u2019t round it. You round it once, you\u2019ll round it forever.']);
      add('b', 'It was worth it. We won.', '-roark 1', ['roark(hard): Go and tell them. Take your time about it. They\u2019ve got plenty.']);
      if (t >= 2) add('c', 'Are you all right?', '+roark 1', ['roark(sad): No.', 'note: It is the whole answer. He makes room on the crate, and you sit there until the fire is low.']);
      else add('c', 'Are you all right?', '', ['roark: Ask Doc about his horses. I\u2019m busy.']);
    } else {
      add('a', 'What did I do wrong?', '+roark 1', ['roark: Good question. Usually the dead don\u2019t ask it in time.', 'roark: ' + TIPS[n % TIPS.length]]);
      add('b', 'Nothing to it.', m === 'warm' ? '+roark 1' : '-roark 1', m === 'warm' ? ['roark(smile): Listen to it. Three weeks ago you were sick on my boots.'] : ['roark(hard): Somebody said that to me at Corrow. Get some food.']);
      if (t >= 2) add('c', 'You look tired.', '+roark 1', [Q.r.told.stims ? (st().f.told_doc ? 'roark: I\u2019m sleeping. Four hours. Doc sits there and watches me like a calving cow.' : 'roark(sad): Don\u2019t. You said you\u2019d leave it.') : 'roark: I was born tired. It\u2019s held up so far.']);
    }
    add('z', '(Sit with him and say nothing.)', t >= 2 && (m === 'grim' || m === 'raw') ? '+roark 1' : '', t >= 2 ? ['note: After a while he passes you the cup without looking. It has his name scratched in it. He has not passed it to anyone else.'] : ['roark: If you\u2019re going to sit there, clean something.']);
    return L.concat(opt, sec).join('\n');
  }
  // ---------------------------------------------------------------- the three things he has not told anybody
  const SECRETS = [
    ['letters', 1, 2, `
@ roark
note: He is writing by the light of the fire, on real paper. He does not cover it up in time.
roark: Letters home. "Your boy died quickly. He was not afraid. He spoke of you."
roark(sad): Not one of those has been true. Price took forty minutes. He was afraid for all of them.
* You're doing them a kindness. => a ~ +roark 1
* They deserve the truth. => b
* What will you write for me? => c ~ +roark 1
= a
roark: I tell myself that. Then I see how good I've got at it.
-> end
= b
roark(hard): Then you write it. You find the words for forty minutes.
note: He waits. You can't. He goes back to the page.
-> end
= c
note: The pencil stops.
roark(sad): Don't make me practise.`],
    ['stims', 2, 4, `
@ roark
note: His hands are going. He sees you see it, and sits on one of them.
roark: Combat stims. Four days. If I sleep I'm back on the ramp.
roark(hard): Doc doesn't hear about this. That isn't a request.
* All right. Not from me. => keep ~ +roark 1, set kept_stims
* I'm telling Doc. => tell ~ -roark 2, set told_doc
* Then wake me. I'll take a watch with you. => share ~ +roark 1, set told_doc
= keep
roark: Good lad.
note: You watch him not sleep, and it is now partly your fault.
-> end
= tell
roark(hard): You little... You'd put me on a medical list with the whole company watching?
roark(sad): ...Go on, then. Before I talk you out of it.
-> end
= share
roark: You'd sit up. With me. Snoring at a man is all you've managed so far.
roark: Fine. Two watches. And tell the horse doctor. He'd only hear you creeping about.`],
    ['ramp', 3, 7, `
@ roark
roark: Corrow. I told you the order came early. That's true. It's the part I tell.
roark(sad): My pilot said she could give me ninety seconds. There were people running. I could see a woman's shoes in her hand.
roark: I shut the ramp. Me. Nobody made me press it.
* You saved the ones on board. => a ~ +roark 1
* My brother was still down there. => b ~ +roark 1
* (You can't speak.) => c
= a
roark: Seventy of them. I know. I've tried living on that number.
-> heir
= b
roark(sad): I know. I looked you up the day you landed. I nearly had you sent somewhere else, so I wouldn't have to look at you.
note: He does not ask you to forgive him. You are not sure you can.
-> heir
= c
note: He nods, as if that is the answer he has been expecting for three years.
= heir
roark: When I go down, and I will, you take them. Not Cas. Not the next sergeant they post. You.
* I'm not ready. => d ~ set roark_heir
* I'll bring them home. => e ~ +roark 1, set roark_heir
= d
roark: Nobody is. That's the only entry requirement.
-> end
= e
roark(smile): Don't promise that. Promise you'll count.`]
  ];
  const secret = () => { const Q = sq(), t = tier(); return SECRETS.find(s => !Q.r.told[s[0]] && t >= s[1] && Q.n >= s[2]) || null; };
  const due = () => sq().n > sq().r.seen;
  SY.bondFresh = k => k === 'roark' && on() && (due() || !!secret()) ? 1 : 0;
  SY.bondUse = k => {
    if (k !== 'roark' || !on()) return false; const Q = sq(), before = tier();
    const done = () => { const t = tier(); if (t > before) { STORY.note('Roark ' + TIER[t][1].toLowerCase(), '#8fe0a8'); const b = bonus(); if (b.t) STORY.note(b.t, '#7fd8ff'); } campSave(); };
    let id, text;
    if (due()) { id = '_rk_d' + Q.n; text = debrief(); Q.r.seen = Q.n; }
    else { const s = secret(); if (!s) return false; id = '_rk_' + s[0]; text = s[3]; Q.r.told[s[0]] = 1; }
    TALE.scenes[id] = { set: 'camp', t: text }; campSave(); return STORY.play(id, done);
  };
  // ---------------------------------------------------------------- after every battle
  SY.after = (win, lost, down) => {
    if (!on()) return ''; const Q = sq(); Q.n++; Q.last = { win: win ? 1 : 0, lost, down };
    if (win && ++Q.wins % 3 === 0) st().b.roark = clamp(trust() + 1, -5, 10);
    return '<p style="color:#8fd8ff;margin:4px 0">Roark wants a word. Find the Strays at any base.</p>';
  };
  // ---------------------------------------------------------------- what it gets you
  function bonus() {
    if (!on() || tier() < 2) return { nerve: 0, hp: 1, t: '' };
    return tier() === 2 ? { nerve: 0.08, hp: 1, t: 'Steady line: your squads hold their nerve 8% better' } : { nerve: 0.14, hp: 1.2, t: 'Steady line: your squads hold 14% better, and the Strays are 20% tougher' };
  }
  SY.bond = bonus;
  SY.bondLine = k => {   // under his face in the journal
    if (k !== 'roark' || !on()) return ''; const b = bonus(); return TIER[tier()][1] + ' &middot; ' + MOOD[mood()] + (b.t ? '<br><span style="color:#7fd8ff">' + b.t + '</span>' : '');
  };
})();
