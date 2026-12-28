# Zeta Front road map
"go" = build the next step. Order can change any time.

## Now (Dec 27): build out everything we already have
Caden's direction: no new side ideas for now. Take each thing already in the game, make it look better and go deeper. Story is left alone unless he asks. One step at a time, picture first for big screen changes, "go" for the next one. Survey pictures were taken of every menu, model and battle map; weakest first:
1. **Levelling back up front.** The 18 skills, 6 attributes and 72 perks still run but sit two taps deep, next to a second talent tree and the specializations. One "Soldier" page, Bannerlord style, reached straight from the Skills tab; more perk steps than 25 and 60; skills matter more; the old Career talent tree folded in with points kept.
2. **The planet map.** Flat blue cylinders and blocky trees and bases. Real terrain, towns, bases, armies and roads, plus more to do between fights.
3. **Outpost and base buildings.** 60 to 960 triangles each, vehicles have up to 55,000. Rebuild UNSC and Covenant buildings; make outposts worth holding.
4. **Menus.** Quests, Cargo, War and Skills are mostly empty space. Quest details and tracking, trading, a war map, people pages.
5. **Squads.** Soldiers with their own skills, traits, gear and records; better orders.
6. **Enemies and battles.** Better bodies (not the Grunt), more kinds of enemy leader, more battle events and goals; darker, grimmer light.
7. **Vehicles.** Shrike, Hailstorm and Anvil detail; vehicle upgrades and damage you can see.
8. **Guns and gear.** Older reloads (launchers, plasma), more gunsmith parts, armour sets with a purpose.
9. **Space.** Parked by Caden until he says so.
- Done: squad banners are real flags with a mark for each side (were flat green boards).

## Now: battles feel alive
1. **Living backgrounds.** Frigates and corvettes hanging in orbit, a Covenant cruiser over the horizon, ships trading fire, flybys, dropships, distant tracers and explosions, burning wrecks. More going on around each map.
2. **Smarter, smoother troops.** Pathfinding update. Troops use what is around them: vault low walls, lean at corners, brace on cover, duck through doors. A proper dive for cover. Better blending between moves.
3. **Gear and armor variety.** Marines and ODSTs look different from each other and from squad to squad: helmets, vests, packs, pads, visors, roles you can spot. New armor slots for you (visor, forearms, knees).
   - Done (Dec 24): visor, forearm and knee slots (17 new pieces, some with small bonuses), the fitting room, and the new pieces on squads too.

## Next: your soldier
4. **Skills screen.** 18 skills that grow as you use them, attribute and focus points, pick-one-of-two perks. Skills decide which guns you can carry. Marines small arms only, ODSTs more, Spartans nearly everything.
   - Done (Dec 24).
5. **Gun customization.** Suppressors, sights with their own view, grips, stocks, magazines, barrels. Changes how the gun looks, sounds and shoots. Bought in hubs.
   - Done (Dec 24): the gunsmith, 23 parts and 7 paints.
6. **Headshots and injuries.** Damage by body part, limping, bad aim, bleeding, instead of limbs just flying off.

## Then: the world
7. **Ground to space.** Swap between Warthog and Pelican, climb through the atmosphere into orbit with no hard cut.
   - Done (Dec 24): Warthog and Pelican swap on Reach, once you have the Pelican (button or X). The climb is in: one flight through a cloud layer to the curve of the planet and out to the star map, and the same back down with re-entry glow. Button or D-pad up; tap, A or B skips.
8. **Arcadia.** Jungle planet under attack, working the way Reach does.
   - Done (Dec 24): 11 places, 6 named commanders, 13 captains, jungle battle maps, jungle bases.
9. **Freeport.** Rebel-run desert planet.
   - Done (Dec 24): 10 places, 6 named commanders, 14 captains. The enemy here is the rebels, with full armies, gun trucks and stolen Pelicans. Covenant raiders roam the roads.
10. **All planets at once.** The war goes on everywhere, with news and calls for help. A planet can fall while you are away.
   - Done (Dec 24) for Reach, Arcadia and Freeport: they fight on at half speed, either side can launch a big push, a distress call gives you 10 days, relief may come, a lost planet can be retaken with a 600 credit landing, a freed one can be attacked again. Fleets that win a siege over these three land 150 troops instead of taking the planet outright.
11. **Covenant vehicle finish.** Wraith, Shrike and Carapace get the same detail as the UNSC ones. *All three done (Dec 24).*

