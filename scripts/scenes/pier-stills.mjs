// Run against the local preview after changing geometry or shading.
import puppeteer from 'puppeteer-core'
import {execFileSync} from 'node:child_process'
import {mkdir,writeFile} from 'node:fs/promises'
import {setClock} from './pier-clock.mjs'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader',...(process.env.CI?['--no-sandbox']:[])]})
try{
  const p=await browser.newPage()
  await mkdir('test-results',{recursive:true})
  p.setDefaultTimeout(180000)
  // Size the canvas before its first pass. The poster is centred on the
  // shoreline, so neither text nor a late viewport change can enter the bake.
  await p.evaluateOnNewDocument(()=>document.addEventListener('DOMContentLoaded',()=>{
    const button=document.querySelector('#water-toggle')
    if(!button)return
    const style=document.createElement('style')
    style.textContent='html{scrollbar-gutter:auto;overflow:hidden}.landing #flight{--shore-ratio:.5;height:calc(2 * var(--waterline))}'
    document.head.append(style)
    const observer=new MutationObserver(()=>{
      if(!button.hidden){observer.disconnect();button.click()}
    })
    observer.observe(button,{attributes:true,attributeFilter:['hidden']})
  }))
  for(const [width,height,scale,suffix] of [[1440,900,2,''],[390,844,3,'-phone']]){
    await p.setViewport({width,height,deviceScaleFactor:scale,isMobile:!!suffix})
    for(const phase of ['blue','day','night']){
      const reset=await setClock(p,phase)
      await p.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4000/')
      await reset()
      await p.waitForSelector('#flight:not([hidden])')
      const path='test-results/still-'+phase+suffix+'.png'
      const png=await p.$eval('#flight',canvas=>canvas.toDataURL('image/png'))
      await writeFile(path,Buffer.from(png.split(',')[1],'base64'))
      execFileSync('cwebp',['-quiet','-q','90','-m','6','-sharp_yuv',path,'-o','assets/scenes/pier-'+phase+suffix+'.webp'])
    }
  }
}finally{await browser.close()}
