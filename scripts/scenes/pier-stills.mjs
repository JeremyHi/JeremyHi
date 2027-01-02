// Run against the local preview after changing geometry or shading.
import puppeteer from 'puppeteer-core'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile} from 'node:fs/promises'
import {setClock} from './pier-clock.mjs'

// Stills record the GPU visitor look. Software GL would shrink the canvas
// and drop mist, long reflection marches and the wide shadow maps.
function captureHardwarePath(){
  const patch=proto=>{
    const getParameter=proto.getParameter
    proto.getParameter=function(p){
      const value=getParameter.call(this,p)
      if(typeof value==='string'&&/swiftshader|llvmpipe|softpipe|software|basic render/i.test(value))
        return 'Pier still bake'
      return value
    }
  }
  patch(WebGLRenderingContext.prototype)
  patch(WebGL2RenderingContext.prototype)
}

const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader',...(process.env.CI?['--no-sandbox']:[])]})
try{
  const p=await browser.newPage()
  await mkdir('test-results',{recursive:true})
  p.setDefaultTimeout(180000)
  await p.evaluateOnNewDocument(captureHardwarePath)
  // Size the canvas before its first pass. The poster is centred on the
  // shoreline, so neither text nor a late viewport change can enter the bake.
  await p.evaluateOnNewDocument(()=>document.addEventListener('DOMContentLoaded',()=>{
    const button=document.querySelector('#water-toggle')
    if(!button)return
    const style=document.createElement('style')
    style.textContent='html,body{scrollbar-gutter:auto;overflow:hidden}::-webkit-scrollbar{display:none}.landing #flight{--shore-ratio:.5;height:calc(2 * var(--waterline))}'
    document.head.append(style)
    const observer=new MutationObserver(()=>{
      if(!button.hidden){observer.disconnect();button.click()}
    })
    observer.observe(button,{attributes:true,attributeFilter:['hidden']})
  }))
  for(const [width,height,scale,suffix] of [[1440,900,2,''],[390,844,3,'-phone']]){
    await p.setViewport({width,height,deviceScaleFactor:scale,isMobile:!!suffix})
    // Phone stills keep the historical CSS×DPR poster. Live phones never start
    // WebGL; this only stops the desktop-path phone budget from shrinking the bake.
    if(suffix)await p.evaluateOnNewDocument(()=>{
      Object.defineProperty(window,'innerWidth',{configurable:true,get:()=>1440})
      Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>900})
    })
    for(const phase of ['blue','day','night']){
      const reset=await setClock(p,phase)
      await p.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4000/')
      await reset()
      await p.waitForSelector('#flight:not([hidden])')
      await p.waitForFunction(scale=>{
        const canvas=document.querySelector('#flight')
        return canvas&&!canvas.hidden&&canvas.width===Math.round(canvas.clientWidth*scale)&&canvas.height===Math.round(canvas.clientHeight*scale)
      },{},scale)
      const path='test-results/still-'+phase+suffix+'.png'
      const png=await p.$eval('#flight',canvas=>canvas.toDataURL('image/png'))
      await writeFile(path,Buffer.from(png.split(',')[1],'base64'))
      execFileSync('cwebp',['-quiet','-q','90','-m','6','-sharp_yuv',path,'-o','assets/scenes/pier-'+phase+suffix+'.webp'])
    }
  }
}finally{await browser.close()}
