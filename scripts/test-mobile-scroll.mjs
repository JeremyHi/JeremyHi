import {setClock} from './scenes/pier-clock.mjs'
import assert from 'node:assert/strict'
import { countBatches, detectWebgl, isDirectRun, withSite } from './browser.mjs'

async function scrollScene(browser, base, scene) {
  const phone={width:390,height:700,isMobile:true,hasTouch:true,deviceScaleFactor:3}
  const context=await browser.createBrowserContext()
  const page=await context.newPage()
  await page.setViewport(phone)
  await setClock(page,scene)
  await countBatches(page)
  await page.evaluateOnNewDocument(()=>{
    const proto=WebGL2RenderingContext.prototype
    const draw=proto.drawArrays
    window.draws=0
    proto.drawArrays=function(...args){
      window.draws++
      return draw.apply(this,args)
    }
  })
  await page.goto(base+'/')
  await page.waitForSelector('html[data-phase='+scene+'] #flight:not([hidden])')
  await page.waitForFunction(()=>window.draws>=3)
  const result=await page.evaluate(async()=>{
    const canvas=document.querySelector('#flight')
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    const largeHeight=innerHeight
    const original=Object.getOwnPropertyDescriptor(window,'innerHeight')
    // Headless Chrome has no collapsing toolbar. Vary the reported visible
    // height independently of the large CSS viewport during a round trip.
    const changes=[]
    const observer=new MutationObserver(records=>changes.push(...records))
    observer.observe(canvas,{attributes:true,attributeFilter:['width','height']})
    await frame()
    const initial=window.draws
    let peak=0
    function toolbar(height){
      Object.defineProperty(window,'innerHeight',{configurable:true,value:height})
      dispatchEvent(new Event('resize'))
    }
    for(const step of [1,2,3,4,5,6,5,4,3,2,1,0]){
      toolbar(largeHeight-60+10*step)
      scrollTo(0,10*step)
      await frame()
      peak=Math.max(peak,scrollY)
    }
    await frame()
    const draws=window.draws-initial
    const bufferWrites=changes.length
    Object.defineProperty(window,'innerHeight',original)
    observer.disconnect()
    const overscroll=getComputedStyle(document.documentElement).overscrollBehaviorY
    return {peak,draws,bufferWrites,overscroll}
  })
  await page.setViewport({...phone,width:700,height:390})
  // The full skyline can be taller than the visible area in landscape.
  await page.waitForFunction(()=>{
    const canvas=document.querySelector('#flight')
    return canvas.clientWidth===700 && Math.abs(canvas.width/canvas.height-canvas.clientWidth/canvas.clientHeight)<.002
  })
  await context.close()
  return {scene,...result}
}

export async function testMobileScroll(browser,base) {
  const results=await Promise.all(['day','night'].map(scene=>scrollScene(browser,base,scene)))
  console.table(results)
  for(const row of results){
    assert.ok(row.peak>=50,'page must actually scroll')
    assert.equal(row.bufferWrites,0,row.scene+' canvas resized during toolbar motion')
    assert.equal(row.draws,0,row.scene+' kept drawing during continuous scroll')
    assert.equal(row.overscroll,'none','touch homepage must contain vertical overscroll')
  }
}

export async function testMobile(browser,base) {
  const webgl=await detectWebgl(browser)
  if(!webgl){
    console.log('SKIP: mobile WebGL scroll checks; WebGL2 unavailable')
    return
  }
  await testMobileScroll(browser,base)
  console.log('PASS: mobile toolbar scrolling and landscape resize')
}

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  await withSite(testMobile)
  console.error('TIME mobile', ((Date.now()-started)/1000).toFixed(2)+'s')
}
