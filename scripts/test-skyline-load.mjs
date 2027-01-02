import {setClock} from './scenes/pier-clock.mjs'
// Validate the initial experience on a throttled connection and on asset failure.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import {mkdir} from 'node:fs/promises'
const url=process.env.PREVIEW_URL||'http://127.0.0.1:4000/'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
  await mkdir('test-results',{recursive:true})
  // Hold every live model request until the reader can see and use the HTML.
  const reader=await browser.newPage()
  await setClock(reader,'day')
  await reader.setRequestInterception(true)
  const held=[]
  reader.on('request',r=>{
    if(/\/maps\/(city\.|clouds|materials)/.test(r.url()))held.push(r)
    else r.continue()
  })
  await reader.goto(url,{waitUntil:'domcontentloaded'})
  await reader.waitForSelector('.sky-load:not([hidden])')
  await reader.waitForSelector('main h1',{visible:true})
  await reader.waitForSelector('.featured-project',{visible:true})
  assert.ok(await reader.$('#flight[hidden]'))
  assert.ok(held.length>0)
  await reader.close()
  console.log('PASS readable headline and project links while scene requests are held')
  for(const [width,height,mode] of [[1512,829,'blue'],[390,844,'day']]){
    const p=await browser.newPage()
    await p.setViewport({width,height,isMobile:width<760,hasTouch:width<760})
    await p.setCacheEnabled(false)
    await p.emulateNetworkConditions({download:1800000,upload:500000,latency:70})
    await setClock(p,mode)
    const downloads=[]
    p.on('request',r=>{if(/\/(city|streets|clouds|materials)\.|pier-traffic|island-worker/.test(r.url()))downloads.push(r.url())})
    await p.goto(url,{waitUntil:'domcontentloaded'})
    if(width<760){
      // Phones keep the still and 2D river. The desktop progress pill never starts.
      await p.waitForSelector('#flight[data-renderer=river]:not([hidden])')
      assert.ok(await p.$('.sky-load[hidden]'))
      assert.equal(downloads.length,0)
      assert.ok(await p.$eval('#flight',c=>c.width<=640&&c.height<=240&&!!c.getContext('2d')))
      await p.screenshot({path:'test-results/loading-'+width+'.png'})
      console.log('PASS',width,'mobile still and river without model requests')
    }else{
      await p.waitForFunction(()=>document.querySelector('progress').value>=32)
      const mid=await p.$eval('progress',bar=>bar.value)
      assert.ok(mid<100,'expected partial transfer')
      await p.waitForSelector('.sky-load',{visible:true})
      await p.screenshot({path:'test-results/loading-'+width+'.png'})
      await p.waitForSelector('.sky-load[hidden]')
      assert.equal(await p.$eval('progress',bar=>bar.value),100)
      assert.ok(await p.$('#flight:not([hidden])'))
      console.log('PASS',width,'first load',mid,'to 100%')
    }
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
