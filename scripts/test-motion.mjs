import { testMobileScroll } from './test-mobile-scroll.mjs'
import assert from 'node:assert/strict'

// Observe the actual camera input without adding test hooks to the site.
async function watchCamera(page) {
  await page.evaluateOnNewDocument(()=>{
    const proto=WebGL2RenderingContext.prototype
    const lookup=proto.getUniformLocation, write=proto.uniform1f
    window.cameraFrames=0
    window.shiftedFrames=0
    const offsets=new WeakSet()
    proto.getUniformLocation=function(program,name){
      const location=lookup.call(this,program,name)
      if(location&&name==='parallax')offsets.add(location)
      return location
    }
    proto.uniform1f=function(location,value){
      if(offsets.has(location)){
        window.cameraFrames++
        if(value!==0)window.shiftedFrames++
        window.cameraOffset=value
      }
      return write.call(this,location,value)
    }
  })
}

export async function testMotion(browser,base) {
  const context=await browser.createBrowserContext()
  const page=await context.newPage()
  await watchCamera(page)
  const selected=()=>page.$eval('[aria-pressed=true]',e=>e.dataset.mode)
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}])
  await page.goto(base+'/')
  await page.waitForSelector('[data-mode=light][aria-pressed=true]')
  assert.equal(await selected(),'light')
  const webgl=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))
  for(const mode of ['light','dark']){
    await page.click('[data-mode='+mode+']')
    await page.waitForSelector('[data-mode='+mode+'][aria-pressed=true]')
    assert.equal(await selected(),mode)
    if(mode==='dark'){
      await page.evaluate(async()=>{if(document.activeViewTransition)await document.activeViewTransition.finished})
      await new Promise(resolve=>setTimeout(resolve,650))
    }
    if(webgl){
      await page.waitForSelector('#flight:not([hidden])')
      if(mode==='light')await testPerspective(page)
      else{
        assert(await page.$('.scene-drag[hidden]'))
        assert(await page.$('#explore-mountains[hidden]'))
        await page.mouse.click(8,320)
        assert.equal(await page.$('dialog[open]'),null)
      }
      const frame=()=>page.screenshot({clip:{x:50,y:230,width:320,height:200}})
      const original=await frame()
      await new Promise(resolve=>setTimeout(resolve,400))
      assert.notDeepEqual(await frame(),original)
      await page.click('#motion')
      assert(await page.$('.scene-drag[hidden]'))
      const still=await frame()
      await new Promise(resolve=>setTimeout(resolve,200))
      assert.deepEqual(await frame(),still)
      await page.click('#motion')
    }
  }
  // Interrupt an in-progress switch while paused. Only the final choice should persist.
  if(webgl)await page.click('#motion')
  await page.evaluate(async()=>{
    for(const scene of ['light','dark','light','dark','light']){
      document.querySelector('[data-mode='+scene+']').click()
      await new Promise(resolve=>setTimeout(resolve,90))
    }
  })
  await page.waitForSelector('[data-mode=light][aria-pressed=true]')
  await page.evaluate(async()=>{if(document.activeViewTransition)await document.activeViewTransition.finished})
  assert.equal(await page.evaluate(()=>localStorage.getItem('scene')),'light')
  if(webgl){
    assert.equal(await page.$eval('#motion',e=>e.textContent),'Play · Mountain flight')
    await page.click('#motion')
  }
  await page.click('[data-mode=dark]')
  await page.waitForSelector('[data-mode=dark][aria-pressed=true]')
  await page.goto(base+'/work/')
  assert.equal(await page.$('.scene-drag'),null)
  await page.waitForSelector('[data-mode=dark][aria-pressed=true]')
  assert.equal(await selected(),'dark')
  if(webgl)await page.waitForSelector("#motion:not([hidden])")
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.waitForSelector('#flight[hidden]')
  await page.waitForSelector('#motion[hidden]')
  await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"no-preference"}])
  await page.evaluateOnNewDocument(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
  await page.goto(base+'/')
  assert(await page.$('#flight[hidden]'))
  assert(await page.$('.scene-drag[hidden]'))
  await page.click('[data-mode=light]')
  await page.waitForSelector('[data-mode=light][aria-pressed=true]')
  assert.equal(await selected(),'light')
  await context.close()
  if(webgl)await testMobileScroll(browser,base)
  if(webgl)await testTouch(browser,base)
}

