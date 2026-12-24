import {setClock} from './scenes/pier-clock.mjs'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
const url=process.env.PREVIEW_URL||'http://127.0.0.1:4000/'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
  const p=await browser.newPage()
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await setClock(p,'day')
  // A returning visitor with an old preference or URL still sees live light.
  await p.evaluateOnNewDocument(()=>localStorage.setItem('pier-mode','night'))
  for(const zone of ['America/Los_Angeles','Asia/Tokyo']){
    await p.emulateTimezone(zone)
    await p.goto(url+'?view=day')
    for(const [iso,clock,phase] of [
      ['2026-06-22T00:55Z','8:55 PM','blue'],
      ['2026-12-21T21:52Z','4:52 PM','blue'],
      ['2026-12-21T16:55Z','11:55 AM','day'],
      ['2026-03-08T06:59Z','1:59 AM','night'],
      ['2026-03-08T07:00Z','3:00 AM','night'],
      ['2026-11-01T05:59Z','1:59 AM','night'],
      ['2026-11-01T06:00Z','1:00 AM','night']
    ]){
      const state=await p.evaluate(iso=>{
        window.instant=Date.parse(iso)
        document.dispatchEvent(new Event('visibilitychange'))
        return [document.querySelector('#ny-time').textContent,document.documentElement.dataset.phase]
      },iso)
      assert.deepEqual(state,['NYC · '+clock,phase])
    }
    console.log('PASS',zone,'solstices, twilight, both DST transitions')
  }
}finally{await browser.close()}
