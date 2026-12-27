'use strict';
/* Zeta Front - the people. brain.js is the machine; this file is who is in it.
   A person: what he is like on a normal day (base), how fast he gets over things (drift), what events do to him (events), what he goes after in a talk (wants),
   what you can ask about and what each step of the truth costs him (topics), and his words.
   Words: "when | what he says // the next line >> what it changes". (sad) sets his face, _ starts a narrated line. The more exactly a line fits, the likelier it is. */

// ================================================================ what you can say, to anybody. First word: what kind of thing it is. How it lands is up to them
BRAIN.you(`
[you.sting]
own loss | That one's on me.
own | Fair. I had that coming.
joke | You practise these, don't you? In a mirror.
joke | Good to see you too.
push | Is that you being angry, or you being scared? >> say both
push | Say what you actually mean. >> say mean
care | When did you last sleep? >> say sleep
boast win | We won. You could try enjoying it.
boast loss | We'll take it back tomorrow.
learn | Then tell me what I should have done.
silent | (Hold his eye and say nothing.)
[you.brood]
care | Do you want company, or do you want quiet? >> say company
care | You're allowed to stop for a minute. >> say stop
own heavy | I gave the order. Some of those are mine.
honest | I can't stop hearing it either. >> say hearing
honest | I don't know how you do this for years. >> say years
push | Talk to me. >> say talk
boast win | It was worth it. We won.
joke | You're terrible at parties. I want you to know that.
silent | (Sit down next to him.)
promise | Next time everyone comes back. I promise.
[you.teach]
learn | Show me.
learn | What gets most people killed? >> say killed
thanks | Thanks. I mean it.
joke | Should I be writing this down?
boast | I think I've got the hang of it.
honest | I was terrified out there. >> say terrified
push | Who taught you that?
silent | (Nod, and remember it.)
[you.tease]
joke | You missed me. It's all right. You can say it.
joke | Careful. Somebody might think you like it here.
thanks | You're good company. Don't tell anyone.
care | You seem lighter today.
push | You make jokes when you don't want to be asked.
silent | (Let him have that one.)
boast win | Admit it. We were good out there.
[you.check]
honest medown | I thought that was it. I really did. >> say wasit
honest | No. Not really. >> say notreally
joke medown | You should see the other guy. He was nine feet tall. >> say nine
joke | I'm fine. That's a lie, but it's a well-made one.
boast | It'd take more than that.
thanks | Thank you for coming back for me.
push | Were you worried?
silent | (Shrug.)
[you.drift]
care | You're shaking. >> say shaking
care | Have you eaten anything today? >> say eaten
push | What have you taken?
joke | Are you talking to me or the fire?
honest | You're frightening me a bit.
silent | (Move the cup out of his reach.)
[you.confess]
thanks | Thank you for telling me.
care | You don't have to carry that on your own.
honest | I don't know what to say.
push | Why are you telling me?
joke | And here I thought you were just rude.
silent | (Stay where you are.)
promise | I'll make sure it doesn't happen again.
[you.dodge]
push | That's not an answer.
push | You always do that.
care | All right. Whenever you want.
joke | Smooth. Very smooth. I barely noticed.
silent | (Wait.)
honest | I'd tell you, if you asked me.
[you.bite]
own | I'm sorry. I shouldn't have pushed.
push | No. I'm not leaving it.
care | I'm not your enemy.
joke | There he is.
silent | (Wait for it to pass.)
[you.tell]
learn | What would you do in my place?
honest | I'm not sure I'm cut out for this.
joke | You should write greeting cards.
thanks | That helps. Oddly.
push | Do you believe that?
care | Who looks after you?
silent | (Say nothing for a bit.)
promise trust>=2&ago_promise>1 | Everyone gets back next time. You have my word.
boast run>=3&ago_boast>4 | We're on a roll. Say it. >> say roll
[you.any]
silent | (Listen to the fire.)
honest | Some days I can't see how this ends. >> say ends
thanks | Good talk. I think.
[you.leave]
leave | I'll leave you to it.
leave | Get some rest.
leave | I should go.
leave | Right. Back to it.
`);

