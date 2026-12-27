'use strict';
/* Cas. He was sent to the Strays to shoot Roark, and didn't. He still talks to Freeport on a radio nobody knows about, because he was told it gets families out.
   He told them about the boats at Saltmarsh Docks. The Covenant were listening. That is why they came, and only he knows it.
   He is not a villain. He loves two homes, and each keeps asking him to hurt the other. He says "your lot" when he remembers to and "ours" when he forgets.
   Flags: cas_seen / cas_let (you found him at the radio), cas_kept / cas_warned (what you said), cas_told (you gave him a time or a place), cas_near (he almost told you). cas_known is for the next part of the story. */
BRAIN.person('cas', {
  tiers: ['Watches you from over there', 'Has stopped watching the door when you walk in', 'Saves you a seat', 'Would stand in front of you'],
  base: { anger: 3, grief: 3, dread: 3, warm: 1, tired: 3, high: 0 }, drift: { anger: 0.45, grief: 0.25, dread: 0.25, warm: 0.35, tired: 0.25, high: 1 },
  events: [
    ['loss', 'anger+2, grief+1'], ['win', 'warm+0.8, anger-0.6'], ['heavy', 'grief+2.5, dread+1.5, warm-1'], ['light&win', 'warm+1.8'], ['down>=1', 'dread+2, grief+1.2'], ['down>=3', 'grief+2, anger+1.5'],
    ['medown', 'dread+2.5, warm+0.8'], ['kept', 'warm+2, trust+1, honest+1'], ['broke', 'anger+2, trust-0.8, honest-1'],
    // the closer he gets, the worse he sleeps
    ['trust>=4&!cas_known', 'tired+1.4, dread+0.8'], ['trust>=7&!cas_known', 'grief+1, warm+1'], ['b_docks&!cas_known', 'grief+1.9, tired+2, dread+1.4'], ['cas_quiet', 'grief+1, tired+1'], ['cas_squad', 'grief+1.5, warm-1'], ['roark_dead&!cas_known', 'grief+0.8, anger+1'], ['b_docks&warm>=5&!cas_known', 'anger+2.2, warm-1.5']
  ],
  wants: {
    sting: { base: 5.8, anger: 0.5, brash: 0.45, warm: -0.6, trust: -0.6 }, brood: { base: -2.2, grief: 0.55, heavy: 1.4, loss: 0.6, tired: 0.2 }, teach: { base: 8.2, win: 0.4, n: -0.06, grief: -0.15 }, tease: { base: 3.4, warm: 0.95, light: 1.4, grief: -0.35, trust: 0.2, loss: -2 },
    check: { if: 'medown|broke|kept|down>=1', base: 3.6, kept: 3, broke: 3, medown: 2, dread: 0.3, trust: 0.2 }, slip: { if: 'n>=2&!b_docks', base: 4, dread: 0.35, trust: 0.15, warm: -0.1 }, guilt: { if: 'guilty', base: 0.6, grief: 0.5, trust: 0.25, tired: 0.15 }, quiz: { if: 'trust>=1&n>=2', base: 4.6, trust: 0.2, warm: 0.2, anger: -0.2 }
  },
  more: (F, f) => { F.guilty = f.b_docks && !f.cas_known ? 1 : 0; F.hiding = !f.cas_known ? 1 : 0; },
  pets: [['you', 'new boy', 'soldier'], ['new boy', '{nm}'], ['{nm}'], ['{nm}']],
  moods: { none: 'Keeping his distance', anger: 'Picking a fight with nobody', grief: 'Not really here', dread: 'Listening for something', warm: 'Almost at home', tired: 'Hasn\u2019t slept', high: 'Restless' },
  views: { honest: 'Thinks you tell the truth. He finds it hard to be near', not_honest: 'Thinks you lie. He\u2019d know', kind: 'Wishes you were harder to like', not_kind: 'Thinks you\u2019d leave him, if it came to it', brash: 'Thinks you\u2019ve never had to choose', not_brash: 'Thinks you look before you jump', steady: 'Would sit next to you', not_steady: 'Watches your hands' },
  topics: {
    war: { ask: ['Whose side do you want to win?'], cost: [] }, home: { ask: ['What\u2019s Freeport like?', 'Do you miss it?', 'Who\u2019s still there?'], cost: [3.5, 6.5] }, goat: { ask: ['How did you end up with the Strays?', 'Why didn\u2019t you shoot him?'], cost: [4.5, 7.5], wound: 1 }, strays: { ask: ['You like it here. Admit it.'], cost: [6] },
    roark: { ask: ['What do you make of Roark?'], cost: [] }, theo: { ask: ['You keep an eye on Theo.'], cost: [5.5] }, doc: { ask: ['You and Doc talk a lot.'], cost: [] }, harrow: { ask: ['Do you trust the major?'], if: 'b_tea', cost: [] }, sael: { ask: ['Still planning to shoot Sael?'], if: 'sael_in', cost: [] }, dog: { ask: ['{dog} likes you.'], if: 'dog', cost: [] },
    sleep: { ask: ['You look like you haven\u2019t slept.', 'Is it still that dream?'], if: 'n>=3', now: 'tired>=7', cost: [6.5], wound: 1 }, radio: { ask: ['Who do you talk to on that radio?', 'Have you heard from Teague?'], if: 'cas_seen|cas_let', cost: [7], wound: 1 }, secret: { ask: ['There\u2019s something you\u2019re not telling me.'], if: 'b_docks&trust>=4&!cas_known', cost: [9.5], wound: 1 }, me: { ask: ['What do you think of me?'], if: 'n>=2', cost: [] }, sands: { ask: ['Tell me about Old Man Sands.'], if: 'lv_home>=1|b_bazaar', cost: [] }
  },
  words: `
[judge]
own | >> trust+0.4, honest+1, anger-0.8
own loss | >> trust+0.7, honest+1, anger-1
own b_docks | >> trust+0.4, honest+1, grief+1.2
joke | >> trust+0.4, warm+0.6
joke grief>=7 | >> trust-0.2, anger+0.8
joke mv=sting | >> trust+0.6, warm+1, anger-1
push | >> anger+0.8, dread+0.6
push trust>=5 | >> trust+0.2, dread+1, honest+0.4
push mv=bite | >> anger+1.5, trust-0.5
care | >> trust+0.3, kind+1, warm+0.4
care guilty | >> trust+0.6, kind+1, grief+1.4
care mv=bite | >> anger-1, trust+0.4, kind+1
boast | >> trust-0.3, brash+1.2, anger+0.4
boast mv=tease&light | >> trust+0.3, warm+0.5
learn | >> trust+0.6, brash-0.8, anger-0.4
honest | >> trust+0.6, honest+1, dread+0.3
honest medown | >> trust+0.9, honest+1.2, warm+0.5
thanks | >> trust+0.4, warm+0.6
thanks guilty | >> trust+0.3, grief+1.6
silent | >> steady+0.5, trust+0.2, anger-0.4
silent mv=brood | >> trust+0.9, steady+1
silent mv=guilt | >> trust+0.9, steady+1, grief+0.4
silent mv=confess | >> trust+0.9, steady+1, warm+0.6
promise | >> dread+1, trust+0.4
leave | >>
leave mv=confess | >> warm-1, trust-0.3
leave mv=guilt | >> grief+0.5

[open.any]
| You want something, or are you just standing in my wind?
| Sit downwind. You smell like a base.
| Four hundred and ten yards to that mast. I've checked it. Now you know everything I know.
trust>=5 | I kept you a crate. It's not a present. It was just there.

[open.again]
guilty | (sad) I'm not going anywhere. I did think about it.
trust>=2&trust<5 | You'll wear a groove in that path.
| Again? I've only got the one face.
| You were here an hour ago. Nothing's happened. I'd have shot it.
anger>=6 | (hard) Not now.
trust>=4 | Back already. All right. Budge up.
trust>=7 | (warm) I'd started the good coffee. I had a feeling.
tired>=7 | (sad) If I shut my eyes, keep talking. It's better with somebody talking.
night | You should be asleep. One of us should.
guilty&grief>=6 | (sad) You keep coming back over here. // I wish you'd... no. Nothing. Sit.

[open.sting]
cas_quiet | (hard) What? // You keep starting to say something.
cas_squad | (hard) Go in. Your tea\u2019s getting cold. Theirs is.
cas_alone | (hard) Stop being careful with me. They\u2019ll hear you being careful.
n=0 | You're the one off the hill. // Don't tell me your name yet. Let's see how the week goes.
trust<2 | I've been watching you for four days. You always look left first. Somebody's going to notice that.
trust<2 | Your lot do love a parade. You walk like there's one behind you.
trust<2 | I don't do mornings, I don't do speeches, and I don't do friends. I do four hundred yards.
trust<2&due&win | You lived. Good. I had money on it. Not a lot of money.
trust<3&due&loss | (hard) I could see it going wrong from where I was. I've got a very good view. I'd like not to have.
due&loss | (hard) You sent them up the middle. Nobody survives the middle. That's why it's empty.
due&loss&brash>=2 | (hard) Go on, say something brave. I'll wait. I'm good at waiting.
due&heavy | (hard) {lost}. On Freeport that's a street.
due&win&heavy | (hard) They'll put it on the news as a win. They did that to us once. From the other end.
due&medown | (hard) You were in my scope when you went down. Do you know what that's like? No. You don't. Don't do it again.
anger>=6 | (hard) Ask somebody else today. Whatever it is.
anger>=6&trust>=5 | (hard) Why are you always so bloody NICE to me? // ...Forget it. I'm tired. Forget I said it.
guilty&anger>=5 | (hard) Don't bring me food. Don't sit there and bring me food as if I'm... // Just leave it on the crate.
guilty&trust>=6&anger>=5 | (hard) You should pick your friends better. I mean that. I'm not being funny.

[open.brood]
cas_quiet | (sad) Has Theo said anything? He laughs a half second late now.
cas_squad | (sad) Nobody\u2019s hit me. I keep wishing somebody would get it over with and shout.
cas_squad | (sad) Theo walks round the long way now. So he doesn\u2019t go past.
cas_alone | (sad) You know, and you\u2019re still sitting there. I keep checking.
| (sad) It's gone quiet. I don't like it. I grew up near a pump. It's only quiet when something's broken.
due&heavy | (sad) I had seven rounds left at the end. {lost} of ours down, and I had seven rounds left. I keep turning that over.
due&heavy&trust<3 | (sad) {lost} of yours. // I'd got used to a few of them.
due&loss | (sad) I hit everything I aimed at today. Everything. It didn't make any difference at all.
due&down>=1 | (sad) I saw him go down through the glass. You can see everything through the glass. You can't do a thing.
due&down>=1&trust>=5 | (sad) I ran. I don't run. I left a good rifle on a roof and I ran. // Don't tell Roark. He'd be kind about it.
grief>=7&trust>=4 | (sad) Do you ever wish you'd got to a place a bit earlier? Just... before you'd done anything?
night&trust>=3 | (sad) At home you can see the ships from the roof. We used to pick one each. Mine never moved. It turned out it was a street light.
trust>=6&!b_docks | (sad) I've been counting how many people I'd miss. It used to be two. It's gone up. I don't know when that happened.
run<=-2 | (sad) They're talking about us on the Freeport band. They're sorry for us. That's how bad it is.

[open.teach]
cas_squad | I\u2019ll show you the angle off the silo. Somebody else should know it, in case you decide you don\u2019t want me up there.
cas_alone | Come here. If I\u2019m ever the one in your scope, you breathe out first. // I mean it. Learn it properly.
| Come here. Lie down. No, there. Now look at that ridge and tell me what's wrong with it. >> move teach
due | Never shoot from the place that looks best. Everybody looks at the place that looks best.
due | Pick the one who's pointing. If he's pointing, the rest of them are listening. Then they're not.
due | Breathe out. Wait. There's a gap in there, about as long as a word. That's where you do it.
due&loss | You ran in a straight line. I could've hit you from my mother's kitchen.
due&medown | You stood still to reload. Never. Reload behind something. Reload behind somebody you don't like.
due&win | You used the wall today. I saw. I didn't say anything, because then you'd stop.
n>=4 | Put your sharpshooters up high and leave them there. Don't keep moving us. We're like cats.
trust>=5 | You've got patient. When you came here you fired like you were being charged rent. Who did that? // It'd better not have been me.

[open.tease]
cas_quiet | (warm) Best week I\u2019ve had here. Nobody\u2019s asked me anything. You\u2019re all being lovely.
cas_squad | Doc brought me a cushion. A CUSHION. I\u2019m being punished by two different people in two different ways.
cas_alone | (smile) You\u2019re the worst person to have a secret with. You keep looking at me like I\u2019ve got something on my face.
| You've got a leaf on you. It's been there since yesterday. We had a vote. We decided not to tell you.
due&light&win | {lost} down. That's nothing. That's a bad wedding. I'm nearly in a good mood, so watch yourself.
due&win | We won, and I got to sit down for most of it. Best job in the army.
due&win&kills>=60 | {kills}. Thirty of them were mine, and I'm not going to say so. I've just said so.
trust>=3 | Theo asked me if I'm happy. I said I'd look into it.
trust>=4 | (warm) I've taught Doc to cheat at cards. He keeps apologising to the person he's cheating.
trust>=5 | (warm) Sit. I've been saving that crate. A corporal tried it earlier, and I told him it was mined.
trust>=5&!b_docks | (warm) I went to say "your lot" today, and it came out "us". I had to go for a walk.
trust>=7 | (warm) If anybody asks, I can't stand you. I've got a reputation. It's the only thing I brought with me.
dog&warm>=3 | The dog's brought me a boot. It's not mine. It's not anybody's here. I'm trying not to ask him about it.

[open.check]
cas_quiet | You all right? You and Theo both look like you haven\u2019t slept. Have I missed something?
cas_squad | You don\u2019t have to come out here. Gate\u2019s covered.
cas_alone | (sad) Still ours? // I mean me. Am I still... don\u2019t answer. Sit.
medown | You went down. // I had him before you hit the ground. I want you to know that. I had him.
medown&trust<3 | You're alive, then. Right. I'll put the shovel back.
medown&trust>=5 | (sad) I counted. Twenty seconds. I can shoot eleven people in twenty seconds. I did. It didn't get you up any faster.
medown&trust>=7 | (sad) You can't do that. You can't. I've only just got used to... // Sit there where I can see you.
kept | You said they'd all come back, and they did. // People don't usually. Say a thing and then do it. I had to go and look twice.
broke | You promised. // I'm not angry. I used to promise people things as well.
broke&trust>=5 | (sad) You gave your word and it didn't hold. It's a horrible feeling. You can have some of mine to go with it.
down>=1 | Theo's all right. Doc's all right. I've been round. Not to check. I was passing.
down>=1&trust>=5 | (sad) I went round and stood by each of them till I'd heard them breathe. Then I went round again. Is that strange? Don't tell me.

[open.slip]
| You keep a map in that coat? Can I have a look? I'm not going to do anything. I like maps. >> ask plan
trust>=2 | What happens to a town, when there's nobody left who's paid to care about it? // I'm just talking. >> move tell
| When's the next one? Roughly. I like to know when to sleep. >> ask plan
| Which way do we go out tomorrow? North road or the river? >> ask plan
trust>=2 | They ever tell you things? Command. What's moving, and where. You'd be amazed how little they tell me. >> ask plan
trust>=3 | How many ships have your lot got left? For lifting people, I mean. Just wondering. Everybody wonders. >> ask ships
trust>=3 | _He's folding a bit of paper very small. He puts it in his boot when he sees you. // Shopping list.
trust>=4 | (sad) If you knew a thing that'd get some people out, and it was only a small thing. You'd say it. Wouldn't you? >> ask small
trust>=5 | (sad) Nobody gets hurt by a time and a place. That's all a map is. Times and places. // ...Never mind. I was talking to the fire. >> move confess
trust>=6 | (hard) Don't tell me where we're going tomorrow. // No, I mean it. I don't want to know. Tell me when we're there. >> move confess
cas_told&trust>=3 | You told me the time, the other day. And you were right. To the minute. // You shouldn't tell people things. >> move tell

[open.guilt]
| (sad) Doc's put a chair out for me. I've been standing next to it for an hour.
| (sad) Nobody's shouted at anybody in days. I'd like it if somebody shouted.
| _He's looking at the inside of his wrist. He pulls the sleeve down. // Rash.
due&win | (sad) We won. Everyone came and slapped me on the back. All of them. One after the other.
due&loss | (sad) We lost. I was nearly glad. Isn't that disgusting? I thought, good, there it is. There's the bill.
trust>=5 | (sad) I wrote a letter last night. It was a page and a half. It was all there. It burned really quickly.
trust>=6 | (sad) If I went home tomorrow, they'd hang a flag out for me. They think I'm doing WELL.
| (sad) I keep hearing that goose. The one the woman was carrying. I don't even know if it got on.
| (sad) I've volunteered for the gate tonight. And tomorrow. I'm not being brave. It's just further away.
| _He's cleaned the same rifle three times since you came round the corner. It wasn't dirty the first time.
trust>=4 | (sad) How did they know? That's what Theo keeps asking. // I wish he'd stop asking.
trust>=5 | (sad) Everybody's being so decent to me. Have you noticed? Doc gave me his blanket. HIS blanket. I put it back on his bed. He gave it to me again.
trust>=6 | (sad) Say you did a thing, and you thought it was right. You'd thought about it for weeks. And it went and landed on somebody else. // What are you, then? What does that make you? >> ask what
trust>=7 | (sad) I was all right when I didn't like you. I want you to know that. It was much, much easier.
roark_dead | (sad) I walked past his crate and I said good morning to it.
roark_dead&trust>=4 | (sad) He never asked me, you know. In two years. He knew what I was sent for, and he gave me the good bunk, and he never once asked me if I'd stopped.
roark_dead&trust>=6 | (sad) Forty credits. That's what he owed me. I made a whole thing of it. Every day. // I'd have liked the last thing I said to him not to be about forty credits.
roark_hurt | (sad) He called me over to help him stand up. He put his whole weight on me. He said, "I've got you, you can't go anywhere." It was a joke.
roark_hurt&trust>=4 | (sad) I'm making him a leg. It's my third go. The first two were rubbish. // It's got to be right. It's the one thing I can... it's got to be right.
roark_hurt&trust>=6 | (sad) He thanked me. For the leg. He got all gruff, and he THANKED me, and I went and stood behind the trucks for a while.
boat_lost | (sad) There were sixty-two people on that second boat. I looked it up. Then I looked up the names. I don't know why I do that. Doc's got a book for it.
b_brother | (sad) You lost your brother, and you came and asked me if I'D eaten. // I can't... Yes. I've eaten.

[open.quiz]
!said_home | If they gave you the choice. One place gets to stay standing. Where you're from, or where you are now. >> ask home
!said_lie&trust>=2 | You ever told somebody a lie to be kind? A big one. The sort you've got to keep feeding. >> ask lie
!said_forgive&trust>=4 | What's the worst thing somebody could do, and you'd still sit next to them after? >> ask forgive
!said_brother&trust>=3&eli | This brother of yours. Say he'd done something bad. Properly bad. Would you still be looking for him? >> ask brother
said_home=here&trust>=4 | You said you'd pick here. Over where you were born. // I've been trying to say that out loud myself. I can't get my mouth to do it. >> move confess
said_home=there | You said you'd pick home. No waiting, no hand-wringing. // I liked you for that. I liked you for it a bit too much. >> move tell
said_forgive=leave&trust>=4 | (sad) You said your worst thing was somebody selling you out. // It's a good answer. It's most people's answer. >> move confess
said_forgive=stay&trust>=5 | (sad) You said there wasn't one. That you'd still sit there. // Don't say that to people. They'll believe it. >> move confess
said_brother=yes&trust>=5 | (sad) I've been thinking about what you said, about your brother. That he'd still be yours. // He's a lucky man. Wherever he is. >> move confess

[opts.plan]
honest told | Dawn. Out by the north road, I think. => Dawn. Right. // _He nods, and his lips move, as if he's putting it somewhere. // You're very trusting, you know that? >> trust+0.8, honest+1, dread+1, set cas_told
push why | Why do you want to know? => (hard) Because I'm the one who has to lie in it for six hours first. // _It comes out a bit too quickly. >> dread+1.5, trust-0.2
joke ask | Ask Command. They'll tell you in writing, a week late. => (smile) And spelled wrong. // _He looks almost relieved. >> trust+0.5, warm+1
silent none | (Shrug.) => No. Well. Me neither. // Better that way. >> trust+0.2
[opts.ships]
honest told | Eleven that'll fly. Two that can take a crowd. => Two. // _He's quiet for a bit. // (sad) My town's got nine thousand people in it. Nobody's ever sent us one. >> trust+0.8, honest+1, grief+0.8, set cas_told
care people | Is this about your people on Freeport? => (sad) Everything's about my people on Freeport. // Drink your coffee. >> trust+1, kind+1.5, dread+1
push careful | That's a funny thing to be asking. => (hard) I'm a funny man. >> anger+1, dread+1.5
[opts.small]
honest yes | Of course I would. => (sad) Of course you would. // _He looks as if you've handed him something, and it's burning him. >> trust+0.8, honest+1, set cas_yes
push who | It depends who else hears it. => _He stops moving. // (sad) Yeah. // Yeah, that's the bit you don't think about, isn't it. >> trust+0.6, dread+2.5, set cas_who
care what | Cas. What thing? => (hard) It's a riddle. It's a stupid Freeport riddle. The answer's a fish. >> trust+0.3, dread+2
[opts.home]
honest here | Here. These people. => Just like that. // (sad) You don't even have to think about it. Do you know how lucky that is? >> trust+0.8, dread+1
honest there | Home. Always. => (warm) Good. // Good. Then you'd understand. If it ever came to it. >> trust+1, warm+1
push both | I wouldn't let them make me choose. => (sad) They don't ask. That's what I found. Nobody ever comes up and asks. You just look down one day, and you've chosen. >> trust+0.8, grief+1
[opts.lie]
honest yes | Yes. I still am. => _He looks at you properly, for once. // (sad) Does it get heavier? It feels like it gets heavier. >> trust+1.2, honest+2
honest no | No. I'd tell them. => (sad) You would, too. I can see you doing it. // I hope I'm not there. >> trust+0.4, dread+1
joke chilli | I told Theo I liked his chilli. => (smile) That's not a lie. That's a war crime. >> trust+0.6, warm+1.5
[opts.forgive]
honest leave | Selling us out. That's the one. => _Nothing moves in his face. Nothing at all. // Yeah. // That's fair. That's what I'd have said. >> trust+0.4, dread+3, grief+2
care stay | I don't think there is one. Not for one of us. => (sad) "One of us." // _He gets up, and walks round the fire, and sits down again. // You're an idiot. >> trust+1.4, warm+2, grief+2
push depends | It'd depend on why. => (sad) What if the why was good? // What if it was really, really good, and it didn't matter? >> trust+1, dread+2
[opts.brother]
honest yes | He'd still be my brother. => (sad) Yeah. // _He takes a long time to put the lid back on his flask. >> trust+1, warm+1
honest no | I'd want to look him in the eye first. => Then what? // _You don't know. He nods, as if that was the honest part. >> trust+0.7, dread+1
[opts.what]
care human | It makes you somebody who tried. => (sad) Don't. // Don't be good about it. You don't know what you're being good about. >> trust+1.2, kind+2, grief+2
honest carry | It makes you somebody who has to carry it. => (sad) How far? // _You don't have a number for him. >> trust+1.2, honest+2
push what2 | Cas. What did you do? => _His mouth opens. // Theo laughs at something, over by the radio. It's a nice laugh. Cas looks at it for a long time. // (sad) I bet on the wrong horse. That's all. Ask Doc. He knows about horses. >> trust+0.6, dread+2.5, set cas_near

[hear.own]
| Most officers would've blamed the weather.
loss | Some of it's yours. Some of it's just hills.
guilty | (hard) It's not. // It's NOT yours. Stop saying that. Stop going round picking things up that aren't yours.
guilty&trust>=6 | (sad) Everybody's queuing up to be sorry. You. Doc. Roark, if you let him. // It's going to run out before it gets to the right person.
mv=bite | No. That was me. I bite. Ask anyone.
trust>=5 | (sad) You do that a lot. Say it's you. It's a good trick. It makes it really hard to be angry with you.

[hear.joke]
trust>=3 | (smile) I've heard Doc tell that one better, and he forgot the end.
mv=guilt | (sad) You'd be so easy to hate if you'd just stop that.
| (smile) That's terrible. I'm keeping it.
trust<2 | I'll laugh when I know you better. I've put it in the diary.
mv=sting | (smile) All right. You can stay till the coffee's gone.
grief>=7 | (sad) That's funny. I can tell that it's funny.
guilty | (sad) Don't make me laugh. I don't... I'm not supposed to be laughing.
trust>=5 | (warm) You know what the worst thing about you is? You're actually quite good company.
mv=slip | (smile) Yeah. Go on. Change the subject. Please.

[hear.push]
guilty | (hard) You keep turning that same stone over. There's just another stone under it.
guilty | (sad) Careful. You might get an answer.
mv=slip | (hard) Because I asked. That's why. People ask things.
| You're like a dog with a sock.
trust<2 | (hard) You don't get to ask me that. You've not been here long enough to get rained on.
say=both | (hard) Neither. It's my face. It came like this.
say=mean | (hard) I mean I like you, and I'd rather not. Happy?
say=mean&trust<4 | (hard) I mean go away.
say=talk | (sad) I'm not good at it. I'm good at four hundred yards.
mv=tease | (sad) That's what jokes are for. What do you use?
mv=check | Worried. No. I'd have had to fill in a form.
mv=check&trust>=5 | (sad) Yes. All right? Yes.
mv=confess | (sad) I don't know. You've got one of those faces. Things fall out of people.
mv=teach | A man called Sands. He taught me to shoot, and to wait. He was better at the shooting.
mv=dodge | (hard) No. It wasn't.
mv=bite | (hard) I said leave it.
mv=guilt | (hard) What do you want me to say? // (sad) What do you want me to SAY, {nm}?
trust>=5&guilty | (sad) You look right at people. It's horrible. Did your brother do that?

[hear.care]
guilty | (sad) Go and be nice to Theo. He knows what to do with it.
guilty&night | (sad) I'm all right. // _He isn't. You both look at the fire until it's less obvious.
trust>=5 | (warm) You sound like my mother. She'd have fed you till you couldn't stand.
| I'm fine. I'm always fine. It's on my tag.
trust<2 | Don't practise on me.
say=sleep | Tuesday. It was a good one. I was a bird.
say=sleep&b_docks | (sad) I shut my eyes and I'm on that pier. I'm never where I was standing. I'm always on the boat.
say=company | I've had quiet. Quiet's awful. Sit there.
say=stop | (sad) I tried that. It all just catches up and sits down next to you.
say=eaten | Doc keeps leaving bowls near me. Like I'm a stray. // ...Well. There you go.
trust>=4 | (sad) You want to be careful. A person could get used to being asked.
mv=bite | (sad) No. I know you're not. That's sort of the problem.
mv=confess | (sad) I do, though. This one I do.
guilty | (hard) Would you stop being kind to me for ONE minute? // (sad) ...Sorry. Sorry. It's not you. It's really not you.
guilty&trust>=7 | (sad) If you knew me, you wouldn't. // _He says it so quietly that he could pretend he hadn't.

[hear.boast]
| My lot used to talk like that. We've got a lovely big graveyard.
trust<2 | (hard) You won. On Freeport we'd call that "still there on Tuesday".
win&heavy | (hard) Tell {lost} families it was worth it. I'll hold the door.
win&light | Yeah. We were. Don't look at me, I'm not doing the dance.
loss | (hard) With who?
guilty | (hard) Was it worth it? // You weren't on that boat.
say=roll | Every card player I ever robbed said that.
trust>=5 | (smile) Look at you. You used to be frightened of the kettle.

[hear.learn]
| Get high up. Shut up. Wait. That's the whole course.
mv=sting | Used the ditch. It was right there. It was a beautiful ditch.
say=killed | Wanting to go home. You look up for one second and think about your kitchen, and that's that.
mv=teach | There. See the birds? No. That's what's wrong with it. No birds.
mv=tell | What would I do? // (sad) Don't ever do what I'd do.
trust>=5 | You're going to be better at this than me. I had a good teacher. You've got a bad one who likes you.

[hear.honest]
trust>=3 | You're allowed to keep one or two things back, you know. For winter.
guilty | (sad) And then you feel better, do you? After you've said it? // I'm only asking.
| Huh. // People don't generally tell me true things. I look like I'd sell them.
say=wasit | (sad) I thought so too. I had my finger on the trigger, and I'd stopped breathing, and I thought, no. Not that one. Not that one as well.
say=notreally | (sad) No. Me neither. We could be not really together for a bit.
say=terrified | Good. The ones who aren't are the ones I end up looking at through the glass.
say=hearing | (sad) What's yours? // Mine's a goose.
say=years | (sad) You find something to look after. Then you're stuck.
say=ends | (sad) It ends on a boat, I think. Everybody I ever loved is waiting for a boat.
trust>=5 | (sad) You just say things. Out loud. As if nothing'll happen to you.
guilty&trust>=5 | (sad) How do you do that? How do you just open your mouth, and the true thing comes out? // I've been trying for days.
mv=confess | (sad) Then don't say anything. That's all right. I'd rather you didn't.

[hear.thanks]
trust>=3 | Get off. You'll set Theo going.
guilty | (sad) What for? // No, really. What for?
| Don't. I'll have to be nice back.
trust<2 | You owe me a coffee. That's how you say it here.
trust>=5 | (warm) Yeah. Well. // You too. Don't make me say it again.
mv=check | I was in the area.
mv=confess | (sad) Don't thank me for that. That wasn't a present.
guilty | (sad) Please don't thank me. // I'm asking. I'm actually asking.
guilty&roark_hurt | (sad) That's what he said. That's exactly what HE said.

[hear.silent]
trust>=3 | _He holds out the flask without looking. It's tea. It's terrible.
guilty | _You sit. He counts something on his fingers, and gets to sixty-two, and starts again.
night | _The fire settles. Somewhere past the wire, something with wings changes its mind.
| _He goes back to looking at the ridge. After a while he moves over, about a foot.
trust<2 | You're good at that. Most of your lot can't leave a silence alone. They poke it.
mv=brood | _You sit there. He breaks a biscuit in two, and gives you the half with more in it.
mv=brood&trust>=5 | (warm) This is what I'd miss. // _He seems surprised that he's said it.
mv=guilt | _He starts to say something. You watch it get as far as his teeth. // (sad) Cold tonight.
mv=guilt&trust>=6 | (sad) If you just sat there, and never asked me anything, I think I could stand it. // _So you do.
mv=confess | _He nods. He keeps on nodding for a bit too long.
mv=bite | (sad) ...You're not going to shout back, are you. That's not fair.
mv=slip | _Neither of you says anything. He puts the paper on the fire. He watches until it's all gone.

[hear.promise]
| (sad) Everybody? // You mean the Strays. You don't mean me. // ...You mean me as well.
trust<2 | (hard) That's a big word. I'd put it down before it hurts somebody.
trust>=5 | (sad) Don't promise me things. I'll start owing you.
ago_promise=1 | You keep saying that, and I keep counting. I've caught it off Roark.
guilty | (sad) I used to make that one. To some people a long way off. // It's a terrible thing, to keep a promise.

[dodge]
| That's a long story, and I've only got a short one in me.
| Look, a bird.
| Ask Theo. He'll make something up, and it'll be better.
trust>=5 | (sad) I want to. I just... no. Not that one.
trust>=5&guilty | (sad) Tomorrow. Ask me tomorrow. // _He's said that before.

[bite]
| (hard) Drop it.
| (hard) You're not my priest, and I'm not your charity.
trust>=5 | (hard) I'm telling you to leave it alone because I LIKE you. Do you understand? Leave it alone.
grief>=7 | (hard) Not everything that's wrong with me is a door you get to open.

[close]
trust>=3&trust<6 | Go to bed. If you hear a bang, it was me. If you hear two, get up.
guilty | (sad) I'll do your watch. Go on. I'm up.
guilty&trust>=4 | (sad) Leave the cup. I'll wash it. Let me wash it.
| Go on. You're blocking my ridge.
| That's enough talking. I'll be hoarse till spring.
trust<2 | Mind how you go. I'm not being nice. There's a tent peg.
trust>=3 | Get some sleep. I've got the watch. I've always got the watch.
trust>=5 | (warm) Night, {nm}. I'll wake you if it's the end of the world. If it's anything smaller I'll shoot it.
trust>=7 | (warm) You're all right, you know. All of you. // (sad) That's the worst of it.
trust>=5&!b_docks&night | _He looks round the fire. Theo's asleep with his mouth open. Doc's boots are by the wrong bed. // (sad) Look at them. Idiots. // Go to bed.
anger>=6 | (hard) Off you go.
grief>=7 | (sad) I'm going to look at that ridge for a bit.
guilty | (sad) Go and sit with the others. They're better.
guilty&trust>=6 | (sad) {nm}? // ...No. Nothing. It'll keep. // _You both know that it won't.
guilty&night | _When you look back from the tent, he's still there, and he isn't watching the ridge. He's watching the four of you.
mv=confess | (sad) You didn't hear that from me. You didn't hear it at all.
mv=slip | _He's still folding that bit of paper when you go.
dog&warm>=4 | Take the dog with you. No. He's decided. All right. He's on watch with me.

[t.war]
| Whichever side's got lunch.
| (sad) I want there to be a Freeport after it. Ask me the next bit when we get there.
trust>=4 | (sad) Yours. // Ours. I said ours. You heard it. Don't you dare make a face.
guilty | (sad) I used to think there were sides.
b_tithe | (hard) They emptied my town to get to the bottom of a hole. I know whose side I'm on. I just wish I'd known it sooner.
[t.home]
| Dust. Goats. People who'll steal your boots, and then lend you theirs.
lv_home>=1 | You've had the postcard. There isn't a page two.
b_dunes | You've seen it now. It's better if you squint. It's better if you were eight.
[t.home.1]
| (sad) There's a street with a pump at the end. My mother used to shout from the door, and everybody's children would come, because nobody could tell which name it was. // She fed all of them. We didn't have anything. She'd put more water in it. // I've never been hungry like that since, and I've never eaten as well. >> warm+1
[t.home.2]
| (sad) Teague. He's not a relation. He just had a kitchen, and I didn't, after. // He's got two little girls. They draw me things. One of them's drawn me with a very big head. // Nine thousand people, {nm}, in a town with one boat. Your lot ask me why I'm still from there. // What would I have to be, to stop? >> grief+1, trust+0.4, set cas_teague
[t.sands]
| He taught me to shoot, and how to lose at cards. I left with his truck. I left a note.
b_bazaar | You've met him. He's shorter, isn't he? He used to be about nine feet tall.
[t.goat]
| I got posted. Badly.
lv_goat>=1 | You've had the goat. Don't tell Roark I told you. He tells it better.
[bite.goat]
| (hard) Ask Roark. It's his neck.
[t.goat.1]
| (sad) I was sent to shoot him. Did you know? Before the Covenant made everybody friends. I had him in the glass for four days. // He gave his lunch to a goat. Every day. He'd talk to it. I couldn't hear what he was saying. // On the fifth day I went down there and asked him. >> trust+0.4, warm+1
[t.goat.2]
| (sad) People think that's the end of it. He gave a goat his lunch, so I changed sides. It's a nice story. // I still had to call home. I had to tell them why he was still walking about. // (sad) I said it was better to have somebody on the inside. // I said it to save his life, {nm}. I just needed something to SAY. >> dread+2, grief+1, trust+0.5, set cas_inside
[t.strays]
| They're loud. They touch my things. Doc hums.
guilty | (sad) Yeah. I do. // That's what's so bloody awful about it.
roark_dead | (sad) There's a gap where he sat. We all walk round it.
[t.strays.1]
| (sad) Theo put my name on a hook. For my coat. He'd done the letters in different colours. // I've had bunks, and I've had cells, and I've had a hole in a roof. I never had a hook. // I went out and sat in the truck for an hour. I said it was hay fever. >> warm+2, trust+0.5
[t.roark]
| Rude, clever, and wrong about the scarf. I'd follow him off a roof.
trust>=4&!b_docks | (sad) He knows what I was. He sleeps with his back to me. Every night. On purpose. // I don't know what I'd do if he ever turned over.
roark_dead | (sad) Don't. // He was the first person who ever knew what I was and still passed me the salt. Don't.
roark_hurt | (sad) He makes jokes about it. The leg. He does them for my benefit. I laugh at every one.
[t.theo]
| Somebody's got to. He walked into a tent pole this morning, and apologised to it.
guilty | (sad) He plays his tapes at night. All those voices. I lie there, and I wait. // _He doesn't say what for.
[t.theo.1]
| (sad) He asked me once if I'd be his next of kin. On the form. He said his mum couldn't do it any more. // I said I'd think about it. I signed it that night. It's in his kit. I haven't told him. // He's got the worst luck in people. >> warm+1, grief+1
[t.doc]
| He talks, I grunt. He says it's like working with bulls.
trust>=4 | He asked me what I pray to. I said wind speed. He wrote it down.
guilty | (sad) He says I've got a temperature. I haven't. He just wants a reason to sit there.
[t.harrow]
| (hard) No. He looks at people like they're already in a drawer.
b_after&!cas_known | (hard) He knew something was coming, and he kept his mouth shut, and people died. // _He stops, as if he's walked into something. // (sad) Yeah. Well.
b_bars | (hard) I'm going to give him his cups back.
[t.sael]
| Every morning. I tell him. He says "Not today, then?" and I say "Not today."
trust>=4 | (sad) He told them the truth, and they put him in a cage for it. I think about that. More than I'd like.
guilty | (sad) He asked me what I'm carrying. I said ammunition. He said, "No." // I don't sit next to him now.
[t.dog]
| He's got no judgement at all.
guilty | (sad) He won't leave me alone. He sleeps on my feet. // They're supposed to be able to tell.
[t.sleep]
| I sleep like a baby. I wake up every two hours, and I want my mother.
lv_sleep>=1 | (sad) Same one. It's got Theo in it now.
[bite.sleep]
| (hard) I'm a sniper. I'm supposed to look like this.
[t.sleep.1]
!b_docks | (sad) There's a table. My mother's. And everybody's at it. Teague, and the girls. And Theo, and Doc, and Roark with his feet up. You. // And there's not enough. I've got the pot, and I'm going round, and I can see there's not enough. // They all keep holding their plates out to me. Nobody's cross. That's the bad part. >> grief+1.5, trust+0.6, warm+1
b_docks | (sad) There's a table. Everybody's at it. Home, and here. All of you together, getting on. // And there's a knock at the door. I'm the only one who hears it. I'm the only one who knows who it is. // And I look at you all, and I don't say anything. // _He's holding his own wrist, hard. // I just pass the bread. >> grief+2, trust+0.6
[t.radio]
| Weather. Goats. Whose roof's come off.
guilty | (hard) I don't. Not any more. // _The radio's in the river. Theo's been looking for it for two days.
[bite.radio]
| (hard) I said I talk to home. Is that a crime now? // _It is, a bit. You both know it is.
[t.radio.1]
!b_docks | (sad) Teague. He's trying to get people off. He's got one boat that floats. So he asks me things. When it's quiet. What roads are clear. // It's children, {nm}. It's just so that he doesn't send a boatload of children up the wrong river. // _He waits for you to say it's all right. He really wants you to say it's all right. >> dread+2, trust+0.8, set cas_radio
b_docks | (sad) Teague. I used to help him get people out. Times, and places. // I don't talk to him now. // I asked him, the last time. I asked him who else he thought was on that channel. // (sad) He'd never thought about it. Nor had I. >> grief+2.5, dread+2, trust+0.8, set cas_radio
[t.secret]
| (sad) There's loads I'm not telling you. I'm a very private man.
cas_near | (sad) Yeah. // There is. // Not today. Please.
[bite.secret]
| (hard) Then don't ask. If you don't ask, I don't have to lie to you. That's the best I've got.
[t.secret.1]
| _He puts the rifle down. You've never seen him put it down. // (sad) If I say this, you won't sit there any more. // I've been trying to work out how to have both. For weeks. You sitting there, and you knowing. // _Doc comes round the corner with three cups. He's found some sugar. He's so pleased about it. // (sad) ...I don't take sugar. // (sad) It's nothing, {nm}. Drink your tea. >> grief+3, dread+2, trust+1, set cas_near
[t.me]
trust<2 | I think you're a uniform with a lot of luck in it.
trust>=2&trust<5 | I think you mean it. All of it. I keep waiting to find the bit you don't mean.
trust>=5 | (sad) I think if I'd met you at home, we'd have been friends. And if I'd met you a year earlier, I'd have had you in the glass. // I don't like how close those are.
trust>=8 | (warm) You're the best one of us. // (sad) That's not a compliment. It's going to make it so much worse.
kind>=4 | You're kind. It's very bad for people.
honest>=3 | You don't lie. Do you know how hard that is to sit next to?
brash>=3 | (hard) I think you've never had to pay for anything twice.
`
});

