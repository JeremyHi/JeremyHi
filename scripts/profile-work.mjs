// CHROME_BIN=/path/to/chrome node scripts/profile-work.mjs https://jeremyhi.us
// Use HEADFUL=1 on a desktop GPU. Mobile viewport emulation is not phone hardware.
import puppeteer from 'puppeteer-core'
import {launchOptions} from './browser.mjs'
const browser=await puppeteer.launch({...launchOptions(),headless:!process.env.HEADFUL})
try{
  for(const [width,height,deviceScaleFactor] of [[390,844,2],[1440,900,1]]){
    const page=await browser.newPage()
    await page.setViewport({width,height,deviceScaleFactor,isMobile:width<500,hasTouch:width<500})
    await page.goto(new URL('/work/',process.argv[2]||'http://localhost:4000').href)
    await page.waitForSelector('#flight:not([hidden])',{timeout:90000})
    await page.waitForSelector('.work-bevel canvas')
    const result=await page.evaluate(async()=>{
      const scene=document.querySelector('#flight')
      const gl=scene.getContext('webgl2')
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'
      const software=/swiftshader|llvmpipe|software|lavapipe|warp/i.test(renderer)
      const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      const start=document.querySelector('.work-group').getBoundingClientRect().top+scrollY-120
      const end=document.documentElement.scrollHeight-innerHeight
      const times=[]
      let previous=await raf()
      for(let i=0;i<=180;i++){
        scrollTo(0,start+(end-start)*(.5-.5*Math.cos(Math.PI*i/90)))
        const now=await raf()
        if(i)times.push(now-previous)
        previous=now
      }
      if(scene.hidden||gl.isContextLost())throw Error('WebGL unavailable during measurement')
      times.sort((a,b)=>a-b)
      return {renderer,software,frames:times.length,medianMs:times[90],p95Ms:times[170],
        worstMs:times.at(-1),overBudget:times.filter(ms=>ms>17).length,
        meanFps:1000*times.length/times.reduce((a,b)=>a+b,0)}
    })
    console.log({width,height,deviceScaleFactor,...result})
    await page.close()
  }
}finally{await browser.close()}
