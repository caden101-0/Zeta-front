'use strict';
/* Zeta Front - the story, in words. An original tale: the Strays, the count, and the Wells.
   How to read a scene:  name: what they say   |   name(warm|smile|sad|hard): with that face   |   note: narration
   * what you can answer => where it goes ~ what it changes     = a place to jump to     -> jump     ? test -> jump     # sound or light     @ camera
   Inside a line: {nm} your call sign, {dog} the dog, {keys} keys you hold, {flag?this:that} */
TALE.chapters = ['Strays', 'The count', 'The dig', 'Night desk', 'The quiet'];
TALE.who = {
  husk: { n: 'Prisoner', c: '#b8b0a0' }, tull: { n: 'Sergeant Tull', key: 's_tull', c: '#e0c890' }, juke: { n: 'Juke', key: 's_juke', c: '#8fe0b0' }, oakes: { n: 'Oakes', key: 's_oakes', c: '#a8ccff' },
  roark: { n: 'Roark', key: 's_roark', c: '#e8c26a' }, theo: { n: 'Theo', key: 's_theo', c: '#ffab66' }, doc: { n: 'Doc', key: 's_doc', c: '#ff9f94' }, cas: { n: 'Cas', key: 's_cas', c: '#d8c49a' }, harrow: { n: 'Major Harrow', key: 's_harrow', c: '#b9c6da' },
  eli: { n: 'Eli', key: 's_eli', c: '#8fd8ff' }, sael: { n: 'Sael', key: 's_sael', c: '#c8a8ff' }, sands: { n: 'Old Man Sands', key: 'r_sands', c: '#e6c890' }, desk: { n: 'Night Desk', c: '#8fd8ff' }, tape: { n: 'Recording', c: '#9fb4c8' }, civ0: { n: '', key: 's_civ0', c: '#fff' }, civ1: { n: '', key: 's_civ1', c: '#fff' }, civ2: { n: '', key: 's_civ2', c: '#fff' }, civ3: { n: '', key: 's_civ3', c: '#fff' }
};
TALE.wip = [];   // missions being built, only in Admin
const T_ = STORY, tHas = k => T_.has(k);
// ================================================================ the order things happen in
TALE.beats = [
  { id: 'hill', ch: 1, k: 'fight', w: 'reach', at: 'harmony', t: 'The Hill', d: 'Four platoons are going up a hill. You are in the second truck.' },
  { id: 'ride', ch: 1, k: 'scene', w: 'reach', t: 'The ride in' },
  { id: 'farm', ch: 1, k: 'fight', w: 'reach', at: 'harmony', t: 'Harmony Farms', d: 'Covenant raiders are burning the farms south of Aszod. Get down there with the Strays.' },
  { id: 'tone', ch: 1, k: 'camp', w: 'reach', t: 'Eleven seconds', d: 'Theo has been playing that sound back all night. The Strays have a corner by the gate of every base.' },
  { id: 'relay', ch: 1, k: 'fight', w: 'reach', at: 'relay', t: 'Visgrad Relay', d: 'The relay keeps a year of every signal on Reach. The Covenant hold it. Theo needs the logs.' },
  { id: 'tea', ch: 2, k: 'camp', w: 'reach', t: 'A visitor', d: 'There is an officer at your camp. He asked for you by name, and he brought tea.' },
  { id: 'column', ch: 2, k: 'fight', w: 'reach', at: 'flats', t: 'The procession', d: 'An Exarch is crossing the Black Glass Flats with his court. He carries a key. Take it.' },
  { id: 'key', ch: 2, k: 'camp', w: 'reach', t: 'One fifth of a prayer', d: 'The key is warm, and it will not stop humming. Show the others.' },
  { id: 'docks', ch: 2, k: 'fight', w: 'reach', at: 'docks', t: 'The last boats', d: 'Four hundred people are waiting on Saltmarsh Docks for two transports. Hold the gate until they are off.' },
  { id: 'after', ch: 2, k: 'camp', w: 'reach', t: '4:11', d: 'Go back to the Strays.' },
  { id: 'jungle', ch: 3, k: 'camp', w: 'arcadia', t: 'Rain', d: 'Climb to space and fly to Arcadia. The Strays will be at any UNSC base there.', start: () => { try { reachState().pel = true; } catch (e) { } } },
  { id: 'dig', ch: 3, k: 'fight', w: 'arcadia', at: 'ac_dig', t: 'The Great Dig', d: 'The Covenant have dug a hole two years deep. Something at the bottom is still running.' },
  { id: 'well', ch: 3, k: 'scene', t: 'The bottom of the hole' },
  { id: 'mesa', ch: 4, k: 'fight', w: 'freeport', at: 'fp_mesa', t: 'The Mesa', d: 'The Night Desk has been going out from an old relay on Freeport. Fly there. Bring charges: if the Covenant want that mast, they do not get to keep it.', start: () => { try { reachState().pel = true; } catch (e) { } } },
  { id: 'dunes', ch: 4, k: 'camp', w: 'freeport', t: 'Sorry about the truck', d: 'Eli is on Freeport. Fly there and meet the Strays at any UNSC base.' },
  { id: 'bazaar', ch: 4, k: 'fight', w: 'freeport', at: 'fp_bazaar', t: 'The Bazaar', d: '{parley?Cas is going to walk in with his hands up. You said you would walk beside him.:Loud, then. Break into the Bazaar and make Old Man Sands talk.}' },
  { id: 'tithe', ch: 4, k: 'fight', w: 'freeport', at: 'fp_redoubt', t: 'The Tithe', d: 'Every town on the road to Deepwell is empty. Sands says the Covenant are taking people to an old fort in the hills, and that something is hanging over it. Bring charges for the fort. Bring more for the something.' },
  { id: 'inside', ch: 4, k: 'fight', w: 'freeport', at: 'fp_redoubt', t: 'Inside the Tithe', d: 'You are in the ship. Find the people they took, and find out what for.' },
  { id: 'brother', ch: 4, k: 'scene', t: 'Keep the desk open' },
  { id: 'deepwell', ch: 4, k: 'fight', w: 'freeport', at: 'fp_well', t: 'Section Nine', d: 'Harrow has come for Eli. Close the Well under Deepwell before he can use it, and get your brother out.' },
  { id: 'eve', ch: 5, k: 'camp', w: 'reach', t: 'The last night', d: 'Go home to Reach. Sit with them for a while.' },
  { id: 'spire', ch: 5, k: 'fight', w: 'reach', at: 'spire', t: 'Under the Spire', d: 'The Well under Reach is below the Covenant Spire. So is Harrow. The count is at one.' },
  { id: 'quiet', ch: 5, k: 'scene', t: 'The quiet' },
  { id: 'dawn', ch: 5, k: 'camp', w: 'reach', t: 'Morning', d: 'Go back up. See who is there.' }
];
// ================================================================ the scenes
const S_ = TALE.scenes;
S_.hill_end = { set: 'radio', t: `
note: The shooting stops. It takes you a while to believe it.
note: Doc kneels down by Juke, and then by Oakes, and then by the Sergeant. He does it properly, every time. Then he looks up at the others and shakes his head.
roark: How many of you came up here?
* Four platoons. => a
* Ask me how many are left. => b
* (You can't make your mouth work.) => c
= a
roark: And I count one.
-> z
= b
roark: I don't need to ask. I can count to one.
-> z
= c
roark: No. That's all right. Nobody can, the first time.
= z
theo(sad): We could hear you. On the radio, the whole way up. We were RUNNING. We were four minutes out.
cas: Every magazine he had is empty.
note: He means the Sergeant.
roark: Get their tags. All three. Then get up. You can't stay here, and you can't stay with them.
note: You put three sets of tags in your top pocket. They don't weigh anything at all.
~ set hill_tags` };
S_.ride = { set: 'pelican', t: `
@ wide
note: Reach, the same morning. The Pelican smells of fuel and wet canvas. There are three sets of tags in your top pocket.
roark: Right. You're ours now. I'd tell you it gets better, but I've been asked to stop lying to the new ones.
* Yes, Sergeant. => a ~ +roark 1
* I had a squad. => b ~ +cas 1
* You were four minutes late. => c ~ +theo 1
= a
roark: "Sergeant." Lovely. That's the manners done, we shan't need them again.
-> names
= b
cas: So did I.
roark: So did everybody in this can. Sit down, before you fall down.
-> names
= c
theo(sad): ...Yeah. We were.
roark: Four minutes. I'll be carrying that about for a while, if it's any use to you. Sit down.
= names
theo: I'm Theo. Signals. If it beeps, it's mine. That's Doc. He used to be a vet.
doc: Horses, mostly. Some cattle.
theo: And that's Cas. He's from Freeport, he shoots things from very far away, and he doesn't like people.
cas: I like people. From very far away.
roark: Four platoons went up that hill. You're the change. Command has put us all in one tent and lost the paperwork. Supply calls us the Strays.
roark: So what do I shout when you're about to do something stupid?
* Rook. => n ~ name Rook
* Cinder. => n ~ name Cinder
* Lucky. => n ~ name Lucky
* Wolfe. => n ~ name Wolfe
= n
roark: {nm}. Fine. It'll fit on a tag.
doc: Where's home, {nm}?
* Corrow. => cor
* Nowhere. It's glass now. => cor
= cor
theo: Corrow? Isn't that the one they... oh. Sorry.
doc(sad): Did your people get out?
* Everyone but my brother, Eli. => bro
* My brother Eli ran the relay tower. He wouldn't leave it. => bro
= bro
cas: Why not?
* Somebody had to talk the boats in. => boats
* I've been asking that for three years. => boats
= boats
@ roark
roark(sad): I was on those boats. I'd love to tell you I wasn't.
roark: Eleven transports. We went up half empty. The order came early. I've asked why, on three forms, and got back a very nice pen.
* You left people down there. => hard ~ -roark 1, set blame
* You got some of them out. => kind ~ +roark 2
* (Say nothing.) => still
= hard
roark: Yes. Well done. I've been waiting three years for somebody to be rude enough.
-> why
= kind
roark: Some. It's a horrible little word, some. You try counting it.
-> why
= still
roark: Yeah. That's what I'd have said.
= why
@ auto
doc: So why sign up? You could be anywhere.
* To find out what happened to Eli. => w ~ set why_bro, +theo 1
* To make them pay for it. => w ~ set why_pay, +cas 1
* I wanted to be somewhere when it counted. => w ~ set why_help, +doc 1
= w
? why_pay -> wp
? why_bro -> wb
roark: Well. It's certainly somewhere.
-> down
= wp
cas: Get in line.
-> down
= wb
theo: Eli. I like that. That's a good name for a person to find.
= down
@ wide
note: The Pelican banks. Through the open ramp there is smoke, a lot of it, where there should be fields.
roark: Harmony Farms. Who calls a place that? You might as well paint a target on it. Forty people were having breakfast there an hour ago.
roark: Helmets on. Stay close, shoot what I shoot. If you feel something noble coming on, lie down till it passes.
~ set squad` };

S_.farm_ask = { set: 'radio', t: `
theo: Eleven seconds, every channel. It's on the tank radios. It's on my WATCH. What does that?
* I've heard it before. On Corrow. => a ~ set told, +theo 1
* (Keep it to yourself.) => b
= a
roark: When? Exactly when?
* The night before.
roark: Before what, {nm}? Finish the sentence. I hate it when people do that.
* Before the glass.
note: Nobody says anything for a while. Something bangs, softly, in the barn.
-> end
= b
cas: You've gone the colour of milk, {nm}.
note: Cas doesn't ask. He just keeps looking. Something bangs, softly, in the barn.` };

S_.tone = { set: 'camp', t: `
@ wide
note: The Strays have a corner by the gate. A tarp, a fire, and more radios than chairs.
theo: {nm}! Sit. No, not there, that's a capacitor. Sit there.
doc: He's been up all night. He's had four coffees and one idea.
theo: Right. So I slowed it down. It isn't one note. It's a count.
# tone 5
theo: Every time it plays it's a second shorter. Eleven at the farm. Ten this morning.
? !told -> ask
doc: And on Corrow?
* It got to one. Then there was a very bright light. => zero
* I stopped listening at four. => zero
= ask
doc: And when it runs out?
* I know what happens. I was on Corrow. => zero ~ set told
* Nothing good. => zero
= zero
roark: And how long is that? In ordinary sadness. In days.
theo: That's the thing. It doesn't drop every day. It drops when something happens. I don't know what yet.
cas: Wonderful.
@ theo
theo: And there's this. Underneath, really faint, somebody's put a mark on it. By hand. Two letters, over and over. N, D.
note: N.D. Night Desk. When you were nine, your brother ran a pirate radio show from the bedroom you shared. You were the only listener he ever admitted to.
* That's my brother's call sign. => tell ~ set nd, +theo 2, +roark 1, +doc 1
* No idea. => lie ~ set lied, -cas 1
= tell
@ auto
theo: But he's... you said he was...
* So did everyone else. => t2
* Then who is on your radio? => t2
= t2
doc(warm): Careful with that one, {nm}. Hope's heavier than it looks.
-> plan
= lie
@ auto
cas: Huh.
theo: What?
cas: Nothing. Only that {nm} blinked.
= plan
roark: Visgrad Relay keeps a year of every signal on this rock. The Covenant took it last week. They'll be praying at it. Nobody's ever stopped to read a manual in the middle of a holy war.
theo: Get me to the logs and I can find out where it's coming from.
roark: I'll ask Command. They'll say no, and then I'll have a bad line. I get terrible lines.
doc: One more item. He can't go on being called "oi".
@ dog
note: The dog looks at you as if you're in charge of this.
* Radar. => nmd ~ dog Radar
* Biscuit. => nmd ~ dog Biscuit
* Sarge. => sarge ~ dog Sarge
* Button. => nmd ~ dog Button
= sarge
@ auto
roark(hard): No. No. Is anybody else seeing this? No.
cas(smile): All those in favour?
note: Four hands go up. The dog's tail starts.
-> end
= nmd
@ auto
doc(smile): {dog}. Good. That's a name a dog can work with.` };

S_.cage = { set: 'radio', t: `
cas: They've got somebody in a box over here. One of their own.
sael: You came for the logs. I also came for the logs.
theo: He talks. He talks better than Cas.
sael: I was a reader for the Exarchs. I read one page too many. I know what your sound is. They cannot allow me to know it.
* What is it? => what
* Why should I believe you? => why
= what
sael: Something under this world is calling for help. Open this, and I will tell you who is hurting it.
-> pick
= why
sael: You should not. I am in a cage because I believed people.
= pick
roark: You found him, {nm}. Finders keepers. God, I'll regret this.
* Cut him loose. => free ~ set sael_in, +sael 3, +doc 1, -cas 1
* Bring him in cuffs. Section Nine will want him. => held ~ set sael_held, +harrow 2
* Leave him. => left ~ set sael_left, -doc 1
= free
sael: ...I had prepared a longer argument.
cas: So we're collecting them now. Dogs. Elites. Lovely.
-> end
= held
sael: I see. One cage for another. Is the next one warmer?
-> end
= left
sael: Then listen to the count, human. Listen to it all the way down.` };

S_.tea = { set: 'camp', guest: 'harrow -1.7 -0.9', t: `
@ harrow
harrow: Don't get up. I've brought tea. Real leaves. Please don't ask what they cost.
harrow: Major Harrow, Section Nine. I listen to things for a living. Last night somebody walked out of Visgrad with a year of my work.
@ auto
roark: We wiped our feet. It's more than you'd have done.
harrow(warm): You put a boot through a six million credit dish, Sergeant. I'm not angry. I'm short of people who get things done.
harrow: And you'd be {nm}. You have his ears, you know. Your brother's.
* You knew Eli? => knew
* How do you know who I am? => how
= how
harrow: It's my trade. It was his, too.
= knew
harrow: He worked for me. Corrow was never only a relay station. He was the best listener I ever had. I should have written to you. I'm sorry.
* Is he alive? => alive
* What was he listening to? => what
= alive
harrow: I don't know. I would very much like to. That's an honest answer, and I don't get to give many.
= what
harrow: There's a machine under Reach. Very old. Not ours, and not theirs. We call it a Well. It keeps the air in and the seas moving, and nobody living up here has ever had to know.
theo: That's the sound?
harrow: That's the sound of somebody turning it off. Five Exarchs, five keys. Each step they take, the count drops. At zero the world stops working. The glass only comes after, to hide the body.
note: The fire shifts. Doc puts his cup down very carefully.
? sael_in -> hide
-> ask
= hide
harrow: One more thing. There was a prisoner at Visgrad. A tall fellow. You didn't happen to see where he went?
* No, sir. => lie ~ set hid_sael, +sael 2, +cas 2, -harrow 1
* He's here. He's helping us. => truth ~ set sael_held, unset sael_in, +harrow 2, -sael 3, -doc 1
= lie
harrow: Ah, well. They do wander off.
note: He looks at the back of the tarp for exactly one second. Then he pours your tea.
-> ask
= truth
harrow(warm): Thank you. That can't have been easy to say.
note: Two men in black take Sael away. He doesn't struggle. He looks at you the whole way to the gate.
= ask
harrow: Bring me one of those keys, {nm}, and I'll tell you everything I know about Corrow. You have my word.
roark: Your word. And what's that going for, these days?
harrow: Rather a lot, once.
? hid_sael -> tail
-> end
= tail
cas: Did you just lie to a major? For an Elite?
cas(smile): I take back about half of what I said.` };

