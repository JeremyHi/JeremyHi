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

async function checkSelectedLight(page){
  await page.waitForSelector('.featured-project .reflections canvas')
  const result=await page.evaluate(async()=>{
    const panel=document.querySelector('.featured-project')
    const sample=async y=>{
      scrollTo(0,y)
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      return [panel.querySelector('canvas').toDataURL(),panel.style.getPropertyValue('--wash')]
    }
    const first=await sample(0),draws=window.draws
    await new Promise(resolve=>setTimeout(resolve,180))
    const idle=await sample(0),moved=await sample(100),back=await sample(0)
    return {stable:first.every((v,i)=>v===idle[i]&&v===back[i]),
      changed:first.every((v,i)=>v!==moved[i]),draws:window.draws-draws}
  })
  assert.ok(result.stable&&result.changed,'Selected work must follow scroll and settle at rest')
  assert.equal(result.draws,0,'scroll redrew the city')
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
    await checkSelectedLight(page)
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

async function checkWorkLight(page){
  await page.waitForSelector('.work-bevel canvas')
  const result=await page.evaluate(async()=>{
    const canvas=document.querySelector('.work-bevel canvas')
    const layer=canvas.closest('.reflections')
    const top=Math.round(canvas.getBoundingClientRect().top+scrollY)
    async function sample(offset){
      scrollTo(0,top-160-offset)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,1).data
      return {pixels,light:layer.style.background}
    }
    const a=await sample(0)
    const draws=window.draws
    await new Promise(resolve=>setTimeout(resolve,150))
    const idle=await sample(0)
    const step=await sample(8)
    const moved=await sample(100)
    const back=await sample(0)
    const delta=b=>a.pixels.reduce((max,v,i)=>Math.max(max,Math.abs(v-b.pixels[i])),0)
    return {idle:delta(idle),step:delta(step),moved:delta(moved),back:delta(back),
      wash:a.light&&a.light!==moved.light&&a.light===back.light,draws:window.draws-draws}
  })
  assert.equal(result.idle,0,'Work rim animated with fixed light and no scroll')
  assert.ok(result.step<=10,'abrupt color change over 8px of scroll')
  assert.ok(result.moved>1&&result.wash,'scroll did not move the reflection')
  assert.equal(result.back,0,'reversing the gesture changed the rim')
  assert.equal(result.draws,0,'scroll rebuilt the skyline')
}

async function checkAbsorption(page){
  const result=await page.evaluate(async()=>{
    const card=document.querySelector('.work-group')
    const liquid=document.querySelector('.work-meniscus')
    const box=card.getBoundingClientRect()
    const start=box.top+scrollY-liquid.offsetTop-52
    const end=start+box.height
    const paint=async y=>{
      scrollTo(0,y)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    }
    const state=()=>[card.style.clipPath,liquid.toDataURL()]
    await paint(start+16)
    const glass=()=>{
      const style=getComputedStyle(card)
      return [style.backgroundColor,style.opacity,style.backdropFilter].join('/')
    }
    const scrolling=glass()
    await new Promise(resolve=>setTimeout(resolve,450))
    const stable=scrolling===glass()
    const first=state()
    await paint(start+54)
    const second=state()

    // Touch scrolling can move the page before the next animation frame.
    // Measure both directions synchronously, before a redraw can hide drift.
    const offset=()=>liquid.getBoundingClientRect().top-card.getBoundingClientRect().top
    const before=offset()
    let drift=0
    for(const dy of [14,-10,0]){
      scrollTo(0,start+54+dy)
      drift=Math.max(drift,Math.abs(offset()-before))
    }

    const scale=liquid.height/liquid.offsetHeight
    const rowAt=y=>liquid.getContext('2d').getImageData(0,Math.round(
      (liquid.offsetTop-liquid.getBoundingClientRect().top+y)*scale),liquid.width,1).data
    // The canvas must cover the card before it is hidden. A hard handoff
    // would change most of this row in just a couple of pixels of scroll.
    const coverage=async left=>{
      await paint(end-left)
      const row=rowAt(62)
      let opaque=0
      for(let i=3;i<row.length;i+=4)if(row[i]>200)opaque++
      return opaque/liquid.width
    }
    const widths=[]
    for(const left of [49,47,37,35])widths.push(await coverage(left))
    await paint(end)
    const row=rowAt(10)
    let runs=0
    for(let i=3;i<row.length;i+=4)if(row[i] && !row[i-4])runs++
    const centered=runs===1&&!!row[4*Math.floor(liquid.width/2)+3]
    await paint(end+60)
    const staysHidden=card.style.clipPath.startsWith('inset(100%')
    await paint(document.documentElement.scrollHeight)
    const link=card.querySelector('[data-copy-link]')
    link.scrollIntoView({block:'center'})
    const rect=link.getBoundingClientRect()
    const clickable=link.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))
    await paint(start+16)
    const back=state()
    return {stable,drift,widths,centered,staysHidden,clickable,
      reversible:first[0].startsWith('inset')&&first[0]!==second[0]&&first[1]!==second[1]&&
        first.every((item,i)=>item===back[i])}
  })
  assert.ok(result.stable,'glass changed opacity or blur after scroll settled')
  assert.ok(result.drift<1,'card and rim drifted between animation frames')
  const [a,b,c,d]=result.widths
  assert.ok(a>.9&&b>.9&&Math.abs(c-d)<.09,'abrupt change in glass coverage: '+result.widths)
  assert.ok(result.centered,'expected one centered drop')
  assert.ok(result.staysHidden,'absorbed card shadow reappeared')
  assert.ok(result.clickable,'jumping back left the first project link clipped')
  assert.ok(result.reversible,'liquid edge must retrace the gesture')
  await page.screenshot({path:'test-results/work-rim-'+page.viewport().width+'.png'})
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
    await checkWorkLight(page)
    assert.equal(await page.$eval('#sky-progress',bar=>bar.value),100)
  }
  await checkAbsorption(page)
  if(webgl){
    // Change the solar input with the same card at the same scroll offset.
    const before=await page.evaluate(iso=>{
      const rim=document.querySelector('.work-bevel canvas')
      const snapshot={pixels:rim.toDataURL(),wash:rim.closest('.reflections').style.background,y:scrollY}
      window.instant=Date.parse(iso)
      document.dispatchEvent(new Event('visibilitychange'))
      return snapshot
    },instants.afternoon)
    await page.waitForFunction(({pixels,wash})=>{
      const rim=document.querySelector('.work-bevel canvas')
      return rim.closest('.reflections').style.background!==wash&&rim.toDataURL()!==pixels
    },{},before)
    assert.equal(await page.evaluate(()=>scrollY),before.y)
  }
  await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
  await page.waitForSelector('.work-meniscus')
  if(webgl)await checkWorkLight(page)
  await checkAbsorption(page)
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.waitForFunction(()=>!document.querySelector('.work-group').style.clipPath)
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
