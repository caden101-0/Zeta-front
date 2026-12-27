#!/bin/bash
# Run once per chat, and again after every change, before any test. Copies the game to /tmp/prev, where the tests look for it.
cd "$(dirname "$0")/.."; mkdir -p /tmp/prev /tmp/arm
cp game.js look.js town.js cast.js story.js hold.js deck.js hill.js frigate.js flight.js tale.js brain.js minds.js bond.js loot.js life.js squad.js last.js rooms.js aboard.js early.js jobs.js farm.js station.js cas.js home.js ships.js void.html index.html sfx.js /tmp/prev/; [ -f sfx2.js ] && cp sfx2.js /tmp/prev/; cp tools/tests/*.js /tmp/prev/
if [ ! -f /tmp/prev/three.min.js ]; then (cd /tmp && npm pack three@0.128.0 >/dev/null 2>&1 && tar xzf three-0.128.0.tgz package/build/three.min.js && mv package/build/three.min.js /tmp/prev/); fi
ls /tmp/prev/three.min.js
