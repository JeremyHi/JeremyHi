import assert from 'node:assert/strict'
import {setClock} from './scenes/pier-clock.mjs'
import {detectWebgl, isDirectRun, withSite} from './browser.mjs'

const travel={timeout:180000}

// Exercise the actual desktop viewer. Keep the software raster workload
// near the former phone test while retaining desktop CSS dimensions.
async function openRiver(browser, base, deviceScaleFactor=.625){
  const page=await browser.newPage()
  await page.setViewport({width:800,height:450,deviceScaleFactor})
  await setClock(page,'blue')
  await page.evaluateOnNewDocument(()=>{
    const gl=WebGL2RenderingContext.prototype
    const storage=gl.texStorage2D
    window.targets=[]
    gl.texStorage2D=function(target,levels,format,w,h){
      if(levels>1)window.skySize=[w,h]
      return storage.apply(this,arguments)
    }
    const loc=gl.getUniformLocation,set=gl.uniform4fv,observers=new Set()
    const tick=gl.uniform1f,clocks=new Set()
    // A camera choice must not synchronously compile a new variant.
    const link=gl.linkProgram
    window.contextLosses=0
    window.depthTargets=[]
    addEventListener('webglcontextlost',()=>window.contextLosses++,true)
    const upload=gl.texImage2D
    gl.texImage2D=function(target,level,format,w,h){
      if(arguments.length===9&&arguments[8]===null)window.targets.push(w*h)
      if(format===this.DEPTH_COMPONENT24)window.depthTargets.push(w*h)
      return upload.apply(this,arguments)
    }
    window.links=0
    gl.linkProgram=function(){
      window.links++
      return link.apply(this,arguments)
    }
    window.water=0
    gl.getUniformLocation=function(program,name){
      const value=loc.apply(this,arguments)
      if(value&&name==='observer')observers.add(value)
      if(value&&name==='waveTime')clocks.add(value)
      return value
    }
    gl.uniform4fv=function(location,value){
      if(observers.has(location)){window.altitude=value[1];window.east=value[0]}
      return set.apply(this,arguments)
    }
    gl.uniform1f=function(location){
      if(clocks.has(location))window.water++
      return tick.apply(this,arguments)
    }
    const fetchOriginal=window.fetch
    window.fetch=(url,options)=>{
      if(url==='/api/pier-traffic?trains=1'){
        window.railSignal=options.signal
        return Promise.resolve(Response.json({now:1000,groups:[{timestamp:999,reports:[
          {origin:'R30N',destination:'Q01N',route:'Q',at:755,arrival:1220}
        ]},null]}))
      }
      if(url!=='/api/pier-traffic')return fetchOriginal(url,options)
      window.relay=options.signal
      const feed={available:true,tracks:[]}
      return Promise.resolve(Response.json({now:120,ferries:feed,helicopters:feed}))
    }
  })
  await page.goto(base+'/')
  await page.waitForSelector('#river-rise:not([hidden])')
  const selected=()=>page.$eval('.river-scenes [aria-pressed=true]',el=>el.dataset.view)
  const pick=view=>page.tap('[data-view='+view+']')
  return {page, selected, pick}
}

async function openViewer(page){
  await page.tap('#river-rise')
  await page.waitForSelector('#river-view[open]')
}

// The timing benchmark lives separately. This suite also runs on software
// WebGL, so assertions follow actual camera submissions rather than sleeps.
export async function testRiverRiseFlight(browser,base){
  const {page, selected, pick}=await openRiver(browser, base)
  try{
    assert.equal(await page.evaluate(()=>window.altitude),5)
    assert.ok(await page.evaluate(()=>{
      const clock=document.querySelector('#ny-time').getBoundingClientRect()
      const trigger=document.querySelector('.mast #river-rise').getBoundingClientRect()
      return Math.abs(clock.right-trigger.right)<1&&trigger.top>=clock.bottom&&trigger.bottom<100
    }),'camera trigger must share the clock position')
    await page.$eval('#water-toggle',el=>el.click())
    const linked=await page.evaluate(()=>window.links)
    assert.ok(linked>0)
    await openViewer(page)
    await new Promise(resolve=>setTimeout(resolve,1050))
    assert.equal(await selected(),'pier')
    assert.equal(await page.evaluate(()=>window.altitude),5,'viewer travelled before a choice')
    await pick('rise')
    assert.equal(await selected(),'rise')
    await page.waitForFunction(()=>window.altitude>5.05&&!window.relay.aborted,travel)
    assert.equal(await page.evaluate(()=>window.links),linked,'first flight linked a new shader program')
    await page.tap('#river-pause')
    const paused=await page.evaluate(()=>window.altitude)
    assert.equal(await page.evaluate(()=>window.relay.aborted),true)
    await new Promise(resolve=>setTimeout(resolve,200))
    assert.equal(await page.evaluate(()=>window.altitude),paused)
    await page.tap('#river-pause')
    await page.waitForFunction(h=>window.altitude>h&&!window.relay.aborted,travel,paused)
    console.log('PASS: river rise, pause and resume')
  }finally{await page.close()}
}

