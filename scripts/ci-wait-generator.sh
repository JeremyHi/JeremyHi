#!/usr/bin/env bash
# Wait for the build job to publish the generator binary for this run.
set -euo pipefail
mkdir -p _generator/target/release
for _ in $(seq 1 180); do
  if gh run download "$GITHUB_RUN_ID" --name generator-bin --dir _generator/target/release; then
    chmod +x _generator/target/release/site
    test -x _generator/target/release/site
    exit 0
  fi
  sleep 1
done
echo "Timed out waiting for generator-bin" >&2
exit 1
