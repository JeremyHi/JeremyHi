import {setClock} from './scenes/pier-clock.mjs'
import assert from 'node:assert/strict'
import { isDirectRun, withSite } from './browser.mjs'

async function scrollScene(browser, base, scene) {
  const phone={width:390,height:700,isMobile:true,hasTouch:true,deviceScaleFactor:3}
  const context=await browser.createBrowserContext()
  const page=await context.newPage()
  await page.setViewport(phone)
  await setClock(page,scene)
  const downloads=[]
  page.on('request',r=>{if(/\/(city|streets|clouds|materials)\.|pier-traffic|island-worker/.test(r.url()))downloads.push(r.url())})
  await page.evaluateOnNewDocument(()=>{
    window.draws=0
    window.webgl=0
    const proto=HTMLCanvasElement.prototype,get=proto.getContext
    proto.getContext=function(type,...args){
      if(type.includes('webgl'))window.webgl++
      return get.call(this,type,...args)
    }
    const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage
    ctx.drawImage=function(...args){
      if(this.canvas.id==='flight')window.draws++
      return draw.apply(this,args)
    }
  })
  await page.goto(base+'/')
  await page.waitForSelector('html[data-phase='+scene+'] #flight:not([hidden])')
  await page.waitForFunction(()=>window.draws>=3)
  const checkHidden=async()=>{
    assert.ok(await page.$('#ny-time:not([hidden])'))
    assert.ok(await page.$('#flight:not([hidden])'))
    assert.ok(await page.$('#river-rise[hidden]'))
    await page.$eval('#river-rise',button=>button.click())
    assert.equal(await page.evaluate(()=>!!history.state?.riverRise||document.querySelector('#river-view').open),false)
  }
  await checkHidden()
  // Cross the old 150 ms detail timer at each scale. Native zoom must
  // work without a second canvas, GL draws or a new drawing buffer.
  const client=await page.createCDPSession()
  const scale=pageScaleFactor=>client.send('Emulation.setPageScaleFactor',{pageScaleFactor})
  const buffer=()=>page.$eval('#flight',c=>[c.width,c.height,c.dataset.renderer])
  const original=await buffer()
  assert.equal(original[2],'river')
  assert.ok(original[0]<=640&&original[1]<=240)
  await scale(2)
  await page.waitForFunction(()=>visualViewport.scale>1.9)
  const frozen=await page.evaluate(()=>window.draws)
  for(const factor of [2,4,2,4]){
    await scale(factor)
    await page.waitForFunction(n=>Math.abs(visualViewport.scale-n)<.05,{},factor)
    await new Promise(resolve=>setTimeout(resolve,300))
    assert.equal(await page.$('.skyline-detail'),null)
    assert.equal(await page.evaluate(()=>window.draws),frozen)
    assert.deepEqual(await buffer(),original)
  }
  await scale(1)
  await page.waitForFunction(n=>visualViewport.scale===1&&window.draws>n,{},frozen)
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
    return canvas.clientWidth===700 && canvas.width===640 && canvas.height<=240 && !canvas.hidden
  })
  for(const [width,height] of [[844,390],[1024,768]]){
    await page.setViewport({...phone,width,height})
    await page.waitForFunction(w=>innerWidth===w,{},width)
    await checkHidden()
  }
  assert.deepEqual(downloads,[])
  assert.equal(await page.evaluate(()=>window.webgl),0)
  await context.close()
  return {scene,...result}
}

export async function testMobileScroll(browser,base) {
  const results=await Promise.all(['day','blue','night'].map(scene=>scrollScene(browser,base,scene)))
  console.table(results)
  for(const row of results){
    assert.ok(row.peak>=50,'page must actually scroll')
    assert.equal(row.bufferWrites,0,row.scene+' canvas resized during toolbar motion')
    assert.equal(row.draws,0,row.scene+' kept drawing during continuous scroll')
    assert.equal(row.overscroll,'none','touch homepage must contain vertical overscroll')
  }
}

export async function testMobile(browser,base) {
  await testMobileScroll(browser,base)
  console.log('PASS: mobile toolbar scrolling and landscape resize')
}

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  await withSite(testMobile)
  console.error('TIME mobile', ((Date.now()-started)/1000).toFixed(2)+'s')
}
