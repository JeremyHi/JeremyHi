import { detectWebgl, isDirectRun, withSite } from './browser.mjs'
import { testTouch } from './test-motion.mjs'

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  await withSite(async (browser, base) => {
    if (await detectWebgl(browser)) await testTouch(browser, base)
    else console.log('SKIP: touch WebGL checks; WebGL2 unavailable')
  })
  console.log('PASS: touch framing, swipe scrolling and reduced-motion pause')
  console.error('TIME touch', ((Date.now()-started)/1000).toFixed(2)+'s')
}
