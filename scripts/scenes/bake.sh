#!/bin/sh
set -eu
: "${SCENE_CACHE:?Set SCENE_CACHE to the local model cache}"
clang++ -std=c++17 -O3 scripts/scenes/air.cpp -o "$SCENE_CACHE/air"
"$SCENE_CACHE/air" "$SCENE_CACHE/flow.raw"
node scripts/scenes/textures.cjs
python3 scripts/scenes/reconstruct.py
node scripts/scenes/pack.cjs
python3 scripts/scenes/foliage.py
