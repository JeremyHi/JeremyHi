import { isDirectRun, withSite } from './browser.mjs'
import { testWorkMotion } from './test-motion.mjs'

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  await withSite((browser, base) => testWorkMotion(browser, base))
  console.log('PASS: work-page motion, reduced-motion fallback, context loss and missing WebGL')
  console.error('TIME work-motion', ((Date.now()-started)/1000).toFixed(2)+'s')
}