S_.key = { set: 'camp', t: `
@ wide
theo: It's warm. Why is it warm?
note: The key is the size of a fist and the wrong shape for every pocket you own. When the count plays on Theo's radio, the key plays it too, half a second early.
@ auto
? sael_in -> s
doc: I'd like that thing further from where I sleep, please.
-> cnt
= s
sael: That is one fifth of the Writ. The faithful are told the Writ is a prayer. I read it. It is an instruction manual.
sael: "To still the heart of a world, turn these in order." That is the whole of our holiest book, {nm}. I wept, and then I was arrested.
cas: ...All right. That's a good line.
= cnt
theo: Count's at seven. It was nine yesterday. They know we've got one. They're rushing.
@ roark
roark: Right. Everything the Covenant's got on the west road is walking to Saltmarsh Docks. Four hundred people on a pier. Two boats. I've seen this play. I didn't care for the ending.
doc: When do they lift?
roark: On Harrow's order, it says here. He's got a gift.
* Half empty, you mean. => h ~ +roark 2
* What do you want to do? => h ~ +roark 1
= h
roark(hard): Not twice. I'm not doing it twice. We stand in that road till the last one of them's aboard, and if God himself gets on the radio he can hold.
@ auto
theo: And if Command says go?
roark: Theo. Your radio's broken.
theo(smile): It is SO broken, Sarge.` };

S_.docks_call = { set: 'radio', t: `
harrow: Saltmarsh, this is Harrow. You have a carrier inbound and no time left. Lift both transports now, please.
doc: There are sixty people still on the pier!
harrow: I know exactly how many there are. Lift.
* We're not done here. => no ~ +roark 2, +doc 1, set defied
* (Switch the radio off.) => off ~ +theo 1, +cas 1, set defied
= no
harrow: Then I'm very sorry, {nm}. I did ask.
-> r
= off
theo: Oh dear. Trouble with the radio.
= r
roark: Gate's going. {nm}, that last bird's clamps are jammed, somebody's got to pull them by hand. Go on. I've got the road. I've always wanted a road.
note: The clamps are at the water. Roark is at the gate. You will not make it to both.` };

S_.after = { set: 'camp', t: `
? roark_dead -> dead
@ roark
note: They have him propped on his crate, with a blanket where his left leg used to be. He is furious about the blanket.
roark(hard): You should have pulled those clamps. You should have left me there and pulled those bloody clamps.
* I know. => k ~ +roark 1
* I'd do it again. => ag ~ +cas 1, +doc 1
= k
roark: Sixty-two people, {nm}. I'm not worth sixty-two. I'm not worth the two.
-> th
= ag
roark: Then you'll carry them. Welcome to it. It doesn't get lighter, you just get a better grip.
= th
roark(sad): ...Thank you. There. I'll be sick now, if nobody minds.
roark: Here. I've had this three years. I've shown it to a wall. The wall didn't take it well.
note: A wristwatch, stopped at 4:11. Scratched inside the back is a string of numbers and two letters. A.H.
roark: 4:11. That's when they pulled us off Corrow. I stole the order number before they wiped the slate. Old habits. Best thing I ever pinched.
-> order
= dead
@ wide
note: Nobody has moved his crate.
? boat_lost -> lost
doc: Sixty-two people got off that pier because he was standing in the road. I counted them twice. He'd have wanted it counted.
-> watch
= lost
doc(sad): The transport went too. I keep thinking there's a version where I ran faster.
= watch
theo(sad): I can't, um. I keep leaving him room on the bench.
cas(sad): He owed me forty credits.
cas: I was going to let him off.
doc: He left something with me before we went out. He said, if it comes to it, give it to {nm}.
note: A wristwatch, stopped at 4:11. Scratched inside the back is a string of numbers and two letters. A.H.
= order
@ theo
theo: That's an order number. That's... hang on. I've got a year of Visgrad right here. If it's real, it'll be... it's here.
theo: "All transports lift immediately. Do not wait for stragglers. Harrow."
cas: Harrow, Harrow? Tea Harrow?
theo: It was sent eleven minutes BEFORE the first Covenant ship fired.
@ wide
note: The fire pops. Nobody looks at anybody.
@ auto
* He knew it was coming. => p
* Then what hit Corrow? => p
= p
doc: What do we do with that?
* We ask him. => ask ~ set confront
* Nothing yet. Let him think we're stupid. => wait ~ set sly, +cas 1
= ask
note: You call. He answers at once, as if he'd been sitting beside it.
harrow: Ah. You've found the watch. I did wonder where that had got to.
harrow: I'll tell you about Corrow, {nm}. But not on the air. There's a hole on Arcadia. Go to the bottom of it. You'll want to have seen it before you decide what I am.
-> go
= wait
cas(smile): Now THAT is how you play cards.
note: An hour later the orders arrive by themselves. Arcadia. The Great Dig. Signed, with warm regards, Harrow.
= go
theo: Count's at five.` };

S_.jungle = { set: 'camp', t: `
@ wide
note: Arcadia. It has been raining since before there were people to complain about it.
doc(smile): Everything here is wet, or alive, or both. I love it.
cas: A leaf bit me.
theo: So. The Covenant have been digging here for two years. Straight down. They found a Well, and they didn't turn it off. I think they're scared of it.
? sael_in -> s
? sael_held -> sh
-> d
= s
sael: They are. This one was never sealed properly. It remembers things. The readers they sent down came back very quiet.
-> d
= sh
theo: Harrow sent notes. Really good notes. They read like somebody talking who'd rather not be.
note: At the bottom of the last page, in a different hand, very small: HE IS KIND TO ME ON TUESDAYS.
= d
@ doc
doc: Before we go down a hole. I keep a list, {nm}. Everyone I couldn't fix. {roark_dead?Abel is on it.:Abel came very close to being on it.} I'd like it to stay the length it is.
* We'll all walk out. => d1 ~ +doc 1
* I can't promise that. => d2 ~ +doc 2
* How long is it? => d3 ~ +doc 1
= d1
doc: That's what I used to tell the horses.
-> e
= d2
doc(warm): No. But you didn't pretend to. That helps more than you'd think.
-> e
= d3
doc: Two hundred and eleven people. And one very good horse.
= e
@ auto
cas: If it starts humming, I'm leaving.` };

S_.well = { set: 'well', who: { you: [-0.5, 0.9, Math.PI, {}], theo: [0.75, 0.2, 2.7, {}], cas: [1.9, 1.5, 3.5, { idle: 'listen' }], doc: [-1.8, 0.9, 2.6, {}], sael: [-2.9, -0.2, 2.4, { idle: 'listen', if: 'sael_in' }] }, t: `
@ set
note: The shaft goes down further than your lamp does. At the bottom something very large is turning, very slowly, the way it has since before there was anyone to hear it.
theo: It's... {nm}, it's beautiful. Is it all right to say that?
? sael_in -> s0
-> k
= s0
sael: I have prayed toward this for forty years. I had the direction slightly wrong.
= k
cas: Put the key in it so we can go home.
@ set
# light 0.3
note: You hold up the key. The rings stop. Then, one by one, lights come on in the air. Worlds, dozens of them, each with a thin blue thread running down into the dark.
@ theo
theo: That's every Well there is. Blue ones are running. There's Reach. There's... oh. There's Corrow.
theo: Corrow's red. And somebody's left a note on it. In our language.
# light 1.4
@ set
note: A recording. The voices are three years old.
eli: Major, there are still thirty thousand people up there.
harrow: And nineteen ships above them, Eli. Open it all the way.
eli(hard): You told me it was a LAMP.
harrow: Nineteen ships. One world. Do the sum.
eli: No.
harrow: Then step away from the desk, son.
# tone 3
note: The thread to Corrow goes white, and then red. Then it goes out.
@ auto
cas: The Covenant didn't burn your home.
doc(sad): We did.
* He killed thirty thousand people. => q1 ~ set rage
* He brought down nineteen ships. => q2 ~ set cold
* Eli said no. => q3 ~ set proud, +theo 1
= q1
cas(hard): And then he brought us tea.
-> r
= q2
doc: I'd be careful how long you look at it from there, {nm}.
-> r
= q3
theo: He said no to HARROW. Just like that. No.
= r
theo: There's more. He signs off. Listen.
eli: If anybody ever plays this. I'm going somewhere with worse coffee and better people. I'll keep the desk open. Night.
note: He closed every show the same way. I'll keep the desk open.
@ theo
theo: The mark on the count. It IS him. He's been riding on top of it this whole time, trying to warn people. And I can see where from.
* Where? => f
= f
theo(smile): Freeport. There's an old relay on a mesa. {nm}, he's ALIVE.
~ log corrow, set know` };

S_.mesa_mug = { set: 'radio', t: `
note: A tin mug with a goose painted on it, badly. There's half an inch of coffee in the bottom. It hasn't dried.
theo: Is that his? How do you know it's his?
* I painted the goose. => a ~ +theo 1
* He's never washed a cup in his life. => a
= a
doc: Coffee's four days old. Five at the outside. I've known a lot of old coffee.
note: Four days. You have been carrying three years, and it was four days.` };
S_.mesa_tape = { set: 'radio', t: `
note: One tape sits apart from the others. The label says FOR THE SMALL FURIOUS ONE.
eli: Is it... right, it's going. This one's for one person. If you're not small and furious, turn it off, it'll be embarrassing for both of us.
eli: If you've found the mug, you've found me, near enough. I've had to shift. The Covenant are going house to house out here, and they aren't shooting people. They're collecting them. I don't know what for.
eli(sad): I know what happened to home. I want to tell you that to your face. I practise it. It doesn't get any shorter.
note: Behind him, a kettle starts to scream. He lets it.
eli: Don't come looking for me. ...You're going to come looking for me. Fine. Bring socks.
eli(warm): I've kept the desk open. Night.
@ auto
theo: He was HERE. He was standing right here.
* He's alive. => a ~ set hope, +theo 1
* What do they want with people? => b ~ set wary, +doc 1
* I'll kill every one of them that gets near him. => c ~ set vow, +cas 1
= a
note: You say it again, quieter, to hear what it sounds like. It has been a long time since it was the sort of thing you could say.
-> k
= b
doc(sad): There were boots by the pump house. Nine pairs, lined up neat. No blood. Nobody walks off across a desert without their boots, {nm}.
-> k
= c
cas: I'll hold your coat.
note: He's looking at you the way he looks at weather.
= k
theo: There's a whole shelf of these. They've all got dates on. This one's for next Tuesday. He's done them AHEAD. He's so organised!
note: His jacket is on the back of the chair. The elbow is patched with a bit of your old curtains.
* (Put it on.) => j ~ set jacket
* (Fold it, and put it in your pack.) => p
= j
note: The sleeves are too long. They always were.
-> z
= p
note: It weighs almost nothing. You keep checking it's there.
= z
cas: That's lovely. Now there's a lot of purple coming up the hill, so if we're blowing this mast, I'd like to be blowing it.` };

S_.dunes = { set: 'camp', t: `
@ wide
cas: Home, sweet home. Don't drink the water. Don't drink anything.
@ auto
? roark_hurt -> rk
-> h0
= rk
@ roark
roark: Four days. Theo's told me eleven times. I had to be carried in here, and he told me on the stretcher.
* We're close. I can feel it. => r1 ~ set hope
* Say it. Whatever you're thinking. => r2 ~ +roark 1
= r1
roark(sad): Yeah. You will feel it. It's got a feel, hope. Like putting your foot down for a stair.
-> h0
= r2
roark(sad): I'm thinking go and get him. I'm thinking go today. I'm thinking I'd have crawled there for four days, once.
roark: And I'm thinking you should eat something first. It's a rotten thing to have on an empty stomach.
= h0
@ auto
? sly -> s1
note: Harrow called this morning. He was very kind. He asked if you'd slept.
-> p
= s1
note: Harrow thinks you are still on Arcadia. Theo has been sending him rainfall reports.
= p
cas: If he's moved, he's gone out past the Bazaar. There's nowhere else with water. The man who runs the Bazaar is called Sands. Oldest rebel alive. He taught me to shoot.
theo: That's good, isn't it?
cas: I left with his truck. And his good rifle. And I left a note.
doc: What did the note say?
cas: "Sorry about the truck."
@ cas
cas: So. We can go in loud. Or I can walk in first with my hands up and see how angry he still is.
* You walk. I'll walk with you. => talk ~ set parley, +cas 3
* There's no time. We go in loud. => loud ~ set loud, -cas 2
= talk
cas: ...Nobody's ever offered to get shot at NEXT to me before. It's usually behind.
-> end
= loud
cas(hard): They're farmers with rifles, {nm}. I went to school with half of them. Fine. Loud.` };

S_.sands = { set: 'radio', t: `
sands: That's my coat.
cas: It's my coat. It was your truck.
sands: Where IS my truck?
cas: In a river.
sands: Good. It pulled to the left.
sands: And you're the brother's kid. You walk like him, only crosser. He said somebody might come. I said nobody ever does.
* Take me to him. => t
* He talked about me? => u
= u
sands: Every night at eleven. The whole planet knows you're scared of geese.
= t
sands: I will. Right after this. Purple in the sky, look. They always come at lunch.` };

S_.sands_loud = { set: 'radio', t: `
sands: Well. You've shot up my market, and my nephew, and a perfectly good melon stand.
cas(sad): Hello, sir.
sands: Casimir. That's my coat.
sands: You're the brother's kid. He said you might come. He told us not to shoot. I wish somebody had told you.
* I'm sorry. => a ~ +cas 1
* Where is he? => b
= a
sands: Say it to them, not to me. After.
= b
sands: Past the pumps at Deepwell. He's been good to us. Whatever's following you, don't let it follow you there.` };

S_.tithe_look = { set: 'radio', t: `
note: Up close, the light makes no sound at all. What you can hear is the cages, turning a little on their chains.
theo: {nm}, those cages are FULL. That's people. That's all people.
doc(sad): Thirty that I can see. Some of them are moving.
? sael_in -> sl
theo: The Covenant have got a word for it. They keep saying it on the radio. It comes out as "tithe".
-> q
= sl
sael(sad): The Tithe. I saw it pass over my home every spring. We were told it carried grain.
= q
* Eli could be up there. => a ~ set tithe_hope
* How many of them are on that ship? => b
* Nobody walks out of this fort. Not one of them. => c ~ set tithe_rage
= a
note: Nobody says he isn't. Nobody says anything, and you hear all of them not saying it.
cas: Then we'll be careful where we put things. Fort first. Then we go up, and we get everyone off, and THEN I ruin it.
-> z
= b
cas: All of them, I hope. I've carried enough up this hill for the fort AND for that. I'm not carrying it home again.
-> z
= c
doc: {nm}. Some of the little ones get whipped into it. I've patched the marks.
* Then they should have picked a side. => c1 ~ -doc 1, +cas 1, set hard
* ...I know. I know they do. => c2 ~ +doc 1
= c1
note: Doc looks at you a moment too long. Then he goes back to checking a bag he has already checked.
-> z
= c2
doc: I know you know. I'm only saying it so somebody has.
= z
cas: Two charges for the fort. West wall, then the tower house. After that it's straight up.` };

S_.in_husk1 = { set: 'radio', t: `
note: He's standing where somebody put him. He's looking at a place about a foot behind your head.
* We're marines. We're getting you out. => a
* What's your name? => b
* (Put your hand through the bars.) => c ~ +doc 1
= a
note: Nothing. You might be a light that has come on.
-> z
= b
note: His lips move. It takes you a moment to see that he isn't answering. He's counting. He gets to eleven, and starts again.
theo: That's the... {nm}, that's the length of it. That's the TONE.
-> z
= c
note: His hand is warm. It doesn't close. When you let go, it stays exactly where you left it.
= z
doc(sad): There's nothing wrong with his eyes. He's just stopped using them.` };
S_.in_husk2 = { set: 'radio', t: `
note: This one looks up. It's slow, like something being winched.
husk: Is it Tuesday?
* It's Friday. => a
* Who did this to you? => b
* Where do they take people? => c
= a
husk: Oh.
husk: Then it's not me.
husk: I'm Tuesday.
-> z
= b
husk: Nobody did anything. You just hear it. You hear it through the wall, and then after a while you don't.
-> z
= c
note: He lifts one arm and points down the block, at the far door. He does it politely, like a man giving directions.
husk: They sing first.
= z
note: Then his chin goes back down, and he's gone again.` };
S_.in_open = { set: 'radio', t: `
note: This cell is open, and its light is green. There's no bed roll. There's a neat stack of eleven ration tins, washed.
note: Somebody has scratched a line of little marks down the wall, one for each night, and then the words KEEP THE DESK OPEN.
theo: That's him. That's HIM! He was in here! And it's open, so he got out! He got OUT!
note: On the bench there's a pair of socks, rolled together. They're yours. You were nine.
* He got out. He's clever. => a ~ set hope
* Or somebody came for him. => b ~ set wary
* (Take the socks. Say nothing.) => c
= a
cas: Yeah.
cas: Clever family.
note: He says it a beat too late.
-> z
= b
doc: One thing at a time. One door at a time.
-> z
= c
note: Nobody mentions it. Cas finds something to look at on the ceiling.
= z
cas: There's a lock panel here. I could drop every bar on this floor.` };
S_.in_locks = { set: 'radio', t: `
note: The bars go down into the floor, all together, with a sound like a long breath.
note: Nobody comes out.
theo: Come on! It's open! You can... you can come out. Please? You can just walk out.
note: One man looks at the line on the floor where the bars used to be. He takes a small step back from it.
doc(sad): Leave them, Theo. They'll come when they can. Or when we come back this way.
note: Cas is laying rifles along the wall by the door. Six of them, and a sidearm, in a row, the way you'd lay a table.
* What are you doing? => a
* Good. => b ~ +cas 1
= a
cas: In case one of them wakes up angry.
cas: I would.
-> z
= b
cas: Somebody left one out for me, once.
= z
note: Far down the block, behind the last door, something has started to sing.` };
S_.in_door = { set: 'radio', t: `
note: The singing stops when you touch the door. The metal is warm. There's a line of yellow light along the bottom of it, and things are moving through the light, slowly, in time.
theo: I don't want to go in there.
doc: Nobody does. Stand behind me.
cas: Charges are set, all the way back to the lift. Whatever's in there, it isn't leaving.
cas: {nm}. You don't have to be the one who goes first.
* I do, though. => a
* Together. On three. => b ~ +theo 1, +doc 1, +cas 1
* If it's him, don't let me see. => c ~ +cas 2
= a
cas: Yeah. I know you do.
-> z
= b
doc: One.
theo(sad): Two.
-> z
= c
note: Cas doesn't answer. He moves half a step in front of you, and he doesn't make a joke.
= z
note: You put your shoulder to it.` };

