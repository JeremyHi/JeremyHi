import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

const base=process.env.SCENE_URL||'http://127.0.0.1:4186/'
// Optional isolated benchmark when Chrome throttles every tab to 30 Hz.
const args=process.argv.includes('--uncapped')?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]
const browser=await puppeteer.launch({args,executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
await mkdir('test-results',{recursive:true})
try{
 for(const mobile of [false,true]){
  const p=await browser.newPage()
  const width=mobile?390:1440,height=mobile?844:900
  await p.setViewport({width,height,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1})
  const errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  await p.evaluateOnNewDocument(()=>{
    localStorage.scene='dark'
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawElements
    window.draws=0
    gl.drawElements=function(...args){
      window.draws++
      // The first 10 by 8 cells are the stationary canopy behind the leaves.
      if(window.backgroundOnly)args[1]=10*8*6
      draw.apply(this,args)
      // Read back only outside timing. Dropping the moving meshes must
      // remove most of the green-channel energy from both crops.
      if(window.measureLayer){
        const w=this.drawingBufferWidth,h=this.drawingBufferHeight
        const rgba=new Uint8Array(w*h*4)
        this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,rgba)
        let sum=0
        for(let i=1;i<rgba.length;i+=64)sum+=rgba[i]
        window.measureLayer(sum/Math.ceil(w*h/16))
        window.measureLayer=null
      }
    }
  })
  await p.goto(base)
  await p.waitForFunction(()=>window.draws>5)
  assert(await p.$('#explore-mountains[hidden]'))
  const shot=label=>p.screenshot({path:'test-results/canopy-'+width+'-'+label+'.jpg',quality:96})
  await shot('site')
  await p.addStyleTag({content:'.landing,.scene-note,body::after{visibility:hidden}'})
  const stats=await p.evaluate(async()=>{
    const gl=document.querySelector('#flight').getContext('webgl2')
    let frames=0
    const start=performance.now(),before=window.draws
    await new Promise(done=>requestAnimationFrame(function tick(t){
      frames++
      if(t-start<4000)requestAnimationFrame(tick)
      else done()
    }))
    const seconds=(performance.now()-start)/1000
    return {draws:(window.draws-before)/seconds,raf:frames/seconds,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError()}
  })
  console.log(width,stats)
  assert.equal(stats.error,0)
  const green=()=>p.evaluate(()=>new Promise(resolve=>{window.measureLayer=resolve}))
  const full=await green()
  await shot('leaves')
  await p.evaluate(()=>window.backgroundOnly=true)
  await p.waitForFunction(n=>window.draws>n+2,{},await p.evaluate(()=>window.draws))
  const background=await green()
  console.log({full,background})
  assert(full>25&&background<full*.65,'Stationary layer still contains foreground foliage')
  await shot('background')
  assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await browser.close()}
