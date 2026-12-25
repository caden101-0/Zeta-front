# Test tools
Computer tests only: nothing here runs on an iPad or with a real controller, and sound can't be heard.

- `bash tools/check.sh` must print `0 0`. Run it before every commit.
- `bash tools/setup.sh`, then `cd /tmp/prev && node <test>.js`. Run setup again after each change. Pictures land in `/tmp/arm`.
- Tests need Playwright (`/opt/npm-tools/node_modules/playwright`) and Chrome (`/usr/bin/google-chrome`). Drawing is very slow, so tests step the game directly. Blocked accounts.google.com lines are harmless.

| Test | Checks |
|---|---|
| ai1 (`q` = only averages) | 22 battles of 90 s: losses each side, stuck men, cover, step time. About 4 minutes |
| mv `marine,elite dive,vault,getup,slide,peek,limp` | film strips of moves |
| elites, tm | model line-ups. `node tm.js '[["marine",{}],["brute",{}]]' out.jpg` |
| tr, fs, ih | first-person battle, sky, injury figure |
| inj1 | damage by body part |
| sw | sky battle on four maps |
| sm | every map loads (a `gen_reach_sword ERR` line is an old test name, harmless) |
| hd, hd4 | HUD, pause menu, shops and skill tree by controller |
| h1, k4, st1 | hub shops, captain battles and an old save, riding vehicles |
| sk | skills screen: points, perks, gun rules, controller, gains |
| gs | gunsmith: every part on every gun, buying by controller, sight views |
| ft | fitting room: every armor piece on all three suits, buying, bonuses, first-person arms |
| dr | doorways: a squad clears a building through its door, both sides, on two maps |
| wl | every planet's map from above and close up: roads, bases and armies on dry ground |
| wb | battles on Arcadia and Freeport, rebels as the enemy, named commanders on the field |
| lf | the flight up and down, step by step, with stills; skipping lands in the same place |
| wd | the background war for many days with nobody helping: pushes, calls, falls |
| wo | bases on the new planets, losing, retaking and winning a planet, saves old and new |
| an | film strips of a soldier or alien doing a move: `node an.js marine,elite melee,reload near zoom` (`zoom`: hands and gun up close); pictures in /tmp/arm/an_KIND.jpg |
| veh | vehicle line-up, four sides each: `node veh.js mongoose,falcon`; add `x,y,z,distance` for a close-up |
| ride | you at the wheel of each vehicle, seen from outside; wheels, tracks, handlebars and rider checked |
| guns | gun line-up from three sides: `node guns.js ranch,snp:x10+supp` (parts after the colon) |
| gunfire | you fire every gun at frozen Brutes: what flies, damage a second, reloads |
| feel | first-person controller feel in numbers: look and walk start and stop times, stick shape, run, slide, climbing over cover, aim assist (give it another copy of the game's folder to compare) |
| saga `scenes` / `look <scene> <line> [base]` / `camp [base]` | the story: every scene played with random answers; a picture of any line; the squad's camp |
| saga `fights [id,id] [flags]` / `see <id> <step> <distance>` | a robot plays the story missions to the end and checks the story moves on (`PICK=1` or `PICK=none` for the pier); first-person picture of any step |
| saga `tour` | an old save meets the story with a pretend controller: opening, map marker, quest page, camp talks, cards, radio, names, dog |
| looks, plants | every painted surface on one sheet; every plant, boulder and track |
| world `out map,map [hour] [x,z,heading;...]` | what maps look like from eye height, four views each |
| play `out map x,z,heading [hour]` | a real screenshot from the player's eyes with gun and HUD |
| hands `out guns [map] [x,z,heading] [hour] [stage 0-4] [aim]` | your gun and gloves up close, a picture each. `lmg:2` adds a forearm piece, `ar@0.4` stops part way through a reload |
| people `out key,key [face]` | named people close up: `node people.js x s_roark,okoro face` |
| dog | the dog from all sides |
| room | the shops from inside: `node room.js armory,barracks` |
| bases `out base[@planet] [hour] [x,z,heading;...]` | what a base looks like while you walk in it; `top` for a view from above |
| bflow `base[@planet] [hour] [WxH]` | a walk through a base with a pretend controller: street, four shops, officer, gate, map, a battle, back again. Real screenshots in /tmp/arm/bf_* |
| sh, se | guns, trigger, engine and space sounds |
| sc, fpg, le | star map sizes, first-person guns, last enemies |

Normal numbers (Dec 24, 2026): ai1 averages about 18 UNSC and 25 Covenant lost, 2% stuck, step under 4 ms.
