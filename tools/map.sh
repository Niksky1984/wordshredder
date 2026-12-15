#!/usr/bin/env bash
# Word Shredder code map: every function / const in the big pages with its line number.
# Use it instead of reading the files (each page is ~90k tokens).  Usage: tools/map.sh [file.html] [filter]
cd "$(dirname "$0")/.." || exit 1
files=${1:-"shared.js index.html admin.html parent.html editor.html"}
for f in $files; do
  echo "== $f ($(wc -l < "$f") lines)"
  grep -nE '^(async )?function [A-Za-z0-9_$]+|^(const|let) [A-Z_a-z0-9$]+ = (\(|async|\[|\{|[0-9"'"'"'`])' "$f" \
    | sed -E 's/^([0-9]+):(async )?function ([A-Za-z0-9_$]+).*/\1 \3()/; s/^([0-9]+):(const|let) ([A-Za-z0-9_$]+).*/\1 \3/' \
    | { if [ -n "$2" ]; then grep -i -- "$2"; else cat; fi } | paste -sd' ' | fold -w 200
done
