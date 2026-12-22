import { preview } from "vite";
import puppeteer from "puppeteer-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_BIN ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const servers = [];
try {
  for (const [i, outDir] of [
    "test-results/original/_site",
    "_site",
  ].entries()) {
    servers.push(
      await preview({
        configFile: false,
        appType: "mpa",
        build: { outDir },
        preview: { host: "127.0.0.1", port: 4610 + i, strictPort: true },
      }),
    );
  }
  const samples = [[], []];
  for (const [width, height] of [
    [1440, 1000],
    [390, 844],
  ]) {
    const p = await browser.newPage();
    await p.setViewport({
      width,
      height,
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    await p.setCacheEnabled(false);
    await p.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    const resetRandom = () => {
      let seed = 123;
      Math.random = () =>
        (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    };
    await p.evaluateOnNewDocument(resetRandom);
    for (const route of ["/", "/work/", "/contact/", "/socials/", "/crypto/"]) {
      let before;
      for (const i of [0, 1]) {
        await p.goto("http://127.0.0.1:" + (4610 + i) + route);
        await p.waitForSelector("canvas");
        // Rebuild the randomized background after the viewport has settled.
        await p.evaluate(resetRandom);
        await p.evaluate(async () => {
          window.dispatchEvent(new Event("resize"));
          await new Promise(resolve => setTimeout(resolve, 200));
          await document.fonts.ready;
          await Promise.all(
            document
              .getAnimations()
              .filter((a) => a.effect.getTiming().iterations !== Infinity)
              .map((a) => a.finished.catch(() => {})),
          );
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
        });
        const img = await p.screenshot({ fullPage: true });
        writeFileSync(
          "test-results/" +
            (i ? "new" : "old") +
            "-" +
            width +
            "-" +
            (route.split("/")[1] || "home") +
            ".png",
          img,
        );
        if (i === 0) before = img;
        else
          assert.equal(
            Buffer.compare(before, img),
            0,
            route + " changed at " + width,
          );
      }
    }
    for (let run = 0; run < 10; run++)
      for (const i of run % 2 ? [1, 0] : [0, 1]) {
        await p.goto("http://127.0.0.1:" + (4610 + i) + "/work/");
        const result = await p.evaluate(async () => {
          const n = performance.getEntriesByType("navigation")[0];
          const start = performance.now();
          document.querySelector("#gemini summary").click();
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          return [
            n.responseStart - n.requestStart,
            n.loadEventEnd,
            performance.now() - start,
            document.querySelector("#gemini details").open,
          ];
        });
        assert(result.pop());
        if (run) samples[i].push(result);
      }
    await p.close();
  }
  for (const sample of samples)
    console.log(
      "TTFB/load/disclosure",
      sample[0].map((_, i) => {
        const sorted = sample.map((row) => row[i]).sort((a, b) => a - b);
        return (sorted[8] + sorted[9]) / 2;
      }),
    );
} finally {
  await browser.close();
  for (const s of servers) await s.close();
}
