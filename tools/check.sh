#!/bin/bash
# Quick check: does game.js parse, and do whole battles run without errors? Must print: 0 0
cd "$(dirname "$0")/.."; R="$PWD"; for f in game.js look.js town.js cast.js story.js hold.js deck.js hill.js frigate.js flight.js tale.js brain.js minds.js bond.js loot.js life.js squad.js last.js rooms.js aboard.js early.js jobs.js farm.js station.js cas.js home.js; do [ -f $f ] && { node -e "new Function(require('fs').readFileSync('$f','utf8'))" || exit 1; }; done; bash tools/setup.sh >/dev/null
GAME="$R/game.js" node tools/sim.js >/dev/null 2>/tmp/s1.err; a=$?; GAME="$R/game.js" node tools/sim-ai-player.js >/dev/null 2>/tmp/s2.err; echo $a $?; grep -h -A3 Error /tmp/s1.err /tmp/s2.err | head -6 | cut -c1-200