S_.brother = { set: 'desk', who: { eli: [0.1, -1.2, Math.PI, {}], you: [-0.35, 0.75, Math.PI - 0.25, {}], cas: [-2.1, 1.5, 2.2, { idle: 'listen' }], sael: [1.35, 1.55, 3.6, { idle: 'listen', if: 'sael_in' }], theo: [-1.45, 0.55, 2.1, { if: '!sael_in' }] }, t: `
@ set
note: A room behind a pump house, floor to ceiling with other people's radios. A man stands with his back to you, headphones on, one hand on the dial.
eli: Door's open, Sands, it's always open, that's the whole...
note: He stops. He takes the headphones off slowly, as if they might be holding something up.
# turn eli
@ eli
eli: You got tall.
* You got old. => a
* I went to your funeral. => b
* (Hit him.) => c ~ set punch
* (Say nothing.) => d
= a
eli(smile): It's the water.
-> e
= b
eli(sad): Was it any good?
-> e
= c
note: It's a good punch. He sits down hard on the edge of the desk and starts laughing, and then it isn't laughing.
eli: Yeah. That's fair.
-> e
= d
eli(sad): I had a speech. Three years I've been working on it. It was really good.
= e
eli: I couldn't call. If I'd said my own name on the air, Harrow would have had a gunship here in an hour. So I said yours. Every night. I thought, if you're out there, you'll know.
eli: How much do you know about Corrow?
* I heard the recording. You said no. => r1 ~ +eli 2
* You built it for him. => r2 ~ -eli 1
= r1
eli(sad): I said no at the end. I said yes for two years before that.
-> f
= r2
eli(sad): I built a lamp, and he found out it was a bomb. I've gone over it every day. It never comes out different.
= f
eli: They're not weapons, and they're not gods. They're plumbing. Really old, really kind plumbing. Somebody made places for people to live, and then went away and left them on for us.
eli: When you start to shut one down, it calls for help. That's the count. It's called for help on every world they ever burned, and nobody knew what it was saying.
? sael_in -> sx
-> g
= sx
sael: I knew. I was told that it was singing.
eli: ...That's an Elite. Is he with you?
cas: We've got a dog as well.
= g
eli: Reach is at three. When it gets to zero, Harrow will do what he did last time. He'll open it before they can close it. Every ship in the sky comes down, and everyone under them burns.
* How do we stop both of them? => how
= how
eli: You close it properly. By hand, from the desk, with the keys. I know how. I've just never been let.
* Then come home with us. => h1 ~ +eli 2
* I'm not losing you twice. => h1 ~ +eli 3
* We need what you know. That's all. => h2 ~ -eli 1
= h1
eli(smile): ...I'd have to bring the good microphone.
-> i
= h2
eli: That's fair too.
= i
# snd boom
# shake 1
@ set
note: The lamp swings. Dust comes down off the beams. Outside there are engines, a lot of them, all at once.
cas: Black birds. No markings. That's Section Nine.
harrow: Good evening, Eli. You kept the desk open. I did hope you would.` };

S_.eve = { set: 'camp', t: `
@ wide
note: Reach again. The same corner, the same fire. Somebody has kept the tarp dry.
? roark_dead -> rd
eli: You're Roark. I talked you off Corrow. You never raised your voice.
roark: You're him. You told me to mind the power lines. Whole sky coming down, and there's this voice, and it's worried about my wing.
eli(smile): Did you?
roark(smile): I minded them. First order I ever followed.
-> cnt
= rd
eli(sad): I'm sorry about your sergeant. I talked him off Corrow. He never raised his voice, not once.
= cnt
@ theo
theo: It played at noon. One second. It's hardly a note any more.
eli: Every Exarch carries a key. How many have we got?
? keys>=3 -> many
theo: {keys}.
eli: It'll turn with that. It'll argue, but it'll turn.
-> plan
= many
theo(smile): {keys}.
eli: Then it'll turn like it's been waiting to.
= plan
doc: And Harrow?
eli: He'll already be down there.
cas: Good. I've got his tea things to give back.
@ wide
note: It's late. Nobody is going to sleep. {dog} goes round the circle and leans on each of you in turn, as if counting.
= sit
* [!sat_theo] (Sit with Theo.) => st ~ set sat_theo
* [!sat_doc] (Sit with Doc.) => sd ~ set sat_doc
* [!sat_cas] (Sit with Cas.) => sc ~ set sat_cas
* [!sat_eli] (Sit with Eli.) => se ~ set sat_eli
* [roark_hurt&!sat_roark] (Sit with Roark.) => sr ~ set sat_roark
* [sael_in&!sat_sael] (Sit with Sael.) => ss ~ set sat_sael
* Try to sleep. => fin
= st
@ theo
theo: I've been recording this. The fire. Cas snoring. You lot. In case I need to remember what it sounded like.
theo: Is that stupid?
* Keep recording. => st1 ~ +theo 2
* You won't need it. We'll all be here. => st1 ~ +theo 1
= st1
theo(smile): Say something, then. For the tape.
note: You can't think of anything. Theo says that's perfect.
-> sit
= sd
@ doc
doc: I did horses for eleven years. You can't tell a horse it'll be all right. So you just stand there, with your hand on it, and you're calm, and after a while it is too.
doc(warm): That's all I'm ever doing, {nm}. I thought you should know the trick.
~ +doc 1
-> sit
= sc
@ cas
? parley -> sc2
cas: I still think about the Bazaar. I expect you do too. I'd rather you did.
-> sc3
= sc2
cas: Sands sent me a letter. It says, "Keep the coat." That's all it says. I've read it nine times.
= sc3
cas: If I don't come up tomorrow, somebody has to tell the dog. He listens to you.
~ +cas 1
-> sit
= se
@ eli
eli: Mum still does the thing with the porch light?
* Every night. => se1
* I don't know. I haven't been home. => se2
= se1
eli(sad): Good. That's good.
-> se3
= se2
eli(sad): No. Me neither.
= se3
eli: When this is over I'm going to walk up that path and she's going to hit me so much harder than you did.
~ +eli 1
-> sit
= sr
@ roark
roark: I can't come down there with you. Three doctors have said so, and Doc, who offered to shoot me.
roark: So listen. When it gets loud, you count them. Then you count them again, because you'll want to be wrong. That's all I know. That's everything I've got, that.
~ +roark 1
-> sit
= ss
@ sael
sael: Among my people, on a last night, one says the thing one is ashamed of. I believed them for a very long time. It was comfortable.
* What made you stop? => ss1 ~ +sael 1
* You stopped. That counts. => ss1 ~ +sael 2
= ss1
sael: A child asked me what the song meant. And I looked it up.
-> sit
= fin
@ wide
note: You don't sleep. But for an hour or so, near the end, it's quiet, and everyone is there.` };

S_.quiet = { set: 'well', who: { you: [-0.3, 1.5, Math.PI, {}], eli: [-1.35, 0.6, 2.7, {}], harrow: [1.0, -1.35, 0.35, {}], cas: [1.9, 2.1, 3.6, { idle: 'aim', gun: 1 }], theo: [-2.7, 1.7, 2.5, {}], doc: [-3.6, 0.8, 2.3, {}], sael: [0.75, 2.3, 3.3, { idle: 'listen', if: 'sael_in' }] }, wide: [-5.2, 1.8, 6.6, -0.2, 1.9, -1.4, 50], t: `
@ set
# light 0.7
note: The Well under Reach is bigger than the one on Arcadia. It's slower, too. It sounds tired.
harrow: You made good time. Do mind the step.
note: He is alone. His men are gone. He has one hand resting on the console, quite gently, the way you'd stand with a horse.
@ harrow
harrow: Sixty-one ships up there tonight. I counted them in. One turn of this, and tomorrow there is no war on Reach.
@ auto
eli(hard): And no Reach.
harrow: The north goes. The relay, the Flats, the array. We've moved everyone we could reach. I've checked the sum a great many times, Eli. It never comes out different.
# tone 0.7
note: The count plays. It lasts about as long as a blink.
* There are still people in the north. => n1
* You burned my home. => n2
* What if you're right? => n3 ~ +harrow 1
= n1
harrow: Four thousand, one hundred. I know some of their names. I make myself learn them.
-> c
= n2
harrow: I did. And eleven other homes are still standing because of it. I have never once been thanked, and I have never once thought I should be.
-> c
= n3
harrow: I usually am. It's a terrible thing to be.
= c
@ eli
eli: {nm}. There are three ways this goes. I can close it. Properly. It sleeps, and nobody ever uses it again, not them and not him. The ships stay up there and we fight them the hard way.
eli: Or we do it his way.
? sael_in -> third
eli: Or. It's a voice. That's all it ever was. If somebody stayed on the desk and held the line open, every ship in that sky would hear what the Exarchs did, in their own words. They'd tear themselves in half.
eli: But whoever stays on the line doesn't get to put it down.
-> pick
= third
@ sael
sael: There is another. It is a voice. Let me speak through it. I will read them their own book, all of it, and they will know what was done in the name of a prayer.
eli: Whoever stays on that line doesn't get to put it down again.
sael: I was a reader. It would be a good last page.
= pick
@ set
note: Everyone is looking at you. The count is about to play again.
* Close it. We'll win the war ourselves. => close ~ set end_close
* Do it his way. End it tonight. => burn ~ set end_burn
* [sael_in] Let Sael speak. => speak ~ set end_speak, set sael_gone, +sael 3
* [!sael_in] Eli. Hold the line open. => speak2 ~ set end_speak, set eli_gone, +eli 3
= close
@ harrow
harrow: No. No, you mustn't. {nm}, listen to me, think about what you're...
@ auto
cas: Hand off the box, Major.
note: Harrow looks at the rifle, and then at his own hand, as though he'd forgotten it was his. He takes it away.
@ eli
eli: Okay. Okay. Gently. You've been very patient.
# light 0.25
@ set
note: He isn't talking to you. He turns the keys the way you'd put a child to bed. The rings slow. The note plays one last time, and it goes up instead of down.
# light 0.12
note: And then, for the first time in your life, you hear a quiet with nothing underneath it.
@ auto
theo: It's off. No. It's on. It's... it's asleep. The air's still on. Everything's still ON.
harrow(sad): Sixty-one ships.
* Then we'd better get started. => fin
= burn
@ eli
eli(sad): {nm}. Please.
@ harrow
harrow: Thank you. I'm so sorry. Thank you.
@ set
# light 3.2
# tone 2.5
# shake 3
note: You turn it together, you and him. It isn't even heavy.
note: Sixty-one ships come down over the north like slow stars. It takes eleven minutes. On the lift back up, nobody says a word.
@ auto
theo(sad): Visgrad's reporting snow. It's the wrong time of year for snow.
note: Nobody tells him.
-> fin
= speak
@ sael
sael: Go up, {nm}. You should see the sky. Somebody should.
# light 2
@ set
note: He steps into the light as if it were a doorway he had been shown long ago. In every ship over Reach, every speaker opens at once.
sael: Brothers. My name is Sael Orrun. I was your reader. I am going to read to you now. It is not long.
note: By the second line there is shouting. By the fourth, somebody up there opens fire, and it isn't at you.
harrow: ...I never thought of that. In all those years. I never once thought of just telling them.
-> fin
= speak2
@ eli
eli(smile): You know, I always wanted a bigger audience.
* I only just got you back. => sp1
* I'm sorry. => sp1
= sp1
eli(warm): I know. I know. Listen. Tell Mum about the coffee here. Tell her I was going to come up the path. And don't be scared of geese. They can tell.
# light 2
@ set
note: He sits down at the desk and pulls the good microphone toward him, and for a second he's sixteen, and you're nine, and you're both supposed to be asleep.
eli: This is the Night Desk. It's late, and some of you aren't going to like this one. I've got something here that belongs to you. I'm going to read it out.
note: By the second line there is shouting. By the fourth, somebody up there opens fire, and it isn't at you.
eli: Go on. I'll keep the desk open.
= fin
~ ending` };

