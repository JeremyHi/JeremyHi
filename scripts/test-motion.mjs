import {setClock,instants} from './scenes/pier-clock.mjs'
import assert from 'node:assert/strict'
import { detectWebgl, isDirectRun, withSite } from './browser.mjs'

// Track geometry independently of scissored water passes.
export async function watchDraws(page){
  await page.evaluateOnNewDocument(()=>{
    const proto=WebGL2RenderingContext.prototype
    const draw=proto.drawArrays
    window.draws=0
    window.waves=0
    proto.drawArrays=function(...args){
      if(args[2]>3)window.draws++
      if(this.isEnabled(this.SCISSOR_TEST))window.waves++
      return draw.apply(this,args)
    }
  })
}

export async function fixedView(page,touch){
  assert.equal(await page.$('#motion,dialog[open],#explore-skyline,.scene-drag,.scene-slot button'),null)
  await page.waitForFunction(()=>window.draws>0)
  await page.waitForSelector('.sky-load[hidden]')
  const {x,y,draws,gap,coverage,waterline}=await page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const r=document.querySelector('.scene-slot').getBoundingClientRect()
    const work=document.querySelector('.featured').getBoundingClientRect()
    const canvas=document.querySelector('#flight').getBoundingClientRect()
    const shore=Math.round(canvas.height*Number(getComputedStyle(document.documentElement).getPropertyValue('--shore-ratio')))
    const gap=work.top-canvas.top-shore
    return {x:r.x+r.width/2,y:r.y+r.height/2,draws:window.draws,gap,coverage:canvas.bottom-innerHeight,waterline:shore+canvas.top}
  })
  assert.ok(gap>=55,'towers overlap Selected work')
  assert.ok(coverage>=0,'scene must cover the viewport')
  const clip=y=>page.screenshot({captureBeyondViewport:false,encoding:'base64',clip:{x:x-135,y,width:270,height:36}})
  const frame=()=>page.screenshot({captureBeyondViewport:false,encoding:'base64',clip:{x:x-135,y:waterline-130,width:270,height:126}})
  // Allow the compositor to present the latest lighting.
  await new Promise(resolve=>setTimeout(resolve,250))
  const original=await frame()
  const water=await clip(waterline+12)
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
  const after=await frame()
  assert.notEqual(await clip(waterline+12),water,'water stayed still')
  // Chromium can re-dither the translucent gradients by one channel level
  // when compositing a tap. Compare the actual pixels in that case.
  if(original!==after){
    const stable=await page.evaluate(async images=>{
      const [a,b]=await Promise.all(images.map(async data=>{
        const img=new Image()
        img.src='data:image/png;base64,'+data
        await img.decode()
        const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d')
        ctx.drawImage(img,0,0)
        return ctx.getImageData(0,0,img.width,img.height).data
      }))
      return a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<=1)
    },[original,after])
    assert.ok(stable,'skyline moved')
  }
  assert.equal(await page.evaluate(()=>location.hash),'')
  assert.equal(await page.evaluate(()=>document.querySelector('#flight').getContext('webgl2').getError()),0)
}

async function testHomepageMotion(browser,base,webgl) {
  const context=await browser.createBrowserContext()
  const page=await context.newPage()
  await page.setViewport({width:1080,height:850})
  await watchDraws(page)
  await setClock(page,'day')
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}])
  await page.goto(base+'/')
  await page.waitForSelector('html[data-phase=day] #ny-time:not([hidden])')
  assert.equal(await page.$('.modes,[data-mode],input[type=range]'),null)
  if(webgl){
    await page.waitForSelector('#flight:not([hidden])')
    await fixedView(page,false)
    // The bevel moves independently while the wash follows viewport position.
    await page.waitForSelector('.featured-project .reflections canvas')
    const lighting=await page.evaluate(()=>({
      wash:document.querySelector('.featured-project').style.getPropertyValue('--wash'),
      rim:document.querySelector('.featured-project canvas').toDataURL(),
      draws:window.draws
    }))
    assert.ok(lighting.wash)
    await page.waitForFunction(rim=>document.querySelector('.featured-project canvas').toDataURL()!==rim,{},lighting.rim)
    await page.evaluate(()=>scrollTo(0,100))
    await page.waitForFunction(wash=>document.querySelector('.featured-project').style.getPropertyValue('--wash')!==wash,{},lighting.wash)
    assert.equal(await page.evaluate(()=>window.draws),lighting.draws,'scroll redrew the city')
    await page.evaluate(()=>scrollTo(0,0))
    await page.waitForFunction(wash=>document.querySelector('.featured-project').style.getPropertyValue('--wash')===wash,{},lighting.wash)
    const waves=await page.evaluate(()=>{
      document.querySelector('#water-toggle').click()
      return window.waves
    })
    assert.ok(waves>0,'no scissored water passes')
    await new Promise(resolve=>setTimeout(resolve,300))
    assert.equal(await page.evaluate(()=>window.waves),waves,'river still drawing while paused')
    await page.evaluate(()=>document.querySelector('#water-toggle').click())
    await page.waitForFunction(n=>window.waves>n,{},waves)
    const behindStory=await page.evaluate(()=>{
      document.querySelector('#scene-open').click()
      return window.waves
    })
    await page.waitForSelector('#scene-dialog[open]')
    await new Promise(resolve=>setTimeout(resolve,250))
    assert.equal(await page.evaluate(()=>window.waves),behindStory,'river kept drawing behind dialog')
    await page.keyboard.press('Escape')
    await page.waitForFunction(n=>window.waves>n,{},behindStory)
    // A single visit crosses both texture boundaries. Advancing the real
    // solar input should redraw without hiding a working canvas.
    await page.evaluate(()=>{
      window.flashes=[]
      new MutationObserver(records=>window.flashes.push(...records))
        .observe(document.querySelector('#flight'),{attributes:true,attributeFilter:['hidden']})
    })
    for(const phase of ['sunset','blue','night','morning']){
      const before=await page.evaluate(iso=>{
        window.instant=Date.parse(iso)
        const before=window.draws
        document.dispatchEvent(new Event('visibilitychange'))
        return before
      },instants[phase])
      await page.waitForFunction(n=>window.draws>n,{},before)
      assert.equal(await page.evaluate(()=>window.flashes.length),0,'canvas disappeared during transition')
      await fixedView(page,false)
    }
  }
  await context.close()
}

