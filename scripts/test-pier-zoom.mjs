// Run against the built preview. The compositor drives native visualViewport
// changes. The site never receives a test-only angle or zoom parameter.
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
import {setClock} from './scenes/pier-clock.mjs'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN,
  args:['--enable-unsafe-swiftshader',...(process.env.CI?['--no-sandbox']:[])]})
try{
  const page=await browser.newPage()
  page.setDefaultTimeout(90000)
  const errors=[],requests=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/\/maps\/(detail|walls|windows)/.test(r.url()))requests.push(r.url())})
  // Use a fine-pointer viewport for the detail pass. Phone zoom is covered in test-mobile-scroll.
  await page.setViewport({width:900,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:false})
  await setClock(page,'day')
  await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4000/')
  await page.waitForSelector('#flight:not([hidden])')
  await page.$eval('#water-toggle',b=>b.click())
  const client=await page.createCDPSession()
  const pinch=(scaleFactor,base=1)=>client.send('Input.synthesizePinchGesture',
    {x:210/base,y:380/base,scaleFactor,relativeSpeed:2500,gestureSourceType:'mouse'})
  const layer='.skyline-detail'
  assert.equal(await page.$(layer),null)
  assert.equal(requests.length,0)
  await pinch(2)
  await page.waitForSelector(layer)
  const metrics=()=>page.$eval(layer,c=>[c.width,c.height,c.clientWidth,c.offsetLeft,c.offsetTop])
  const [w,h,width,left]=await metrics()
  assert.ok(w>=1.9*width&&w*h<=3000000)
  assert.equal(requests.length,0)
  await pinch(2,2)
  await page.waitForFunction(()=>visualViewport.scale>3.85&&
    document.querySelector('.skyline-detail')?.clientWidth<235)
  const before=await metrics()
  assert.ok(before[0]>=3.8*before[2]&&before[3]!==left)
  await client.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:45,y:100,deltaX:45,deltaY:0})
  await page.waitForFunction(x=>{
    const c=document.querySelector('.skyline-detail')
    return c&&c.offsetLeft!==x&&Math.abs(c.offsetLeft-visualViewport.offsetLeft)<1
  },{},before[3])
  assert.equal(await page.$$eval(layer,list=>list.length),1)
  assert.equal(await page.$eval('#flight',c=>c.getContext('webgl2').getError()),0)
  await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1})
  await page.waitForSelector(layer,{hidden:true})
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.waitForSelector('#flight[hidden]')
  await pinch(4)
  await new Promise(resolve=>setTimeout(resolve,500))
  assert.equal(await page.$(layer),null)
  // Materials tile, so no zoom level needs another download.
  assert.equal(requests.length,0)
  assert.deepEqual(errors,[])
  console.log('PASS native 2× and 4× pinch, no extra downloads, pan, cleanup and reduced motion')
}finally{await browser.close()}