async function testPerspective(page) {
  const selector='.scene-drag:not([hidden]) button'
  const handle=await page.waitForSelector(selector,{visible:true})
  const {x,y}=await handle.clickablePoint()
  const shift=async (min,max)=>page.waitForFunction((min,max)=>{
    const gain=39
    const dx=window.cameraOffset*innerWidth/(2*gain)
    return dx>=min&&dx<=max
  },{timeout:5000},min,max)
  const layout=()=>page.$$eval('.hero,.featured,.base',elements=>elements.map(e=>e.getBoundingClientRect().top))
  const before=await layout()
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+220,y)
  await shift(.97,1.01)
  // Pulling back from a saturated drag must immediately change the angle.
  await page.mouse.move(x+150,y)
  await shift(.31,.78)
  await page.mouse.move(x-200,y)
  await shift(-1.01,-.97)
  await page.mouse.up()
  // Re-grab the band before return completes, then cancel with Escape.
  await page.mouse.down()
  await page.mouse.move(x+40,y)
  await shift(.03,1.01)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await shift(0,0)
  await page.focus(selector)
  await page.keyboard.press('ArrowRight')
  await shift(.31,1.01)
  await page.keyboard.press('Escape')
  await shift(0,0)
  await page.keyboard.press('Enter')
  await shift(-1.01,-.15)
  await page.keyboard.press('Escape')
  await shift(0,0)
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+90,y)
  await shift(.15,1.01)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await page.mouse.up()
  await shift(0,0)
  assert.deepEqual(await layout(),before)
}

async function testTouch(browser,base) {
  const p=await browser.newPage()
  await watchCamera(p)
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:3})
  await p.goto(base+'/')
  const selector='.scene-drag:not([hidden]) button'
  const waitShift=async active=>p.waitForFunction(active=>{
    return (window.cameraOffset!==0)===active
  },{timeout:5000},active)
  for(const mode of ['dark','light']){
    await p.tap('[data-mode='+mode+']')
    if(mode==='dark'){
      await p.waitForSelector('html[data-scene=dark] .scene-drag[hidden]')
      await p.evaluate(async()=>{if(document.activeViewTransition)await document.activeViewTransition.finished})
      await p.tap('html[data-scene=dark] .scene-slot')
      assert.equal(await p.$('dialog[open]'),null)
      continue
    }
    await p.waitForSelector('html[data-scene='+mode+'] '+selector)
    // Wait for resumed drawing after the theme transition before tapping.
    const frames=await p.evaluate(()=>window.cameraFrames)
    await p.waitForFunction(n=>window.cameraFrames>=n+2,{},frames)
    const {x,y}=await (await p.$(selector)).clickablePoint()
    assert.equal(await p.$eval(selector,b=>b.offsetWidth>=innerWidth*.75 && b.querySelector('span').getClientRects().length===0),true)
    const shifts=await p.evaluate(()=>window.shiftedFrames)
    await p.touchscreen.tap(x-100,y)
    // Count submitted offsets even if the preview ends during the tap.
    await p.waitForFunction(n=>window.shiftedFrames>n,{timeout:5000},shifts)
    await waitShift(false)
    await p.touchscreen.touchStart(x,y)
    await p.touchscreen.touchMove(x+110,y+3)
    await waitShift(true)
    assert.equal(await p.evaluate(()=>scrollY),0)
    await p.touchscreen.touchEnd()
    await waitShift(false)
    assert.equal(await p.evaluate(()=>document.querySelector('#flight').getContext('webgl2').getError()),0)
  }
  // Short phones need a real vertical scroll starting on the control.
  await p.setViewport({width:320,height:568,isMobile:true,hasTouch:true})
  const {x,y}=await (await p.waitForSelector(selector)).clickablePoint()
  await p.touchscreen.touchStart(x,y)
  await p.touchscreen.touchMove(x,y-50)
  await p.touchscreen.touchMove(x,y-150)
  await p.touchscreen.touchEnd()
  await p.waitForFunction(()=>scrollY>10)
  await waitShift(false)
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await p.waitForSelector('.scene-drag[hidden]')
  await p.close()
}
