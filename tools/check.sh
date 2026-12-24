#!/bin/bash
# Quick check: does game.js parse, and do whole battles run without errors? Must print: 0 0
cd "$(dirname "$0")/.."; R="$PWD"; node -e "new Function(require('fs').readFileSync('game.js','utf8'))" || exit 1; bash tools/setup.sh >/dev/null
GAME="$R/game.js" node tools/sim.js >/dev/null 2>/tmp/s1.err; a=$?; GAME="$R/game.js" node tools/sim-ai-player.js >/dev/null 2>/tmp/s2.err; echo $a $?; grep -h -A3 Error /tmp/s1.err /tmp/s2.err | head -6 | cut -c1-200
