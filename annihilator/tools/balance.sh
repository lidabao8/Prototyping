#!/usr/bin/env bash
# One low-priority process per map, side by side. Usage: tools/balance.sh [tries] [runs]
cd "$(dirname "$0")/.."
for m in line sine saddle; do nice node tools/bot.mjs "${1:-6}" "${2:-6}" $m & done; wait
