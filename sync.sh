#!/usr/bin/env bash
# Copies the playable files of each game from its source branch into its folder here.
# Usage: ./sync.sh            all games
#        ./sync.sh fireline   one game (or several)
# Then look at the change, commit it, and push main. GitHub Pages does the rest.
set -euo pipefail
cd "$(dirname "$0")"

# folder | source branch | folder in that branch (. = root) | files to publish
GAMES='
long-burn|longburn|.|index.html gallery.html mercury.html style.css js
roche-limit|claude/gracious-babbage-b3pukh|.|index.html style.css src vendor
perspective|claude/great-euler-d6i04r|perspective|BUILD
delta-v|claude/optimistic-carson-hti4n7|delta-v|index.html dist
fireline|claude/loving-galileo-8ucsru|fireline|index.html dist
hard-entry|hard-entry|hard-entry|index.html js
holdout|holdout|.|index.html
'
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
while IFS='|' read -r name branch from files; do
  [ -n "$name" ] || continue
  if [ $# -gt 0 ] && [[ " $* " != *" $name "* ]]; then continue; fi
  git fetch -q origin "$branch"
  commit=$(git rev-parse FETCH_HEAD)
  mkdir "$tmp/$name"; git archive "$commit" | tar -x -C "$tmp/$name"
  src="$tmp/$name/$from"
  if [ "$files" = BUILD ]; then
    (cd "$src" && npm ci --silent && npm run build >/dev/null) </dev/null
    src="$src/dist"; files=$(ls "$src")
  fi
  rm -rf "./$name"; mkdir "$name"
  for f in $files; do cp -r "$src/$f" "$name/"; done
  echo "$name  <-  $branch ${commit:0:7}"
done <<< "$GAMES"
