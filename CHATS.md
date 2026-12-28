# Zeta Front: how the chats work

Several Claude chats work on this same game. Read this first.

- **Code:** this repo, branch `main` (public). `PLAN.md` is the road map. `tools/README.md` explains the tests.
- **Playable game:** the owner's private artifact titled "Zeta Front - Battle Prototype". Find it by listing their artifacts.
- **Played on:** iPad with an Xbox controller. Claude can only test on a computer, and should say so.

## The one big rule
Almost everything is in one file, `game.js` (about 15,000 lines). The story sits beside it in `story.js`, `tale.js` and `cast.js`, surfaces and plants in `look.js`, and the base streets in `town.js`. Two chats changing it at the same time will overwrite each other. **Work in one chat at a time.** Finish, save to GitHub and update the game, then switch.

## Every chat, every time
1. Before any work, get the newest `main`. Never work from an older copy.
2. Stay in this chat's area. If a fix is needed somewhere else, say so before making it.
3. After each finished piece: test (`bash tools/check.sh` must print `0 0`), commit, get the newest `main` again, push to `main`, then update the artifact.
4. Update the same artifact, never a new one. Send only the files that changed. Before replacing `game.js`, check the live copy matches the last GitHub version. If it doesn't, stop and say so.
5. `sfx2.js` holds licensed sounds. It lives in the artifact only. Never remove it there and never put it on GitHub.
6. Tick the finished item off in `PLAN.md`.

## The chats

| Chat | Owns | Next on its list |
|---|---|---|
| 1. Combat and AI | Guns, damage, injuries, enemy thinking, squads, pathfinding, animations | Doorways are in (Dec 24). Next: balance from play feedback |
| 2. Models and maps | Soldiers, aliens, vehicles, battle maps, sky, lighting | Covenant vehicles and armor slots are in (Dec 24). Next: whatever looks weakest while playing |
| 3. Soldier, skills and menus | Skills, gun customization, shops, HUD, pause menu, controls | Skills screen, gunsmith and fitting room are in (Dec 24). Next: from play feedback |
| 4. Galaxy and campaign | Star map, planets, hubs, captains, story, space battles | Ground to space, Arcadia, Freeport and the background war are in (Dec 24). Next: more of the 11 other planets, if wanted |
| 5. Bugs and testing | Crashes, slowdowns, anything broken while playing | Whatever comes up on the iPad. May fix bugs in any area |

## Things already decided
- Private fan game with original designs, not copies of Halo characters.
- Keep the original Grunt design. The Exarchs keep their old bodies.
- Don't make the Spartan stronger. Marines and Sergeants have no shield. The 20 second revive stays.
- Marines carry small arms, ODSTs more, Spartans nearly everything. Guns must also be bought and need skill.
- Never remove a game feature without saying so.
- Short, plain replies. "Go" means do the next step, ship it and report.

## How the story works (Dec 24)
- `story.js` is the engine (scenes, cameras, camp, missions). `tale.js` is only words and mission steps: change the story there. `cast.js` holds faces, clothes, the dog and the `HERO` entries that start with `s_`.
- The order of events is `TALE.beats`. A beat is a `scene` (starts by itself), a `camp` talk (walk up to someone in a base) or a `fight`. What happened lives in `camp.st`: `i` where we are, `f` flags, `b` how much each man trusts you.
- The top of `tale.js` explains how to write a scene. After changing one, run `node saga.js scenes`.
- `game.js` only calls hooks named `SY.something`, and works without the story files.
- It is our own story and our own people. Keep it that way: no characters or plots from the Halo games.

## How the look works (Dec 24)
- `look.js` paints every surface and plant when the game starts. A thing gets its surface from its paint colour (the `say(...)` lists) or from a tag: `mesh.userData.tx = 'brick'`. `mergeStatic` does the rest, so new buildings only need `mat(colour)` and perhaps a tag.
- The gun in your hands is the same `gunArt` model as everyone else's, built with `GHD` on (rounder tubes, marked bevels) and given metal, cloth and armour by `fpFinish` / `fpMat`. The gloves are sculpted in `LOOK.hand(pose)`: `grip`, `fist`, `hold`, `cup`. `fpGauge` finds where the left hand goes, `fpMark` stamps the maker's plate. A device that can't draw it gets the old plain gun.
- If a device can't draw the new surfaces, `LOOK.test` switches them off at the start and the plain look comes back. `lookOn()` says which it is.

