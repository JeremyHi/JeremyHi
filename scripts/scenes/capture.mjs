// Run with the preview on localhost. Step the production renderer's clock
// at 30 Hz and skip rasterization between samples, keeping spring integration.
import puppeteer from 'puppeteer-core'
import {mkdir} from 'node:fs/promises'
const out='test-results/reference'
await mkdir(out,{recursive:true})
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
 for(const [width,height] of [[1440,900],[390,844]]) for(const mode of ['light','dark']){
  const p=await browser.newPage()
  await p.setViewport({width,height,isMobile:width<600,hasTouch:width<600})
  await p.evaluateOnNewDocument(scene=>{
    localStorage.setItem('scene',scene)
    localStorage.setItem('paused','false')
    const callbacks=new Map()
    let id=0,t=0,now=0,painting=true
    window.requestAnimationFrame=fn=>{callbacks.set(++id,fn);return id}
    window.cancelAnimationFrame=id=>callbacks.delete(id)
    const proto=WebGL2RenderingContext.prototype
    for(const key of ['clear','drawElements','drawArrays']){
      const fn=proto[key]
      proto[key]=function(...args){if(painting)return fn.apply(this,args)}
    }
    window.step=seconds=>{
      if(!now)now=performance.now()
      while(t<seconds*30){
        const list=[...callbacks.values()]
        callbacks.clear()
        painting=++t===seconds*30
        now+=1000/30
        list.forEach(fn=>fn(now))
      }
    }
  },mode)
  await p.goto('http://127.0.0.1:4000/')
  await p.waitForFunction(()=>!document.querySelector('#motion').hidden,{polling:50,timeout:6000})
  await p.addStyleTag({content:'body>*:not(canvas),body::before,body::after{display:none!important}'})
  for(const t of [0,4,12,21,31,44]){
    await p.evaluate(t=>window.step(t),t)
    await p.screenshot({path:out+'/'+mode+width+'-'+t+'.png'})
  }
  console.log(mode,width,await p.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getError()))
  await p.close()
 }
}finally{await browser.close()}