## Done lately (Dec 24)
- The base streets: all 33 bases are real places now, each with its own ground, buildings and surroundings. A stone town hall with a clock, a frigate on the slip at Aszod, a harbour with cranes, a dam, farms, a village in giant trees with rope bridges, snow domes, desert towns with cloth over the street, camps under Covenant spires. Shop fronts with lit windows and signs, an officer's map tent, a statue with the names of soldiers you have lost, street lamps after dark, shadows, closer camera.
- The look of the battlefields: 26 painted surfaces (plaster, brick, stone, planks, roof tiles, corrugated metal, concrete, sacking...) on everything that is built; village houses with timber, shutters, door frames, chimney pots and ivy; real windows and doors; barns, forts and churches redone. Grass that sways and parts around your boots, wheat fields, vines, leafy trees, pines, palms, ferns, bushes, craggy boulders, rutted tracks and cobbles. The fog of war no longer shows as a black line at eye height.
- The gun in your hands: metal that reflects the sky you are under, chipped edges, glass in the scopes, a maker's plate with a serial number, its own shadow, and dark when you step into the shade. Sculpted gloves with seams, camouflage sleeves for Marines, ribbed suits and arm plates for Troopers and Spartans.
- The story, "The Strays": our own tale in five chapters. A squad nobody wanted, a dog you name, a sound that counts down before planets burn, and a brother who might be alive. 17 story scenes at camp or on location, 8 story missions with their own goals (people to save, valves to close, choices against a clock), 18 squad talks, choices that are remembered, three endings that change the war on Reach.
- The Strays' camp in every base: talk, cards for credits, a late-night radio show that follows your war, recordings you find in the field, a wall of names, the dog. The four of them fight beside you in every battle.
- Faces: 26 named people have sculpted heads that blink, look and talk. Real clothes, hats, beards.
- Gold markers for the story on the map, the edge of the screen, the small map and the quest page ("Go there now" takes you straight in).
- First-person controller feel: round dead zones with an outer edge, look and walking that start and stop almost at once, click to run (keeps running), crouch at a run to slide, climbing over low cover (A, or just run at it), aim assist that eases in, follows a moving enemy and never works through walls, field of view, head movement, vibration, turn boost, tap to aim. The settings page shows both sticks live. Streets, shops, planet and galaxy maps read the sticks the same way, and you can look up and down in hubs. Measure it with `tools/tests/feel.js`.
- Eleven new guns (23 in all): Rancher lever rifle, Hornet carbine, Sparrow machine pistol, Mauler heavy rifle, Ripsaw light machine gun, Gale auto shotgun, Longreach sniper, and four captured alien guns: Vael lance, Hive caster (seeking motes), Brute masher, Furnace cannon. All have shop spots, skill and rank needs, first-person views, recoil and sounds; the seven human ones take gunsmith parts. The armory is wider to fit them. Who carries what in the squads is unchanged on purpose (the owner asked to leave loadouts alone for now).
- Moves, second pass: guns kick back and climb, reloads happen at the chest with a magazine you can see, two-handed gun butts, left-hand grenade throws, three real sword cuts, Brute axe and fist blows, idle habits per species, hand signals, cheering. NPC grenades now leave the hand about a third of a second later, when the arm comes over.
- New Jackal: bird build, crest and beak that move, four looks.
- Vehicles, second pass: Mongoose rebuilt as a proper quad bike (rider astride, handlebars that turn, springs, gunner on a turntable); Falcon rebuilt (glass canopy with two pilots, round engines, shaped rotors); Scorpion tracks run link by link; treaded tyres and dished rims on every truck, each wheel follows the ground; real marines in the Falcon and Petrel doors with hands on the grips; gunners sway and take the recoil. Riders no longer trail a frame behind a moving vehicle.
- Soldiers' hands have a palm, four jointed fingers and a thumb. Crews far away use their plain cut, so vehicles cost less to draw at a distance.
- Headshots and injuries: damage by body part and by gun, leg wounds limp, arm wounds spoil aim, heavy body hits bleed, limbs only come off to heavy rounds and blasts, body figure on the HUD.
- Living backgrounds: fleets in orbit trading fire, a flagship burning the ground over the horizon, falling wrecks, battles beyond the hills with tracer and smoke. Close squad flags hidden in first person.
- Smarter troops, first pass: enemy squads pick fighting positions, flank, focus fire and flush out campers; vaulting low cover, peeking round tall cover, a real dive and get-up, routes through alleys. Elites rebuilt: lean muscle, lapped plates, three cuts per rank. Doorways done (Dec 24): real doors and windows on the bunkers, squads hold windows, line up on a door, throw a grenade in and clear the room; city buildings are entered one by one.
Riding on vehicles, 24 captains on Reach, 20 captains on the star map, 11 battle maps, shop freeze fix, real-size guns, ship scale, last-enemy markers, new HUD, new pause menu, controller menus, recorded sounds, trigger fix.
