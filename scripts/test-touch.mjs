import { detectWebgl, isDirectRun, withSite } from './browser.mjs'
import { testTouch, testTouchDay, testTouchNight } from './test-motion.mjs'

const part = process.argv[2] || 'all'

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  await withSite(async (browser, base) => {
    if (!(await detectWebgl(browser))) {
      console.log('SKIP: touch WebGL checks; WebGL2 unavailable')
      return
    }
    if (part === 'night') await testTouchNight(browser, base)
    else if (part === 'day') await testTouchDay(browser, base)
    else await testTouch(browser, base)
  })
  console.log('PASS: touch framing, swipe scrolling and reduced-motion pause')
  console.error('TIME touch-' + part, ((Date.now()-started)/1000).toFixed(2)+'s')
}
