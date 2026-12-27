// Against the built preview, optionally with the local traffic relay.
// Desktop Chrome emulates viewport and touch only. Measure phones separately.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import {launchOptions} from '../browser.mjs'
import {instants,setClock} from './pier-clock.mjs'

const base=process.env.PREVIEW_URL||'http://127.0.0.1:4000/'
const destination=process.argv[3]||'rise'
assert.ok(['rise','landing','bridge'].includes(destination))
const landing=destination==='landing'
const bridge=destination==='bridge'
const fixture=process.env.TRAFFIC_FIXTURE==='1'
const phase=process.argv[2]||'day'
assert.ok(Object.hasOwn(instants,phase),'Select a phase from pier-clock.mjs')
const browser=await puppeteer.launch(launchOptions())
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

function timing(times,unit=1){
  const deltas=times.slice(1).map((v,i)=>(v-times[i])/unit).sort((a,b)=>a-b)
  const fps=deltas.length*1000*unit/(times.at(-1)-times[0])
  return {fps:+fps.toFixed(2),p95ms:+deltas[Math.floor(.95*deltas.length)].toFixed(2),
    over20ms:deltas.filter(v=>v>20).length,frames:times.length}
}

async function displayTrace(page,ms){
  await page.tracing.start({categories:['disabled-by-default-display.framedisplayed']})
  await wait(ms)
  const bytes=await page.tracing.stop()
  const trace=JSON.parse(new TextDecoder().decode(bytes)).traceEvents
  const displayed=trace.filter(e=>e.name==='Display::FrameDisplayed').map(e=>e.ts).sort((a,b)=>a-b)
  assert.ok(displayed.length>1,'Chrome display trace unavailable')
  return timing(displayed,1000)
}

async function measure(width,height,deviceScaleFactor){
  const page=await browser.newPage()
  const mobile=width<=760
  await page.setViewport({width,height,deviceScaleFactor,isMobile:mobile,hasTouch:mobile})
  await setClock(page,phase)
  // Optional deterministic crossing keeps both vehicle passes busy even
  // outside of service hours. Never inject fixtures into the site bundle.
  if(fixture)await page.evaluateOnNewDocument(()=>{
    const real=window.fetch
    window.fetch=(url,options)=>{
      if(url==='/api/pier-traffic?trains=1'){
        const now=1000+performance.now()/1000
        return Promise.resolve(Response.json({now,groups:[{timestamp:now,reports:[
          {origin:'D22S',destination:'R31S',route:'D',at:845,arrival:1415},
          {origin:'R30N',destination:'Q01N',route:'Q',at:775,arrival:1220}
        ]}]}))
      }
      if(url!=='/api/pier-traffic')return real(url,options)
      const now=120+performance.now()/1000
      const track=(x,z,h,vx,vz)=>Array.from({length:6},(_,i)=>{
        const at=5*(Math.floor(now/5)-5+i),time=at-(h?108:100)
        return {at,x:x+time*vx,z:z+time*vz,h,speed:Math.hypot(vx,vz),course:Math.atan2(vx,vz)*180/Math.PI}
      })
      return Promise.resolve(Response.json({now,
        ferries:{available:true,tracks:[track(-650,118,0,-1.5,2.6),track(-505,210,0,3.2,.8)]},
        helicopters:{available:true,tracks:[track(-715,-40,78,1.3,10)]}}))
    }
  })
  await page.evaluateOnNewDocument(bridge=>{
    const proto=WebGL2RenderingContext.prototype
    const uniform=proto.uniform4fv,location=proto.getUniformLocation,observers=new Set()
    window.samples=[]
    proto.getUniformLocation=function(program,name){
      const loc=location.apply(this,arguments)
      if(name==='observer'&&loc)observers.add(loc)
      return loc
    }
    proto.uniform4fv=function(loc,data){
      const t=document.timeline.currentTime
      // Bridge altitude peaks over the river. Easting is monotonic.
      if(observers.has(loc)&&window.samples.at(-1)?.[0]!==t)window.samples.push([t,bridge?data[0]+221:data[1]])
      return uniform.apply(this,arguments)
    }
  },bridge)
  await page.goto(base)
  await page.waitForSelector('#river-rise:not([hidden])')
  const gpu=await page.$eval('#flight',canvas=>{
    const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'
  })
  await wait(1200)
  const pier=await displayTrace(page,3000)
  await page.click('#river-rise')
  await page.click('[data-view='+destination+']')
  await page.waitForFunction(()=>window.samples.at(-1)?.[1]>5)
  // Keep the trace entirely inside the moving shot, excluding both holds.
  const displayed=await displayTrace(page,bridge?18500:landing?16500:12500)
  const end=bridge?1065+221:landing?48:104
  await page.waitForFunction(y=>window.samples.at(-1)?.[1]===y,{},end)
  const samples=await page.evaluate(y=>window.samples.filter(([,h])=>h>5&&h<y),end)
  assert.ok(samples.length>1&&samples.every(([,h],i)=>!i||h>=samples[i-1][1]))
  console.log({width,height,deviceScaleFactor,phase,destination,fixture,gpu,pier,submitted:timing(samples.map(s=>s[0])),
    displayed})
  if(process.env.RISE_CAPTURE_DIR){
    await page.mouse.move(0,0)
    await wait(350)
    await page.screenshot({path:process.env.RISE_CAPTURE_DIR+'/'+(bridge?'bridge':landing?'landing':'river')+'-'+width+'-'+phase+'.jpg',quality:88})
  }
  if(bridge){
    if(fixture)assert.match(await page.$eval('#rail-status',e=>e.textContent),/Estimated/)
    for(let i=0;i<3;i++){
      await page.click('[data-zoom="1"]')
      await wait(950)
    }
    console.log({width,zoomed:await displayTrace(page,3000)})
    assert.equal(await page.$eval('#flight',e=>e.getContext('webgl2').getError()),0)
  }
  await page.close()
}

try{
  await measure(1440,900,1)
  await measure(390,844,3)
}finally{await browser.close()}