export async function testRiverLanding(browser,base){
  const {page, selected, pick}=await openRiver(browser, base)
  try{
    await openViewer(page)
    await pick('rise')
    await page.waitForFunction(()=>window.altitude>5.05&&!window.relay.aborted,travel)
    await pick('landing')
    assert.equal(await selected(),'landing')
    // Software WebGL in CI can take several hundred milliseconds per frame.
    // The camera caps its time step at 50 ms even there. Keep checking every
    // state, but give both moving legs time to actually render.
    await page.waitForFunction(()=>window.east< -220,travel)
    console.log('PASS: mid-flight landing redirection')
  }finally{await page.close()}
}

export async function testRiverReturn(browser,base){
  const {page, selected, pick}=await openRiver(browser, base)
  try{
    await page.$eval('#water-toggle',el=>el.click())
    await openViewer(page)
    const y=await page.evaluate(()=>scrollY)
    await pick('landing')
    await page.waitForFunction(()=>window.east< -220,travel)
    await pick('pier')
    assert.equal(await selected(),'pier')
    await page.waitForFunction(()=>window.altitude===5,travel)
    assert.equal(await page.$eval('#flight',c=>c.getContext('webgl2').getError()),0)
    // A settled view keeps a single animation loop, however many it follows.
    const [water,frames]=await page.evaluate(async()=>{
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      for(let i=0;i<5;i++)await frame()
      const before=window.water
      for(let i=0;i<20;i++)await frame()
      return [window.water-before,20]
    })
    assert.ok(water>0&&water<=frames+2,water+' water passes in '+frames+' frames')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#river-view:not([open])')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'river-rise')
    assert.ok(Math.abs(await page.evaluate(()=>scrollY)-y)<=1)
    assert.equal(await page.$eval('#water-toggle',el=>el.textContent),'Resume water')
    console.log('PASS: landing flight, settled water and escape')
  }finally{await page.close()}
}

export async function testRiverFlight(browser,base){
  await testRiverRiseFlight(browser,base)
  await testRiverLanding(browser,base)
  await testRiverReturn(browser,base)
  console.log('PASS: river rise, landing flight, pause, settled water and escape')
}

export async function testRiverRail(browser,base){
  const {page, selected, pick}=await openRiver(browser, base)
  try{
    await page.$eval('#water-toggle',el=>el.click())
    await openViewer(page)
    assert.equal(await page.evaluate(()=>!!window.railSignal),false,'extra feed requested outside bridge')
    await pick('bridge')
    await page.waitForFunction(()=>document.querySelector('#rail-status').textContent.includes('Q · Estimated'),travel)
    assert.equal(await selected(),'bridge')
    assert.equal(await page.$eval('[data-zoom="-1"]',el=>el.disabled),true)
    await page.tap('[data-zoom="1"]')
    assert.equal(await page.$eval('[data-zoom="-1"]',el=>el.disabled),false)
    console.log('PASS: bridge rail and zoom')
  }finally{await page.close()}
}

export async function testRiverBridge(browser,base){
  await testRiverRail(browser,base)
  await testRiverHistory(browser,base)
  console.log('PASS: bridge rail, zoom, pause and history')
}