S_.dawn = { set: 'camp', t: `
@ wide
note: Morning. The kettle's on. Somebody is burning toast.
? end_burn -> b
? end_speak -> s
eli: They're calling it a stalemate. The Exarchs have lost the one thing that made anybody listen to them. Half their captains have stopped answering.
cas: And Harrow?
doc: In a cell at Sword Base. He asked if he might have some tea. They gave him the machine kind.
theo: Listen.
note: You listen. There isn't anything.
theo(smile): I KNOW. Isn't it great?
-> w
= b
note: The sky is clean from one side to the other. There's a parade in Alexandria. You've been asked to stand on something.
doc(sad): I've stopped the list. There's no point to a list that long.
eli: He sent me a medal, {nm}. He sent me a MEDAL.
? eli>4 -> b2
note: Eli's bag is packed. He hasn't said where. He says he'll write, and you both know which of you taught the other to say that.
~ unset eli_in
-> w
= b2
eli: I'm staying. Not because you were right. Because you'll need somebody around who tells you that you weren't.
-> w
= s
note: Nobody slept. All night there were lights in the sky, and none of them were aimed at the ground.
? eli_gone -> se
theo: He's still reading. He's on the ninth page. There were only ever eight. I think he's started telling them about us.
cas(sad): I never said anything nice to him. I was building up to it.
eli: He knew. He thought it was hilarious.
-> w
= se
theo(sad): He's still on. He did the weather. He did a bit about geese.
doc: And there are four Covenant ships at the edge of the system, not shooting at anybody. They've asked us what a porch light is.
note: You sit by the radio until the sun is all the way up.
= w
? roark_dead -> w1
roark: Right. That's quite enough of that. I make it {nm}, and Theo, and Doc, and Cas, and a corporal with fleas. I did it twice. I hate how pleased I am.
-> w2
= w1
cas: So who's in charge now?
note: They all look at you. {dog} sits down on your foot.
doc(warm): Well. That's that settled.
= w2
* All right, Strays. On your feet. => z
* Five more minutes. => z5
= z5
cas(smile): And THAT is why we voted for you.
= z
@ wide
note: The road goes on past the gate. Somebody ought to go and see where.
~ xp 600, renown 80` };
// ================================================================ talking to them one at a time. Each of these happens once
TALE.talks = {
  roark: [['roark1', 'b_farm&!roark_dead'], ['roark2', 'b_relay&!roark_dead'], ['roark3', 'roark_hurt']],
  theo: [['theo1', 'b_farm'], ['theo2', 'b_relay'], ['theo3', 'b_docks'], ['theo4', 'eli_in']],
  doc: [['doc1', 'b_farm'], ['doc2', 'b_tea'], ['doc3', 'b_well']],
  cas: [['cas1', 'b_farm'], ['cas2', 'b_tea'], ['cas3', 'b_bazaar']],
  sael: [['sael1', 'sael_in'], ['sael2', 'b_key&sael_in'], ['sael3', 'b_well&sael_in']],
  eli: [['eli1', 'eli_in'], ['eli2', 'eli_in&b_eve']]
};
S_.roark1 = { set: 'camp', t: `
@ roark
roark: You've been looking at the scarf. Go on. Everybody asks. I've got a bet on you with Cas.
* What's with the scarf? => a
* I wasn't going to. => b ~ +roark 1
= b
roark: No? That's me down twenty credits.
note: He seems almost pleased about it.
-> end
= a
roark: Took it off a dead bishop. He wasn't dead at the time. We had a disagreement about it.
theo: You told me it was your nan's.
doc: He told me it was a tourniquet.
* So which is it? => c
* It suits you. => d
= c
roark: It's red, it's warm, and it's mine. Two of those are true.
-> end
= d
roark: It does not. I look like something that's been posted.` };
S_.roark2 = { set: 'camp', t: `
@ roark
roark: Sums. Eleven transports, seventy seats each. Call it seven hundred and seventy. How many do you think got off at the other end?
* How many? => a
* You don't have to do this. => b ~ +roark 1
= b
roark: I do, though. It comes out one way or the other. This way I get to pick the evening.
= a
roark(sad): Three hundred and ninety. I walked the rows. Then I walked them again, because I'm not good at sums, and I was very much hoping to be bad at that one.
roark: Three hundred and eighty empty seats. They'd left the reading lights on over them.
* Theo thinks it's a twitch, the counting. => c
* I'll count with you. => d ~ +roark 2
= c
roark(smile): Let him. He thinks the radios have birthdays.
-> end
= d
note: He looks at you as if you'd offered him money.
roark(sad): ...You take the odd hours. If you wake me to tell me you've done it, I'll kill you.` };
S_.roark3 = { set: 'camp', t: `
@ roark
roark: They've offered me a desk. In the city. It's got a window and a plant. There's a woman who comes round and waters the plant.
* You should take it. => a
* What did you say? => a ~ +roark 1
= a
roark: I said I'd have to ask my squad. She wrote that down. She thought it was sweet. So. I'm asking.
* We'd be lost without you. => b ~ +roark 2
* You'd be safe. You've done enough. => c ~ +roark 2
= b
roark(smile): You'd be lost with me. You'd just be lost and shouted at.
-> end
= c
note: He folds the end of the scarf over, and over again.
roark(sad): Safe. I tried safe once. I was robbing banks at the time, but it was very restful.
roark: When this is done. Then I'll go and kill their plant.` };
S_.theo1 = { set: 'camp', t: `
@ theo
theo: Do you want to hear something? I collect them. Sounds. That's rain on a tin roof. That's my mum's kettle. That's a door in Alexandria that goes "eeeh".
theo: I haven't got one for you. What did home sound like?
* The relay, humming. All night. => a ~ set snd_hum, +theo 1
* Geese. => b ~ set snd_geese, +theo 1
* My brother talking in the dark. => c ~ set snd_eli, +theo 2
= a
theo: Mains hum. Lovely. Fifty a second. I can MAKE you that.
-> z
= b
theo: Geese? Is that good or bad?
* Bad. => z
* Very bad. => z
= c
theo(sad): Oh. I can't make that one.
theo: I'll leave a space for it.
= z
note: He writes your name on a tape and puts it at the end of the row.` };
S_.theo2 = { set: 'camp', t: `
@ theo
theo: Can I ask you something and you won't tell Cas?
* Go on. => a
* Cas already knows. => b
= b
theo: Cas ALWAYS already knows. Fine.
= a
theo: How do you stop being scared? I keep waiting for it to stop. Everyone says it stops.
* It doesn't. You just get busy. => c ~ +theo 2
* Stay close to me. => d ~ +theo 1
* I'm not scared. => e
= c
theo(smile): That's so much better than what Roark said. Roark said "tie your boots".
-> end
= d
theo(warm): I do. I thought you'd noticed. I step on your heels.
-> end
= e
theo: Your hand's shaking. It's okay. I recorded it.` };
S_.theo3 = { set: 'camp', t: `
@ theo
theo: I worked out what makes the count drop. It's not days. It's grief.
* What? => a
= a
theo: Not REALLY grief. But when a lot of people switch their radios on at once, all at once, all shouting. It hears that. It counts it. I think it thinks we're all calling for the same thing.
theo: Which we are, I suppose.
* Can it hear us now? => b ~ +theo 1
* That's a horrible thought. => c
= b
theo(warm): I say good night to it. Just in case.
-> end
= c
theo: Is it? I thought it was nice. Somebody listening.` };
S_.theo4 = { set: 'camp', t: `
@ theo
theo(smile): I met ELI. I've been listening to him since I was twelve. Freeport's Night Desk, on a crystal set under the covers. I didn't know it was him! He read out a letter of mine once!
* What did it say? => a
* Did you tell him? => b
= a
theo: It said, "Dear Night Desk, what do you do when nobody answers." And he said, "Keep the desk open, kid."
-> z
= b
theo: No! God, no. I'm going to be extremely normal about it.
= z
note: Across the fire, Eli gives him a small salute. Theo drops his soldering iron.
~ +theo 1` };
S_.doc1 = { set: 'camp', t: `
@ doc
doc: You're favouring your left. Sit. No, properly.
note: He checks your shoulder with two fingers and no expression at all.
doc: My first week as a vet I was called out to a cow in a ditch. Two in the morning. I'd read about cows. This one had not read about me.
* What did you do? => a ~ +doc 1
* Is this about my shoulder? => b
= b
doc: Everything is about your shoulder. Hold still.
= a
doc(warm): I climbed into the ditch. It turns out that's most of medicine. The rest is just being cold and wet and not leaving.
note: Something in your shoulder goes click, and then it doesn't hurt.
doc: There. That's four hundred credits, or say thank you.
* Thank you. => end ~ +doc 1
* The cow didn't pay either. => c ~ +doc 1
= c
doc(smile): The cow sent a card.` };
S_.doc2 = { set: 'camp', t: `
@ doc
note: Doc is writing in a small black book. He doesn't hide it, but he doesn't turn it toward you either.
doc: You can ask.
* What's in the book? => a
* (Sit down and don't ask.) => b ~ +doc 2
= a
doc: Names. Everyone I couldn't fix, and what the weather was doing. I don't know why the weather. I started, and then it would have been rude to stop.
-> c
= b
note: You sit for a while. He finishes the line, blows on the ink, and closes it.
doc(warm): Most people ask. Thank you.
= c
doc: Did you drink the major's tea?
* Yes. => d
* No. => e
= d
doc: So did I. It was very good tea. I've been trying to work out why that bothers me.
-> end
= e
doc: No. Nor did {dog}. I took note of that.` };
S_.doc3 = { set: 'camp', t: `
@ doc
doc: Thirty thousand. I tried to work out how many books that would be.
* Don't. => a
* How many? => b
= b
doc: A hundred and forty-two. I'd need a shelf.
= a
doc(sad): He knows their names. Did you notice? He told you he makes himself learn them. I do that. That's MY thing. I didn't care for finding it on him.
* You're nothing like him. => c ~ +doc 2
* Maybe that's where it starts. => d ~ +doc 1
= c
doc: I'd like to be sure. If I ever start doing sums, {nm}, you're to hit me with something.
-> end
= d
doc: Yes. That's what I thought at four this morning.` };
S_.cas1 = { set: 'camp', t: `
@ cas
cas: If you've come to bond, I'm busy.
* You're sitting down. => a ~ +cas 1
* I came for the fire. => b ~ +cas 1
= a
cas: I'm sitting down BUSILY.
-> c
= b
cas: Then sit on that side. You're in my light.
= c
cas: You should know. I'm from Freeport. My lot were shooting at your lot before the Covenant ever turned up. Some of them still are. Roark knows. The rest pretend they don't.
* Why switch sides? => d
* I don't care where you're from. => e ~ +cas 1
= d
cas: I didn't switch. The sides moved. I was standing still and I'm a transfer now.
-> end
= e
cas(smile): You should. It's much nicer than here.` };
S_.cas2 = { set: 'camp', t: `
@ cas
cas: That major. He never once looked at my rifle.
* So? => a
* Maybe he trusts you. => b
= b
cas: Nobody trusts me. I've put work into it.
= a
cas: Everyone looks at the rifle. Generals look at the rifle. If you don't look, it's because you've already decided it isn't your problem. I've only ever met two people like that. The other one's got a street named after him on Freeport, and everyone crosses the road.
* Keep an eye on him. => c ~ +cas 1
* You're reading a lot into tea. => d
= c
cas(smile): I've had one on him since he sat down. That's what I'm for.
-> end
= d
cas: I read a lot into everything, {nm}. It's why I'm still sitting here.` };
S_.cas3 = { set: 'camp', t: `
@ cas
? parley -> p
cas: Fourteen. That's how many I knew. I went and looked, after.
* I made that call. Not you. => l1 ~ +cas 2
* We needed to get through. => l2 ~ -cas 1
= l1
cas(sad): You did. And you came and sat here. That's... all right. That's something.
-> end
= l2
cas(hard): Yeah. That's what it says on all of them.
-> end
= p
cas: He kept my chair. Sands. Three years, same table, my chair, nobody allowed to sit in it. He said the leg was broken. The leg's not broken.
* You could go back. => p1 ~ +cas 1
* You've got a chair here too. => p2 ~ +cas 2
= p1
cas: I could. That's the thing. I didn't know I could.
-> end
= p2
cas: It's a car seat, {nm}. It smells of dog.
note: He doesn't get up, though.` };
S_.sael1 = { set: 'camp', t: `
@ sael
sael: Your medic has given me a blanket. It has a bear on it. Is this an insult?
* It's the only spare one. => a ~ +sael 1
* It's a great honour. => b ~ +sael 1
= a
sael: Then he has given me the last of something. I will take care of it.
-> c
= b
sael: I suspected so. I bowed. He bowed back.
= c
sael: Cas has not decided whether to shoot me. He tells me each morning. I find it restful. On our ships nobody tells you.
* He won't. => d
* He might. => d
= d
sael: He has started saving me a seat. I have not told him I noticed.` };
S_.sael2 = { set: 'camp', t: `
@ sael
sael: You carry one of the five. May I tell you what it says? The true words, under the prayer?
* Tell me. => a ~ +sael 1
* I'm not sure I want to know. => b
= b
sael: That is the correct answer. I will tell you anyway.
= a
sael: "Left here for those who come after. It is warm. It is running. Be kind to it."
sael: That is all. The rest is instructions for repair. We made a god out of a note left on a kitchen table.
* That might be the best god there is. => c ~ +sael 2
* Who left it? => d
= c
sael: ...I had not considered it from that side.
-> end
= d
sael: They did not sign it. I think that is the part I love.` };
S_.sael3 = { set: 'camp', t: `
@ sael
sael: At the bottom of the hole I watched your faces. When you learned who had done it. I know that face. I wore it in the archive.
* What did you do, after? => a
* Does it go away? => b
= a
sael: I finished the page. Then I walked out and told the first person I met. He was a guard. It was not well planned.
-> c
= b
sael: No. But you become a person who has had it. There are worse people to be.
= c
sael: You have not asked me if I hate you. For the nineteen ships.
* Do you? => d ~ +sael 1
* Do you want me to? => d
= d
sael: My brother was on the sixth. He was unkind and he sang badly. I miss him every day. No, {nm}. I do not hate you. I am very tired of the sum.` };
S_.eli1 = { set: 'camp', t: `
@ eli
eli: So. Three years. Give me the headlines.
* I joined the Marines. => a
* I got shot at. A lot. => a
* You start. => b
= b
eli: I learned to cook lizard. Your turn.
= a
eli(sad): I know. I heard your number come up on the Aszod roster and I had to go and stand outside.
eli: You were meant to be a boring person, {nm}. I had it all planned. You were going to fix boats.
* Was that your plan or Mum's? => c ~ +eli 1
* I'd have been terrible at boats. => d ~ +eli 1
= c
eli(smile): Mum wanted dentist.
-> end
= d
eli(smile): You'd have been so bad at boats.` };
S_.eli2 = { set: 'camp', t: `
@ eli
eli: You did the thing, you know. Down there. Everyone was looking at you and you just stood there and thought about it. I was so proud I nearly threw up.
* I learned that from you. => a ~ +eli 1
* I had no idea what I was doing. => b ~ +eli 1
= a
eli(smile): You did NOT. I'd have panicked and made a joke.
-> end
= b
eli(smile): No, nobody does. That's the big secret. Don't put it on the radio.` };
// ================================================================ what they say when there is nothing much to say
TALE.idle = {
  roark: [['', 'Four, five, and a corporal with fleas. Fine. Good.'], ['', 'Eat something. You look like a coat on a hook.'], ['', 'If you can hear Theo, he\u2019s alive. If you can\u2019t, enjoy it for a second, then go and look.'], ['roark_hurt', 'Stop hovering. I\u2019ve got a perfectly good leg. Somewhere.'], ['b_tea', 'I don\u2019t mind an officer who shouts. It\u2019s the ones who bring biscuits.'], ['', 'Laces. I\u2019m not writing to anybody about laces.']],
  theo: [['', 'Mind the capacitor.'], ['', 'I\u2019ve got forty hours of rain now. Want to borrow some?'], ['b_relay', 'I named the big radio Gerald. Don\u2019t tell him I have a favourite.'], ['b_docks', 'It played again this morning. I said good morning back.'], ['snd_hum', 'I made you your hum. It\u2019s the third dial. Put it on if you can\u2019t sleep.'], ['', 'Do we have any more coffee? No? Then I\u2019m going to need you to talk to me.']],
  doc: [['', 'Drink some water. No, more than that.'], ['', '{dog} has worms. He\u2019s being very brave about it.'], ['b_tea', 'Still thinking about that tea.'], ['', 'Horses sleep standing up, you know. So does Cas.'], ['roark_dead', 'I keep pouring five cups.']],
  cas: [['', 'I\u2019m not asleep. I\u2019m listening to you walk badly.'], ['', 'You owe me a coffee. I\u2019ve decided.'], ['sael_in', 'The big fellow snores. In two notes. It\u2019s almost a tune.'], ['parley', 'Sands sent dates. The fruit. Take one before Theo finds them.'], ['', 'I could hit that weathercock from here. I\u2019m choosing not to.']],
  sael: [['', 'Your dog has forgiven my people. He did it all at once. I am studying his method.'], ['', 'I have learned a card game. I have lost a boot.'], ['', 'It is a good fire.']],
  eli: [['', 'This coffee is a war crime.'], ['', 'Theo keeps staring at me. Is he all right?'], ['', 'I keep reaching for a microphone. What do people do with their hands?']]
};
TALE.banter = [
  ['!roark_dead', ['theo', 'What\u2019s the worst thing you\u2019ve ever eaten?'], ['roark', 'Your chilli. I\u2019ve been shot, and I\u2019d take that again first.'], ['cas', 'His chilli.'], ['doc', 'I was going to say an eel, but yes.']],
  ['', ['cas', 'Theo. If you hum that once more.'], ['theo', 'I wasn\u2019t humming.'], ['cas', 'Then what was it?'], ['theo', '...Nobody move.']],
  ['', ['doc', 'Who gave {dog} a whole ration bar?'], ['theo', 'He said he hadn\u2019t eaten.'], ['doc', 'He SAID?']],
  ['b_farm&!roark_dead', ['roark', 'Boots, Theo.'], ['theo', 'They\u2019re on.'], ['roark', 'The right feet.']],
  ['b_tea', ['theo', 'He was nice, though. The major.'], ['cas', 'So\u2019s a cat. Ask a mouse.']],
  ['sael_in', ['sael', 'What is a "knock-knock"?'], ['doc', 'Oh, no.'], ['theo', 'Okay. So. Knock, knock.'], ['sael', 'The tent has no door.']],
  ['sael_in', ['cas', 'Today I\u2019ve decided not to shoot you.'], ['sael', 'I am glad. I have washed the cups.']],
  ['roark_dead', ['theo', 'It\u2019s the hour. Somebody should count.'], ['cas', 'Four. And a dog.'], ['doc', 'Four, and a dog.']],
  ['roark_hurt', ['theo', 'Does it hurt?'], ['roark', 'Only when you ask.'], ['theo', '...Does it hurt now?']],
  ['eli_in', ['theo', 'So when you do the fade at the end...'], ['eli', 'I just turn the knob, mate.'], ['theo', 'You just turn the KNOB.']],
  ['eli_in&!roark_dead&!roark_hurt|eli_in', ['eli', 'Is it always this loud?'], ['cas', 'This is quiet.'], ['doc', 'This is very quiet.']],
  ['b_docks', ['doc', 'One of the children from the pier sent a drawing.'], ['cas', 'Is that meant to be me?'], ['doc', 'That\u2019s the dog, Cas.']],
  ['', ['theo', 'If you could hear any sound right now, what would it be?'], ['cas', 'Less.']],
  ['b_well', ['doc', 'Do you think it knows we\u2019re up here?'], ['theo', 'I wave, sometimes.']]
];
TALE.cards = {
  open: ['Sit. Lose. It builds character.', 'I shuffle, you suffer.', 'House rules: I\u2019m the house.'], deal: ['Don\u2019t make that face. I can read that face.', 'Interesting. For me.', 'Take your time. Take someone else\u2019s.', 'Doc won\u2019t play me any more. Ask him why.'],
  win: ['Thank you for your contribution.', 'You blinked. You always blink.', 'It\u2019s not luck. It\u2019s that you\u2019re bad.'], lose: ['...Huh. Do that again, I wasn\u2019t watching.', 'I let you have that.', 'Beginner\u2019s luck. For the third time.'], tie: ['Nobody\u2019s happy. My favourite.', 'We\u2019ll call that a truce.']
};
TALE.board = ['A plank wall, hung with tags. Somebody has nailed up three photographs and a candle stub. The candle is always lit, and nobody admits to lighting it.', 'Hargreave, P. "Could sleep anywhere."', 'Mbeki, J. "Owed everyone money. Paid most of it."', 'Two brothers called Lind, on one nail.', 'Costa, R. "Sang. Couldn\u2019t."', 'One tag is blank. Doc says that one is for whoever comes next, so that they know there\u2019s room.'];
// ================================================================ recordings you find along the way
TALE.logs = {
  farm: { n: 'The farmhouse tape', t: 'tape: Testing. Is it... the light\u2019s on. Hello! This is Pim, and I am seven, and this is the news.\ntape: The cow had a calf. It is brown. Dad says the soldiers are coming to keep us safe. The end.\nnote: There\u2019s a noise at the end of the tape. Eleven seconds of it.\nnote: Forty names were on the farm\u2019s list. Pim\u2019s was on the one from the shelter, two miles down the road. Doc checked. Twice.' },
  relay: { n: 'Visgrad, last shift', t: 'tape: Visgrad log, 02:10. All quiet. I\u2019ve got the tone again on forty. It\u2019s eleven seconds. I\u2019ve told Section Nine and they\u2019ve said thank you.\ntape: 02:40. I\u2019ve told them again. They\u2019ve said thank you again.\ntape: 03:05. There are lights over the ridge. I\u2019m going to leave the logs running. If you\u2019re listening to this, please, somebody, say something other than thank you.' },
  court: { n: 'A prayer, mistranslated', t: 'tape: And the readers said, the heart of the world is a lamp, and it must be put out so that the way may be lit.\nnote: Under the voice, somebody has whispered a correction.\ntape: Not lamp. Hearth. The word is hearth.' },
  pier: { n: 'Message left on a pier', t: 'tape: Hi, it\u2019s me. They say there\u2019s two boats and there\u2019s a lot of us, so. I\u2019ve put the little one on somebody\u2019s shoulders so she can see.\ntape: There\u2019s a man at the gate in a red scarf. He keeps counting us. Every time he gets to the end he smiles and starts again.\ntape: I think we\u2019re going to be all right.' },
  dig: { n: 'What the reader wrote', t: 'tape: Day nine at the bottom. It does not feel like a god. It feels like a house where somebody has gone out for a moment.\ntape: Day ten. I have begun wiping my feet.\ntape: Day eleven. They have asked me to help them turn it off. I have said that I am unwell.' },
  tithe: { n: 'The Tithe: a wall that talks', t: 'note: No voice at first. Just breathing, and a hum you feel in your teeth.\neli: I don\u2019t know if this is on. I made it out of a food tray and a bad idea.\neli: They don\u2019t ask us anything. That\u2019s what I keep coming back to. You\u2019d think they\u2019d want to know something.\neli: The fellow next door thinks it\u2019s Tuesday. I\u2019ve stopped correcting him.\neli: If this gets out and I don\u2019t... play the ones on the shelf. In order. Don\u2019t skip ahead, you always skip ahead.' },
  mesa: { n: 'The Mesa: a rehearsal', t: 'eli: So. Home. Right. The thing about home is... no.\neli: Hello! You look tall. No. You WON\u2019T look tall.\neli: I had my hand on the switch. That\u2019s the start of it. I had my hand on it, and I thought about you, and I was so glad you were on the boat.\nnote: A long time goes by with only the tape in it.\neli: ...I\u2019ll do it again tomorrow.' },
  corrow: { n: 'Corrow, 4:11', t: 'eli: Major, there are still thirty thousand people up there.\nharrow: And nineteen ships above them, Eli. Open it all the way.\neli: No.\nharrow: Then step away from the desk, son.' },
  geese: { n: 'Night Desk: geese', t: 'desk: So we\u2019re at the lake, and somebody, I won\u2019t say who, has a sandwich. And there\u2019s one goose. ONE. And I look round and there\u2019s a very small person running flat out, no sandwich, no shoes, screaming "it KNOWS".\ndesk: Anyway. If you\u2019re out there. It didn\u2019t know. It was just a goose. Keep going.' },
  harrow: { n: 'Harrow, for nobody', t: 'harrow: Private note. Not for the file. The boy asked me today whether I sleep.\nharrow: I said yes. I do. That\u2019s the thing I would like somebody to be told, one day. I sleep perfectly well.\nharrow: I should have liked to be a person who didn\u2019t.' }
};
// ================================================================ the Night Desk: a voice on the radio that knows how your war is going
const nHot = () => { try { return rFights().map(id => RAB[id].n); } catch (e) { return []; } }, nShare = () => { try { return rTotals().share; } catch (e) { return 0.5; } }, nLost = () => { try { return reachState().areas.filter(a => a.own === 'X').map(a => RAB[a.id].n); } catch (e) { return []; } }, nMine = () => { try { return reachState().areas.filter(a => a.own === 'U').map(a => RAB[a.id].n); } catch (e) { return []; } };
TALE.desk = [
  ['', 'open', () => 'This is the Night Desk. It\u2019s late. It\u2019s day ' + clockDay() + ', if anyone\u2019s still counting, and if you\u2019re awake then so am I.'], ['', 'open', 'Night Desk. If you can hear this, you\u2019ve got a radio, you\u2019ve got a battery, and you\u2019ve got ears. That\u2019s three things. Some people had a worse day than you.'], ['', 'open', 'Evening, all. This is the Night Desk, coming to you from somewhere with a very bad smell.'],
  ['', 'war', () => { const h = nHot(), s = nShare(); return h.length ? 'There\u2019s fighting at ' + h.join(' and ') + ' tonight. If you live there, don\u2019t. If you\u2019re stuck there, find a cellar, and take your neighbour.' : s > 0.6 ? 'Some good news, which I\u2019m told is allowed. They\u2019re pulling back. I\u2019ve seen the maps. Somebody out there is doing something right.' : s < 0.4 ? 'I won\u2019t dress it up. It\u2019s going badly. But it was going badly yesterday too, and here you are.' : 'It\u2019s quiet on the lines. Quiet\u2019s good. Quiet\u2019s when you mend your socks.'; }],
  ['', 'war', () => { const l = nLost(); return l.length ? 'We lost ' + l[l.length - 1] + '. I\u2019m going to say it again slowly, because somebody should. ' + l[l.length - 1] + '.' : 'No lights in the sky tonight that shouldn\u2019t be there. I checked. I\u2019ve got a chair on the roof.'; }],
  ['', 'road', () => { const m = nMine(); return m.length ? 'If you\u2019re on the road, the gates are open at ' + m[clockDay() % m.length] + '. They\u2019ve got soup. I\u2019m not saying it\u2019s good soup.' : 'If you\u2019re on the road, stay off it.'; }], ['', 'road', 'For the lady who wrote in: yes, you can eat the blue ones. No, not the ones with the stripe.'], ['', 'road', 'Here\u2019s a tip. If the birds stop, you stop. If the birds start again, count ten, and then you can start again too.'],
  ['!know', 'close', 'That\u2019s the lot. Somebody I used to share a room with is out there somewhere. If that\u2019s you: I\u2019ll keep the desk open. Night.'], ['know&!eli_in', 'close', 'That\u2019s the lot. Funny thing, my ears have been burning. If you\u2019re coming, bring coffee. I\u2019ll keep the desk open. Night.'], ['eli_in', 'close', 'That\u2019s the lot. This was recorded earlier, because my little sibling is making me go to bed. Desk\u2019s open. Night.'], ['eli_gone', 'close', 'That\u2019s the lot. It\u2019s a funny sort of studio, this. No walls. You can hear everybody. I can hear you, you know. Go to sleep. I\u2019ll keep the desk open.']
];
// ================================================================ things the script can make happen
TALE.act = {
  turn: ([k], SC) => { const w = SC.actors[k]; if (!w) return; const a0 = w.m.g.rotation.y, a1 = w.faceA = a0 + Math.PI + 0.15, t0 = performance.now(), f = now => { const u = clamp((now - t0) / 1100, 0, 1), e = u * u * (3 - 2 * u); w.m.g.rotation.y = a0 + (a1 - a0) * e; if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); },
  shake: ([n], SC) => { SC.shk = +n || 1; }
};
TALE.fx = {
  ending: () => {
    const f = s => { const C = s.areas.filter(a => a.own === 'C');
      if (tHas('end_close')) { for (const a of C) a.g = Math.round(a.g * 0.6); for (const b of s.bands) if (b.ex && !b.dead) b.troops = Math.round(b.troops * 0.5); }
      if (tHas('end_burn')) { for (const a of s.areas) { if (['relay', 'flats', 'highpoint', 'lz'].includes(a.id)) { a.own = 'X'; a.g = 0; } else if (a.own === 'C') { a.own = ''; a.g = 0; } } for (const b of s.bands) if (b.f === 'C') { b.troops = 0; b.to = null; b.down = 9999; if (b.ex) b.dead = 1; } }
      if (tHas('end_speak')) { for (const a of C) a.g = Math.round(a.g * 0.4); for (const b of s.bands) if (b.f === 'C') b.troops = Math.round(b.troops * 0.35); } };
    try { if (camp.planet === 'reach' && camp.reach) f(camp.reach); else worldIn('reach', f); } catch (e) { oops(e); }
    camp.cr += tHas('end_burn') ? 6000 : 3000; camp.xp += 800; addRenown(tHas('end_burn') ? 40 : 120); T_.st().f.end = 1; if (typeof warNews === 'function') warNews(tHas('end_burn') ? 'Sixty-one Covenant ships have fallen over Reach. The north is gone.' : tHas('end_speak') ? 'The Covenant fleet over Reach is firing on itself.' : 'The Exarchs have lost the Writ. Their captains have stopped answering.', true);
  }
};
// ================================================================ the missions. R is this run; every step is one line on the screen
// kinds: kill, go, use (hold X), hold (stand in the ring), wait, pick (two rings, time for one), task (its own test)
const F_ = TALE.fights;
F_.farm = { win: 'HARMONY FARMS HELD', fx: 'set dog, xp 150, cr 200', msg: 'The Strays are back at base, with a dog and a problem.', go(SM, R) {
  const hs = SM.spot(12, 10, 2), bn = SM.spot(26, -26, 2.4); SM.foe(5, 28, 22); SM.foe(4, 34, -12); SM.foe(4, 54, 4); SM.prop('radio', hs[0], hs[1], -1.2, { r: 0.7 }); SM.prop('cart', bn[0], bn[1], 0.6, { r: 1.2 }); const d = SM.dog(bn[0] - 1.9, bn[1] + 1.1); d.stay = true; d.act = 'lie'; SM.tape('farm', hs[0] + 3, hs[1] + 5);
  return [
    { k: 'kill', n: 1, o: 'Clear the raiders off the farm', say: [[1, 'roark', 'Raiders. A dozen, give or take. They don\u2019t want the farm. They just don\u2019t want anybody else to have one.'], [7, 'cas', 'Two tall ones by the road. The rest are short and nervous.'], [15, 'theo', 'There\u2019s a radio still on in the yard. I can hear it from here. Why can I hear it from here?'], [30, 'doc', 'Somebody left their washing out.']] },
    { k: 'use', o: 'Find out what that sound is', at: () => [hs[0] - 1.3, hs[1]], m: 'The radio', l: 'switch it off', s: 1.8, say: [[1, 'theo', 'The radio. In the yard. Please, somebody, it\u2019s doing something horrible.']] },
    { k: 'wait', o: 'Every radio at once', s: 11.6, on: () => T_.tone(11), say: [[1.5, 'theo', 'It won\u2019t switch off.'], [5, 'theo', 'It isn\u2019t the radio. It\u2019s ALL of them.']], off: () => SM.ask('farm_ask') },
    { k: 'use', o: 'Something is moving by the cart', at: () => [bn[0] - 2.6, bn[1] + 1.9], m: 'The cart', l: 'hold out your hand', s: 2.2, say: [[1, 'doc', 'Easy. That\u2019s not a Grunt. Grunts don\u2019t whimper like that.'], [6, 'cas', 'They do, though.']] },
    { k: 'wait', o: 'Easy, now', s: 5, on: () => { d.act = 'pet'; }, say: [[0.4, 'doc', 'There we are. Look at that. One ear\u2019s given up on him.']], off: () => { d.stay = false; d.act = ''; } },
    { k: 'kill', o: 'Hold the farmyard', on: () => { SM.drop(6); SM.pool(7); }, say: [[0.5, 'cas', 'Company. Purple company.'], [6, 'roark', 'Backs to the house! Nobody runs, you\u2019ll only make me run!']], off: () => { SM.say('roark', 'That\u2019s it. Pack it up. And somebody carry that dog, he\u2019s had a morning.', 0.6); SM.say('cas', 'He\u2019s walking fine.', 1); SM.say('roark', 'Then he\u2019s fitter than the rest of us. He\u2019s enlisted. God help him.', 1.4); } }]; } };