export async function testWorkMotion(browser,base,webgl=undefined) {
  if(webgl===undefined) webgl=await detectWebgl(browser)
  const context=await browser.createBrowserContext()
  const page=await context.newPage()
  await page.setViewport({width:1080,height:850})
  await watchDraws(page)
  await setClock(page,'day')
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}])
  await page.goto(base+'/work/')
  assert.equal(await page.$('.scene-drag,[data-mode]'),null)
  await page.waitForSelector('html[data-phase=day] #ny-time:not([hidden])')
  if(webgl){
    await page.waitForSelector('#flight:not([hidden])')
    await page.waitForSelector('.work-group .reflections canvas')
    assert.equal(await page.$eval('#sky-progress',bar=>bar.value),100)
    const rim=await page.$eval('.reflections canvas',c=>c.toDataURL())
    await page.waitForFunction(previous=>document.querySelector('.reflections canvas').toDataURL()!==previous,{},rim)
  }
  const reversible=await page.evaluate(async()=>{
    const card=document.querySelector('.work-window')
    const liquid=document.querySelector('.work-meniscus')
    const box=card.querySelector('.work-group').getBoundingClientRect()
    // Start on the leading edge, even on desktop where the role is short.
    const start=box.top+scrollY-100
    async function sample(y){
      scrollTo(0,y)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      return [card.style.clipPath,liquid.toDataURL()]
    }
    const first=await sample(start)
    const second=await sample(start+40)
    // At the end there is one continuous centered drop and no satellites.
    await sample(box.bottom-liquid.getBoundingClientRect().top-52)
    const row=liquid.getContext('2d').getImageData(0,32,liquid.width,1).data
    let runs=0
    for(let i=3;i<row.length;i+=4)if(row[i] && !row[i-4])runs++
    if(runs!==1||!row[4*Math.floor(liquid.width/2)+3])return false
    const back=await sample(start)
    return first[0].startsWith('inset') && first[0]!==second[0] && first[1]!==second[1] &&
      first.every((item,i)=>item===back[i])
  })
  assert.ok(reversible,'liquid edge and central drop must follow scroll in both directions')
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.waitForFunction(()=>!document.querySelector('.work-window').style.clipPath)
  await page.evaluate(()=>scrollTo(0,0))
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
  await page.waitForSelector('html[data-phase=day] #ny-time:not([hidden])')
  await context.close()
}

async function openTouchPage(browser, base, mode) {
  const page=await browser.newPage()
  await watchDraws(page)
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:3})
  const reset=await setClock(page,mode)
  await page.goto(base+'/')
  await reset()
  await page.waitForSelector('html[data-phase='+mode+'] #flight:not([hidden])')
  return page
}

export async function testTouchNight(browser,base) {
  const page=await openTouchPage(browser,base,'night')
  await fixedView(page,true)
  assert.equal(await page.evaluate(()=>scrollY),0)
  await page.close()
}

export async function testTouchDay(browser,base) {
  const page=await openTouchPage(browser,base,'day')
  await fixedView(page,true)
  assert.equal(await page.evaluate(()=>scrollY),0)
  // Vertical swipes starting on scenery must scroll normally on a short phone.
  await page.setViewport({width:320,height:568,isMobile:true,hasTouch:true})
  const {x,y}=await (await page.waitForSelector('.scene-slot')).clickablePoint()
  await page.touchscreen.touchStart(x,y)
  await page.touchscreen.touchMove(x,y-50)
  await page.touchscreen.touchMove(x,y-150)
  await page.touchscreen.touchEnd()
  await page.waitForFunction(()=>scrollY>10)
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.waitForSelector('#flight[hidden]')
  assert.ok(await page.$('#water-toggle[hidden]'))
  const waves=await page.evaluate(()=>window.waves)
  await new Promise(resolve=>setTimeout(resolve,250))
  assert.equal(await page.evaluate(()=>window.waves),waves,'water continued after reduced motion')
  await page.close()
}

export async function testTouch(browser,base) {
  await testTouchNight(browser,base)
  await testTouchDay(browser,base)
}

export async function testMotion(browser,base) {
  const webgl=await detectWebgl(browser)
  await testHomepageMotion(browser,base,webgl)
  console.log('PASS: homepage WebGL motion, pause, dialog and solar texture transitions')
  return webgl
}

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  await withSite(testMotion)
  console.error('TIME motion', ((Date.now()-started)/1000).toFixed(2)+'s')
}