// ================================================================ the moments you only get once
TALE.talks.cas.push(['cas_gate', 'b_tea&!b_docks', 1], ['cas_after', 'b_after&!cas_known', 1]);
TALE.fx.late = () => { const h = clockHour(); if (h > 5 && h < 21.5) camp.t = (camp.t || 0) + (22.5 - h) / 24 * DAY; try { TOWN.relight(); } catch (e) { oops(e); } };   // some things are only said at night
TALE.scenes.cas_gate = { set: 'camp', t: `
~ late
note: It's late, and Cas isn't by the fire. You find him round behind the trucks, with a radio held against his coat. He's talking to it very quietly.
note: Your boot hits the gravel. He stops in the middle of a word.
@ cas
cas(hard): You walk like furniture.
* Who are you talking to? => a ~ set cas_seen
* Couldn't sleep? => b ~ set cas_seen, +cas 1
* (Leave him to it.) => c ~ set cas_let, +cas 1
= a
cas: Home. A man called Teague. I grew up in his kitchen. He's trying to get some families out.
cas: It isn't allowed. I know that it isn't allowed. Are you going to write it down?
* No. => a1 ~ +cas 2, set cas_kept
* Roark should know. => a2 ~ -cas 1, set cas_warned
= a1
note: He looks at you for a bit too long.
cas(sad): You should.
-> z
= a2
cas: Roark knows I've got a home. He doesn't know it's got a frequency.
cas(sad): It's a time and a place, {nm}. That's all I ever give them. It's so that nobody sends a boat up the wrong river.
-> z
= b
cas: It's the trees. We didn't have trees. They never shut up.
note: He puts the radio inside his coat. He's careful with it. He does up the button.
cas(sad): Teague's girls wanted to say good night. That's all it was. They like to say good night.
-> z
= c
note: You're most of the way back when he starts again. Only one word carries. It might be "boats".
= z
@ wide
note: In the tent behind you there's a little red light. It's Theo's recorder. It's always on. You stopped noticing it weeks ago.` };
TALE.scenes.cas_after = { set: 'camp', t: `
~ late
@ cas
? roark_dead -> dead
note: Cas is behind the trucks, with a knife and a length of ash wood. He's making a leg. There are two more on the ground, and nothing is wrong with either of them.
cas: The knee's not right. It's got to take his weight. He'll lean on it when he's tired. He won't say he's tired.
* It's good work. => t
* You've been at this all night. => u ~ +cas 1
= u
cas: Have I?
note: He looks at the sky as if it has let him down.
= t
cas(sad): He used to kick my bed to wake me up. Every morning. This side.
note: He tries the wood with his thumb. There's blood on it, and it isn't Roark's.
-> q
= dead
note: Cas is sitting on the ground next to Roark's crate. Not on it. There are four ten-credit notes on the lid, in a row, with a stone on them.
cas: He owed me forty.
* Then why are you paying him? => p ~ +cas 1
* (Sit down on the ground with him.) => p ~ +cas 2
= p
cas(sad): I worked it out wrong.
note: The wind gets under one of the notes. He puts his hand on it, very fast, like you would with a child near a road.
= q
cas: They came straight down the west road. They never even looked at the others.
cas(sad): Theo keeps asking how they knew.
* It wasn't your fault, Cas. => f ~ +cas 1, set cas_absolved
* Somebody must have talked. => s ~ set cas_suspect
* (Put a hand on his shoulder.) => h ~ +cas 2
= f
note: You'd have said it to anyone. He looks at you as if you'd hit him.
cas(hard): Don't. Not you. Don't you say that to me.
-> z
= s
cas: Yeah.
note: He folds up the knife. It takes him two tries.
cas(sad): Yeah, somebody must have.
-> z
= h
note: He goes completely still. Then he leans into it, about an inch, the way {dog} does.
cas(sad): You've got to stop being like this. All of you. You've got to stop.
= z
cas: Go and get warm. I've got the watch.
note: He's had the watch for three nights. There's something written on the inside of his wrist, and he's been trying to scrub it off. You can still read the first word. It says SUNRISE.` };
TALE.idle.cas.push(['b_docks&!cas_known', 'I\u2019m up. I was up.'], ['b_docks&!cas_known', 'I\u2019ve got the watch. Go to bed.'], ['b_docks&!cas_known', 'Did you want this seat? You can have it. I was going.']);