## How the bases work (Dec 24)
- Every base is a small peaceful battlefield map called `town_<place>`, built by `town.js` (`TOWN`) and drawn by the battlefield's own screen. The shops inside and the story's own sets still use the planet's screen; `TOWN.face(true/false)` swaps them.
- `PL` in `town.js` says what each kind of base is made of (road, paving, hills, what the shops look like from behind). `extras[kind]` adds what only that kind has: the town hall, the shipyard, the dam, the giant trees. Shops, the officer, the gate and the Strays' camp stand in the same spots everywhere (`HUBAT` in `game.js`).
- Things you bump into go in `M.twalls`, things the camera must not enter in `M.tbox`. Lamps go in with `lamp0`, and light up by themselves after dark. Textures made for one visit go in `V.own` so they are thrown away when you leave.
- If the new streets can't be drawn, `TOWN.on()` is false and the old flat base comes back.

## How the planets work (Dec 24)
- `WLD` in `game.js` holds the three planets you can walk on: places, commanders, captains, roads, colours. `worldUse(id)` points every planet-side system at one of them.
- `camp.planet` is where you are and `camp.reach` is that planet's war. The others wait in `camp.worlds` and move on by themselves (`worldsTick`). `worldIn(id, fn)` runs something as if you were there.
- Side codes stay `U`, `C`, `R`. On Freeport `C` means the rebels and `R` means Covenant raiders, so use `foeRb()`, `foeA()` and `foeT()` for words and colours.
- The flight between ground and space is `liftUp` / `liftDown` (`LFT`).

## The brain (brain.js, minds.js, bond.js, Dec 24)
Pure game logic, no AI calls. One machine, many people.
- `brain.js` is the machine and knows nobody: notice (facts) -> feel (six feelings, 0 to 10) -> remember -> want -> answer (open up, dodge or bite) -> speak (closest line, least used) -> judge you (honest, kind, brash, steady, and trust).
- `minds.js` is who is in it. A person is `BRAIN.person('key', {...})`: base and drift of feelings, what events do to him, what he goes after in a talk, topics with the trust each step of the truth costs, and his words. What the player can say is shared by everybody (`BRAIN.you`); each person's `[judge]` decides how it lands.
- A line is `when | what he says // next line >> what it changes`. The more exactly it fits, the likelier it is. `say=...` answers one exact thing the player said.
- `bond.js` plugs it in: `SY.after` runs at the end of every battle, trust 5 and 8 give a bonus, the journal shows his mood and what he thinks of you.
- To add somebody: write his block in minds.js. No change to the machine. Then `node mindrun.js theo` plays 40 careers and lists transcripts (/tmp/arm/mind_*.txt), repeats and lines nobody ever reaches.
- Roark: dry, bitter, clever, loyal against his will. He has no daughter. The scarf is a secret, and he lies about it until he trusts you.

Testing travel: Admin > Space and planets (`admTour`, `adm.sm = 'tour'`): the space map, a planet map, the climb and the landing, on a copy of the save. Battles joined from there are normal battles; they come back to the map.

Testing story missions: Admin > Story missions plays any of them on a copy of the save (`admStory`, `adm.sm`; `campSave` does nothing while it is set). New `F_` missions show up there by themselves.

## The Hill: the new opening (agreed with the user, Dec 25)
The player's first squad dies on a hill before the Strays ever meet him; the Strays are the relief that comes too late. That is the hill Roark talks about in "The ride in". Everything is in `hill.js` (map kind `lay: 'hill'`, `HILL.mission`). First squad, all our own: Sergeant Tull (drives, calm), Juke (gunner, the joker), Oakes (the kid).
1. DONE: the ride and the flip.
2. DONE: the stand (`enlist`, `fated`, `begin`, `play1`, `lonely`, `mop` in `hill.js`). Squadmates have `s.fate = { k, lo }`: `hurt()` lowers their HP to `lo` but never kills them. When a bar empties, `begin(k)` swaps the soldier for the story figure and `play1` runs his death in real time while the world runs at `speed` 0.3. Juke: shot mid-sentence, helmet spins off. Oakes: plasma grenade, runs away from you. Tull: hit again and again, runs dry, an Elite with a sword. Whoever's bar empties first goes first; Tull is always last. Keep it free of gore. Then you are alone with one magazine, and the Strays arrive.
3. DONE: it is the first beat of the story (save version 5) and starts by itself in a new campaign (`SY.arrive`). Retreat skips it (`SY.skip`). It ends in `hill_end`, then "The ride in".
Enemies within about 40 m are real squads (`real`, `think`); the light crowd stays further off.
`HILL.Crowd` (hundreds of light soldiers), `HILL.bake` (a full model as one cheap shape) and `HILL.Bolts` can be used anywhere. `SY.eng` adds engine sounds. A map with `MAP.direct` skips the fly-over and the deploy screen.