F_.relay = { win: 'THE LOGS ARE OURS', fx: 'xp 180, cr 250', msg: 'You have a year of signals and a long night of listening ahead.', go(SM, R) {
  const a = SM.spot(16, -28, 1.6), b = SM.spot(34, 26, 1.6), c = SM.spot(56, -4, 1.6), g = SM.spot(72, -30, 2), z = SM.spot(-14, 0, 5); SM.foe(4, 14, -12); SM.foe(5, 38, 8); SM.foe(4, 58, 18); SM.foe(4, 72, -16); for (const q of [a, b, c]) SM.prop('desk', q[0], q[1], -Math.PI / 2, { r: 1 }); const cg = SM.prop('cage', g[0], g[1], 0, { r: 1.5, h: 2.6 }), s = SM.person('sael', g[0], g[1], -Math.PI / 2, { idle: 'listen' }); SM.tape('relay', a[0] + 4, a[1] + 4);
  const desk = (q, n, say, o) => Object.assign({ k: 'use', o: 'Pull the logs (' + n + ' of 3)', at: () => [q[0] - 1.5, q[1]], m: 'Log desk', l: 'pull the log', s: 2.6, say }, o);
  return [desk(a, 1, [[1, 'roark', 'Three desks, three logs. In, out, nobody the wiser. I used to do this for a living. The pay was better.'], [8, 'theo', 'Nearest one first. I\u2019ll talk you through it. It\u2019s just the big button.']]), desk(b, 2, [[0.5, 'theo', 'Got it. That\u2019s January to April. It\u2019s mostly weather.'], [5, 'cas', 'They\u2019ve noticed the weather\u2019s gone.']]),
    desk(c, 3, [[0.5, 'roark', 'That\u2019s torn it. Ridge. Lots of ridge. Keep moving.'], [9, 'theo', 'Last one! It\u2019s the good one! It\u2019s got the TONE in it!']], { on: () => { SM.pool(12); SM.drop(5); } }),
    { k: 'use', o: 'Somebody is in that cage', at: () => [g[0] - 2.4, g[1]], m: 'The cage', l: 'look closer', s: 1.2, off: () => SM.ask('cage', () => { if (!tHas('sael_left')) { cg.userData.wall.visible = false; s.x = g[0] - 1.9; s.y = 0; s.to = [z[0] + 2, z[1] + 2]; s.spd = 4.6; } }) },
    { k: 'hold', o: 'Hold until the Pelican is down', at: () => z, r: 9, m: 'Landing zone', s: 34, on: () => SM.pool(13), say: [[1, 'roark', 'Bird\u2019s two minutes out. Back to the road. All of you. I\u2019m counting, and I\u2019m in no mood to come up short.'], [14, 'doc', 'Is it me, or is it getting shorter? The sound?'], [22, 'theo', 'Ten. It was ten that time.']] }]; } };
F_.column = { win: 'THE FIRST KEY', fx: 'set key1, xp 260, cr 300', msg: 'The key is in your pack. It is still warm.', done: (T, R) => { if (R.f.ex) try { exFall(R.f.ex); } catch (e) { oops(e); } }, go(SM, R) {
  const id = T_.exAlive(), pos = R.f.pos = [46, 0]; R.f.ex = id; const ex = SM.exarch(id || 'quor', 50, 0), nm = id ? ex.def.name : 'the Exarch\u2019s herald'; SM.foe(6, 36, 16); SM.foe(6, 36, -16); SM.foe(4, 62, 14); SM.foe(4, 62, -14); SM.anim(() => { const s = ex.soldiers[0]; if (s && !s.dead) { R.f.pos = [s.x, s.z]; } else R.f.down = 1; }); const z = SM.spot(-24, 0, 4); SM.tape('court', 30, 34);
  return [
    { k: 'task', o: 'Bring down ' + nm, tick: () => !!R.f.down, say: [[1, 'cas', 'That\u2019s a lot of gold for a walk.'], [6, 'roark', 'Guards first. Then everybody on the big gold idiot. His shield comes back if you give him a minute, so don\u2019t be generous.'], [20, 'theo', 'The count just stuttered. I think it knows he\u2019s here.']] },
    { k: 'use', o: 'Take the key', at: () => SM.spot(R.f.pos[0], R.f.pos[1], 0.5), m: 'The key', l: 'take the key', s: 1.8, say: [[0.6, 'doc', 'Don\u2019t touch it with your bare... well. All right.']] },
    { k: 'hold', o: 'Get it back to the trucks', at: () => z, r: 9, m: 'The trucks', s: 18, on: () => { T_.tone(7); SM.pool(12); SM.drop(5); }, say: [[1, 'theo', 'Seven! It was nine and now it\u2019s SEVEN!'], [6, 'roark', 'Then we\u2019ve hurt somebody\u2019s feelings. Lovely. Run.']] }]; } };
