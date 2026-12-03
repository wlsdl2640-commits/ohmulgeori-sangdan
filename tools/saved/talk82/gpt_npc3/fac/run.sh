#!/bin/bash
# 쓰기: bash run.sh <key> ... (차례로 하나씩)
export CODEX_HOME='D:\Tools\codex-home'; export PATH="/d/Tools/npm-global:/d/Tools/nodejs:$PATH"
for k in "$@"; do
  d="/d/work/ai-test/codex_npc3/fac/$k"; w="$(cygpath -w "$d")"
  imgs=(); for f in "$d"/refs/style_ref.png "$d"/refs/warrior_final.png "$d"/refs/hermina_ref.png; do [ -f "$f" ] && imgs+=(-i "$(cygpath -m "$f")"); done
  cd "$d" && codex exec --skip-git-repo-check -s read-only -C "$w" "$(cat prompt.txt)" "${imgs[@]}" < /dev/null > run.log 2>&1
  /d/Tools/Python313/python.exe /d/work/ai-test/codex_npc3/prep.py "$d" > prep.log 2>&1
  echo "$k done" >> /d/work/ai-test/codex_npc3/fac/progress.log
done
