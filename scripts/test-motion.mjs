import { testMobileScroll } from './test-mobile-scroll.mjs'
import assert from 'node:assert/strict'

// Catch even transient redraws when clicking, tapping or dragging the skyline.
async function watchDraws(page){
  await page.evaluateOnNewDocument(()=>{
    const proto=WebGL2RenderingContext.prototype
    const draw=proto.drawArrays
    window.draws=0
    proto.drawArrays=function(...args){
      window.draws++
      return draw.apply(this,args)
    }
  })
}

async function fixedView(page,touch){
  assert.equal(await page.$('#motion,dialog,#explore-skyline,.scene-drag,.scene-slot button'),null)
  await page.waitForFunction(()=>window.draws>=3)
  await page.waitForSelector('.sky-load[hidden]')
  const {x,y,draws,gap}=await page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const r=document.querySelector('.scene-slot').getBoundingClientRect()
    const gap=document.querySelector('.featured').getBoundingClientRect().top-document.querySelector('#flight').getBoundingClientRect().bottom
    return {x:r.x+r.width/2,y:r.y+r.height/2,draws:window.draws,gap}
  })
  assert.ok(gap>=16,'skyline overlaps Selected work')
  const frame=()=>page.screenshot({captureBeyondViewport:false,clip:{x:x-135,y:y-40,width:270,height:128}})
  // Allow the compositor to present the newly selected lighting preset.
  await new Promise(resolve=>setTimeout(resolve,250))
  const original=await frame()
  if(touch){
    await page.touchscreen.tap(x,y)
    await page.touchscreen.touchStart(x,y)
    await page.touchscreen.touchMove(x+105,y)
    await page.touchscreen.touchEnd()
  }else{
    await page.mouse.click(x,y)
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+150,y,{steps:6})
    await page.mouse.up()
  }
  await new Promise(resolve=>setTimeout(resolve,300))
  assert.equal(await page.evaluate(()=>window.draws),draws,'input triggered a redraw')
  assert.ok(Buffer.from(original).equals(await frame()),'skyline moved')
  assert.equal(await page.evaluate(()=>location.hash),'')
  assert.equal(await page.evaluate(()=>document.querySelector('#flight').getContext('webgl2').getError()),0)
}

export async function testMotion(browser,base) {
  const context=await browser.createBrowserContext()
  const page=await context.newPage()
  await page.setViewport({width:1080,height:850})
  await watchDraws(page)
  const selected=()=>page.$eval('[aria-pressed=true]',e=>e.dataset.mode)
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}])
  await page.goto(base+'/')
  await page.waitForSelector('[data-mode=live][aria-pressed=true]')
  assert.equal(await selected(),'live')
  const webgl=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))
  for(const mode of ['day','blue','night']){
    await page.click('[data-mode='+mode+']')
    await page.waitForSelector('[data-mode='+mode+'][aria-pressed=true]')
    assert.equal(await selected(),mode)
    if(webgl){
      await page.waitForSelector('#flight:not([hidden])')
      await fixedView(page,false)
    }
  }
  // Interrupt in-progress switches. Only the final choice should persist.
  await page.evaluate(async()=>{
    for(const scene of ['day','night','day','night','day']){
      document.querySelector('[data-mode='+scene+']').click()
      await new Promise(resolve=>setTimeout(resolve,90))
    }
  })
  await page.waitForSelector('[data-mode=day][aria-pressed=true]')
  if(webgl)await page.waitForSelector('#flight:not([hidden])')
  assert.equal(await page.evaluate(()=>localStorage.getItem('pier-mode')),'day')
  await page.click('[data-mode=night]')
  await page.waitForSelector('[data-mode=night][aria-pressed=true]')
  await page.goto(base+'/work/')
  assert.equal(await page.$('.scene-drag'),null)
  await page.waitForSelector('[data-mode=night][aria-pressed=true]')
  assert.equal(await selected(),'night')
  if(webgl)await page.waitForSelector("#flight:not([hidden])")
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.waitForSelector('#flight[hidden]')
  assert.equal(await page.$('#motion'),null)
  await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"no-preference"}])
  if(webgl){
    await page.waitForSelector('#flight:not([hidden])')
    const contextLoss=await page.evaluate(()=>{
      const gl=document.querySelector('#flight').getContext('webgl2')
      window.loss=gl.getExtension('WEBGL_lose_context')
      window.loss?.loseContext()
      return !!window.loss
    })
    if(contextLoss){
      await page.waitForSelector('#flight[hidden]')
      await page.evaluate(()=>window.loss.restoreContext())
      await page.waitForSelector('#flight:not([hidden])')
    }
  }
  await page.evaluateOnNewDocument(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
  await page.goto(base+'/')
  assert(await page.$('#flight[hidden]'))
  assert.equal(await page.$('.scene-drag'),null)
  await page.click('[data-mode=day]')
  await page.waitForSelector('[data-mode=day][aria-pressed=true]')
  assert.equal(await selected(),'day')
  await context.close()
  if(webgl)await testMobileScroll(browser,base)
  if(webgl)await testTouch(browser,base)
}

async function testTouch(browser,base) {
  const p=await browser.newPage()
  await watchDraws(p)
  await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:3})
  await p.goto(base+'/')
  for(const mode of ['night','day']){
    await p.tap('[data-mode='+mode+']')
    await p.waitForSelector('html[data-phase='+mode+'] #flight:not([hidden])')
    await fixedView(p,true)
    assert.equal(await p.evaluate(()=>scrollY),0)
  }
  // Vertical swipes starting on scenery must scroll normally on a short phone.
  await p.setViewport({width:320,height:568,isMobile:true,hasTouch:true})
  const {x,y}=await (await p.waitForSelector('.scene-slot')).clickablePoint()
  await p.touchscreen.touchStart(x,y)
  await p.touchscreen.touchMove(x,y-50)
  await p.touchscreen.touchMove(x,y-150)
  await p.touchscreen.touchEnd()
  await p.waitForFunction(()=>scrollY>10)
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await p.waitForSelector('#flight[hidden]')
  await p.close()
}