export async function testRiverHistory(browser,base){
  const {page, pick}=await openRiver(browser, base)
  try{
    await page.$eval('#water-toggle',el=>el.click())
    await openViewer(page)
    await pick('bridge')
    await page.waitForFunction(()=>document.querySelector('#rail-status').textContent.includes('Q · Estimated'),travel)
    await page.tap('#river-pause')
    assert.equal(await page.evaluate(()=>window.railSignal.aborted),true)
    await page.tap('#river-pause')
    await page.waitForFunction(()=>!window.railSignal.aborted)
    await page.goBack()
    await page.waitForSelector('#river-view:not([open])',travel)
    assert.equal(await page.evaluate(()=>window.railSignal.aborted),true)
    await page.goForward()
    await page.waitForSelector('#river-view[open]')
    await page.tap('#river-close')
    await page.waitForSelector('#river-view:not([open])')
    console.log('PASS: bridge pause and history')
  }finally{await page.close()}
}

export async function testRiverResilience(browser,base){
  const {page}=await openRiver(browser, base)
  try{
    const initial=await page.evaluate(()=>({targets:window.targets,sky:window.skySize}))
    assert.deepEqual(initial.sky,[4096,2400])
    assert.ok(initial.targets.length&&Math.max(...initial.targets)<=2400000)
    await openViewer(page)
    assert.deepEqual(await page.evaluate(()=>window.targets),initial.targets,'opening Pier 1 reallocated textures')
    await page.tap('#river-pause')
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
    await page.waitForSelector('#river-rise[hidden]')
    await page.waitForSelector('#river-view:not([open])')
    assert.equal(await page.$eval('#flight',c=>c.hidden),true)
    assert.equal(await page.evaluate(()=>window.relay.aborted),true)
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}])
    await page.waitForSelector('#river-rise:not([hidden])')
    await openViewer(page)
    const canLose=await page.$eval('#flight',canvas=>{
      window.loss=canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
      window.loss?.loseContext()
      return !!window.loss
    })
    if(canLose){
      await page.waitForSelector('#river-rise[hidden]')
      await page.waitForSelector('#river-view:not([open])')
      await page.evaluate(()=>window.loss.restoreContext())
      await page.waitForSelector('#river-rise:not([hidden])')
      assert.equal(await page.evaluate(()=>window.altitude),5)
    }
    await openViewer(page)
    await page.setViewport({width:760,height:600})
    await page.waitForSelector('#river-rise[hidden]')
    await page.waitForSelector('#river-view:not([open])')
    await page.waitForFunction(()=>!history.state?.riverRise)
    await page.goForward()
    assert.ok(await page.$('#river-view:not([open])'))
    await page.setViewport({width:761,height:600})
    await page.waitForSelector('#river-rise:not([hidden])')
    assert.ok(await page.$('#river-view:not([open])'))
    console.log('PASS: river reduced motion, context loss, resize and history')
  }finally{await page.close()}
}

export async function testRiverRoam(browser,base){
  const {page, selected}=await openRiver(browser, base, 1)
  try{
    await page.waitForSelector('#river-rise:not([hidden])')
    await openViewer(page)
    await page.tap('[data-view=free]')
    assert.equal(await selected(),'free')
    // Hold and release a real touch, then drag from the scene itself.
    const targets=()=>page.evaluate(()=>window.depthTargets)
    const initial=await targets()
    assert.ok(initial.at(-1)<=722000,'oversized free camera depth buffer')
    const before=await page.evaluate(()=>window.altitude)
    const pad=await page.$eval('[data-move=up]',button=>{
      const r=button.getBoundingClientRect()
      return [r.left+r.width/2,r.top+r.height/2]
    })
    await page.touchscreen.touchStart(...pad)
    try{await page.waitForFunction(y=>window.altitude>y+.3,travel,before)}
    finally{await page.touchscreen.touchEnd()}
    await page.touchscreen.touchStart(180,230)
    await page.touchscreen.touchMove(205,245)
    await page.touchscreen.touchEnd()
    // Desktop motion adapts resolution on slow frames.
    assert.ok((await targets()).slice(initial.length).every(pixels=>pixels<=722000))
    assert.equal(await page.evaluate(()=>window.contextLosses),0)
    // Keep controls accessible down to the narrowest desktop window.
    for(const [width,height] of [[1100,800],[768,1024],[844,390],[761,450]]){
      await page.setViewport({width,height,deviceScaleFactor:.625})
      assert.ok(await page.evaluate(()=>{
        const view=document.querySelector('#river-view')
        return view.scrollWidth<=innerWidth&&view.scrollLeft===0&&[...view.querySelectorAll('.river-pad button,#river-pause,#river-close,[data-zoom],[aria-pressed=true]')].every(b=>{
          const r=b.getBoundingClientRect()
          return r.width>=40&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1
        })
      }),'viewer controls leave the screen at '+width)
    }
    const eye=()=>page.evaluate(()=>[window.east,window.altitude])
    const start=await eye()
    await page.focus('[data-move=up]')
    await page.keyboard.press('Enter')
    await page.waitForFunction(y=>window.altitude>y+.3,travel,start[1])
    await page.keyboard.down('KeyW')
    await page.waitForFunction(x=>window.east<x-1,travel,start[0])
    await page.keyboard.up('KeyW')
    console.log('PASS: free camera motion and desktop controls')
  }finally{await page.close()}
}

