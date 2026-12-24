import {setClock} from './scenes/pier-clock.mjs'
// Run against npm run preview. Measure cold loads and detect idle GPU submissions.
import puppeteer from 'puppeteer-core'
import {existsSync} from 'node:fs'
const executablePath=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p))
const browser=await puppeteer.launch({executablePath,args:process.env.CI?['--no-sandbox','--enable-unsafe-swiftshader']:[]})
try{
  for(const [width,height,deviceScaleFactor] of [[1512,829,2],[390,844,3]]){
    const mobile=width<760
    const p=await browser.newPage()
    await p.setViewport({width,height,deviceScaleFactor,isMobile:mobile,hasTouch:mobile})
    await p.setCacheEnabled(false)
    p.on('pageerror',console.error)
    await p.evaluateOnNewDocument(()=>{
      window.draws=0
      window.waves=0
      const proto=WebGL2RenderingContext.prototype,draw=proto.drawArrays
      proto.drawArrays=function(...args){
        if(this.isEnabled(this.SCISSOR_TEST))window.waves++
        else window.draws++
        const result=draw.apply(this,args)
        if(!this.getParameter(this.FRAMEBUFFER_BINDING))window.firstSubmit??=performance.now()
        return result
      }
    })
    for(const theme of ['day','blue','night']){
      const reset=await setClock(p,theme)
      await p.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4000/')
      await reset()
      await p.waitForFunction(()=>window.firstSubmit>0&&!document.querySelector('#flight').hidden)
      const result=await p.evaluate(async()=>{
        const c=document.querySelector('#flight'),gl=c.getContext('webgl2')
        const initial=window.draws,start=window.waves
        await new Promise(r=>setTimeout(r,1000))
        const assets=performance.getEntriesByType('resource').filter(r=>r.name.includes('/scenes/'))
        const bytes=assets.reduce((n,r)=>n+r.transferSize,0)
        return {firstSubmitMs:Math.round(window.firstSubmit),cityDraws:window.draws-initial,waterDraws:window.waves-start,bytes,size:[c.width,c.height],error:gl.getError()}
      })
      console.log(JSON.stringify({width,theme,...result}))
    }
    await p.close()
  }
}finally{await browser.close()}
