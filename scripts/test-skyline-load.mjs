import {setClock} from './scenes/pier-clock.mjs'
// Validate the initial experience on a throttled connection and on asset failure.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import {mkdir} from 'node:fs/promises'
const url=process.env.PREVIEW_URL||'http://127.0.0.1:4000/'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
  await mkdir('test-results',{recursive:true})
  for(const [width,height,mode] of [[1512,829,'blue'],[390,844,'day']]){
    const p=await browser.newPage()
    await p.setViewport({width,height,isMobile:width<760,hasTouch:width<760})
    await p.setCacheEnabled(false)
    await p.emulateNetworkConditions({download:1800000,upload:500000,latency:70})
    await setClock(p,mode)
    await p.goto(url,{waitUntil:'domcontentloaded'})
    await p.waitForFunction(()=>document.querySelector('progress').value>=32)
    const mid=await p.$eval('progress',bar=>bar.value)
    assert.ok(mid<100,'expected partial transfer')
    await p.waitForSelector('.sky-load',{visible:true})
    await p.screenshot({path:'test-results/loading-'+width+'.png'})
    await p.waitForSelector('.sky-load[hidden]')
    assert.equal(await p.$eval('progress',bar=>bar.value),100)
    assert.ok(await p.$('#flight:not([hidden])'))
    console.log('PASS',width,'first load',mid,'to 100%')
    await p.close()
  }
  const failed=await browser.newPage()
  await failed.setCacheEnabled(false)
  await failed.setRequestInterception(true)
  failed.on('request',r=>r.url().includes('/maps/clouds.')?r.abort():r.continue())
  await failed.goto(url,{waitUntil:'networkidle0'})
  assert.ok(await failed.$('.sky-load[hidden]'))
  assert.ok(await failed.$('#flight[hidden]'))
  assert.ok(await failed.$('.featured-project'))
  console.log('PASS opening still and links survive missing texture')
}finally{await browser.close()}