F_.docks = { u: 14, win: 'SALTMARSH DOCKS', fx: 'xp 300, cr 300', msg: 'Go back to the Strays.', go(SM, R) {
  const gt = SM.spot(16, 0, 1.4), p1 = SM.spot(-62, -24, 7), p2 = SM.spot(-60, 24, 7), S1 = SM.pelican(p1[0], p1[1]), S2 = SM.pelican(p2[0], p2[1]), cl = [p2[0] + 9.5, p2[1]], ro = R.f.ro = SM.hero('s_roark', gt[0] - 1, gt[1], { name: 'Roark', hp: 420 }); SM.foe(5, 60, 18); SM.foe(5, 62, -20); let nx = 0, n = 0, gone = 0; SM.tape('pier', p1[0] + 16, p1[1] + 4); const E = p => explode(p[0], p[1], 9, 0xffa040);
  for (const x of [-3, 0, 3]) SM.prop('crate', gt[0] + 2, gt[1] + x * 1.1, 0.2 * x, { r: 0.6 }); SM.anim((dt, t) => { const s = ro.soldiers[0]; if (s && !s.dead && !R.f.over) { s.hp = Math.max(s.hp, 200); } if (R.f.stop || (nx -= dt) > 0 || R.folk.filter(w => !w.gone).length > 7) return; nx = 2.6; const q = n++ % 2 ? p1 : p2, w = SM.person('civ' + n % 4, -14 - Math.random() * 6, q[1] * 0.4 + Math.random() * 8 - 4, -1.57, {}); w.spd = 3.4 + Math.random(); w.to = [q[0] + 9, q[1] + Math.random() - 0.5]; w.way = [[q[0] + 3.5, q[1]]]; w.end = v => { v.gone = true; gone++; v.m.g.visible = false; }; });
  return [
    { k: 'hold', o: 'Hold the pier gate while they board', at: () => [gt[0], gt[1]], r: 15, m: 'The gate', s: 55, on: () => SM.pool(24), say: [[1, 'roark', 'Four hundred people behind us. Two boats. Nobody gets down this road. I don\u2019t care if they\u2019ve got a note.'], [12, 'doc', 'They\u2019re moving. Slowly. There\u2019s a woman back there carrying a goose.'], [24, 'cas', 'Do NOT let {nm} near the goose.'], [38, 'theo', 'First transport\u2019s nearly full! Second one\u2019s got room!']] },
    { k: 'hold', o: 'Hold on. The second one is still loading', at: () => [gt[0], gt[1]], r: 15, m: 'The gate', s: 34, on: () => { SM.pool(18); SM.drop(6); SM.fly(S1); }, say: [[1, 'theo', 'First one\u2019s away! She\u2019s away!'], [10, 'roark', 'That\u2019s one. Same again. Don\u2019t anybody cheer, it\u2019s unlucky.'], [20, 'theo', 'Sarge, Command\u2019s calling. It\u2019s the major.']], off: () => { R.f.stop = 1; SM.ask('docks_call'); } },
    { k: 'pick', o: 'You will not make it to both', t: 40, s: 2, a: { at: () => { const s = ro.soldiers[0]; return s && !s.dead ? [s.x, s.z] : gt; }, m: 'Roark', l: 'get him out of there', c: 0xe8c26a }, b: { at: () => cl, m: 'The clamps', l: 'pull the clamps', c: 0x7fd8ff }, on: () => SM.pool(16), say: [[1, 'roark', 'Go ON, {nm}! That\u2019s an order. I know I don\u2019t give many. Enjoy it!'], [12, 'doc', 'There are sixty people on that thing!'], [24, 'roark', 'Forty-one. Forty-two. Keep them moving. Forty-three.']] },
    { k: 'wait', o: () => '', s: 9, on: () => { const k = R.f.pick, s = ro.soldiers[0]; R.f.over = 1; if (k === 'a') { T_.fx('set roark_hurt, set boat_lost'); E(p2); timers.push({ t: 0.7, fn: () => E([p2[0] + 4, p2[1] - 3]) }); S2.visible = false; SM.say('roark', 'What are you DOING? Not me, you idiot, the BOAT! The... oh. Oh, no.', 0.5); SM.say('doc', 'I\u2019ve got him. I\u2019ve got him. Don\u2019t look at the leg, Abel. Look at me.', 3); } else { T_.fx('set roark_dead' + (k === 'b' ? '' : ', set boat_lost')); if (k === 'b') SM.fly(S2); else { E(p2); S2.visible = false; } SM.say('roark', k === 'b' ? 'Is she up? ...She\u2019s up. Seventy out of seventy. How about that.' : 'Count off, Strays. Count...', 0.5); timers.push({ t: 4.2, fn: () => { E(gt); if (s && !s.dead) { s.hp = 0; kill(s); } } }); SM.say('theo', 'Sarge? Sarge, come in. Sarge?', 6.5); } } }]; } };
F_.dig = { win: 'THE RIM IS OURS', fx: 'xp 340, cr 400', msg: 'There are steps cut into the side of the hole. They go down for a long time.', go(SM, R) {
  const w = SM.spot(54, 0, 7), W = SM.well(w[0], w[1], 0.95), rim = [w[0] - 6.6, w[1]]; W.userData.lev = 0.25; SM.foe(6, 26, -20); SM.foe(6, 30, 20); SM.foe(5, 66, 22); SM.foe(5, 70, -20); try { brutePack(46, 12, 3, 'Dig guards').ai.alert = true; } catch (e) { } SM.tape('dig', 40, -34);
  return [
    { k: 'kill', n: 3, o: 'Fight your way down to the pit', say: [[1, 'cas', 'That\u2019s a big hole. Has anyone asked what\u2019s in the hole?'], [8, 'doc', 'Watch the edges. It\u2019s all mud and good intentions.'], [22, 'theo', 'It\u2019s humming. Can you feel it in your teeth?']] },
    { k: 'use', o: 'Put the key to it', at: () => rim, r: 2.6, m: 'The Well', l: 'hold up the key', s: 2.6, say: [[1, 'theo', 'It\u2019s the same shape. The gap, there. The key\u2019s the same SHAPE.']] },
    { k: 'hold', o: 'It is waking up. Hold the rim', at: () => rim, r: 12, m: 'The Well', s: 38, on: () => { W.userData.lev = 1.5; T_.tone(5); SM.pool(18); SM.drop(6); }, tick: (r, dt) => { W.userData.lev += (1.1 - W.userData.lev) * dt * 0.3; }, say: [[1, 'theo', 'Five seconds! And it\u2019s LIGHT down there! There are STAIRS!'], [12, 'doc', 'They\u2019re not shooting at us. Look at them. They\u2019re shooting past us, at IT.'], [26, 'cas', 'I said if it hummed I was leaving. I want that written down.']] }]; } };
// ---- the Mesa: his studio, his things, and the first time you carry charges
const studio = g => {   // where he read the war to people: a table of radios, a chair, a shelf of tapes with dates on
  const { bx, cy, sp } = T_, wd = 0x6b5038, dk = 0x23272b; bx(g, 4.6, 0.5, 3.6, 0x5a4a38, 0, -0.13, 0); for (const x of [-1.52, 0.32]) bx(g, 0.05, 1.95, 0.34, wd, x, 0.98, -1.55); for (const [x, z] of [[-2.2, -1.7], [2.2, -1.7], [-2.2, 1.7], [2.2, 1.7]]) cy(g, 0.06, 0.07, 2.7, wd, x, 1.35, z, 8); bx(g, 4.9, 0.06, 4.0, 0x8a7a5a, 0, 2.74, 0, { r: [0.05, 0, 0] }).userData.tx = 'cloth'; bx(g, 0.08, 2.4, 3.4, 0x7a664a, 2.24, 1.3, 0);
  bx(g, 0.8, 0.07, 2.4, wd, 1.7, 0.82, 0); for (const z of [-1.05, 1.05]) bx(g, 0.7, 0.78, 0.07, 0x4a3828, 1.7, 0.42, z); for (let i = 0; i < 4; i++) { const z = -0.9 + i * 0.6, h = 0.3 + (i % 2) * 0.12; bx(g, 0.34, h, 0.5, i % 2 ? 0x5a6250 : 0x4a5058, 1.92, 0.86 + h / 2, z); part(g, 0.012, 0.07, 0.24, glow(0xffb347), 1.745, 0.96 + h / 2, z); for (const s of [-1, 1]) cy(g, 0.03, 0.03, 0.03, 0xc8c0b0, 1.74, 0.94, z + s * 0.13, 9, { r: [0, 0, Math.PI / 2] }); }
  cy(g, 0.012, 0.012, 0.3, dk, 1.42, 1.0, 0.1, 6); sp(g, 0.05, 0x3a3e42, 1.4, 1.17, 0.1, [1, 1.25, 1]); cy(g, 0.05, 0.045, 0.11, 0xd8d8cc, 1.42, 0.91, 0.55, 14); bx(g, 0.005, 0.05, 0.05, 0xe08a3a, 1.368, 0.92, 0.55); bx(g, 0.24, 0.02, 0.32, 0xf0e8d4, 1.45, 0.865, -0.4);
  bx(g, 0.5, 0.06, 0.5, 0x4a3828, 0.85, 0.48, 0.1); bx(g, 0.05, 0.6, 0.5, 0x4a3828, 0.6, 0.8, 0.1); for (const [x, z] of [[0.64, -0.1], [1.06, -0.1], [0.64, 0.3], [1.06, 0.3]]) bx(g, 0.04, 0.46, 0.04, 0x3a2c20, x, 0.24, z); bx(g, 0.1, 0.5, 0.6, 0x3e5a72, 0.56, 0.86, 0.1).userData.tx = 'cloth'; bx(g, 0.12, 0.42, 0.14, 0x3e5a72, 0.55, 0.66, 0.46).userData.tx = 'cloth'; bx(g, 0.125, 0.11, 0.145, 0xc8604a, 0.55, 0.66, 0.46);
  for (let r = 0; r < 3; r++) { bx(g, 1.9, 0.05, 0.34, wd, -0.6, 0.7 + r * 0.5, -1.55); for (let i = 0; i < 11; i++) if ((i * 7 + r) % 9) bx(g, 0.11, 0.24, 0.2, [0x2a2e33, 0x3a3e46, 0x4a3a30][(i + r) % 3], -1.42 + i * 0.165, 0.85 + r * 0.5, -1.52); for (let i = 0; i < 11; i++) if ((i * 7 + r) % 9) bx(g, 0.08, 0.07, 0.005, 0xf0e8d4, -1.42 + i * 0.165, 0.88 + r * 0.5, -1.415); }
  bx(g, 0.012, 0.3, 0.4, 0xe8dcc0, 2.19, 1.75, 0.2); bx(g, 0.014, 0.18, 0.12, 0x5a7a9a, 2.18, 1.72, 0.12); bx(g, 0.014, 0.12, 0.1, 0x9a5a3a, 2.18, 1.69, 0.28); const L = new THREE.PointLight(0xffb870, 0.7, 7, 1.6); L.position.set(1.1, 2.2, 0); g.add(L); part(g, 0.1, 0.12, 0.1, glow(0xffd9a0), 1.1, 2.45, 0);
};
const mast = g => { const { bx, cy } = T_, mt = 0x8a5a44; for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = cy(g, 0.09, 0.14, 17, mt, x * 0.75, 8.5, z * 0.75, 8); q.rotation.set(-z * 0.052, 0, x * 0.052); } for (let i = 0; i < 9; i++) { const y = 1 + i * 1.8, w = 1.0 - i * 0.092; for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2, b = bx(g, w * 2 + 0.3, 0.07, 0.07, 0x74493a, Math.sin(a) * w, y, Math.cos(a) * w); b.rotation.y = a; const d = bx(g, w * 2.3, 0.05, 0.05, 0x74493a, Math.sin(a) * w, y + 0.9, Math.cos(a) * w); d.rotation.set(0, a, i % 2 ? 0.72 : -0.72, 'YXZ'); } } for (const [y, a] of [[11, 0.4], [13.4, 2.6], [15, 4.4]]) { const d = cy(g, 0.75, 0.2, 0.4, 0xc8c4b8, Math.sin(a) * 1.0, y, Math.cos(a) * 1.0, 18); d.rotation.set(Math.PI / 2, 0, 0); d.rotation.order = 'YXZ'; d.rotation.y = a; } part(g, 0.22, 0.22, 0.22, glow(0xff4a3a), 0, 17.2, 0); };
const charge = T_.charge = g => { const { bx, cy } = T_; bx(g, 0.44, 0.26, 0.3, 0x4a5236, 0, 0.13, 0); for (let i = 0; i < 3; i++) cy(g, 0.055, 0.055, 0.4, 0xb8a878, -0.13 + i * 0.13, 0.32, 0, 10, { r: [Math.PI / 2, 0, 0] }); bx(g, 0.4, 0.03, 0.06, 0x23272b, 0, 0.375, 0); bx(g, 0.13, 0.08, 0.1, 0x23272b, 0, 0.42, 0); g.userData.led = part(g, 0.05, 0.05, 0.05, glow(0xff3a2a), 0, 0.48, 0); };
F_.mesa = { win: 'THE MESA', fx: 'xp 340, cr 350', msg: 'He was there four days ago. Go and find the Strays.', go(SM, R) {
  const s = SM.room(30, 4, 4.2), m = SM.room(50, -14, 2.8), z = SM.spot(-34, 0, 5), c = [[m[0] - 1.9, m[1] + 1.1], [m[0] + 1.5, m[1] + 1.9]], MA = SM.prop(mast, m[0], m[1], 0.3, { r: 1.3, h: 14 }), CH = []; SM.prop(studio, s[0], s[1], 0, { r: 0 }).position.y += 0.2; SM.solid(s[0] + 1.9, s[1] - 0.8, 0.75, 1.2); SM.solid(s[0] + 1.9, s[1] + 0.8, 0.75, 1.2);
  for (let i = 0; i < 9; i++) SM.prop(g => { for (const q of [-1, 1]) { T_.bx(g, 0.1, 0.26, 0.13, 0x3a2c20, q * 0.08, 0.13, 0); T_.bx(g, 0.1, 0.08, 0.26, 0x2c2118, q * 0.08, 0.04, 0.06); } }, s[0] - 6, s[1] + 5 + i * 0.52, -Math.PI / 2 + Math.sin(i * 9) * 0.07, { r: 0 });
  SM.foe(5, 28, 20); SM.foe(5, 34, -14); SM.foe(5, 56, 12); SM.foe(4, 60, -20); SM.tape('mesa', m[0] + 6, m[1] - 5); let fall = 0; SM.anim((dt, t) => { for (const g of CH) g.userData.led.visible = Math.sin(t * (R.f.run ? 16 : 6)) > 0; if (R.f.boom) { fall += dt; MA.rotation.z = -Math.min(1.5, fall * fall * 0.42); } });
  const at = (x, y) => () => [s[0] + x, s[1] + y], rig = (i, say, o) => Object.assign({ k: 'use', o: 'Rig the mast (' + (i + 1) + ' of 2)', at: () => c[i], m: 'Mast', l: 'set the charge', s: 2.6, say, off: () => { CH.push(SM.prop(charge, c[i][0], c[i][1], i * 1.3, { r: 0 })); snd('clang', c[i][0], c[i][1], 0.6); } }, o);
  return [
    { k: 'kill', n: 2, o: 'Take back the relay', say: [[1, 'cas', 'They\u2019re not burning it. Why aren\u2019t they burning it?'], [8, 'theo', 'They\u2019re LOOKING for something. They\u2019re going through the drawers!'], [18, 'doc', 'There\u2019s boots over there. By the pump house. Just boots.']] },
    { k: 'use', o: 'Look round the studio', at: at(0.4, 1.2), m: 'The desk', l: 'pick up the mug', s: 1.4, say: [[0.6, 'theo', 'That\u2019s the desk. That\u2019s THE desk. Don\u2019t touch any... no, sorry. You touch it.']], off: () => SM.ask('mesa_mug') },
    { k: 'use', o: 'He left something for you', at: at(-0.6, -0.4), m: 'The tapes', l: 'play the tape', s: 1.6, off: () => SM.ask('mesa_tape') },
    rig(0, [[0.8, 'cas', 'Two charges, one each side. If they want to know who he\u2019s been talking to, they can read it in the crater.'], [11, 'theo', 'I\u2019ve got the shelf. I\u2019ve got ALL the shelf. I can\u2019t see over the shelf.']], { on: () => { SM.pool(16); SM.drop(5); } }),
    rig(1, [[1, 'doc', 'Other side. Quick as you like, they\u2019re on the slope.']], { on: () => SM.foe(5, 70, 16, 1) }),
    { k: 'go', t: 32, late: () => { R.f.boom = 1; explode(m[0], m[1], 10, 0xffa040); }, o: 'The charges are lit. Get off the hill', at: () => z, r: 7, m: 'The trucks', on: () => { R.f.run = 1; SM.foe(4, 6, 24, 1); }, say: [[0.4, 'cas', 'Lit! Go! Go, go, go!'], [9, 'doc', 'Don\u2019t look at it, just run!'], [18, 'theo', 'I dropped March! It\u2019s fine! NOTHING happened in March!']] },
    { k: 'wait', o: () => '', s: 5, on: () => { explode(m[0], m[1], 10, 0xffa040); timers.push({ t: 0.25, fn: () => explode(m[0] + 2, m[1] + 2, 8, 0xffc060) }); R.f.boom = 1; }, say: [[2.2, 'cas', 'That\u2019s him off the air, then.'], [4.6, 'theo', 'No. He\u2019s got a spare. He\u2019d have a spare.']] }]; } };