## Eli and the ship (plan agreed with the user, Dec 25)
1. DONE: The Mesa (`F_.mesa`): proof that Eli was alive four days ago, and the first run with charges and a clock (`k: 'go'` with `t:` seconds, `late:` what happens if you miss it). The seeds are planted: his tapes are dated ahead, the Covenant are collecting people, nine pairs of boots.
2. DONE: The Tithe (`F_.tithe`): the desert fort under the prison ship. The ship, cages, drop pods, lift and pad are in `hold.js` (our own design, the user loves it: do not restyle it). Pods really leave the ship (`SY.pods`). It ends as you rise into the beam (`SY.pre` moves the view). Missions can now set `lay`, `skin` and `hour`.
3. DONE: inside the ship (`F_.inside`), as far as the last door. The floor plan, walls, lamps and doors are in `deck.js` (map kind `lay: 'deck'`, `MAP.deck`: flat floor, no sky, no fly-over, no deploy screen, ceilings hidden in the commander's view). Rooms are lists of rectangles in `DECK.R`; keep every way through centred on a multiple of 3 m so squads can path through it. `SY.undo` puts the world's light back when the mission ends. Six moving lamps only: do not add more point lights. A mission can name the next button with `then:`. Set up for step 4: a charge on the power column, rifles laid by the cell block door, the cells unlocked with nobody walking out.
4. NEXT: the room behind the last door. The cutscene where Eli is found dead, then enemies closing in and a clock to get everyone out. The prisoners take rifles and hold the corridor (a last stand). Never show prisoners harming themselves. Keep the worst half seen.
5. The player's own mind: rage against holding on.
Until 4 is built, Eli is still alive in chapters 4 and 5, so the campaign can be finished. When it lands: the Night Desk turns out to be recorded ahead, and his tapes teach you to close the Well.

## Flying your own ship (flight.js, agreed with the user, Dec 26)
Third person, every direction, whatever ship you own. The old top-down battles (`void.html`) stay until these replace them. Test it in Admin > Fly a ship.
1. DONE, tier 1: Pelican, Fighter, and the Transport (the easy one, its turrets shoot by themselves). Fights: `dog` (three waves), `ship` (turrets, then the engines, then she breaks up), `free`.
2. NEXT, tier 2: a frigate (quick, side guns, missiles, one heavy forward gun). Tier 3: a cruiser (slow, broadsides, shields, launches fighters). Tier 4: a capital ship (rail gun, fighter wings, orders to the fleet). One at a time, then the campaign uses the ship you own.
- `FLY.start({ ship, fight, lv, world, god, done })`; while `FLY.on`, `frame()` hands over to `FLY.frame`. Numbers for each ship are in `DEF`, looks in `BUILDS`.
- `skin()` is the painted metal and Covenant shell: a picture laid on from three sides, so any model can wear it without being unwrapped. The user wants this level of detail on every asset in the game; roll it out in pieces.
- `world()` draws the planet once on the graphics card (land, sea, clouds, city lights).
- The corvette sails a ring round the middle (`RING`); `roomy()` keeps rocks and wrecks off her course.
- Lock-on (Dec 26): holding LT locks whoever is nearest the crosshair (`nearest`), not only the marked target. The marker also follows where you look, unless Y picked somebody in the last 5 seconds.
- The Pelican was drawn out and made heavier everywhere (`PELX`, end of `pelicanMake`): longer bay, eight seats, tail turret. Write new parts in the old short measurements; they get stretched with the rest.
- PROPOSED, waiting for the user: a command view for space, toggled like on the ground, with wings of several ships to order about.

## Screen changes and the squad screen (Dec 26)
- Shield and health sit top centre with the compass under them (user's ask). The Pause / 1x to 4x / Retreat row is off the screen: one small menu button (`#bPause`) is left for touch, and speed and retreat are in the pause menu's Battle page. The old buttons still exist, hidden, because the code clicks them.
- The squad screen part one is built (see Squads below). It replaces "don't mix loadouts yet".

## Loot (loot.js, Dec 26)
- Enemies drop things you walk up to: guns with rolled bonuses, armor, trophies from named enemies. Credits, ammo and med kits are pulled to you. Three supply crates a battle (solid, so they are cover); none in the Hill or inside the Tithe. Hold X (or touch the card, or F) to take, keep holding to use a gun at once. A tap of X still reloads.
- Rarity: Standard, Tuned, Rare, Prototype, Legendary (0 to 4 bonuses, a Legendary also has a name and a kill perk). One copy of each gun is kept, the best one (`camp.roll[gun]`); worse copies sell. `LOOT.mix` feeds the bonuses into `equip()` like gun parts.
- Every gun you own shows on the Loadout page, also the ones you cannot use yet (greyed, with the skill they need). `camp.newg` = guns not looked at yet (NEW badge, count on the tab). Pick-up cards say where the thing went. In a battle, a gun picked on that page goes straight into your hands. Test: `lootmenu.js`.
- After a win the squad picks up what is left. The old random gun after a win is still there until the hangar crate replaces it.
- `camp.rec` counts what you have done (kills, big, veh, boss, wins, crates, g_<gun class>). Rebirths will ask for these.

## Rebirth (life.js, Dec 26)
Four lives: Marine, ODST, ODST Specialist, Spartan. The user chose to lock each one behind a MISSION, not behind XP or lists of kills. The field record is only for show.
- Missions are in `TALE.trials`: The Long Fall (opens after Visgrad Relay), Four Crates (after The Great Dig, you pick your branch by opening a crate), The Same Hill (after Section Nine). They have a gold star on the planet map, a button in the pause menu's Rebirth page, and are in Admin > Story missions.
- `camp.life` 0 to 3 decides your body (`LIFE.body`, used by `stageIx`). XP rank still opens guns, armor and squads, and the ranks above Gunnery Sergeant were renamed so they do not clash. Frigates and fighter wings need ODST; destroyer, carrier and Spartan squads need Spartan. Things already owned stay. Old saves keep the body they had, with 3 stars for each life.
- A rebirth gives 3 stars (`camp.sp` = perks bought, list in `LIFE.perks`) and gives back talent, attribute and focus points plus extra. Skill levels, guns, squads, ships and story stay.
- Not built: rebirths after Spartan. Next: trophy room and hangar crates.

## Squads, man by man (squad.js, Dec 26)
- Every infantry squad is 5 slots of any mix. `camp.roster` still says how many squads; `camp.sqm` runs alongside with the men, `camp.bench` is the reserves. `SQM.sync()` keeps them in step, so buying or losing a squad elsewhere still works. (`camp.men` is something older: records for named veterans.)
- Everybody has a name, health and kills. After a battle the dead leave an empty slot (on a win 30% of the fallen pull through, 50% with a living medic), the wounded heal over about a day and a half. Reserves are not lost when you are captured. Three volunteers turn up if you have nobody.
- Hiring one at a time works at any UNSC base (or parked beside one). The barracks sends a whole squad to the reserves if there is no room. One Spartan to a squad. Squad weapons go by kind of soldier (`s.grp`).
- Admin battles use the old fixed squads. Vehicles are unchanged: one entry each, and they come back after a battle.
- NEXT, part two: promotions (kills are already counted per man in `x`) and prisoners (rebels can join, Covenant are traded or questioned).

## Injuries and dead in space (Dec 26)

- **Ground (`squad.js`)**: a squad soldier who goes down is injured 55% of the time (75% with a living medic in his squad), otherwise killed. Decided the moment he falls (`s.hurtIn`). The old roll after the battle is gone. Injured (`m.i`, health under 0.5) = sits out battles until he heals (1.0 health a day, medics 25% faster). The player can patch him up in the fight (loot item `aid`, follows the body): he heals much faster.
- **Anybody with a name of his own is only ever injured**: the Strays, Sael and named veterans (`camp.sInj[who]` / `v.hurt` = time he is back, `SQM.out(who)`). Story deaths are untouched, and the opening hill is left out.
- **Space (`flight.js`)**: your ship at zero hull goes dark (`s.adr`), never explodes. Hold A / Boost to restart: 100%, 70%, 45%, 25% by how often it has happened, +25% after each failed try, 24 s of life support, back with 40% hull. Run out = rescued, fight lost. UNSC wingmen drift 65% of the time, and flying close for 2.6 s has a 75% chance to restart them. Covenant fighters drift 20%, aces never.

## The end of the Tithe, and becoming an ODST (Dec 26)

- **`last.js`** holds it: scene `brother` (set `choir`, the room behind the last door), mission `out` (Keep the Desk Open), scene `bars` (burial, Captain Haldane, promotion, frigate). Order in chapter 4: inside, brother, out, bars, fall, deepwell. `now: 1` on a beat starts a fight straight after a scene.
- **Eli is dead.** He is only ever seen from behind. Never show his face, how he died, gore, or prisoners hurting themselves. The Night Desk was tapes made ahead, and later chapters use his voice from tape (`desk`). Do not bring him back.
- **`out`**: 6 minute timer (`LIMIT`, starts at the charges). Freed people are the instanced figures from `HOLD.people` with the `walk` pose, moved along `WAY` as `R.f.safe` goes up. Six of them hold the cell door as a real squad (Arthur's lot). `st.f.arthur` if any lived. Choices left for later: `eli_rage`, `eli_guilt`, `eli_proud`, `rage_on`, `hold_on`.
- `TALE.deck(SM, R, opt)` in `tale.js` is the ship code both missions share. `deck.js` builds the extra room only for `out` (`far()`).
- **Rebirths**: 1 = `TALE.fx.promote` at the end of `bars` (life 1, 3 stars, one frigate `camp.f.f3`, ship name in `st.ship`). The Long Fall is now an ordinary story mission, the first ODST drop. Four Crates opens after `deepwell`, The Same Hill after `spire`.
- Story save version 6: anybody already past the Tithe goes back to `brother`, because the rest of the story changed.
- Admin > Story missions also lists the two scenes (`adm: 1`).
- The tier 2 frigate is in: see below.

## Your frigate, tier 2 (Dec 26)

- `frigate.js` (`FRIG(kit)` hull, `FRIG(kit, 1)` one turret) is our own design, approved by the user. Do not make it look like a Halo ship. Named after `camp.st.ship`.
- `flight.js`: `DEF.frigate` has `big: 1`. `captain()` = turrets follow the look (`F.aim`), RT fires them, LT fires the side facing the target (`m.side` reload, `SIDE` seconds), X launches Vega and Moss (3 times). `heavy()` = bumping along her whole length and ramming. `sph` = the balls she is made of for hits.
- Fight `duel`: against the `heavy` warship. Only in Admin > flying for now. The campaign does not use it yet.
- **Inside your ship**: `rooms.js` builds the rooms (`SHIPROOM.bridge/hangar/yard`), `aboard.js` (`ABOARD`) walks you round them with the space renderer (`FLY.gl()`; `FLY.view(id)` is the picture outside the window). Way in: "Board your ship" on the star map, or X; Admin > travel > Walk around your ship. Shown only when you own a frigate (`camp.f.f3`).
  - Done: bridge (map table to the star map, helm = free flight in the frigate, Night Desk radio, talk to Theo, Doc, Cas), hangar (crates, Pelican uses the OLD landing for now).
  - Crates: `camp.hcr` = tiers 0 to 2, three as a gift, then one per won battle, up to 9 waiting.
  - Next, agreed: shipyard (`yard` room is drafted but not reachable): colour, look, upgrades; side guns start at 2 a side and go up to 5. Then the flight down in the Pelican. Then medbay, armory and trophies, brig, crew room.

## PARKED, Dec 26: the big ship

The user asked to park the ship work and go back to the **early game**. Do not carry on with it until he says so. What is in the game works and stays in.
- Stopped before: the shipyard (room drafted as `SHIPROOM.yard`, nothing in it works), side guns 2 to 5 (she has 4 today), the Pelican flight down from the hangar, medbay, armory and trophies, brig, crew room, using the frigate in campaign fights, the top-down command view, tiers 3 and 4.
- Also still open: squad screen part two (promotions, prisoners).

## Starting as a nobody (early.js)

A **new game only** hands you things one at a time. The marker is `camp.st.f.nu` (set by `EARLY.fresh()` from the New campaign buttons). Without it `EARLY.st()` is 9 and everything is open: old saves and Admin are untouched.
- `EARLY.st()` comes from the story flags: 0 hill, 1 farm (rifle only, no squad, no credits, no loot on the hill), 2 after the farm (first pay, armory, cargo), 3 after `tone` (two Marines), 4 after the relay (Squads page, barracks), 5 after `key` (squad filled to five), 6 after the boats (second squad, Warthog, motor pool, jobs, any fight on the map), 7 after `after` (Pelican).
- `GIVE` = the hand-over cards and what they give. `TAB`/`ROOM`/`WHY` = what is shut and the reason shown. `CUT` = fewer enemies at the farm, relay and column.
- The Strays have their own mind (`freeUnit`) until stage 6, then they take your orders. They are always patched up for the next mission until then, and losing costs no squad or credits.
- New games start with the MA-9 (`EARLY.gun()`); the BR-7 is 250 credits in the armory. Old saves keep it for free.
- Test: `tools/tests/newgame.js [stop at beat] [beat to lose once]`.

## Two save slots

`SLOT` in game.js: slot 1 is the old key `zeta.camp`, slot 2 is `zeta.camp.2`, `zeta.slot` remembers which was open. `campLoad()` reads the open slot, `campSave()` writes only to it, `slotUse(n)` swaps (main menu only). "New campaign" goes to the empty slot if there is one; it only asks to erase when both are used. The main menu now works with a controller (`mmenu` in `uiRoot`). Test: `tools/tests/slots.js`.

## Jobs (jobs.js)

Optional small jobs between the missions: `TALE.jobs` (open rule, where to ask), the mission itself in `TALE.fights`, listed on the Quests page and in Admin under JOBS. Losing one costs nothing (`capture` is skipped). `alone: 1` = the Strays stay home.
- **Night watch** (done): open after `tone`, on Reach. Private Odell stands by the gate of every base (`SY.hubLive`). Map layout `gate` = `JOBS.plan` / `JOBS.build`. Teaches holding squads, cover, leaving your men to do something else. Lights go out, then the sky really gets light (`R.f.dawn`). Flag `j_watch`.
- Odell then joins a squad: a man with `m.star` (a name in cast.js without the `s_`) keeps his own face in every fight, and is only ever injured, never killed.
- **Missing patrol** (done): open after `relay`. Corporal Maddox by the gate. Map layout `trail` = `woods` / `woodsBuild` in jobs.js (`L.wood` crowds the trees along the trails). The dog leads (`follow(PATH.x)`), prints fade in as you come near. At the fork two men have their own clocks (step kind `both` in story.js); the squad can be sent to one. Saved men fight beside you, and Ansel (medic) and Wick (sniper) join if you reached them. Flags `j_patrol`, `saved_ansel`, `saved_wick`. Test: `tools/tests/patrol.js l|r|s [slow]`.
- `J.join(star, role)` puts a named man in a squad. A new job = an entry in `TALE.jobs` (`who`, `at`, `ask`), a mission in `TALE.fights`, a line in `TOLD`.
- **Supply run** (done): open after `key`. Perrin by the gate. Map layout `convoy` = `road` / `depot` in jobs.js: one 1.5 km road (`RW`) that doubles back to the Night watch gate; `at(s)` gives a point s metres along it. New vehicles `lorry` (ours, `BUILD.lorry`) and `rcar` (raiders, moved along the road by the mission, not by the AI). Two seats: `swapWeapon` on the truck swaps wheel and gun; Perrin does the other one (`Rn`, `J.run()`). Crates fall off as she is hit and are the pay. Test: `tools/tests/convoy.js drive|gun|idle [marines]` (the robot gets no help with shooting).
- `VW.gunT` = a target for a vehicle's gun that is not where you look.
- Test: `tools/tests/watch.js [marines] [lose]`.

## Harmony Farms, rebuilt (farm.js)

`F_.farm` is replaced by the mission in farm.js, on its own map layout `homestead` (`FARM.plan` / `FARM.build`, starts straight in first person). Same story beat, same scenes (`farm_ask`), same dog.
- Steps: wheat, dropship overhead (stand up or move and they see you), the wall and Roark's count, the ambush, the barn (80 s, or Doc opens it and burns his hands), the family to the cellar, the radio, the tone (enemies kneel; leave them and they walk away, shoot and they fight), the dog, open the tank, the bales, blow the tank when they crowd round the radio, The Burner, the end.
- `f.quiet` = nobody but the player fires (guns, grenades and the squad's grenade ability). `to(place)` moves the Strays; `R.f.ctl` turns off EARLY's own Strays control. `freeze(reg)` holds a squad still (`reg.jam`).
- `blaze(SM)` = fire and smoke you can add and turn up (`lev`) during a mission.
- `L.keepOut(x, z)` on a layout keeps trees, rocks and scattered cover out of a place.
- Enemy numbers are cut for new games by `EARLY.cut` as before. Test: `tools/tests/homestead.js [stand] [early] [slow] [shoot] [soon] [old] [nopic]`.

## Visgrad Relay, rebuilt (station.js)

`F_.relay` is replaced by the mission in station.js, on its own map layout `station` (`RELAY.plan` / `RELAY.build`, starts straight in first person, night, snow). Same story beat, same `cage` scene and choices, same recording.
- Steps: the hole in the wire, three desks in three huts you can walk into, Theo plays the last log (the dish turns by itself, all lights on, every enemy kneels for 10 s: `kn`), the cage, charges on the dish, behind the concrete, drop the dish on the squads under it, hold the pad, the Pelican, 34 s on the tail gun (a dropship you can shoot down), out.
- Being seen: standing in a searchlight (`lights`, walls and huts give shade: `shade`), or in front of a patrol. `f.see` fills, then `rouse(why)` starts the fight early. Shooting does it too. The mission carries on either way.
- The ride: `f.ride` is the clock. You are pinned to the ramp each step (`elv`), the machine gun is lent with `equip` and given back by `SY.undo`; `RELAY.riding` stops weapon swapping. Your men are `aboard` and hidden.
- `L.bare(x, z)` on a layout keeps grass off a floor. `FARM.kneel(soldier, k)` is shared with the farm.
- Test: `tools/tests/visgrad.js [run] [fire] [soon] [miss] [old] [lose] [nopic]`.

## Cas (cas.js, Dec 26)

Direction from Caden: Cas is torn like Reiner in Attack on Titan. He truly loves the squad AND his people, and it breaks him. He passes times and places to a friend on Freeport (Teague) to get families out. **He is the reason the Covenant came to Saltmarsh Docks**, so Roark's leg or death is on him, and only he knows. Our own story, no copied plot or lines.
- Done (part 1): his mind (`BRAIN.person('cas')`), scenes `cas_gate` (after `b_tea`) and `cas_after` (after `b_after`), clues in `key`, the docks, `after`, the relay. `guilty` in his lines = `b_docks` and not yet `cas_known`. A third entry in `TALE.talks` (1) = plays before anything else he has to say. `~ late` moves the clock to night.
- Done (part 2): `theo_tape` plays at the farm after `b_after` (`HOME.tape`). The tape shows a third click: a Covenant relay. Sets `cas_known` and one of `cas_alone` (then `cas_owes` he tells them himself, or `cas_pact`), `cas_squad` (`cas_stays` / `cas_out` / `cas_unforgiven`; he keeps to the yard) or `cas_quiet`. Test: `tape.js`.
- Next: the breaking point on Freeport, with three endings: a last stand, leaving with his people, or staying.
- Flags the next part can use: `cas_seen`, `cas_let`, `cas_kept`, `cas_warned`, `cas_told` (you gave him a time or a number), `cas_yes`, `cas_who`, `cas_inside`, `cas_radio`, `cas_near`, `cas_absolved`, `cas_suspect`.
- Never write him wanting to die or hurting himself. Tests: `castalk.js`, `mindrun.js cas`.

## The Strays' farm (home.js), where you live
- After the ride off the hill the Pelican lands at the farm (`HOME.arrive`, called from `next()` in story.js). Welcome scene `home_in` (or `home_late` for a save that was already past it), then Roark's plan at the table.
- **Missions that start at the table:** give the beat `brief: 1` in tale.js and write a scene `<id>_brief` with the choices `~ set go_truck` and `~ set go_pel`. farm and relay have one. The story marker points at the farm until you set off; flying to the mission yourself still works.
- `HOME.pending()` the mission waiting on the table, `HOME.depart` truck or Pelican leaving, `HOME.PIN` where it is on Reach's map, `HOME.go(b)` "Go there now".
- `at_home` is a story flag that is only set while you are there: `{at_home?barn words:tarp words}`. `HOME.words` swaps tent for barn in talk.
- **Changes over time** are in `things()`: dog bed, graves, jars and hens (farm), Gerald (relay), tea tin, the key, the boats' drawings, Roark's chair, job mementoes, Eli's bunk.
- Camp scenes play here or at any base, as before. The Strays' corner at the other bases is unchanged.
- A roof's shadow also blocks point lights here, so `HOME.tick` warms the light indoors.
- Tests: `homecoming.js [truck|pel]` (the whole way in), `dairy.js` (pictures), `dairywalk.js` (can you reach everything).

## Speed (game.js)
`trimSoldier` (called by `lodSoldier`): only big parts cast shadows, tiny parts not drawn far off. `warmBattle` / `warmScene`: everything built and uploaded while loading. `LODQ` spreads late arrivals over frames. Frame counter: Controller settings. Measure with `tools/tests/perf.js`.

## Levelling (game.js)
Level L to L+1 costs `lvNeed(L)` (300 rising to 1200). `camp.lv2` / `camp.rk0` keep an older save's level and rank. Skills: `sxNeed` doubled. Gun upgrades: `camp.mk`, `camp.parts` (from battles), bought on the gun bench, commander only. Test: `levels.js`.

## Saves (game.js, Dec 26)
Slot 2 now has its own old `save` store (`saveKey`). Menu > Back up / restore gives every save as text (`backupText`, `backupRestore`, keys in `BKP`: add new save keys there). A failed save shows a red warning (`saveFail`). Test: `backup.js`.

## Story and Career (game.js, Dec 26)
`GAME` is story or career, picked on the main menu. Story keeps the old save keys; career uses `zeta.career`(.2) and `zetaFront.career.v1`(.2). A career camp has `camp.game === "career"` (`camp.mode` is the battle type, not this). `careerStart()` = two Marines, MA-9, 500 credits. story.js keeps the story off in a career, so EARLY, HOME and JOBS stay off. LIFE promotions are shut in career until evaluations exist. Every new-campaign button goes through `newGame()`. Next: operations list, then service record and promotion evaluations (plan in the project audit doc). Test: `career.js`.

## Career ranks and ODST
- Career rank comes from level (LVRK in game.js): Sergeant 10, ODST upgrade 20, Major/Spartan 30, level cap 50. Story ranks still come from XP.
- ODST is the final upgrade on the talent tree (LIFE.card): level 20, 10 points spent, 8 battles won, then the drop mission 'cdrop'.
- Not built yet: ODST Specialist and the Spartan upgrade at 30. Test: tools/tests/odst.js

## Ranks and skills work together (Dec 27)
- Caden wants both: the 25-level specialization layers move you up in rank, and your rank sets how high the 18 skills can go. RKL in game.js: Marine 30, Sergeant 50, ODST 75, ODST Specialist 90 (Story only), Spartan 100. Attributes and focus decide how close to that you get. A level already earned is never taken away. Test: tools/tests/skillcap.js

## Career specializations (replaces "Career ranks and ODST" for promotions)
- SPEC in life.js: class XP from battles for the specialization being played, 25 levels per rank layer. Max a layer at your rank to move up (Marine > Sergeant > ODST > Spartan). A new specialization starts at its Marine layer.
- Stat boosts stay on the player in every specialization and never pass Spartan. Skills stay with their specialization. No ODST Specialist in Career.
- Career Marine: 65% health, 60% damage. The 1-50 level only unlocks squads and gear.
- Built: Tactician Marine and Sergeant layers, ODST through cdrop, one pick per column. Sniper is built too (issued a DMR; switch by tapping it). Heavy is built too (LMG main, machine gun or rockets in the heavy slot). Breacher is built too (shotgun, grenade launcher at Sergeant). Next: ODST layer, then retire the old talent tree. Test: tools/tests/spec.js

## Enemy health and body motion
- Every enemy type has one health on every planet (COVHP in clashTune). Later planets hit harder and send more Elites and Brutes. Back-shot bonus is judged from the soldier's own back. Test: tools/tests/hp.js
- FLOW in game.js: springs that carry the body over the legs (lean, plant, bank, shoulder swing, knocked by hits). Rows for Elite, Brute (heavy; staggers after losing 30% of his health quickly, look only) and Jackal (darting head, shield kept up). The Grunt has no row on purpose: Caden tried new Grunt motion and did not like it, so he keeps his original movement. Film any unit with tools/tests/film.js, strips with an.js (new acts: go, stop, curve, hits).

## How each rank feels
- RFEEL in game.js, one row per rank (Marine, Sergeant, ODST, Specialist, Spartan): sprint, stamina, jump, gun kick, shake under fire, punch, reload, slide, footsteps, breath, visor range, leading squads. feelTick runs it. Health and gun damage are NOT in it. Works in Story and Career.
- Test: tools/tests/rankfeel.js. In the admin view you can pick any rank to compare.
- Next: turn the bigger perks into things you do; guns with magazines underneath and new reloads; then Grunt, Brute and Jackal movement.

## Guns and reloads
- Assault rifle, battle rifle, SMG and marksman rifle rebuilt in gunArt: magazines underneath (boxMag), handle() is the charging handle you can work. A gun's stats are not touched here.
- First person reloads: fpMagRl (magazines) and fpShellRl (shotgun, lever rifle) near fpTick. s.rlE = 1 when the gun ran dry (empty drops, bolt is worked), 0 when topping up. The rocket and grenade launchers and plasma guns keep their older reloads.
- Look: tools/tests/hands.js out ar@0.24 and guns.js. Film: tools/tests/reload.js ar,shotgun

## Surfaces on soldiers, guns and vehicles
- `LOOK.skinMat(mode)` in look.js draws them: 0 a soldier's joined plates, 1 a gun in someone's hands, 2 our vehicles, 3 Covenant vehicles, 4 vehicle crew, 5 faces. Kinds of surface are in `LOOK.SRF`.
- A builder says what a paint is with `srf('cloth', mat(...))` in game.js. Anything unnamed is told by its colour (`srfOf`). `joinGeo` writes the kind, the place on the plate and the mud into each soldier's close-up shape.
- Only close soldiers wear them (`skinUp`, called from `lodSoldier`). Far off it is plain paint. `skinCheck` puts everyone back in plain paint if the screen card refuses the shader.
- Look at them with `node skins.js marine,elite OUT` (add a folder and `side` for a side view).
- The Elite has long legs: `legLen` 1.41, `mk` shrinks the whole build so he is not a giant, `tall` raises where shots can hit him. `scale` still means his size in the rules.

## Shots and effects
- `FX2` in game.js (just before `PK`) draws every tracer, bolt, flash, spark, puff, burn mark and explosion in one batch. `FX2.put` adds one bit; `FX2.hit` is a round landing (metal, stone, wood, dirt, or plasma on anything), `zap` a shield hit, `muzzle` a shot leaving a barrel, `boom` an explosion, `burn` a mark on the ground.
- Bullets, plasma, motes, globs and flame have no model of their own any more (`FX2K`). The batch draws them from `projs`. Rockets, shells, mortars and grenades keep their models.
- If the screen card refuses the shader, `FX2.check` turns it off and the old effects come back.
- Film it with `node fxfilm.js DIR OUT hour [stills]`.

- Firefights are long range: foot ranges are x1.3 (loop after DEFS.carap), Covenant hold ~0.85 of range and charge only up close. `tools/tests/range.js` measures shooting distance and doubling back.

## Soldier page and the ODST and Spartan layers (Dec 27)
- One Soldier page: rank ladder, skills and specializations together. `ATR` skills now have four perk pairs (only append).
- Career layers per specialization: Marine, Sergeant, ODST, Spartan. ODST layer opens after the drop, Spartan layer after the new trial mission `cspar`. None of the new perks add health or gun damage.
- New perks use `pk()` bonus keys (see `FX` in life.js). Test: tools/tests/layers.js.
- The Talent tree tab is gone (Dec 27): talents show under their column on the Soldier page (`TALAT`, `sxTalPane`). camp.sk, points, prerequisites and rank locks unchanged. Test: tools/tests/talents.js.