// ================================================================ Roark. Clever, sour, tired. Thinks causes are how other people get you killed, and has not once left anyone behind since the day he did
BRAIN.person('roark', {
  base: { anger: 3, grief: 4, dread: 3, warm: 1, tired: 5, high: 2 }, drift: { anger: 0.5, grief: 0.32, dread: 0.35, warm: 0.4, tired: 0.3, high: 0.8 },
  events: [
    ['loss', 'anger+3, grief+1.5, warm-1'], ['win', 'anger-1, warm+0.6'], ['heavy', 'grief+3, tired+1.5, anger+1, warm-1.5'], ['light&win', 'warm+1.8, grief-1'], ['down>=1', 'grief+1.5, dread+1.5'], ['down>=3', 'grief+2, anger+1.5'],
    ['medown', 'dread+2.5, warm+1, steady-0.5'], ['win&!medown', 'steady+0.7'], ['kept', 'warm+2.5, trust+1, honest+1'], ['broke', 'anger+3, trust-1, honest-1.5'], ['run>=3', 'dread+2, warm+0.5'], ['run<=-2', 'grief+2, tired+1'], ['!told_doc', 'high+4, tired+1'], ['told_doc', 'tired-1.5'], ['ago_boast<=1&loss', 'anger+2, brash+1'], ['trust>=6', 'warm+1']
  ],
  wants: {
    sting: { base: 3.2, anger: 0.58, brash: 0.5, warm: -0.6, trust: -0.35 }, brood: { base: -1.5, grief: 0.58, heavy: 1.6, loss: 0.8, tired: 0.15 }, teach: { base: 7.4, win: 0.6, n: -0.1, grief: -0.2, anger: -0.1 }, tease: { base: 2, warm: 0.9, light: 1.5, grief: -0.4, trust: 0.12, loss: -2 },
    check: { if: 'medown|broke|kept', base: 4, kept: 3, broke: 3, dread: 0.35, trust: 0.15 }, drift: { if: '!told_doc&high>=5', base: 0.4, high: 0.34, tired: 0.1 }, quiz: { if: 'trust>=1&n>=2', base: 5, trust: 0.15, warm: 0.2, anger: -0.2 }
  },
  pets: [['sunshine', 'hero', 'new blood'], ['hero', '{nm}', 'sunshine'], ['{nm}'], ['{nm}']],
  moods: { none: 'Sour, so about normal', anger: 'Looking for a fight', grief: 'Somewhere else', dread: 'Jumpy', warm: 'Almost pleasant', tired: 'Running on nothing', high: 'Too bright, talking fast' },
  views: { honest: 'Thinks you tell the truth. It worries him', not_honest: 'Thinks you say what sounds good', kind: 'Thinks you\u2019re soft. Not entirely an insult', not_kind: 'Thinks there\u2019s a chill coming off you', brash: 'Thinks you\u2019ll get someone killed with that mouth', not_brash: 'Thinks you might have some sense', steady: 'Thinks you might last', not_steady: 'Thinks he\u2019ll be burying you' },
  topics: {
    war: { ask: ['Do you think we can win this?'], cost: [] }, strays: { ask: ['How are the others holding up?'], cost: [] }, theo: { ask: ['What do you make of Theo?'], cost: [6.5] }, doc: { ask: ['You and Doc go back a way?'], cost: [6.5] }, cas: { ask: ['Do you trust Cas?'], cost: [6] }, dog: { ask: ['I saw you feeding {dog}.'], if: 'dog', cost: [] },
    past: { ask: ['What did you do before all this?', 'Tell me more about the old days.', 'So why did you come back?'], cost: [4, 7] }, brass: { ask: ['What have you got against officers?'], cost: [] }, harrow: { ask: ['What do you make of Harrow?'], if: 'b_tea', cost: [] }, sael: { ask: ['Can you live with Sael being here?'], if: 'sael_in', cost: [] },
    count: { ask: ['Why do you count us?'], cost: [5], wound: 1 }, letters: { ask: ['What are you writing?', 'Still writing those letters?'], if: 'n>=2', cost: [5], wound: 1 }, stims: { ask: ['Your hands are shaking.', 'How are the hands?'], if: 'n>=3', now: 'high>=6&!told_doc', cost: [7.2], wound: 1 },
    scarf: { ask: ['What\u2019s with the scarf?', 'So who gave you the scarf? Really.', 'Tell me about Wen.'], cost: [6.5, 9], wound: 1 }, ramp: { ask: ['What happened on Corrow?'], if: 'lv_scarf>=2|trust>=6', cost: [10], wound: 1 }, lead: { ask: ['What happens to the Strays if you go down?', 'You still want me to take them?'], if: 'trust>=6', cost: [10.5] }, eli: { ask: ['Do you think my brother\u2019s really out there?', 'I found his jacket. Four days.'], if: 'b_mesa&!eli_in', now: 'b_mesa', cost: [7] }, me: { ask: ['What do you think of me?'], if: 'n>=1', cost: [] }
  },
  words: `
[judge]
own | >> trust+0.5, honest+1, anger-1
own loss | >> trust+0.8, honest+1, anger-1.5
own mv=bite | >> trust+0.4, anger-2.5, kind+0.5
joke | >> trust+0.3, warm+0.4
joke grief>=7 | >> trust-0.4, anger+1, brash+0.5
joke mv=sting | >> trust+0.6, warm+1, anger-1
joke mv=confess | >> trust-0.3, warm-0.5
push | >> anger+0.8, honest+0.4
push trust>=5 | >> anger+0.3, trust+0.3, honest+0.6
push mv=bite | >> anger+1.5, trust-0.5
care | >> anger+0.3, kind+1
care trust>=3 | >> trust+0.5, warm+0.8, kind+1
care mv=bite | >> anger-1, trust+0.3, kind+1
boast | >> trust-0.4, brash+1.2, anger+0.5
boast grief>=6 | >> trust-1, brash+2, anger+2
boast mv=tease&light | >> trust+0.3, warm+0.5, brash+0.5
learn | >> trust+0.6, brash-0.8, anger-0.5
honest | >> trust+0.6, honest+1
honest medown | >> trust+1, honest+1.5, dread-1
thanks | >> trust+0.2, warm+0.3
thanks mv=confess | >> trust+0.6, warm+0.8
silent | >> steady+0.4, anger-0.4
silent mv=brood | >> trust+0.8, steady+1, grief-1
silent mv=confess | >> trust+0.8, steady+1, warm+0.5
silent mv=bite | >> trust+0.3, anger-1.2
promise | >> dread+1, trust+0.2
leave | >>
leave mv=confess | >> warm-1, trust-0.3
leave mv=brood | >> kind-0.4

[open.any]
| {pet}. Sit or don't. You're letting the cold in.
| Something I can do for you, or are you just collecting me?
| You've got a face like a question. Go on.
| If this is about the coffee, I know. I've known for years.

[open.again]
| Twice in one day. People will say we're speaking.
| You again. Did you leave something here? Your sense of timing, maybe.
| I haven't got any wiser since you walked off.
anger>=6 | (hard) What part of my face said come back?
trust>=5 | Can't sleep either. No. Sit, then. Bring your own misery, I'm not sharing.
trust>=8 | (warm) I'd started to think you'd died. Don't look flattered. It was paperwork I was worried about.
night | Go to bed, {pet}. One of us should know what it's like.
tired>=8 | If I've already answered it, the answer's the same. If I haven't, ask Doc.
talks>=3 | You do know there are other people in this camp. I've counted them.
warm>=5 | Back for more. There's something wrong with you, you know that?

[open.sting]
n=0 | New blood. Marvellous. Do me a favour and don't be anybody's favourite.
trust<2 | You're stood in my light. It's a small fire and I've had it longer than you.
trust<2 | I'd learn your name, but I've got a drawer full of those.
trust<2&due | Still here. That's you ahead of the last one. He had better boots.
trust<2&due&win | You lived. So did some people who can't shoot straight. Try not to build a philosophy on it.
due&loss | Well. That was expensive.
due&loss | (hard) Before you say something brave, sit down. I've heard brave. It smells.
due&loss&brash>=2 | (hard) There it is. The mouth that was going to win us the war.
due&loss&trust<3 | (hard) I've watched men walk into a lit propeller with a better plan than that.
loss&ago_boast=1 | (hard) Remind me what you said last time. Nothing to it, wasn't it? I counted {lost} nothings.
due&loss&lost>=30 | (hard) {lost}. Do you want to say the number, or shall I just keep saying it until you do?
due&run<=-2 | (hard) That's {run} on the trot. I've known bankers with a better nose for ground.
due&run<=-3 | (hard) If I didn't know better I'd check which side's paying you.
due&win&heavy | (hard) Congratulations. We've bought a field. I hope you like it, it cost {lost} people.
due&win&anger>=5 | They'll put you on a poster. Hold still while they do it. You were moving about far too much for my liking.
due&medown | (hard) You went down in the open. On purpose, was it? I'd love to hear it was on purpose.
due&down>=2 | (hard) Theo's got a hole in his sleeve that was meant for his heart. I'm pointing at you because I'm tired of pointing at me.
anger>=7 | (hard) Not now. No, go on. Now. I could do with somebody to blame.
high>=6&anger>=5 | (hard) Stop looming. You loom. Has nobody ever told you that you loom?
trust>=5&anger>=5 | (hard) I'm going to be unpleasant for about a minute. It isn't about you. Stand there anyway.
trust>=8&anger>=6 | (hard) You scared the life out of me today and I don't have a lot left in there. Don't do it twice.

[open.brood]
| (sad) I had a whole speech ready for you. It's gone. Sit down, there's a crate.
due&heavy | (sad) {lost}. I went round twice in case I'd been stupid. I hadn't been stupid.
due&heavy&win | (sad) They're cheering at the gate. You can hear it from here. You can always hear it, that's what's wrong with cheering.
due&heavy | (sad) There was one with his laces undone. I've been sat here an hour, and that's what I've got. His laces.
due&loss | (sad) We left some of them out there. It'll be cold by now. Stupid thing to think. They won't mind the cold.
due&down>=1 | (sad) Somebody I know by name was lying down today. I don't care for it. I arranged my whole life so I wouldn't have to know names.
due&down>=3 | (sad) For about a minute I was the only one of us standing up. I've done that before. It's a very particular sort of quiet.
due&loss&trust>=5 | (sad) Say something ordinary, would you? Anything. Tell me about a lunch you had. >> ask lunch
night | (sad) It gets loud about now. In here. You wouldn't have noticed, you've got one of those peaceful faces.
grief>=8 | (sad) I'm not good to be near tonight. That's a warning, it isn't an invitation.
grief>=7&trust>=5 | _He moves his kit off the crate before you get there. He doesn't look up. // (sad) You took your time.
trust>=8&grief>=6 | (sad) I was hoping it'd be you. Don't let it go to your head. The alternatives were Theo and a dog.
run<=-2 | (sad) I used to think losing got easier if you did it enough. I've done it enough.
place&due&grief>=6 | (sad) {place}. Another place I'll know the name of forever and never want to see on a map.

[open.teach]
| Come here. You're going to live a bit longer than you planned to. >> move teach
due | Free advice. Put one squad on Defend behind something solid before the rest of you go being heroes. Then there's somewhere to run to that isn't the ground.
due | One squad shoots, so they keep their heads down. The other goes round the side. That's it. That's the whole of military science, and they made me sit through a year of it.
due | Strongpoints. Take them. Command doesn't pay for courage, it pays for real estate.
due | You sent everybody at once. I know it feels good. So does falling, for most of the way.
due&medown | When you drop, you've got twenty seconds, give or take. So don't drop anywhere you wouldn't want a friend to have to run to.
due&medown | You keep leading from the front. Very handsome. Lead from slightly behind the front, next to a wall.
due&loss | You held on too long. You could see it was gone and you stayed, because leaving felt rude. Leave earlier. Be rude.
due&heavy | Rockets for the vehicles, before the vehicles are on top of you. Write that down somewhere. Your arm, if you like.
due&win | You had them, and you chased them. Never chase. They're running towards their friends.
due&win&light | That was tidy, so I'll only say this once. The day it goes tidy, look twice at what you didn't have to fight.
n>=4 | Smoke first, then move. I've been saying it for eleven years, and I'm mostly saying it to headstones.
n>=5 | Don't learn the noise a grenade makes. Learn the noise it makes when it lands. There's a difference of about a second, and it's a very good second.
trust>=5 | You've started looking at the doors when you walk into a room. I didn't teach you that. I'm a bit sorry somebody did.
trust>=5&win | You called it before I did today, that left side. I was going to be insufferable about it and you'd already gone. Don't get used to compliments. That's this year's.

[open.tease]
| Look at you. All your limbs. Doc's heartbroken, he had the good scissors out.
| You're smiling. Stop it, you'll frighten Theo.
due&light&win | {lost}. I've lost more people than that to bad fish. That was clean, {pet}. I'm furious. I had a whole sulk planned.
due&win | We won, and nobody even set fire to me. I don't know what to do with my evening.
due&win&kills>=60 | {kills} of theirs. I'd offer you a drink, but I've already offered it to myself, and I accepted.
warm>=5 | I've decided you can stay. There wasn't a vote. Cas would like you to know he'd have lost it anyway.
trust>=5 | Sit. Eat. You look like something Doc keeps in a jar.
trust>=5 | I don't like you. I want that noted somewhere official. Now move over, you're hogging the heat.
trust>=8 | (warm) There's my favourite disappointment.
trust>=8 | (warm) I told Command you were a menace. They said they'd heard. I said, no, you haven't, sit down, let me tell you. I went on a bit.
dog&warm>=3 | That dog's asleep on my good jacket. I've been cold for two hours. If you tell a soul I'll have you digging latrines on the moon.
run>=3 | {run} in a row. I don't like it. Luck's a moneylender.
dawn | You're up. The sun's barely up. What's it doing to you people, all this hope?

[open.check]
medown | You went down. I saw it. I'd like you to know I walked to you. I did not run. Whatever Cas says.
medown&trust<3 | Heard you hit the floor. How's the floor?
medown&trust>=5 | (sad) Let me look at you. No. In the light. Doc says you're fine and Doc's a horse doctor, so let me look at you.
medown&trust>=8 | (sad) Twenty seconds. That's how long you were down. Do you know how long that is? I do. I've got a watch.
kept | They all came back. You said they would. // I've had generals promise me less, and mean it less. I'm not going to make a thing of it.
kept&trust>=5 | (warm) Five out and five back. You said it, and then you went and did it. Do you know how annoying that is? I'd got used to being right.
broke | (hard) You gave me your word. I've just watched Doc put somebody's insides back where they live. So. How's your word?
broke&trust>=5 | (sad) You promised me. I knew better, and I still sat here and believed it. That's what I'm angry about, if you're wondering. I believed it.

[open.drift]
| There's a bolt missing off that radio. There's been a bolt missing for six days. Nobody else can see it. How can nobody see it?
| Do you know how many tent pegs there are? Forty-one. There ought to be forty-two. I've had them all out. I've put them all back.
high>=7 | I feel fine. I feel better than fine. I've cleaned eleven rifles. We've only got nine. Don't ask.
high>=7 | You're talking very slowly. Is he talking slowly? He's talking slowly. // _There is nobody next to him.
high>=6&night | Sleep's a racket. You lie there for six hours in the dark, and what do you get? People you know.
high>=6&grief>=6 | (sad) I saw a red coat by the gate this morning, and I'd said a name before I could stop. It was a tarp.
high>=6&trust>=5 | Don't look at my hands. Look at my face. It's a much better liar.

[open.quiz]
!said_why | I've been wondering. You don't look stupid. So what are you doing here? The real one, not the one you gave Doc. >> ask why
!said_after&trust>=2 | Say it ended. Tomorrow, somebody signs something. What do you do with yourself? >> ask after
!said_leave&trust>=3 | Here's one. The boat's full and there's a man on the dock. He's looking right at you. What do you do? >> ask leave
!said_fear&trust>=4 | What is it you're frightened of? Everybody's got one. Don't say dying, it's boring. >> ask fear
!said_me&trust>=6 | Tell me something true about me. Go on. Nobody ever does, they've all got to serve under me. >> ask me
said_why=pay&trust>=4 | You told me you came here to make them pay. How's the bill looking? >> move tell
said_why=lie | You never did tell me why you joined. You told me a slogan. I've kept the space open. >> ask why
said_after=nothing | I keep thinking about what you said. That you couldn't picture after. // Try. That's an order, I suppose. I've not got many good ones left. >> move confess
said_after=quiet&trust>=5 | That house of yours, with nobody in it. Has it got a spare room? I'm asking for a dog. >> move tease
said_leave=jump | I've thought about you and that dock. You'd get off the boat. You actually would. // (sad) I went and counted my own men again after you said it. >> move confess
said_leave=go | You said you'd cast off. I hated that, and it's what I did. So. We've got that in common. >> move confess
said_fear=alone&trust>=6 | You said you were frightened of being the last one. // (sad) I've been that. It's survivable. That's what's wrong with it. >> move confess
said_me=scared | You said I was frightened. I've been cross about it for days, so I expect you're right. >> move confess

[opts.why]
honest eli | To find out what happened to my brother. => A brother. Of course there's a brother. // (sad) I can't tell you not to. I can tell you that looking for people is how I got like this. >> trust+0.8, honest+1
push pay | To make them pay. => They won't. They haven't got pockets. // But it'll get you up in the morning, for a year or so. I did two on it. >> trust+0.4, anger-1
honest lost | I didn't have anywhere else to be. => (warm) Now that I believe. // Welcome to the Strays, then. It's the only qualification. >> trust+1, honest+1.5
boast lie | Because somebody has to. => No. Try again. That one's off a recruiting poster, I can see the staples. >> brash+1, honest-1.5, trust-0.4
[opts.after]
honest quiet | Somewhere quiet. A house with nobody in it. => A house with nobody in it. // You and me both. I'd last four days. >> trust+0.6, warm+1
honest nothing | I can't picture it. => (sad) No. // That's the one that worries me. I had a man who couldn't picture it either. Find something. Lie, if you have to. A dog. A boat. >> trust+0.8, honest+1.5, kind+0.5
joke pub | Open a bar. You can drink there for free. => Free. You'd be ruined by the Thursday. // _It takes him a second to put the smile away. >> trust+0.8, warm+2
care strays | I'd come and find you lot. => (sad) Don't say that. // I mean it. Don't go putting us in it. We're not the sort of people you put in it. >> trust+0.8, dread+1, kind+1
[opts.leave]
honest go | Cast off. The rest of them have families. => (sad) That's the right answer. // I'd have given a year's pay for you to say the wrong one. >> trust+0.6, honest+1.5
care jump | Get off, and put him in my place. => Course you would. Then there's two idiots on a dock, because he'd get straight off again after you. // (warm) God help us. >> trust+0.8, kind+2, dread+1
boast hero | Find a way to save everyone. => (hard) There isn't one. That's what makes it the question. >> trust-0.5, brash+1.5, anger+1
silent none | (You can't answer.) => No. // It's all right. I couldn't either, and I was on the boat. >> trust+1, steady+1
[opts.fear]
honest alone | Being the last one left. => (sad) Yeah. // _He puts another piece of crate on the fire. It didn't need one. >> trust+1, honest+1.5, warm+1
honest wrong | Giving the wrong order. => You will. You'll give loads. // The ones who aren't frightened of it are the ones I'm frightened of. >> trust+0.8, honest+1, brash-1
honest like | Getting used to it. => (sad) That's a good one. // Tell me if you see it starting in me. No. Don't. It'll be late news. >> trust+1, honest+1.5, grief+1
joke chilli | Theo's chilli. => (smile) There's a sensible soldier. >> trust+0.4, warm+1.5
[opts.me]
honest scared | You're frightened. All the time. => (hard) That's... // (sad) Well. I asked. >> trust+1.5, honest+2, anger+1
care good | You're a good man. You hate that. => (hard) Take it back. // _You don't. He looks at the fire for a long time. // (sad) You're a terrible judge of character. >> trust+1, kind+2, warm+2
joke hat | That hat's holding your head on. => (smile) It is. It's structural. >> trust+0.4, warm+2
push stay | You could have left years ago. You keep staying. => (sad) I keep meaning to go. I get as far as the gate. // Then somebody needs their boots checking. >> trust+1.2, honest+1.5, warm+1

[hear.own]
trust<2 | Noble. You haven't got the rank to lose a battle. Carry your own share and leave mine where it is.
loss | It isn't. Not all of it. You can have a third. I've got a third, and the rest belongs to a man with a clean desk.
loss&trust>=5 | (sad) Half. We'll split it. I've got the bigger pockets.
heavy | (sad) Yes. Some of them are. I'm not going to tell you otherwise. It's what makes you worth following, so it's a rotten system.
| Huh. Most people have three excuses in before the kettle's on.
mv=bite | (sad) No. You shouldn't have. // Nor should I. Forget it. I'm ninety per cent mouth.
mv=bite&trust>=5 | (sad) Don't apologise to me. I'll only start to think I deserve it.

[hear.joke]
| That's nearly funny. Keep working. We've got years, or minutes.
| (smile) I'm going to pretend I didn't hear that, so I can use it.
trust<2 | Oh, good. A comedian. The last one was very funny. You could hear him screaming the punchline.
mv=sting | (smile) All right. That one landed. I hate it when they land.
mv=sting&trust<2 | _Something moves in his face. It might have been the start of a smile. It gets put down like a dog.
grief>=7 | (sad) Not today, eh. // It was a good one. It's me.
grief>=7&trust>=5 | (sad) Go on, do another. I'm not going to laugh. I just want to hear somebody trying.
mv=confess | (hard) I hand you that, and you do a bit with it. // ...No. I'd have done the same. That's what I can't stand.
mv=dodge | (smile) I've got more of those. I can do this until one of us is dead.
mv=bite | (smile) There I am. Every day. Like a rash.
trust>=5 | (smile) You're getting worse. It's my influence, and I couldn't be prouder.
trust>=8 | (warm) If I'm dead before you, tell that one at the thing. They'll hate it.
say=nine | (smile) Nine feet. It was eight last week. They're getting bigger every time you fall over.

[hear.push]
| You've got a finger, and you do like to put it in things.
| I could answer that. I could also juggle. Neither of us would enjoy it.
trust<2 | (hard) You've been here five minutes. The inside of my head's by appointment.
say=both&trust>=3 | (sad) Both. Usually both. Well done, you've cracked it. There's no prize.
say=both&trust<3 | (hard) I'm being tired. It looks like the other two from the outside.
mv=tease | (sad) I do, don't I? // Drink your coffee.
mv=drift | (hard) Nothing. Vitamins. I'm a growing lad.
mv=drift&told_doc | Nothing, as it happens. This is just what's under it. Lovely, isn't it?
mv=check | Worried. No. I was annoyed, quickly, in your direction.
mv=check&trust>=5 | (sad) Yes. // There. You've had it. Don't ask for it again.
mv=confess | (sad) Because you're here, and you don't write things down. // And because if I go tomorrow, somebody ought to have it.
mv=teach | A sergeant called Oduya. Hands like shovels, voice like a nail. She got all of us through the first year. // Then she sat down next to a wall. That was all. She just sat down.
mv=tell | Do I believe it? I say it out loud. That's as near as I get.
trust>=5 | You don't give up, do you? No. I read that in your file. I thought it was a good thing, at the time.

say=mean | (hard) I mean I don't want to know you. I've done knowing people. The hours are terrible.
say=mean&trust>=5 | (sad) I mean don't get killed. I don't know why it comes out like that. It sounds fine in my head.
say=talk&trust<3 | (hard) About what? The weather? It's ash.
say=talk&trust>=3 | (sad) I'm trying. It's like getting a cat out from under a truck. Give it a minute.
mv=dodge | (hard) It wasn't meant to be one.
mv=bite | (hard) Then stand there. You'll get cold before I get honest.
[hear.care]
| Don't fuss. I've got a man for that, and he's better with ponies.
| I'm upright. Take the win.
trust<2 | (hard) Save it for someone it'll work on.
trust<3&say=company | (hard) I want a drink, a roof, and ten years back. Failing that, quiet.
say=sleep | I slept Tuesday. It was very good. I've been living off it.
trust>=5&ago_care<=2 | (sad) You keep asking me that. // Don't stop, mind. I just want it on record that you keep asking.
say=company&trust>=3 | (sad) Company. Quiet company. Do you know any?
mv=confess | (sad) I do, though. That's what it's for. If I put it down, there's nobody left who's got it.
mv=confess&trust>=8 | (warm) No. // No, I know. That's you, isn't it? That's what you've been doing, coming over here.
mv=bite | (sad) No. You're not. I've had plenty, I should know the difference.
say=shaking | (hard) It's cold. People shake when it's cold. It's practically a hobby.
say=shaking&trust>=5 | (sad) I know. I'm watching them do it. It's like they're somebody else's.
mv=dodge | That's decent of you. I'll put it with the others.
mv=tease | Lighter. I've lost weight. It's the chilli.
mv=tell | Who looks after me. // _He has clearly never been asked. // Next question.
mv=tell&trust>=6 | (warm) I think it might be you. It's a disgrace, really. Look at the state of the pair of us.
told_doc&say=sleep | Four hours last night. In a row. Doc sat there and watched me do it, like I was going to calve.

say=eaten | I had half a biscuit. The dog had the other half. I felt he'd earned it.
say=eaten&trust>=5 | (sad) Is that what day it is? // _He takes the bread you hold out, and looks at it as if it's written in code.
say=stop | (sad) I stopped for a minute once. I was thirty-four when I got up.
say=stop&trust<2 | (hard) Am I? Who signs for that?
say=sleep&trust<2 | (hard) When did you last mind your own business?
say=sleep&trust>=5 | (sad) I shut my eyes last night and there they all were, in rows. Very well behaved. So I got up again.
[hear.boast]
| Mm. I've got a wall over there with that written on it. It's under the photographs.
trust<2 | (hard) Say it louder. There's a Jackal on the ridge who didn't catch it.
win&heavy | (hard) Go and tell them. Take your time. They've got plenty.
win&light | Fine. Yes. We were good. Are you happy? I feel sick.
win&trust>=5&light | (smile) We were bloody marvellous. If you repeat that I'll say you'd had a head wound.
loss | (hard) With what? Them? Look at them.
loss&trust>=5 | (sad) Yeah. We will. Say it again when Theo can hear you. He needs it more than I do.
grief>=7 | (hard) Get up. Go on. Go and be marvellous somewhere I can't see it.
say=roll | We're on a roll. So's a barrel, when it's going downstairs.
mv=teach | You've got the hang of the start. The rest of it's the bit that kills you.
mv=check | It would take exactly that. Two inches to the left. I looked.

[hear.learn]
| Good. Most of them ask that afterwards, and they're quiet about it, being dead.
mv=sting&loss | Left it. Ten minutes earlier. Ground's just mud with a name.
mv=sting | Stopped. Looked. Had one miserable thought before you moved. It's not much, but it's free.
say=killed | Hurry. Hurry kills more of us than they do. Somebody's always in a hurry to be a story.
!say=killed&mv=teach | Watch their Elites. The little ones take their nerve from him. Drop him, and half the battle runs home.
mv=teach&n>=3 | You see how Cas never shoots twice from the same place? He's not being mysterious. The ones who weren't mysterious are on the board.
mv=tell | In your place? I'd have gone home. So don't take it from me.
mv=tell&trust>=5 | I'd do what you're doing. I'd do it worse, and I'd be ruder.
heavy | Spread them out. You bunch them up because it feels safer. It feels safer to the grenade as well.
trust>=5 | You already know. You just want somebody else to have said it. // Fine. I've said it.

[hear.honest]
| (sad) Good. That's the first sensible thing anyone's said to me today.
trust<2&!mv=confess | Then you're not mad. That's the exam. You've passed. Get some food.
say=wasit | (sad) I know. I saw your face. You looked surprised. They always look so surprised.
say=wasit&trust>=5 | (sad) You thought that was it, and you were looking for us. You weren't looking at the thing that got you. You were counting. // I taught you that. I don't know how I feel about it.
say=notreally | (sad) No. Well. Sit there and be not really. I'm not doing anything.
say=terrified | Hang on to that. The day it goes, hand your rifle in.
say=hearing | (sad) What is it, with you? With me it's shoes. // Don't tell me. You'll only give me yours.
say=years | (sad) You don't do it for years. You do it for a day, and you're too tired to resign.
mv=confess | (sad) Then don't. God. If you'd had something ready I'd have thrown you in the river.
mv=dodge | I know you would. That's why I don't. You'd just hand it over, no wrapping on it or anything.
mv=drift | (sad) I'm frightening me a bit. // It'll wear off. It always wears off. That's what's wrong with it.
mv=tell&!say=ends | Nobody is. The ones who are cut out for it, you cross the road.
mv=tell&!say=ends&trust>=5 | (warm) You're not. That's why I haven't sent you home.
say=ends | (sad) No. Me neither. // But it's stew tonight. So that's until about eight o'clock taken care of.

say=years&trust<3 | (sad) Nor do I. I keep waiting for somebody to notice.
say=hearing&trust>=5 | (sad) No. It doesn't stop. It gets further away, and then somebody drops a tray. // Come and sit here when it does that. I'm up anyway.
say=ends&trust>=5 | (sad) It ends with you and me on two crates, arguing. That's how I've got it. I've not told the others, they'd want crates.
[hear.thanks]
| Don't. I'll break out in something.
| You're welcome. It was no trouble. It was some trouble.
trust<2 | Thank me by not dying where I'll have to climb over you.
mv=check | (sad) Yes, well. I'd got nothing else on.
mv=check&trust>=5 | (sad) Of course I came back. // _He says it very fast, and then has to look at something else.
mv=confess | (sad) Don't thank me. I've just handed you something heavy and walked off.
mv=teach | Mean it in a year. Come and find me and mean it then.
trust>=5 | (warm) Oh, shut up. // _He's pleased. It looks painful.

[hear.silent]
| (sad) ...Right. // _The fire gets on with it.
trust<2 | If you're going to sit there, clean something.
trust<2&mv=sting | You don't scare easy. Or you didn't understand me. We'll find out which.
mv=brood | _He doesn't tell you to go. After a while you work out that that was the invitation.
mv=brood&trust>=3 | _He passes you the cup without looking. It has a name scratched in the bottom, and it isn't his.
mv=brood&trust>=5 | (sad) You're good at that. // Shutting up. It's rarer than you'd think. I've known one other.
mv=confess | _Neither of you says anything. He breathes out, slowly, like a man putting down a box.
mv=confess&trust>=5 | (warm) Good. That was the right one.
mv=bite | (sad) ...Stop looking at me like that. I've finished. Sit down.
mv=dodge | (hard) That doesn't work on me. I invented that. // _It nearly works.
mv=drift | _He watches the cup go. // Subtle. You'd make a terrible thief.
mv=check | A shrug. Falls out of the sky, and I get a shrug. >> move tell
mv=check | (hard) Don't shrug at me. I invented shrugging at people.
mv=tease | You're learning. Always leave a man the last word. He'll only be back for it.

[hear.promise]
| (sad) Don't. // People keep doing that. They're always so sorry afterwards.
trust<2 | (hard) You can't promise that. Nobody's got that to give. You're writing a cheque on a dead man's account.
ago_promise=1 | (sad) That's twice, now. // I'm going to hold you to it. I want you to know I'm the sort who holds.
trust>=5 | (sad) Say it to them. Not to me. I'm the one who'll believe you.
broke | (hard) You've used that one.
kept | (warm) You did it last time. I'm nearly... No. I'm not saying the word. Get out there and do it again.

[dodge]
| Next question. That one's got a hole in it.
| Ooh. Look at that. Weather.
| I'd tell you, but then I'd have to have told you.
trust<2 | That's in a box marked later. You're not cleared for later.
trust>=5 | (sad) Not that one. Ask me another. Ask me anything, just... not that one.
tired>=7 | I haven't got the legs for that one tonight.

[bite]
| (hard) Leave it. I'm asking nicely, and that's the last of the nice.
| (hard) You don't get to have that one. I've not got so much that I can hand it round.
trust<2 | (hard) Who do you think you're talking to? No. Really. Because I'm not him.
trust>=5 | (hard) Don't. Not you. I'll say something, and we'll both have to live with it.
grief>=7 | (hard) I buried people today. Pick another day to be curious.

[close]
| Go on. Go and be young at somebody else.
| That's my lot. I only get so many words a day, and you've had Theo's as well.
| Right. I've got a rifle to stare at.
trust<2 | Off you go, sunshine. Try to be there in the morning. It's a pain, breaking new ones in.
trust<2 | That'll do. If anyone asks, I was charming.
trust>=2&trust<5 | Get some sleep, {pet}. Check your boots first. Then check them again.
trust>=5 | (warm) Go to bed. You did all right. If you quote me, I'll deny it, and I'm very believable.
trust>=8 | (warm) Off you go. // {nm}. Mind yourself. I've got used to you, it's very inconvenient.
trust>=8&medown | (sad) Stay near me tomorrow. I'm not asking for you. My knees are bad. I need something to lean on.
anger>=6 | (hard) We're done. Go away before I say the clever one.
grief>=7 | (sad) I'm going to sit here a bit. You don't have to have an opinion on it.
grief>=7&trust>=5 | (sad) Leave the light on, would you? // _It's a campfire. You both let that go.
high>=6 | I've got pegs to count. Forty-two. There'll be forty-two if it kills me.
night | Go on. Dream about something with no teeth.
mv=confess | (sad) Right. That's that said. If you're ever kind to me about it I'll have you shot.
mv=confess&act=leave | (hard) Yeah. Off you go. // _He says it to the fire.
mv=bite | (hard) And shut the... // _There isn't a door. He looks at where one would be.
win&light | Nobody dead that I know the name of. I'm going to have a biscuit.
dog&warm>=4 | Take the dog. No. Leave the dog.
ago_promise=0 | (sad) You promised, mind. I heard you. I'm terrible for hearing things.

lost>=1&win&trust>=3 | (sad) Go on. I've got somebody's mother to write to, and she's going to want it to mean something.
n>=8 | That's enough out of both of us. I can hear Theo pretending not to listen.
[t.war]
| Win. // Somebody will. They'll put up a statue, and a bird'll sit on it. That's about what winning is.
| We're not going to win it. We're going to be there the longest, and that'll have to do.
run>=2 | Ask me on a day like this and I'd nearly say yes. That's why you shouldn't ask me on a day like this.
run<=-2 | (sad) No. // You did ask.
b_well | There's a machine down a hole that keeps the air in. Nobody told me. Nine years I've been fighting over the lid.
trust>=5 | (sad) I stopped fighting the war a long time ago. I'm fighting for a tent. It's got five people in it. That one I might win.
heavy | (sad) At that price? I hope not. I couldn't stand to have it.
[t.strays]
| Theo's talking, so he's fine. Doc's cooking, so nobody else is.
down>=1 | (sad) Sore. Quiet. They keep checking on each other, and pretending they need to borrow something.
heavy | (sad) Cas hasn't insulted anyone since noon. I'm keeping an eye on it.
loss | They'll do. They've had practice. That's the most horrible thing you can say about anybody.
win&light | Insufferable. All of them. There's been singing. I've put a stop to it, and it's started again.
trust>=5 | They ask where you are, you know. When you're off. Theo does it out loud. The others just look at the gate.
roark_hurt | They keep fetching me things. I've got four blankets. I'm not cold. I've got a bad leg, I'm not a tomato.
[t.theo]
| He's twenty-two. He's scared of moths. He once crawled two hundred yards under plasma fire because a radio was "upset". I don't know. You tell me.
| Talks like a leaking pipe. If it ever stops, get down, something's about to happen.
b_docks | He turned that radio off for me on the pier. That's a court martial. He did it like he was passing the salt.
[t.theo.1]
| (sad) He writes to his mum every week. She's been dead for two years. He knows. He was at the funeral. // He says he's halfway through a story and it'd be rude to stop. // I post them. I put them in the bag with everybody else's, and I post them. Don't you dare tell him I know. >> warm+1
[t.doc]
| Vet. Horses, mainly. You'd be surprised how much of it's the same. Hold still, good boy, this'll hurt.
| He's the only one here who's never wanted to be brave. I'd follow him into the sea.
told_doc | He watches me sleep. With a clipboard. I've never been so looked at in my life.
[t.doc.1]
| (sad) There was a ward, back at the start. Plasma burns. Nothing left to give them. He went bed to bed all night, telling them about horses. // Every one. He made it up when he ran out. Some of them asked for the same horse twice. // He thinks he failed them. He's got the list in his coat. That's what I make of Doc. >> warm+1
[t.cas]
| With my life. Not with my wallet.
| He's from Freeport. They'd steal the hole out of a bucket. Best shot I ever saw, and he's furious about it.
roark_hurt | He's taken my watch four nights running. And he said sorry to me. Cas. I had Doc check him for a head wound.
b_bazaar | You've seen where he's from, now. I'd have come out meaner. He came out with a card trick.
[t.cas.1]
| (sad) He was supposed to shoot me. Did he tell you that? Before the war got interesting. I was a job. He'd had me in that scope four days. // I asked him later why he hadn't. He said I'd given my lunch to a goat. // So I'm alive because of a goat. It's a hell of a thing to know about yourself. >> warm+1
[t.dog]
| (hard) I was not. I dropped something, and he was there.
trust>=3 | He's on the books. He's a corporal. He outranks you.
trust>=5 | (warm) He sleeps on whoever's worst off. Have you noticed? Goes round us all, has a sniff, picks one. // It's been me all week. I'm trying not to read into it.
[t.brass]
| Nothing. I'm sure some of them are lovely. I've just never been killed by a private with a good idea.
| They call it "acceptable". That's the word. I went and looked for him afterwards, Acceptable. I only found bits.
heavy | (hard) Somebody'll get a ribbon for today. He'll have been sat down for all of it.
trust>=5 | They offered to make me one. I told them I'd got a rash.
[t.harrow]
| He brought tea. Never trust a man who brings tea to a mud hole. He's already decided how you're going to feel.
b_docks | (hard) He's the voice on the radio. The one that said go early. I've been hating a stranger for three years, and it turns out he's got lovely manners.
b_well | (sad) What gets me is that he isn't a monster. He did the sum. He'd do it again. He'd sleep.
[t.sael]
| He does the washing up. You try hating somebody who's drying a cup.
| (hard) I've killed forty of him. I counted those as well. // Now he asks me how I slept. I don't know what to do with my face.
trust>=5 | (sad) He asked me who the scarf was for. Straight out. None of you lot ever had the nerve. I nearly told him.
[t.me]
trust<2 | I think you've got nine toes in the grave, and you're using the tenth to wave.
trust>=2&trust<5 | You're not hopeless. I had you down as hopeless. I've had to change the form.
trust>=5 | (warm) I think you're going to be better than me at this. I think it's going to cost you exactly what it cost me. I go back and forth on whether to break your leg and send you home.
trust>=8 | (warm) You want it straight? If I'd had one like you on that boat, I'd have been a different man. Now clear off. I'm embarrassed.
brash>=3 | (hard) I think your mouth's going to get there about a second before the rest of you, and it's going to be somewhere horrible.
honest>=3 | You tell the truth. It's a filthy habit. I keep telling you things back.
kind>=4 | You're soft. // That's all right. Somebody ought to be. Stand behind me.
honest<=-2 | (hard) I think you've never once said a thing to me that you didn't check in the mirror first.
medown | I think you bleed more than's polite.
steady>=4 | You don't rattle. I keep dropping things behind you, and you don't rattle. I like that.
[t.past]
| I sold things. They weren't always mine. Next.
lv_past>=1 | I've told you. I was a very good thief and a very bad deserter.
[t.past.1]
| I was in the army the first time. I believed all of it. I had the songs. // Then I walked off, and I stole things for a living for six years, from people who'd never have noticed. I was brilliant. I had a coat, you should have seen the coat. // Best I ever ate. Never slept better. I'm supposed to say I was empty inside. I wasn't. I was having a lovely time.
[t.past.2]
| (sad) Because somebody I knew came back first. Idiot. Packed a bag. Said it wasn't about winning, there were people on a list and somebody had to go and read it out. // I went along to talk sense. I was going to be a week. // That's nine years ago. >> grief+1
[t.eli]
b_brother | (sad) I carried him. He wasn't heavy. I keep thinking about that. // _He looks at the place on the peg where his coat used to be.
| I think he was, four days ago. That's better than most people get. That's better than I got.
| Theo's playing the tape again. I've asked him to stop. I asked him quietly, so he didn't hear.
hope&trust>=3 | (sad) Look at your face. You look about nine. // Go on. Keep it. I'm not going to be the one who takes it off you.
wary | You noticed the boots. Everybody else was looking at the mug. Hang on to that.
vow | You said you'd kill everything that got near him. I heard. The dog heard. // It's a fine thing to say. It's no good as a plan.
jacket | (sad) It suits you. The jacket. // _He has one hand on the scarf. He doesn't seem to know.
[t.eli.1]
b_brother | (sad) You found him. That's the thing I never got. I'm not saying it's better. // It's a place to stand, that's all. You can put your whole weight on it. In a year or so. >> trust+0.6, warm+1
| (sad) You want the honest one? // I looked for eleven months. I had a map, with string on it. Every time I found something, a boot, a name on a list, I'd go up like a firework. And every time I came down there was a bit less to land on. // So find him. Please. But put something under you first. Put us under you. That's what we're for. >> trust+0.6, warm+1
b_inside | (sad) Theo told me about the cells. He didn't put any capitals in it. // I've known him two years, and I've never heard him say a thing quietly.
b_tithe | (sad) A ship, for carrying people. Somebody drew that. Somebody sat down with a pencil and worked out how many to a cage.
[t.count]
| Somebody has to. Theo thinks numbers are a kind of weather.
| Habit. Some people bite their nails.
b_docks | You were on that pier. You know what for.
[t.count.1]
| (sad) Because once I stopped at the number I wanted. // I got to the end of the row, and it came out right, and I wanted it to be right. So I didn't do it again. It wasn't right. // So now I do it again. >> grief+1, trust+0.4
[t.letters]
| Poetry. It's filthy. You're not old enough.
lv_letters>=1 | (sad) Two tonight. I'm getting quicker at them. I hate how quick I'm getting.
lv_letters>=1&heavy | (sad) {lost}. I've run out of paper. I never thought I'd say that.
[t.letters.1]
| _He's writing by the light of the fire, on real paper. He doesn't cover it up in time. // Letters home. "He died quickly. He wasn't afraid. He was talking about you." // (sad) Not one of them's been true. Price took forty minutes. He was afraid for all forty. >> ask letters
[opts.lunch]
honest eel | My mum made pie on Sundays. The bottom was always burnt. => (sad) Always burnt. // _He shuts his eyes. // Go on. What sort of pie? >> trust+1, grief-2, warm+1
joke worst | A sandwich. I sat on it first. => (smile) And you still ate it. // Course you did. Look at you. >> trust+0.6, grief-1, warm+1.5
care lake | Eli and me, by a lake. A goose took his. => (sad) Good for the goose. // _He nearly laughs. It goes the wrong way, and he has to cough for a while. >> trust+1, grief-1.5, warm+1
silent none | (You can't think of one.) => (sad) No. Me neither. Isn't that something. >> trust+0.6, steady+0.5
[opts.letters]
care kind | It's a kindness. => (sad) That's what I tell myself. Then I notice how good I've got at it. I could do it for a living. >> trust+0.8, kind+1
push truth | They deserve the truth. => (hard) Go on, then. You write it. There's the pencil. Find me the words for forty minutes. // _He waits. You can't. He goes back to the page. >> trust+0.2, honest+1.5, anger+1
joke mine | What will mine say? => _The pencil stops. // (sad) Don't make me practise. >> trust+1, grief+1
silent read | (Read the list of names with him.) => _You read them out, one at a time, and he writes them down. It goes faster with two. It isn't better. // (sad) Same time tomorrow. That's a joke. // (sad) It isn't really. >> trust+1.2, steady+1
[t.stims]
!told_doc | (hard) It's cold.
!told_doc&high>=6 | (hard) They're warming up. Like an engine. Mind your own hands.
told_doc | (sad) Steadier. Doc makes me hold a cup out and he watches the water. It's the most boring thing that's ever happened to me, and I'm going to miss it when he stops.
kept_stims&!told_doc | (sad) You said you'd leave it. // _He's right. You did say that.
[t.stims.1]
| _He sees you see it, and sits on one hand. The other one goes on without it. // Combat stims. Four days. They hand them out like sweets, nobody counts them back in. // (sad) If I sleep, I'm on the ramp again. So I don't sleep. It's a very good system, apart from what it's doing to me. // (hard) Doc doesn't hear about it. I'm not asking. >> ask stims
[opts.stims]
silent keep | All right. Not from me. => Good. // _You watch him not sleep. Part of that's yours, now. >> trust+1, set kept_stims
push tell | I'm telling Doc. => (hard) You little... You'd put me on a list. In front of the whole company. // (sad) ...Go on, then. Quick. Before I talk you out of it, I'm very good at it. >> trust-1.5, honest+3, kind+1, set told_doc
care share | Then wake me. I'll take a watch with you. => You'd sit up. With me. You snore like a drain. // (sad) Fine. Two watches. And you can tell the horse doctor. He'd only hear you creeping about. >> trust+1.2, kind+2, warm+2, set told_doc
[t.scarf]
| Won it off an admiral. Lovely man. Terrible at cards. Drowned.
| It's a bandage. I'm all neck wound under here.
| It's the regimental colours. There were nine hundred of us. It's a very long regiment.
| Found it on a goat. The goat and I had words.
| It was red when I got it, and it's stayed red, and I don't look into that too closely.
| It's load-bearing.
trust>=5 | (sad) I've told you eleven different things about it. Doesn't that tell you something?
lv_scarf>=1 | (sad) You know whose it was.
[bite.scarf]
| (hard) Touch it and I'll have your hand.
| (hard) I gave you a joke. Take the joke.
[t.scarf.1]
| (sad) It isn't mine. // I'm minding it. There. That's the first true thing I've ever said about it, and I feel sick. // The name was Wen. That's all you're getting. That's more than Theo's got. >> grief+1.5, trust+0.5
[t.scarf.2]
| (sad) Wen always felt the cold. Always. Middle of summer, wrapped up like a parcel. I used to do ten minutes on it. I had a whole act. // We'd picked out a flat. It had a terrible kitchen. // Corrow was cold. Wen was working the gate, and ran back and put this round my neck, and said, hold that a second, I'll be right there. // So. I'm holding it. >> grief+2, trust+0.6, lv ramp 0
[t.ramp]
| You've read the report. It's a good report. I wrote it.
lv_ramp>=1 | (sad) You've had that one. I can't do it twice.
[bite.ramp]
| (hard) No. // (hard) You stood there and you thought, I know, I'll ask him about that? No.
[t.ramp.1]
| (sad) The order came early. That's true. That's the part I tell. // The pilot said she could give me ninety seconds. There were people running. There was a woman with her shoes in her hand. I don't know why that's what I've got. She'd taken them off to run. // And Wen was on the gate, holding it open for them. Looking right at me. // I shut the ramp. Nobody made me. It was my hand. >> ask ramp, grief+2
[opts.ramp]
care saved | You saved everyone on board. => (sad) Three hundred and ninety. I know. I've tried living on that number. There's not much eating on it. // I've never said it out loud before. I thought there'd be more to it. >> trust+1.2, kind+1.5
honest brother | My brother was on that planet. => (sad) I know. I looked you up the day you landed. I nearly had you posted somewhere else, so I'd never have to see you eat breakfast. // _He doesn't ask you to forgive him. You aren't sure you can. >> trust+1.2, honest+2
silent none | (You can't speak.) => _He nods. It's the answer he's been waiting for, for three years. // (sad) Yeah. That's what I say to it, too. >> trust+1.5, steady+1.5
[t.lead]
| They'll bicker, and then they'll look at you. I've seen them doing it already. You haven't.
roark_heir | (warm) I haven't changed my mind. I keep checking. It's very annoying.
[t.lead.1]
| (sad) When I go down. And I will. I've used up mine, and some other people's. // You take them. Cas is a better shot, and he'd be dead in a week from not asking for help. They'd post in some lieutenant with a parting. // You. I've thought about it. I tried really hard to think of someone else. >> ask lead
[opts.lead]
honest ready | I'm not ready. => Nobody is. If you'd said yes I'd have asked Doc. >> trust+1, honest+1, set roark_heir
promise home | I'll bring them home. => (sad) Don't promise me that. Nobody can do that one. // Promise me you'll count. After. Twice. // _He holds out his hand. It's almost steady. >> trust+1.2, set roark_heir
joke hat | Do I get the hat? => (smile) You'll have to cut it off me. // (sad) ...That came out badly. Yes. You get the hat. >> trust+1, warm+2, set roark_heir
`
});