export async function testRiverHome(browser,base){
  const {page}=await openRiver(browser, base, 1)
  try{
    await page.waitForSelector('#river-rise:not([hidden])')
    await openViewer(page)
    await page.tap('[data-view=free]')
    const before=await page.evaluate(()=>window.altitude)
    await page.focus('[data-move=up]')
    await page.keyboard.press('Enter')
    await page.waitForFunction(y=>window.altitude>y+.3,travel,before)
    // Escape flies home before the page returns.
    await page.keyboard.press('Escape')
    assert.equal(await page.$eval('#river-view',e=>e.open&&e.hasAttribute('data-leaving')),true,'viewer cut away')
    await page.waitForSelector('#river-view:not([open])',travel)
    assert.equal(await page.evaluate(()=>window.altitude),5)
    assert.equal(await page.evaluate(()=>document.activeElement.id),'river-rise')
    assert.equal(await page.evaluate(()=>!!history.state?.riverRise),false)
    // A second Escape skips the rest of the flight.
    await page.tap('#river-rise')
    await page.tap('[data-view=overlook]')
    await page.waitForFunction(()=>window.altitude>12,travel)
    // Two in the same task must not step back past the homepage.
    await page.evaluate(()=>{const b=document.querySelector('#river-close');b.click();b.click()})
    await page.waitForSelector('#river-view[data-leaving]')
    assert.equal(new URL(page.url()).pathname,'/')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#river-view:not([open])')
    await page.waitForFunction(()=>window.altitude===5,travel)
    assert.equal(await page.$eval('#flight',c=>c.getContext('webgl2').getError()),0)
    console.log('PASS: flight home and skipped return')
  }finally{await page.close()}
}

export async function testRiverFree(browser,base){
  await testRiverRoam(browser,base)
  await testRiverHome(browser,base)
  console.log('PASS: free camera, flight home and skipped return')
}

export const riverShards={
  rise: testRiverRiseFlight,
  landing: testRiverLanding,
  return: testRiverReturn,
  flight: testRiverFlight,
  rail: testRiverRail,
  bridge: testRiverBridge,
  history: testRiverHistory,
  resilience: testRiverResilience,
  roam: testRiverRoam,
  home: testRiverHome,
  free: testRiverFree
}

export async function testRiverRise(browser,base){
  await testRiverRiseFlight(browser,base)
  await testRiverLanding(browser,base)
  await testRiverReturn(browser,base)
  await testRiverRail(browser,base)
  await testRiverHistory(browser,base)
  await testRiverResilience(browser,base)
  await testRiverRoam(browser,base)
  await testRiverHome(browser,base)
  console.log('PASS: manual views, mid-flight redirection, pause, history, focus, free camera, flight home and reduced motion')
}

if (isDirectRun(import.meta.url)) {
  const started = Date.now()
  const shard = process.argv[2] || 'all'
  await withSite(async (browser, base) => {
    if (!(await detectWebgl(browser))) {
      if (process.env.CI) assert.fail('river-rise WebGL checks require WebGL2 in CI')
      console.log('SKIP: river-rise WebGL checks; WebGL2 unavailable')
      return
    }
    if (shard === 'all') await testRiverRise(browser, base)
    else {
      const run = riverShards[shard]
      assert.ok(run, 'unknown river shard '+shard)
      await run(browser, base)
    }
  })
  console.error('TIME river-'+shard, ((Date.now()-started)/1000).toFixed(2)+'s')
}
