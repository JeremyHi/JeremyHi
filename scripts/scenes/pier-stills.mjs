// Run against the local preview after changing geometry or shading.
import puppeteer from 'puppeteer-core'
import {execFileSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage()
  await mkdir('test-results',{recursive:true})
  for(const [width,height,scale,suffix] of [[1440,900,2,''],[390,844,2,'-phone']]){
    await p.setViewport({width,height,deviceScaleFactor:scale,isMobile:!!suffix})
    for(const mode of ['blue','day','night']){
      await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:4000/')+'?view='+mode)
      await p.waitForSelector('#flight:not([hidden])')
      await p.addStyleTag({content:'.landing,.scene-note{visibility:hidden}'})
      await new Promise(resolve=>setTimeout(resolve,250))
      const path='test-results/still-'+mode+suffix+'.png'
      await p.screenshot({path,clip:{x:0,y:0,width,height:await p.$eval('#flight',c=>c.clientHeight)}})
      execFileSync('cwebp',['-quiet','-q','91',path,'-o','assets/scenes/pier-'+mode+suffix+'.webp'])
    }
  }
}finally{await browser.close()}
