// Step the production renderer at 30 Hz, skipping rasterization between
// samples while retaining spring integration. --drag replays the same
// sequence at both limits and at rest, including flight extrema.
import puppeteer from 'puppeteer-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const drag=process.argv.includes('--drag')
const out=drag?'test-results/perspective':'test-results/reference'
await mkdir(out,{recursive:true})
const browser=await puppeteer.launch({
  args:process.env.CI?['--no-sandbox','--enable-unsafe-swiftshader']:[],
  executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
})
try{
 for(const [width,height] of [[1440,900],[390,844],...(drag?[[320,568],[844,390]]:[])]){
  for(const mode of ['light','dark'])for(const pull of (drag?[0,-1,1]:[0])){
    const p=await browser.newPage()
    await p.setViewport({width,height,isMobile:width<900,hasTouch:width<900})
    await p.evaluateOnNewDocument(scene=>{
      localStorage.setItem('scene',scene)
      localStorage.setItem('paused','false')
      const callbacks=new Map()
      let id=0,t=0,painting=true
      performance.now=()=>t*1000/30
      window.requestAnimationFrame=fn=>{callbacks.set(++id,fn);return id}
      window.cancelAnimationFrame=id=>callbacks.delete(id)
      const proto=WebGL2RenderingContext.prototype
      for(const key of ['clear','drawElements','drawArrays']){
        const fn=proto[key]
        proto[key]=function(...args){if(painting)return fn.apply(this,args)}
      }
      window.step=frame=>{
        while(t<frame){
          const list=[...callbacks.values()]
          callbacks.clear()
          painting=++t===frame
          list.forEach(fn=>fn(performance.now()))
        }
      }
    },mode)
    await p.goto('http://127.0.0.1:4000/')
    await p.waitForFunction(()=>!document.querySelector('#motion').hidden,{polling:50,timeout:10000})
    await p.addStyleTag({content:'body>*:not(canvas),body::before,body::after{opacity:0!important}'})
    if(pull){
      const {x,y}=await (await p.$('.scene-drag button')).clickablePoint()
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x+pull*Math.min(width*.4,220),y)
      assert.ok(await p.$('.scene-drag.dragging'))
    }
    const times=drag?[0,4,6.28,7.66,12,18.85,21,23,31,44]:[0,4,12,21,31,44]
    for(const t of times){
      await p.evaluate(frame=>window.step(frame),Math.round(t*30)+(drag?1:0))
      const suffix=drag?'-'+(pull<0?'left':pull?'right':'center'):''
      await p.screenshot({path:out+'/'+mode+width+'-'+t+suffix+'.png'})
    }
    assert.equal(await p.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getError()),0)
    console.log(mode,width,pull)
    await p.close()
  }
 }
}finally{await browser.close()}