// ================================================================ part 2: the old tape. Theo brings it to you at the farm (HOME.tape in home.js); cas_known from here on, and one of cas_alone / cas_squad / cas_quiet
TALE.talks.theo.push(['theo_tape', 'b_after&at_home&!cas_known', 1], ['tape_theo_q', 'cas_quiet&at_home', 1], ['tape_theo_a', 'cas_alone&at_home', 1]);
TALE.talks.doc.push(['tape_doc', 'cas_squad', 1]);
TALE.talks.roark.push(['tape_roark', 'cas_squad&!roark_dead', 1]);
TALE.scenes.theo_tape = { set: 'camp', t: `
~ late
@ theo
note: Theo doesn't wave you over. He just looks at you, with one side of his headphones held out, until you come.
theo: I've been going back through the recorder. The one in the tent, at Aszod. I wanted Abel's voice. He sang, some nights. I wanted one of him singing.
theo(sad): I found something else.
note: Gravel. A click. Then somebody close to the microphone, talking very quietly.
cas(sad): "Teague, it's me. Saltmarsh Docks. Friday, first light. They're lifting people off the south pier. Get yours onto the second boat."
note: A man says bless you. The first click. The second click. And then, long after, a third one, and a hiss that doesn't belong to anybody.
theo(sad): That third one isn't Teague. That's a relay. It's one of theirs.
note: Friday. First light. The south pier. You were there. So was everybody.
theo(sad): He's on my form. Next of kin. I signed it last week. I used his colour.
theo(sad): Tell me it's somebody doing his voice. You're good at telling me things.
* It's him. => him
* I'm sorry, Theo. => him ~ +theo 1
= him
~ set cas_known
note: He takes the headphones back and holds them in his lap.
theo: He's in the doorway. He hasn't heard. I don't... I can't be the one who decides this.
@ cas
note: Cas is mending a strap, with his back to you. He's humming. He only does that when he thinks nobody's listening.
* Leave it with me. I'll talk to him alone. => alone ~ set cas_alone
* The squad hears it. Now. => squad ~ set cas_squad
* Nobody hears it. Not yet. => quiet ~ set cas_quiet

= alone
@ theo
theo: Till morning. I'll sit here till morning. If he comes over, I'll pretend I'm asleep. I'm terrible at it.
@ cas
note: You put the recorder on the crate beside him and press the button. He knows it by the gravel. His hands stop before he's said a word.
note: He lets it run to the end. To the third click. Then he winds it back, and listens to the third click again.
cas(sad): I never heard that. I had it off by then.
cas(sad): I knew they came. I didn't know how. I've been telling myself it was somebody else's radio.
* You didn't know. => dk ~ +cas 1, set cas_forgiven
* People died because of you. => pd ~ set cas_blamed
* Why, Cas? => why ~ +cas 1
= why
cas(sad): Because Teague's got two girls, and one boat, and nobody else was ever going to send them one.
cas(sad): They got on it. That's the thing. His girls are alive. I can't even wish I hadn't.
-> ask
= dk
cas(hard): Don't. I knew it was a secret. You don't keep a thing secret if you think it's safe.
-> ask
= pd
cas: Yes.
note: He waits for the rest of it. He'd take any amount.
cas(sad): Yes. Say the other thing as well. About Roark. I can see you not saying it.
= ask
cas: So what are you going to do with me?
* You're going to tell them. Yourself. => own ~ set cas_owes
* Nothing. This stays with me. => keep ~ +cas 1, set cas_pact
= own
cas(sad): Yeah. I'd want that. // Give me till I've got the nerve. If I haven't got it by the time it matters, you play them the tape.
-> al
= keep
cas(sad): You don't know what you're picking up. It's heavy. It doesn't get put down.
note: He takes the strap up again and finds he can't see the holes.
= al
@ wide
note: When you go back past the radio, Theo has his eyes shut, very hard, like a child.
-> end

= squad
@ wide
note: Theo pulls the headphones out of the socket and turns the dial all the way up. He doesn't call anybody. He just presses the button.
note: It's Cas's own voice that brings them in. Gravel, click, Teague. When it says "pier", everybody is on their feet except Cas.
@ cas
cas(sad): That's me.
note: He doesn't wait to be asked. He puts the rifle down on the floor, and pushes it away from himself with his foot.
cas(sad): There's a third click. I expect Theo's told you what it is.
@ doc
doc(sad): I wrote them down. Everybody off the south pier that we didn't get. I've got the book here. // Do you want the number, or the names?
cas: The names.
note: Doc reads them. It takes a long time. Nobody sits down.
? roark_dead -> sd
@ roark
roark: I've known about that radio since your second week. I thought it was your mum.
roark(sad): I slept with my back to you so you'd know you didn't have to.
note: He looks down at where his leg stops, and at the one Cas made him. He leaves it on.
roark: It's a good leg.
note: Cas makes a noise you haven't heard from anybody before.
roark: {nm}. It was your pier too. Say something.
-> sq
= sd
note: There's nobody left to say whose turn it is. Doc and Theo both look at the empty crate, and then they look at you.
= sq
* He stays. We need him. => st ~ +cas 2, -theo 1, set cas_stays
* He stays, but he doesn't eat with us. => ou ~ -cas 1, set cas_out
* I can't forgive it. Not tonight. => nf ~ +doc 1, set cas_unforgiven
= st
theo(hard): Do we? // Do we need him? You say it like it's easy.
cas(sad): Theo.
theo(sad): No. You don't get to use that voice.
note: Cas stays. That night he carries his crate out past the truck anyway. Nobody asked him to.
-> se
= ou
cas: That's fair. That's more than fair.
note: He picks up his own crate from the doorway and carries it out into the yard, past the truck.
-> se
= nf
cas(sad): Good. Somebody shouldn't.
= se
@ wide
note: His coat is still on its hook. Theo stands looking at the coloured letters for a while. He doesn't take it down.
-> end

= quiet
@ theo
theo: Not yet. All right. Not yet.
theo(sad): Don't ask me to wipe it, though. It's got Abel on the other side.
note: He puts the tape in his shirt pocket and buttons the flap.
theo: How am I going to look at him? I'm really asking. What do I do with my face?
* Do what you always do. => q1
* You don't have to look at him. => q2
= q1
theo(sad): I put his name up in different colours. That's what I always do.
-> qe
= q2
theo(sad): Then he'll know. He notices everything. It's his actual job.
= qe
@ cas
note: Across the barn Cas looks up, sees the two of you with your heads together, and smiles. It's a real one. You have to sit there and get it.` };
TALE.scenes.tape_theo_q = { set: 'camp', t: `
@ theo
theo: He asked if I was cross with him. I said I had a headache. He went and found me something for it. He walked to Aszod.
theo(sad): I've still got the tape. It's making a square mark on my chest.
* Hold on a bit longer. => a
* Do you want me to carry it? => b ~ +theo 2
= a
theo(sad): I can do a bit. I don't know how big a bit is.
-> end
= b
theo(sad): No. If you've got it, I've got nothing to do but think about it. At least this way I've got a job.` };
TALE.scenes.tape_theo_a = { set: 'camp', t: `
@ theo
theo: Did he say he was sorry?
theo(sad): No, don't tell me. If he did, I'll forgive him, and I haven't finished being this yet.
note: He's redone the letters on one of the hooks. Not Cas's. He's done all of the others, and stopped.` };
TALE.scenes.tape_doc = { set: 'camp', t: `
@ doc
doc: I take him his food. Somebody has to check he eats it.
doc(sad): He asked for the book. He's copying the names onto the inside of his sleeve. I told him that's no way to keep well, and he said he wasn't trying to.
doc(sad): I've given him paper. It's something he can put down.` };
TALE.scenes.tape_roark = { set: 'camp', t: `
@ roark
roark: You want to know if I'm angry. I'm so angry I've had to sit down, and as you know, getting down is a whole performance now.
roark(sad): But I'd watched him four months before I ever turned my back. I didn't get that wrong. What he did and what he is, I've got to carry both.
roark: He'll be on the gate. He'll be there when you get back. Don't go being kind to him too fast. He couldn't stand it.` };
TALE.idle.cas.push(['cas_squad', 'I\u2019m on the gate.'], ['cas_squad', 'You\u2019re all right. Go in.'], ['cas_alone', 'Not now. Too many ears.']);

