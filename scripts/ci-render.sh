#!/usr/bin/env bash
# Render _site with the generator binary built by the workflow's build job.
set -euo pipefail
bin=_generator/target/release/site
if [ ! -x "$bin" ]; then
  echo "Missing generator binary: $bin" >&2
  exit 1
fi
npx vite build
"$bin"
node scripts/cache-scenes.mjs
