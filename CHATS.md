# Zeta Front: how the chats work

Several Claude chats work on this same game. Read this first.

- **Code:** this repo, branch `main` (public). `PLAN.md` is the road map. `tools/README.md` explains the tests.
- **Playable game:** the owner's private artifact titled "Zeta Front - Battle Prototype". Find it by listing their artifacts.
- **Played on:** iPad with an Xbox controller. Claude can only test on a computer, and should say so.

## The one big rule
Almost everything is in one file, `game.js` (about 14,000 lines). Two chats changing it at the same time will overwrite each other. **Work in one chat at a time.** Finish, save to GitHub and update the game, then switch.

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
| 1. Combat and AI | Guns, damage, injuries, enemy thinking, squads, pathfinding, animations | Doorways, balance from play feedback |
| 2. Models and maps | Soldiers, aliens, vehicles, battle maps, sky, lighting | Covenant vehicles (Wraith, Shrike, Carapace), new armor slots |
| 3. Soldier, skills and menus | Skills, gun customization, shops, HUD, pause menu, controls | Bigger skills screen, then gun customization |
| 4. Galaxy and campaign | Star map, planets, hubs, captains, story, space battles | Ground to space with no hard cut, then Arcadia, then Freeport |
| 5. Bugs and testing | Crashes, slowdowns, anything broken while playing | Whatever comes up on the iPad. May fix bugs in any area |

## Things already decided
- Private fan game with original designs, not copies of Halo characters.
- Keep the original Grunt design. The Exarchs keep their old bodies.
- Don't make the Spartan stronger. Marines and Sergeants have no shield. The 20 second revive stays.
- Marines carry small arms, ODSTs more, Spartans nearly everything. Guns must also be bought and need skill.
- Never remove a game feature without saying so.
- Short, plain replies. "Go" means do the next step, ship it and report.

## Bigger skills screen: planned, no code written yet
- Keep the current skill tree as its own tab.
- Add a Skills tab: 6 attributes with 3 skills each (18 skills). Skills go from 0 to 100 by using them.
- Attribute and focus points raise how fast and how far a skill can grow.
- Perks at level 25 and 60, pick one of two. Every perk must really do something.
- Guns need a rank, a purchase and a skill level. Guns already owned in old saves stay usable.
