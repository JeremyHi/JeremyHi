#!/usr/bin/env bash
# Render _site, reusing a cached generator binary when the workflow restored one.
set -euo pipefail
npx vite build
bin=_generator/target/release/site
if [ -f "$bin" ]; then
  chmod +x "$bin"
  "$bin"
else
  cargo run --locked --release --manifest-path _generator/Cargo.toml
fi
node scripts/cache-scenes.mjs
