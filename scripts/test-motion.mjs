import {testRiverRise} from './test-river-rise.mjs'
import {setClock,instants} from './scenes/pier-clock.mjs'
import assert from 'node:assert/strict'
import { countBatches, detectWebgl, isDirectRun, withSite } from './browser.mjs'

// Track geometry independently of scissored water passes.
export async function watchDraws(page){
  await countBatches(page)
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
  if(touch)await page.waitForFunction(()=>window.waves>0)
  else await page.waitForFunction(()=>window.draws>0)
  await page.waitForSelector('.sky-load[hidden]')
  const {x,y,draws,gap,coverage,waterline}=await page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const r=document.querySelector('.scene-slot').getBoundingClientRect()
    const work=document.querySelector('.featured').getBoundingClientRect()
    const canvas=document.querySelector('#flight').getBoundingClientRect()
    const shore=document.querySelector('#flight').dataset.renderer==='river'?0:Math.round(canvas.height*Number(getComputedStyle(document.documentElement).getPropertyValue('--shore-ratio')))
    const gap=work.top-canvas.top-shore
    return {x:r.x+r.width/2,y:r.y+r.height/2,draws:window.draws,gap,coverage:canvas.bottom-innerHeight,waterline:shore+canvas.top}
  })
  assert.ok(gap>=55,'towers overlap Selected work')
  assert.ok(coverage>=0,'scene must cover the viewport')
  const clip=y=>page.screenshot({captureBeyondViewport:false,encoding:'base64',clip:{x:x-135,y,width:270,height:36}})
  const frame=()=>page.screenshot({captureBeyondViewport:false,encoding:'base64',clip:{x:x-135,y:waterline-130,width:270,height:126}})
  // Allow the compositor to present the latest lighting.
  await new Promise(resolve=>setTimeout(resolve,250))
  const framing=()=>page.evaluate(()=>{
    const still=getComputedStyle(document.body,'::before')
    const river=document.querySelector('#flight').getBoundingClientRect()
    return [still.position,still.backgroundImage,still.backgroundPosition,still.backgroundSize,
      still.width,still.height,river.x,river.y,scrollX,scrollY,visualViewport.scale]
  })
  const before=await framing()
  if(touch){
    // Wait for the CSS still to decode at the device scale before comparing.
    await page.evaluate(async()=>{
      const image=new Image()
      image.src=getComputedStyle(document.body,'::before').backgroundImage.slice(5,-2)
      await image.decode()
    })
  }
  const original=await frame()
  const water=await clip(waterline+12)
  if(touch){
    // Hit the open sky above the river, away from links and browser edge gestures.
    const tx=Math.round(x),ty=Math.round(waterline-72)
    const target=await page.evaluate((x,y)=>document.elementFromPoint(x,y)?.closest('a,button')?.outerHTML,tx,ty)
    assert.equal(target,undefined,'gesture would activate '+target)
    console.log('touch point',tx,ty)
    await page.touchscreen.tap(tx,ty)
    await page.touchscreen.touchStart(tx,ty)
    await page.touchscreen.touchMove(tx-85,ty)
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
  if(touch){
    console.log('after touch',page.url(),await page.evaluate(()=>[document.title,document.body.innerText.slice(0,70)]))
    await page.screenshot({path:'test-results/touch-after.png'})
  }
  const after=await frame()
  assert.deepEqual(await framing(),before,'skyline framing moved')
  assert.notEqual(await clip(waterline+12),water,'water stayed still')
  // Chromium can re-dither the translucent gradients by one channel level
  // when compositing a tap. Compare the actual pixels in that case.
  if(original!==after){
    const difference=await page.evaluate(async images=>{
      const [a,b]=await Promise.all(images.map(async data=>{
        const img=new Image()
        img.src='data:image/png;base64,'+data
        await img.decode()
        const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d')
        ctx.drawImage(img,0,0)
        return ctx.getImageData(0,0,img.width,img.height).data
      }))
      let max=0,sum=0,changed=0
      for(let i=0;i<a.length;i++){
        const delta=Math.abs(a[i]-b[i])
        max=Math.max(max,delta)
        sum+=delta
        if(delta>4)changed++
      }
      return {sameSize:a.length===b.length,max,mean:sum/a.length,changed:changed/a.length}
    },[original,after])
    // CSS photos can be re-rasterized after a touch. Check the exact framing
    // above as well as the magnitude and extent of any changed pixels.
    console.log('skyline pixel delta',difference)
    assert.ok(difference.sameSize&&difference.max<=1,'skyline moved')
  }
  assert.equal(await page.evaluate(()=>location.hash),'')
  if(touch)assert.equal(draws,0)
  else assert.equal(await page.evaluate(()=>document.querySelector('#flight').getContext('webgl2').getError()),0)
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

// The static test server has no upstream feeds. Exercise the moving mesh
// pass with two fixes in view, independently of public receiver coverage.
async function checkTraffic(page){
  await page.evaluate(()=>{
    const pause=document.querySelector('#water-toggle')
    pause.click()
    const fetchOriginal=window.fetch
    window.fetch=(url,opts)=>{
      if(url!=='/api/pier-traffic')return fetchOriginal(url,opts)
      window.trafficSignal=opts.signal
      const feed=(h,at)=>({available:true,tracks:[[{x:-475,z:120,h,at,course:55,speed:7}]]})
      return Promise.resolve(Response.json({now:100,ferries:feed(0,80),helicopters:feed(73,88)}))
    }
    const gl=document.querySelector('#flight').getContext('webgl2')
    const draw=gl.drawArrays
    window.movingMeshes=new Set()
    gl.drawArrays=function(mode,start,count){
      if(count>3&&gl.isEnabled(gl.BLEND))window.movingMeshes.add(start+':'+count)
      return draw.call(gl,mode,start,count)
    }
    pause.click()
  })
  // The helicopter, ferry with wake, and reflected hull use distinct ranges.
  await page.waitForFunction(()=>window.movingMeshes.size===3)
  assert.equal(await page.$eval('.traffic-status',el=>el.textContent),'Connected to NYC Ferry and adsb.fi.')
  assert.equal(await page.$eval('#flight',el=>el.getContext('webgl2').getError()),0)
  await page.evaluate(()=>document.querySelector('#scene-open').click())
  await page.waitForFunction(()=>window.trafficSignal.aborted)
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>!window.trafficSignal.aborted)
  await page.evaluate(()=>document.querySelector('#water-toggle').click())
  assert.equal(await page.evaluate(()=>window.trafficSignal.aborted),true)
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
    await checkTraffic(page)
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

async function checkWorkLayout(page){
  const {before,after,boxes}=await page.evaluate(async()=>{
    await document.fonts.ready
    const cards=[...document.querySelectorAll('.work-group')]
    const title=document.querySelector('.page-title')
    async function measure(y){
      scrollTo(0,y)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      return {title:title.getBoundingClientRect().top,card:cards[0].getBoundingClientRect().top+scrollY}
    }
    const before=await measure(0)
    const after=await measure(before.card-32)
    const boxes=cards.map(card=>({...card.getBoundingClientRect().toJSON(),clip:getComputedStyle(card).clipPath}))
    return {before,after,boxes}
  })
  assert.ok(before.title>0)
  assert.equal(after.title,0,'Work title should pin flush to the viewport')
  assert.ok(Math.abs(before.card-after.card)<1,'pinning the header shifted the cards')
  const [current,products,previous]=boxes
  assert.equal(await page.$('.work-meniscus'),null)
  assert.ok(current.top<await page.$eval('.page-title',title=>title.getBoundingClientRect().bottom),'card should pass under the pinned title')
  assert.equal(current.clip,'none')
  assert.equal(current.left,previous.left)
  assert.ok(current.bottom<previous.top)
  if(page.viewport().width>760){
    assert.equal(current.top,products.top)
    assert.ok(current.right<products.left)
  }else{
    assert.equal(current.left,products.left)
    assert.ok(current.bottom<products.top&&products.bottom<previous.top)
  }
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
  await checkWorkLayout(page)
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
  // Exercise real mobile navigation separately from a narrow WebGL window.
  const phone=await context.newPage()
  await phone.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
  await phone.goto(base+'/work/')
  await phone.waitForSelector('#flight[data-renderer=river][hidden]')
  assert.equal(await phone.$('.work-bevel canvas'),null)
  await checkWorkLayout(phone)
  await phone.close()
  await page.setViewport({width:390,height:844,deviceScaleFactor:2})
  await page.reload()
  if(webgl)await checkWorkLight(page)
  await checkWorkLayout(page)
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
  page.on('framenavigated',frame=>console.log('touch navigation',frame.url()))
  await page.evaluateOnNewDocument(()=>{
    window.waves=window.draws=0
    const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage
    proto.drawImage=function(...args){
      if(this.canvas.id==='flight')window.waves++
      return draw.apply(this,args)
    }
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type.includes('webgl'))window.draws++
      return get.call(this,type,...args)
    }
  })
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

export async function testHomepage(browser,base) {
  const webgl=await detectWebgl(browser)
  await testHomepageMotion(browser,base,webgl)
  console.log('PASS: homepage WebGL motion, traffic, pause, dialog and solar texture transitions')
  return webgl
}

export async function testMotion(browser,base) {
  const webgl=await testHomepage(browser,base)
  if(webgl)await testRiverRise(browser,base)
  return webgl
}

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  const part = process.argv[2] || 'all'
  await withSite(async (browser, base) => {
    if (part === 'home') await testHomepage(browser, base)
    else if (part === 'all') await testMotion(browser, base)
    else throw new Error('unknown motion part '+part)
  })
  console.error('TIME motion-'+part, ((Date.now()-started)/1000).toFixed(2)+'s')
}