F_.bazaar = { foe: () => tHas('parley') ? 'C' : 'R', win: 'THE BAZAAR', fx: 'xp 340, cr 350', msg: 'Sands has given you a name, a road, and a look you will remember.', go(SM, R) {
  const m = SM.spot(20, 0, 2.2), s = SM.person('sands', m[0], m[1], -Math.PI / 2, {}); SM.prop('crate', m[0] + 1.6, m[1] + 0.4, 0.3, { r: 0.6 }); SM.prop('cart', m[0] + 3.4, m[1] - 3.2, 1.1, { r: 1.2 }); SM.tape('geese', m[0] + 8, m[1] + 9); const at = () => [m[0] - 1.6, m[1]];
  if (tHas('parley')) { const L = [SM.rebs(5, 10, 18), SM.rebs(5, 12, -18), SM.rebs(4, 34, 4)]; return [
    { k: 'use', o: 'Walk in with your gun down', at, m: 'Sands', l: 'say hello', s: 1, say: [[1, 'cas', 'Slowly. Smile. No, stop smiling, that\u2019s worse.'], [9, 'theo', 'There are SO many guns pointing at us.'], [15, 'cas', 'Half of those are my cousins.']], off: () => SM.ask('sands') },
    { k: 'kill', o: 'The Covenant have come for lunch', on: () => { SM.foe(6, 74, 16, 1); SM.foe(6, 76, -18, 1); SM.pool(20); SM.drop(6); }, say: [[1, 'sands', 'To the roofs! And somebody move the melons!'], [12, 'cas', 'Been a while since I shot FROM this side.'], [30, 'sands', 'Still pulling to the left, boy! You always did!']], off: () => SM.say('sands', 'All right. All right, that\u2019ll do. Deepwell, past the pumps. Knock first. He\u2019s jumpy.', 0.6) }]; }
  SM.foe(5, 24, 18); SM.foe(5, 24, -18); SM.foe(5, 44, 6); SM.foe(5, 52, -10); return [
    { k: 'kill', n: 1, o: 'Break into the Bazaar', on: () => SM.pool(8), say: [[1, 'cas', 'That one\u2019s Marcus. Left roof. He\u2019s nineteen.'], [10, 'doc', 'If they run, let them run. Please.'], [24, 'cas', 'He\u2019s not up there any more.']] },
    { k: 'use', o: 'Talk to Old Man Sands', at, m: 'Sands', l: 'lower your gun', s: 1.6, off: () => SM.ask('sands_loud') }]; } };
// ---- the Tithe: a prison ship over an old fort. You carry charges for both. The ship is in hold.js
F_.tithe = { u: 12, lay: 'fort', skin: 'desert', hour: 18.7, tail: 1.2, win: 'THE TITHE', fx: 'xp 420, cr 450', then: 'Into the ship', msg: 'The light lets go of you, and there is a floor.', go(SM, R) {
  const f = MAP.L && MAP.L.cp ? MAP.L.cp[1] : SM.room(10, 0, 12), P = [f[0] - 1.5, f[1] + 1], y = H(P[0], P[1]), UP = 43, S = HOLD.ship(), yaw = Math.PI - 0.55, B = HOLD.beam(UP - 12), Q = HOLD.pad(), CH = [], fall = []; let up = 0, ride = 0, off = 0, scare = 0, next = 6, cry = null; const eye = new THREE.Vector3(), said = {}, vec = q => new THREE.Vector3(q[0], q[1], q[2]);
  S.rotation.y = yaw; S.position.set(P[0] - Math.cos(yaw) * HOLD.LX, y + UP, P[1] + Math.sin(yaw) * HOLD.LX); B.position.set(P[0], y, P[1]); Q.position.set(P[0], y, P[1]); Q.scale.setScalar(0.62); battle.add(S, B, Q); const TOP = UP - 6, LT = [], grit = [], fwd = [Math.cos(yaw), -Math.sin(yaw)]; for (let i = 0; i < 26; i++) { const g = new THREE.Mesh(geo(0.08 + Math.random() * 0.2, 0.07 + Math.random() * 0.14, 0.08 + Math.random() * 0.16), mat([0x9a7a54, 0x6b5038, 0x4a4450][i % 3])); g.visible = false; battle.add(g); grit.push({ g, a: Math.random() * 6.28, r: 1.2 + Math.random() * 2.6, y: Math.random() * 30, v: 1.2 + Math.random() * 2.2, s: Math.random() * 2 }); } for (const [h, i, d] of [[4, 0.75, 26], [UP - 17, 1.7, 44]]) { const l = new THREE.PointLight(0x9a78ff, i, d, 1.5); l.position.set(P[0], y + h, P[1]); battle.add(l); LT.push(l); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.52; SM.solid(P[0] + Math.cos(a) * 6.8, P[1] + Math.sin(a) * 6.8, 0.6, 5); }
  // a wave: pods let go of the ship and come down round you
  SY.pods = n => {
    const D = S.userData, c = SM.me(); if (D.left.length < 3) return false; const a = Math.random() * 6.28, t = SM.free0(clamp((c ? c.x : P[0]) + Math.cos(a) * 20, P[0] - 36, P[0] + 36), clamp((c ? c.z : P[1]) + Math.sin(a) * 20, P[1] - 36, P[1] + 36), 2.4);
    for (let k = 0; k < Math.min(3, Math.ceil(n / 2)); k++) { D.left.sort((p, q) => { const w = i => { const v = vec(D.pods[i]).applyMatrix4(S.matrixWorld); return Math.hypot(v.x - t[0], v.z - t[1]); }; return w(p) - w(q); }); const i = D.left.shift(), g = D.pod(), from = vec(D.pods[i]).applyMatrix4(S.matrixWorld), p = k ? SM.free0(t[0] + Math.cos(k * 2.6) * 4.5, t[1] + Math.sin(k * 2.6) * 4.5, 1.5) : t; D.cut(i); g.position.copy(from); battle.add(g); fall.push({ g, from, x: p[0], z: p[1], t: -0.25 - k * 0.22, n: k ? 0 : n }); snd('clang', from.x, from.z, 0.7); }
    scare = R.t + 2.6; return true; };
  // what they shout. It hangs in the air by the cage it came from
  const CRY = { shake: ['HEY! HEY, DOWN HERE!', 'Get us OUT!', 'Open it! Please, just open it!', 'They come back at night! Hurry!'], call: ['Marines! That\u2019s MARINES!', 'My name is Anna Reyes! Tell somebody!', 'Is it over? Is somebody coming?', 'Don\u2019t leave! Don\u2019t you leave!'], watch: ['...are they real?', 'Don\u2019t get your hopes up.'], sit: ['...go away. They\u2019ll hear you.'], up: ['Not UP! Don\u2019t go up there!', 'Give me your hand! Please, just your hand!', 'You\u2019re going the wrong way! That\u2019s where they TAKE us!', 'Did you see a boy? He\u2019s seven! His name is Tam!'] };
  const cries = (dt, t, c) => {
    let e = document.getElementById('smcry'); const W = S.userData.who; if (cry) { cry.t += dt; if (cry.t > 3.4 || !c) { cry = null; if (e) e.style.display = 'none'; } }
    if (!cry && t > next && c && (!R.on || R.f.rise)) { const L = W.filter(p => p.see > 0.8 && p.do !== 'still').map(p => [p, vec(p.c).applyMatrix4(S.matrixWorld)]).map(q => { const w = q[1].clone().project(camera); q[2] = w.z < 1 && Math.abs(w.x) < 0.8 && Math.abs(w.y) < 0.8 ? q[1].distanceTo(camera.position) + Math.random() * 12 : 1e9; return q; }).filter(q => q[2] < 90).sort((a, b) => a[2] - b[2]); next = t + 1.5; if (L.length) { const p = L[0][0], k = R.f.rise ? 'up' : p.do, o = CRY[k].filter(x => !said[x]); if (o.length) { const x = o[Math.random() * o.length | 0]; said[x] = 1; next = t + (R.f.rise ? 3.8 : 7 + Math.random() * 7); cry = { t: 0, p, x }; if (!e) { e = document.createElement('div'); e.id = 'smcry'; e.style.cssText = 'position:fixed;z-index:8;pointer-events:none;transform:translate(-50%,-100%);font:italic 600 15px system-ui,sans-serif;color:#ffe3c4;text-shadow:0 1px 3px #000,0 0 6px #000;white-space:nowrap'; document.body.appendChild(e); } e.textContent = x; } } }
    if (cry && e) { const v = vec(cry.p.c).applyMatrix4(S.matrixWorld); v.y += 3; v.project(camera); const ok = v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95; e.style.display = ok ? 'block' : 'none'; e.style.left = (v.x + 1) * 50 + '%'; e.style.top = (1 - v.y) * 50 + '%'; e.style.opacity = clamp(Math.min(cry.t * 5, (3.4 - cry.t) * 2), 0, 1); } };
  SM.anim((dt, t) => {
    B.userData.tick(dt); S.position.y = y + UP + Math.sin(t * 0.35) * 0.35; if (S.visible) { S.updateMatrixWorld(); const c = SM.me(); eye.set(0, 0, 0); if (c) eye.set(c.x, H(c.x, c.z) + 1.6 + up, c.z); S.userData.men(dt, t, c ? S.worldToLocal(eye) : null, t < scare); cries(dt, t, c); } for (const g of CH) g.userData.led.visible = Math.sin(t * 6) > 0;
    for (const q of fall) { if (q.done) continue; q.t += dt; const u = clamp(q.t / 1.5, 0, 1), e = u * u, gy = H(q.x, q.z); if (q.t < 0) { q.g.position.x = q.from.x + Math.sin(q.t * 60) * 0.12; continue; } q.g.position.set(lerp(q.from.x, q.x, u), lerp(q.from.y, gy + 3.7, e), lerp(q.from.z, q.z, u)); q.g.rotation.z = (1 - u) * 0.25 * Math.sin(q.t * 5); if (u >= 1) { q.done = true; q.g.rotation.set(Math.sin(q.x) * 0.12, q.x, Math.cos(q.z) * 0.12); explode(q.x, q.z, 4, 0xff9a50); SM.solid(q.x, q.z, 1.1, 3); if (q.n) rwLand('C', q.x + 1.5, q.z + 1.5, q.n); } }
    if (R.f.rise) {   // slow. Feet off the floor, past the walls, past the cages, in through the hull, and set down on the bay floor
      ride += dt; const c = SM.me(), v = up > TOP - 3 ? Math.max(0.35, (TOP + 0.05 - up) * 0.62) : Math.min(1.35, 0.1 + ride * 0.14); up = Math.min(TOP, up + dt * v); if (up >= TOP - 0.1) off = Math.min(1, off + dt / 3.4);
      if (c) { if (R.f.hp === undefined) { R.f.hp = c.hp; R.f.at = [c.x, c.z]; } c.hp = Math.max(c.hp, R.f.hp); const k = Math.min(1, ride / 4), e = k * k * (3 - 2 * k); c.x = lerp(R.f.at[0], P[0], e); c.z = lerp(R.f.at[1], P[1], e); c.px = c.x; c.pz = c.z; }
      LT[1].position.y = y + Math.max(UP - 17, up + 5); { const k = clamp((up - 27) / 7, 0, 1); LT[1].intensity = 1.7 - 1.15 * k; LT[1].color.setHex(0x9a78ff).lerp(new THREE.Color(0xb8a8e8), k); LT[0].intensity = 0.75 * (1 - k); if (!SY.dim0) SY.dim0 = [sun.intensity, hemi.intensity]; sun.intensity = SY.dim0[0] * (1 - k); hemi.intensity = SY.dim0[1] * (1 - 0.72 * k); } for (const q of grit) { q.y += dt * q.v; if (q.y > UP - 9) q.y = 0; q.g.position.set(P[0] + Math.cos(q.a + t * 0.15) * q.r, y + q.y, P[1] + Math.sin(q.a + t * 0.15) * q.r); q.g.rotation.set(t * q.s, t * q.s * 0.7, 0); q.g.visible = true; }
    }
  });
  const rise = () => { S.visible = !!cine || VW.vb > 0.5 || !!R.f.rise;   // from the commander's view it would only be in the way. Everyone standing in the light goes up with you, and so does your view
    if (!R.f.rise) return; const o = off * off * (3 - 2 * off) * 8.2, c = SM.me(), bob = Math.sin(ride * 1.3) * 0.07 * (1 - off), lv = (s, d) => y + Math.max(0, up - d) - H(s.x, s.z); if (c) camera.position.y += lerp(up, lv(c, 0), Math.min(1, ride / 4)) + bob; camera.position.x += fwd[0] * o; camera.position.z += fwd[1] * o;
    for (const s of army.U) { const d = Math.hypot(s.x - P[0], s.z - P[1]); if (s.dead || !s.g || d > 7.5 || s === c) continue; const l = Math.max(0, up - 0.35 * d - 0.5), k = d > 4.6 ? 4.6 / d : 1; s.g.position.set(P[0] + (s.x - P[0]) * k + fwd[0] * o * 0.8, l > 0 ? y + l : H(s.x, s.z), P[1] + (s.z - P[1]) * k + fwd[1] * o * 0.8); }
    let e = document.getElementById('smfade'); if (!e) { e = document.createElement('div'); e.id = 'smfade'; e.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;background:#05030a;opacity:0'; document.body.appendChild(e); } const fd = R.win ? R.t - R.win : 0; e.style.opacity = clamp(fd / 1.1, 0, 1);
  };
  SY.pre = rise;
  SM.foe(5, f[0] - 30, f[1] + 12); SM.foe(5, f[0] - 28, f[1] - 14); SM.foe(5, f[0] + 2, f[1] + 12); SM.foe(4, f[0] - 8, f[1] - 9); SM.foe(4, f[0] + 28, f[1] + 6); const hill = SM.spot(f[0] - 52, f[1] + 6, 3), c = [SM.spot(f[0] - 14, f[1] + 3, 1.1), SM.spot(f[0] + 8, f[1] + 1, 1.1)];
  const rig = (i, o, say, x) => Object.assign({ k: 'use', o, at: () => c[i], m: ['West wall', 'Tower house'][i], l: 'set the charge', s: 2.8, say, off: () => { CH.push(SM.prop(T_.charge, c[i][0], c[i][1], i * 1.7, { r: 0 })); snd('clang', c[i][0], c[i][1], 0.6); } }, x);
  return [
    { k: 'go', o: 'Get up the hill', at: () => hill, r: 7, m: 'The ridge', say: [[1.5, 'theo', 'Um.'], [4, 'theo', 'Um, there\u2019s a... is anyone else seeing the...'], [8.5, 'cas', 'We see it, Theo.'], [12, 'doc', 'What\u2019s it carrying? What are those, underneath?'], [18, 'cas', 'I\u2019ve got them in the scope. You don\u2019t want them in the scope.']] },
    { k: 'kill', n: 4, o: 'Break into the fort', say: [[1, 'cas', 'Gates are east and west. I\u2019d not knock.'], [12, 'theo', 'They\u2019re not shooting at the cages. We shouldn\u2019t shoot at the cages!'], [24, 'doc', 'Somebody up there is waving. Oh, God. They\u2019re waving at us.']] },
    { k: 'wait', o: () => '', s: 1.2, off: () => SM.ask('tithe_look') },
    rig(0, 'Rig the fort (1 of 2)', [[0.6, 'cas', 'West wall. I\u2019ll watch your back. Mostly your back.'], [6, 'theo', 'Something\u2019s coming loose! Off the ship! Look UP!']], { on: () => { SM.pool(12); SM.drop(6); timers.push({ t: 6, fn: () => { if (SY.pods) SM.drop(4); } }); } }),
    rig(1, 'Rig the fort (2 of 2)', [[1, 'doc', 'Pods! They\u2019re dropping them right on top of us!'], [9, 'cas', 'They\u2019ve got a whole ship of those. I\u2019ve got a whole pocket of these. We\u2019ll see.']], { on: () => { SM.drop(6); try { brutePack(f[0] + 30, f[1] + 4, 2, 'Fort wardens').ai.alert = true; } catch (e) { } } }),
    { k: 'hold', o: 'Hold the lift until everyone is on it', at: () => P, r: 7.5, m: 'The lift', s: 22, on: () => { SM.drop(5); }, say: [[1, 'cas', 'Fort\u2019s dressed for dinner. Everybody in the light!'], [9, 'theo', 'How does it know when to go up? Is there a button? There\u2019s no button!'], [17, 'doc', 'It isn\u2019t made for people who want to go.'], [22, 'theo', 'My feet! My feet aren\u2019t on the...']] },
    { k: 'wait', o: () => '', s: 90, tick: (_, dt) => off >= 1 && (R.f.dn = (R.f.dn || 0) + dt) > 2.4, on: () => { R.f.rise = 1; SY.pods = null; next = 0; for (const r of regs) if (r.side === 'C' && !r.gone && !r.routing && !r.struct) startRout(r); }, say: [[1.2, 'cas', 'I hate this. I\u2019d like it written down that I hate this.'], [9, 'theo', 'They\u2019re so close. {nm}, I could nearly touch his hand.'], [16, 'doc', 'We\u2019re coming back for you! Do you hear me? We are coming BACK!'], [23, 'cas', 'Don\u2019t promise them that, Doc.'], [29, 'theo', 'It\u2019s so quiet in here.']] }]; } };
F_.hill = HILL.mission;   // how the story opens: hill.js
// ---- inside the Tithe. The floor plan is in deck.js
F_.inside = { lay: 'deck', skin: 'ash', hour: 12, tail: 2.4, win: 'INSIDE THE TITHE', fx: 'xp 440, cr 450', msg: 'You put your shoulder to the door. (What is behind it is being built next. For now the story carries on at the Night Desk.)', go(SM, R) {
  const V = DECK.view(), B = V.block, me0 = new THREE.Vector3(), PLS = [], CH = []; battle.add(V.G); let open = 0, drop = 0, scare = 0, fade = 0;
  // the lights go out on the world, and come back on when you leave
  { const o = { b: scene.background, c: scene.fog.color.getHex(), n: scene.fog.near, f: scene.fog.far, s: sun.intensity, h: hemi.intensity, hc: hemi.color.getHex(), hg: hemi.groundColor.getHex(), e: renderer.toneMappingExposure, k: skyDome && skyDome.visible, g: groundMesh }; if (groundMesh) groundMesh.visible = false; SY.undo = () => { scene.background = o.b; scene.fog.color.setHex(o.c); scene.fog.near = o.n; scene.fog.far = o.f; sun.intensity = o.s; hemi.intensity = o.h; hemi.color.setHex(o.hc); hemi.groundColor.setHex(o.hg); renderer.toneMappingExposure = o.e; if (skyDome) skyDome.visible = o.k; if (o.g) o.g.visible = true; }; }
  const dark = () => { if (skyDome) skyDome.visible = false; scene.background = NIGHT; scene.fog.color.setHex(0x0c0914); scene.fog.near = VW.vb > 0.5 ? 6 : 90; scene.fog.far = VW.vb > 0.5 ? 50 : 260; sun.intensity = 0; hemi.intensity = VW.vb > 0.5 ? 0.5 : 0.85; hemi.color.setHex(0x7a70a0); hemi.groundColor.setHex(0x2a1c28); renderer.toneMappingExposure = 1.3; if (shroudMesh) shroudMesh.visible = false; }, NIGHT = new THREE.Color(0x040308);
  for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffffff, 0, 14, 1.5); battle.add(l); PLS.push({ l, q: null, v: 0 }); }
  // everybody who came up with you is standing in the bay
  { let n = 0; for (const s of army.U) { const k = s.reg.cmdr, a = n * 2.4, q = k ? 0 : 1.7 + Math.sqrt(n) * 1.45; if (!k) n++; s.x = s.px = s.slotX = DECK.BX + (k ? 4 : Math.cos(a) * Math.min(q, 9.4)); s.z = s.pz = s.slotZ = k ? 0 : Math.sin(a) * Math.min(q, 9.4); s.g.position.set(s.x, 0, s.z); } for (const r of regs) if (r.side === 'U') { r.x = DECK.BX + 2; r.z = 0; r.order = null; if (r.home) r.home = { x: r.x, z: r.z }; } }
  const HOT = []; const foe = (n, x, z, hot) => { const r = SM.foe(n, x, z, hot); if (hot) HOT.push({ r, t: R.t + 1.5 }); r.soldiers.forEach((s, i) => { if (!DECK.inside(s.x, s.z, 0.6)) { const q = DECK.back(x + Math.cos(i * 2.4) * 1.6, z + Math.sin(i * 2.4) * 1.6); s.x = q[0]; s.z = q[1]; s.px = s.x; s.pz = s.z; } }); return r; };
  const hunt = () => { const c = SM.me(); if (!c) return; for (const h of HOT) { const r = h.r; if (r.gone || r.routing || R.t < h.t) continue; h.t = R.t + 4; const d = Math.hypot(r.x - c.x, r.z - c.z); if (d < 11 && !(MAP.boxes.some(q => { for (let k = 1; k < 10; k++) { const x = r.x + (c.x - r.x) * k / 10, z = r.z + (c.z - r.z) * k / 10; if (x > q[0] && x < q[1] && z > q[2] && z < q[3]) return true; } return false; }))) { r.order = null; continue; } r.repo = null; r.order = { type: 'move', x: c.x, z: c.z }; openGoal(r); } };   // the ones who heard you come and find you
  const tidy = () => { for (const k of ['U', 'C']) for (const s of army[k]) { if (s.dead || s.reg.cmdr && VW.man || DECK.inside(s.x, s.z)) continue; if (R.f.free && s.z < -40 && s.z > -54.2 && s.x > -26 && s.x < 4) continue; const q = DECK.back(s.x, s.z); s.x = s.px = q[0]; s.z = s.pz = q[1]; } };
  const cam = () => camera.position; let last = performance.now();
  SM.anim((dt, t) => {
    if (R.f.go) open = Math.min(1, open + dt / 2.2); V.door.forEach(g => { g.position.y = open * open * 5.7; }); if (R.f.free) drop = Math.min(1, drop + dt / 2.6); B.userData.bars.position.y = -3.5 * drop * drop * (3 - 2 * drop); B.userData.red.visible = !R.f.free; B.userData.green.visible = !!R.f.free;
    for (const g of CH) g.userData.led.visible = Math.sin(t * 6) > 0; tidy(); hunt(); const c = SM.me(); if (c && c.x > -50 && c.x < 24 && c.z < -20) { B.updateMatrixWorld(); me0.set(c.x, 1.6, c.z); B.userData.men(dt, t, B.worldToLocal(me0), t < scare); }
    if (R.f.shut) fade = Math.min(1, fade + dt / 1.6);
  });
  SY.pre = () => {
    const now = performance.now(), dl = Math.min(0.5, (now - last) / 300); last = now; dark(); const up = VW.vb > 0.5; for (const r of V.roofs) r.visible = up; for (const r of regs) if (r.banner) r.banner.visible = false; const p = cam(), t = R.t, c = up ? p : SM.me() || p, L = DECK.LAMPS.map(q => [q, Math.hypot(q[0] - c.x, q[2] - c.z)]).sort((a, b) => a[1] - b[1]).slice(0, 6).map(q => q[0]);
    for (const o of PLS) if (o.q && !L.includes(o.q)) { o.v = Math.max(0, o.v - dl); if (!o.v) o.q = null; } for (const q of L) if (!PLS.some(o => o.q === q)) { const o = PLS.find(e => !e.q); if (o) { o.q = q; o.v = 0; o.l.position.set(q[0], q[1], q[2]); o.l.color.setHex(q[3]); o.l.distance = q[5]; } } for (const o of PLS) { if (o.q && L.includes(o.q)) o.v = Math.min(1, o.v + dl); o.l.intensity = o.q ? o.q[4] * o.v * (o.q[6] && Math.sin(t * 23) + Math.sin(t * 7.3) > 1.25 ? 0.15 : 1) * (o.q[0] === DECK.BX && open < 1 ? 1.1 : 1) : 0; }
    let e = document.getElementById('smfade'); if (fade || R.t < 1.6) { if (!e) { e = document.createElement('div'); e.id = 'smfade'; e.style.cssText = 'position:fixed;inset:0;z-index:7;pointer-events:none;background:#05030a'; document.body.appendChild(e); } e.style.opacity = fade || clamp(1 - R.t / 1.5, 0, 1); } else if (e) e.style.opacity = 0;
  };
  dark(); const W = B.userData.who.filter(p => p.c[1] < 1 && (p.do === 'husk' || p.do === 'watch')).map(p => [p.c[0] - 26.5, p.c[2] - 45, Math.sign(p.c[2])]).sort((a, b) => a[0] - b[0]), h1 = W[0], h2 = W.find(q => q[0] > h1[0] + 6 && q[0] < -7) || W[1], stand = q => [q[0], -45 + q[2] * 3.5]; SM.tape('tithe', -6.7, -52);
  const use = (o, at, m, l, s, off, x) => Object.assign({ k: 'use', o, at: () => at, m, l, s, off }, x);
  return [
    { k: 'wait', o: () => '', s: 5.5, off: () => { R.f.go = 1; snd('clang', -76, 0, 1); foe(4, -51, 0); }, say: [[0.4, 'theo', 'The floor\u2019s shut. The floor\u2019s SHUT behind us.'], [3.4, 'cas', 'Then we\u2019d best not need it. Door.']] },
    { k: 'kill', o: 'Clear the corridor', on: () => { foe(5, -30, -4); foe(4, -28, 6); }, say: [[3, 'doc', 'Watch your corners. Watch the ceiling. Watch everything.'], [14, 'cas', 'They weren\u2019t expecting anyone. Nobody\u2019s ever broken IN here.']] },
    use('Rig the power column', [-30, 2.9], 'Power column', 'set the charge', 2.8, () => { CH.push(SM.prop(T_.charge, -30, 3.9, 0, { r: 0 })); snd('clang', -30, 4, 0.6); }, { say: [[0.6, 'cas', 'That goes through the whole deck. One there, and I\u2019ll run the rest off it as we walk.']] }),
    { k: 'kill', o: 'They have found you', on: () => { foe(5, -30, -34, 1); foe(4, -30, -44, 1); }, say: [[0.8, 'theo', 'Lots of feet! Next corridor, LOTS of feet!']] },
    { k: 'go', o: 'Go on', at: () => [-21, -45], r: 3.4, m: 'The next door', say: [[2, 'doc', 'Do you smell that? That\u2019s people. That\u2019s a lot of people, for a long time.']] },
    use('Talk to him', stand(h1), 'Cell', 'talk to him', 0.9, () => SM.ask('in_husk1'), { say: [[0.6, 'theo', '...Oh.'], [3, 'doc', 'Guns down. All of you. Slowly.']] }),
    use('Try another', stand(h2), 'Cell', 'talk to him', 0.9, () => SM.ask('in_husk2'), { say: [[4, 'theo', 'Why won\u2019t they LOOK at us?']] }),
    use('One of the cells is open', [-6.7, -48.7], 'Open cell', 'look inside', 1.2, () => SM.ask('in_open')),
    use('Open the cells', [1.6, -41.9], 'Lock panel', 'drop the bars', 2, () => { R.f.free = 1; scare = R.t + 2.2; DECK.unlock(); snd('clang', -11, -45, 1); SM.ask('in_locks'); }),
    { k: 'kill', o: 'They heard the locks', on: () => { foe(5, 18, -45, 1); foe(5, 36, -39, 1); }, say: [[0.8, 'cas', 'Company! Keep them off this block! Nobody shoots back towards the cells!']] },
    { k: 'kill', o: 'Take the sorting hall', on: () => { foe(4, 36, -51); try { const r = brutePack(44, -45, 2, 'The butchers'); r.ai.alert = true; } catch (e) { } foe(3, 45, -39); }, say: [[1, 'doc', 'Tables. Why have they got tables?'], [9, 'theo', 'They\u2019re tags. {nm}, that whole table\u2019s dog tags.']] },
    use('The last door', [48, -45], 'The door', 'open it', 1.6, () => { SM.ask('in_door', () => { R.f.shut = 1; }); }, { say: [[3, 'cas', 'Reload. Everybody. Do it now, while it\u2019s quiet.']] }),
    { k: 'wait', o: () => '', s: 2, tick: () => false }]; } };
