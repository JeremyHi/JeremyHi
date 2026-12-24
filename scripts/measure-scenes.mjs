// Run with npm run preview. --drag alternates matched idle and moving trials.
import puppeteer from 'puppeteer-core'
import { existsSync } from 'node:fs'
const compare = process.argv.includes('--drag')
const executablePath = [process.env.CHROME_BIN, '/usr/bin/google-chrome','/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p && existsSync(p))
const browser = await puppeteer.launch({executablePath,args:process.env.CI?['--no-sandbox','--enable-unsafe-swiftshader']:[]})
try {
  for(const [width,height,mobile] of [[1440,900,false],[390,844,true]]){
    const p=await browser.newPage()
    await p.setViewport({width,height,deviceScaleFactor:mobile?3:1,isMobile:mobile,hasTouch:mobile})
    p.on('pageerror',console.error)
    await p.evaluateOnNewDocument(()=>{
      window.framesAt=[]
      const proto=WebGL2RenderingContext.prototype,clear=proto.clear
      proto.clear=function(...args){
        if(args[0]&this.COLOR_BUFFER_BIT)window.framesAt.push(performance.now())
        return clear.apply(this,args)
      }
      addEventListener('pointerdown',e=>window.pointer=e,true)
    })
    await p.goto('http://127.0.0.1:4000/')
    for(const theme of (compare?['light']:['light','dark','light'])){
      const start=Date.now()
      await p.click('[data-mode='+theme+']')
      const selector='html[data-scene='+theme+'] '+(theme==='dark'?'#flight:not([hidden])':'.scene-drag:not([hidden]) button')
      const handle=await p.waitForSelector(selector,{visible:true})
      const {x,y}=theme==='dark'?{}:await handle.clickablePoint()
      console.log(width,theme,'ready',Date.now()-start)
      await new Promise(r=>setTimeout(r,1000))
      for(const moving of (compare?[false,true,true,false,false,true]:[false])){
        if(moving){
          if(mobile){
            await p.touchscreen.touchStart(x,y)
            await p.touchscreen.touchMove(x+30,y)
          }else{
            await p.mouse.move(x,y)
            await p.mouse.down()
            await p.mouse.move(x+30,y)
          }
          await p.waitForSelector('.scene-drag.dragging')
        }
        const result=await p.evaluate(async(moving,duration)=>{
          const c=document.querySelector('canvas'),gl=c.getContext('webgl2')
          const start=performance.now()
          framesAt=[]
          // Replay a smooth horizontal sweep without a round trip per event.
          const timer=moving && setInterval(()=>{
            window.dispatchEvent(new PointerEvent('pointermove',{
              pointerId:pointer.pointerId,clientY:pointer.clientY,
              clientX:pointer.clientX+innerWidth*.23*Math.sin((performance.now()-start)*.004)
            }))
          },16)
          await new Promise(r=>setTimeout(r,duration))
          if(timer)clearInterval(timer)
          const fps=framesAt.length*1000/(performance.now()-start)
          const times=framesAt.slice(1).map((t,i)=>t-framesAt[i]).sort((a,b)=>a-b)
          const ext=gl.getExtension('WEBGL_debug_renderer_info')
          return {fps,p95:times[Math.floor(times.length*.95)],size:[c.width,c.height],error:gl.getError(),
            renderer:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
        },moving,compare?10000:3000)
        console.log(JSON.stringify({width,theme,moving,...result}))
        if(moving){
          if(mobile)await p.touchscreen.touchEnd()
          else await p.mouse.up()
          await new Promise(r=>setTimeout(r,600))
        }
      }
    }
    await p.close()
  }
}finally{await browser.close()}
