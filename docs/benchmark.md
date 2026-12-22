# Generator comparison • 22 December 2026

The production generator is Rust. All candidates generate the same static HTML and assets for Caddy. Browser behavior and transfer size tied, so generation time and memory decided the choice.

## Measurements

Apple Silicon, fresh processes, dependencies installed, one untimed round and seven timed rounds in shuffled order. Clean runs start without an output directory. Rebuilds touch contact.html first and use the standard build with existing output. None of the candidates uses an incremental dependency graph. Times include rendering, copying files and writing metadata. They exclude the common Vite step and installing or compiling tools.

| Renderer | Median clean | Median rebuild | Median clean peak RSS |
| --- | ---: | ---: | ---: |
| Jekyll on Ruby 3.2.2 | 666 ms | 650 ms | 91 MiB |
| LiquidJS on Bun 1.5.0 | 217 ms | 194 ms | 64 MiB |
| LiquidJS compiled by TypeScript 7.1.2 on Node 26.15.1 | 111 ms | 113 ms | 63 MiB |
| Rust 1.100.1 release binary | 18 ms | 21 ms | 4 MiB |

Bun varied from 88 to 789 ms on clean runs. The Rust binary took 16–21 ms. A fresh Rust release compilation with dependencies already downloaded took 11.62 s. This cost matters on a cold CI runner, so the workflow caches Cargo dependencies and build output. The numbers describe the renderer alone. They cannot predict total CI time.

All 67 paths matched baseline e83860b. The only changed file was feed.xml, which drops the Jekyll generator and uses a UTC timestamp ending in Z. Output totaled 1,434,240 bytes versus 1,434,318 previously. JavaScript stayed at 5,872 bytes.

Headless Chrome compared the same five pages at 1440×1000 and 390×844 with a seeded reduced-motion background. All ten screenshot pairs matched exactly. On /work/, 18 uncached samples per build across both viewports gave median local times of 0.8/0.8 ms to first byte, 12.9/12.0 ms to load and 30.1/22.3 ms from disclosure click through two animation frames (old/new). Rendering and frame scheduling vary between runs. Identical browser files give no basis for claiming a visitor speedup. The production HTTP server stays unchanged.

## Reproduce on macOS

Use a clean working copy. The test writes _site and test-results. Install the normal site dependencies first. Use the pinned Ruby and Bundler in the original checkout, with Bun 1.5.0 and Node 26.15.1 on PATH for the comparison.

```sh
mkdir -p test-results/original test-results/bench
git archive e83860b | tar -x -C test-results/original
(cd test-results/original && bundle install && JEKYLL_ENV=production bundle exec jekyll build)
npm ci
npm run build
cp scripts/benchmark/candidate.mts test-results/bench/
npm install --prefix test-results/bench liquidjs@10.31.1 yaml@2.9.1 @types/node@26.6.12
node_modules/.bin/tsc --ignoreConfig --target es2022 --module nodenext --strict --skipLibCheck test-results/bench/candidate.mts
python3 scripts/benchmark/timing.py
npm run render
node scripts/benchmark/compare.mjs
```

The browser comparison uses CHROME_BIN or Chrome in Applications and loopback ports 4610–4611. It saves desktop and mobile pairs under test-results. The experimental TypeScript generator is only used for this benchmark.
