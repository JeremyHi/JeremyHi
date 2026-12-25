// Run against the local preview after changing geometry or shading.
import puppeteer from 'puppeteer-core'
import {execFileSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import {setClock} from './pier-clock.mjs'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader',...(process.env.CI?['--no-sandbox']:[])]})
try{
  const p=await browser.newPage()
  await mkdir('test-results',{recursive:true})
  for(const [width,height,scale,suffix] of [[1440,900,2,''],[390,844,3,'-phone']]){
    await p.setViewport({width,height,deviceScaleFactor:scale,isMobile:!!suffix})
    for(const phase of ['blue','day','night']){
      const reset=await setClock(p,phase)
      await p.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4000/')
      await reset()
      await p.waitForSelector('#flight:not([hidden])')
      await p.$eval('#water-toggle',button=>button.click())
      // Pin the shoreline at exactly half the height for CSS alignment.
      await p.addStyleTag({content:`
        .landing > :not(#flight),.scene-note{visibility:hidden}
        body::after{display:none}
        .landing{overflow:visible}
        .landing #flight{--shore-ratio:.5;height:calc(2 * var(--waterline))}
      `})
      const captureHeight=await p.evaluate(()=>{
        window.dispatchEvent(new Event('resize'))
        return document.querySelector('#flight').clientHeight
      })
      await new Promise(resolve=>setTimeout(resolve,250))
      const path='test-results/still-'+phase+suffix+'.png'
      await p.screenshot({path,clip:{x:0,y:0,width,height:captureHeight}})
      execFileSync('cwebp',['-quiet','-q','90','-m','6','-sharp_yuv',path,'-o','assets/scenes/pier-'+phase+suffix+'.webp'])
    }
  }
}finally{await browser.close()}