F_.deepwell = { foe: 'R', name: 'Section Nine', win: 'ELI IS OUT', fx: 'set eli_in, xp 420, cr 500', msg: 'Your brother is asleep in the back of a Pelican with a microphone in his lap.', go(SM, R) {
  const w = SM.spot(44, 0, 6), W = SM.well(w[0], w[1], 0.8), e = SM.spot(w[0] - 8, w[1] + 3, 1.2), E = SM.person('eli', e[0], e[1], Math.PI / 2, {}), z = SM.spot(-62, 0, 7), v = [SM.spot(20, -30, 1.4), SM.spot(56, 30, 1.4), SM.spot(62, -28, 1.4)], V = v.map(q => SM.prop('valve', q[0], q[1], 0, { r: 0.9 })); SM.pelican(z[0], z[1]); SM.prop('desk', e[0] + 1.6, e[1], -Math.PI / 2, { r: 0.9 }); SM.black(5, 74, 14); SM.black(5, 76, -16); let nx = 14, left = 6; SM.tape('harrow', 66, 6);
  SM.anim((dt, t) => { if (!R.f.calm && left > 0 && (nx -= dt) <= 0 && SM.left() < 14) { nx = 17; left--; SM.black(4, HALF - 14, Math.random() * 90 - 45); } V.forEach((g, i) => { if (R.f['v' + i]) g.userData.wheel.rotation.y += dt * 0.6; }); if (R.f.go && !E.gone) { const c = SM.me(); if (c) { const d = Math.hypot(c.x - E.x, c.z - E.z); E.to = d > 2.6 ? [c.x, c.z] : null; E.spd = d > 9 ? 6.2 : 4.6; } } });
  const val = (i, say) => ({ k: 'use', o: 'Shut the red valves (' + (i + 1) + ' of 3)', at: () => [v[i][0] - 1.5, v[i][1]], m: 'Valve', l: 'turn the wheel', s: 2.6, say, off: () => { R.f['v' + i] = 1; W.userData.lev = 1.0 - i * 0.25; snd('clang', v[i][0], v[i][1], 0.8); } });
  return [
    { k: 'hold', o: 'Keep them off Eli', at: () => e, r: 13, m: 'Eli', s: 26, say: [[1, 'eli', 'Hi. So. That\u2019s a lot of men in black. I need four minutes and three valves.'], [8, 'harrow', 'Nobody has to be hurt, {nm}. I only want to talk to him.'], [15, 'cas', 'He\u2019s brought twenty friends to talk.'], [21, 'eli', 'Red valves! Shut them and it can\u2019t be forced!']] },
    val(0, [[1, 'eli', 'First one\u2019s by the pumps. Righty tighty.'], [10, 'theo', 'He said righty tighty about an ALIEN MACHINE.']]), val(1, [[1, 'harrow', 'He\u2019s told you it was my doing. It was. Did he tell you whose design it was?'], [9, 'eli', 'Yeah. I did, actually.']]), val(2, [[1, 'harrow', 'There are sixty-one ships gathering over Reach. What will you say to the people under them?'], [10, 'doc', 'Major, with respect. Do shut up.']]),
    { k: 'hold', o: 'He is closing it. Stay with him', at: () => e, r: 13, m: 'Eli', s: 18, tick: (r, dt) => { W.userData.lev += (0.12 - W.userData.lev) * dt * 0.25; }, say: [[1, 'eli', 'Okay. Hello. It\u2019s me. I know, I know. Time for bed.'], [11, 'theo', 'It went UP. The note went UP!']] },
    { k: 'go', o: 'Get Eli to the Pelican', at: () => [z[0] + 9, z[1]], r: 5.5, m: 'Pelican', on: () => { R.f.go = 1; }, tick: () => { const c = SM.me(); if (c && Math.hypot(c.x - z[0] - 9, c.z - z[1]) < 5.5 && Math.hypot(E.x - c.x, E.z - c.z) < 14) return true; }, say: [[1, 'eli', 'It\u2019s asleep. It\u2019s ASLEEP. Can we go? I\u2019d love to go.'], [8, 'eli', 'I haven\u2019t run anywhere in three years. This is awful.']], off: () => { R.f.calm = 1; } }]; } };
F_.spire = { win: 'THE WAY DOWN', fx: 'xp 500, cr 600', msg: 'The lift takes four minutes. Nobody talks.', go(SM, R) {
  const w = SM.spot(60, 0, 7), W = SM.well(w[0], w[1], 1), P = [SM.spot(38, -28, 1.6), SM.spot(38, 28, 1.6), SM.spot(84, 4, 1.6)], rim = [w[0] - 7, w[1]]; W.userData.lev = 0.7; for (const q of P) SM.prop(g => { const s = T_.wellMake(0.16, { dark: 1 }); g.add(s); SM.anim((dt, t) => s.userData.tick(dt, t)); }, q[0], q[1], 0, { r: 1, h: 1.2 }); SM.foe(6, 34, 18); SM.foe(6, 34, -18); SM.foe(6, 60, 26); SM.foe(6, 62, -26); try { brutePack(52, 10, 3, 'Spire guards').ai.alert = true; } catch (e) { } const E = SM.person('eli', -60, 4, 1.57, {}); SM.anim(() => { const c = SM.me(); if (c) { const d = Math.hypot(c.x - E.x, c.z - E.z); E.to = d > 5 ? [c.x - Math.sin(VW.hd) * 3.4, c.z - Math.cos(VW.hd) * 3.4] : null; E.spd = d > 14 ? 6.6 : 4.4; } });
  const pil = (i, say, o) => Object.assign({ k: 'use', o: 'Set the keys (' + (i + 1) + ' of 3)', at: () => [P[i][0] - 1.6, P[i][1]], m: 'Pillar', l: 'set the key', s: T_.keysHeld() >= 3 ? 1.4 : 3, say }, o);
  return [
    { k: 'go', o: 'Reach the foot of the Spire', at: () => [rim[0] - 14, rim[1]], r: 9, m: 'The Spire', say: [[1, 'eli', 'Three pillars, then the shaft. I\u2019ll do the talking. To the machine. You do the other thing.'], [9, 'cas', 'The other thing\u2019s what I\u2019m good at.'], [16, 'doc', 'Everyone comes back up. That\u2019s not a request.']] },
    pil(0, [[1, 'theo', 'First pillar, on the left! Your other left!']], { on: () => SM.pool(14) }), pil(1, [[1, 'eli', 'Good. It\u2019s listening. Next one.'], [9, 'theo', 'It played again. I nearly missed it. It\u2019s just a tick now.']], { on: () => { SM.pool(10); SM.drop(6); } }), pil(2, [[1, 'eli', 'Last one. Round the back.'], [8, 'doc', '{dog} would hate this. I\u2019m glad he\u2019s holding the fort.']]),
    { k: 'kill', n: 0, o: 'Harrow left some people behind', on: () => { SM.black(5, rim[0] + 2, 18); SM.black(5, rim[0] + 2, -18); }, say: [[1, 'harrow', 'I would have preferred you to stay up there, {nm}. I\u2019ll wait as long as I can.'], [8, 'cas', 'There they are. No markings. Polite as anything.']] },
    { k: 'hold', o: 'Get everyone onto the lift', at: () => rim, r: 8, m: 'The lift', s: 14, on: () => SM.pool(10), say: [[1, 'theo', 'Lift\u2019s coming up! It\u2019s very old! It\u2019s FINE!'], [8, 'doc', 'Four, five. And you. Good. Down we go.']] }]; } };
