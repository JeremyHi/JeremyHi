import {setClock} from './pier-clock.mjs'
// Compare the final visible façades with the JPEG alternative.
// Requires the test-results files from pier-textures.mjs and a local preview.
import puppeteer from 'puppeteer-core'
import {readFile,stat} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
try{
  const page=await browser.newPage()
  await page.setCacheEnabled(false)
  let jpeg=false,asset
  await page.setRequestInterception(true)
  page.on('request',async req=>{
    const name=req.url().match(/\/((?:walls|windows)(?:-phone)?)\.[0-9a-f]+\.webp$/)?.[1]
    if(name){
      asset=name
      if(jpeg)return req.respond({status:200,contentType:'image/jpeg',body:await readFile('test-results/'+name+'.jpg')})
    }
    return req.continue()
  })
  for(const [width,height,scale] of [[1512,829,2],[390,844,3]]){
    await page.setViewport({width,height,deviceScaleFactor:scale,isMobile:width<760})
    for(const mode of ['day','blue']){
      const shots=[]
      for(jpeg of [false,true]){
        asset=undefined
        const reset=await setClock(page,mode)
        await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4000/')
        await reset()
        await page.waitForSelector('#flight:not([hidden])')
        assert.equal(asset,(mode==='blue'?'windows':'walls')+(width===390?'-phone':''))
        await new Promise(r=>setTimeout(r,250))
        const line=await page.$eval('#flight',c=>Math.round(c.clientHeight*Number(getComputedStyle(c).getPropertyValue('--shore-ratio'))))
        shots.push(await page.screenshot({captureBeyondViewport:false,encoding:'base64',clip:{x:Math.round(width*.14),y:line-155,width:Math.floor(width*.72),height:155}}))
      }
      const metrics=await page.evaluate(async images=>{
        const [a,b]=await Promise.all(images.map(async src=>{
          const image=new Image()
          image.src='data:image/png;base64,'+src
          await image.decode()
          const canvas=new OffscreenCanvas(image.width,image.height)
          const ctx=canvas.getContext('2d')
          ctx.drawImage(image,0,0)
          return ctx.getImageData(0,0,image.width,image.height).data
        }))
        let total=0,error=0,max=0,n=0
        for(let i=0;i<a.length;i++)if(i%4!==3){
          const delta=Math.abs(a[i]-b[i])
          total+=delta; error+=delta*delta; max=Math.max(max,delta); n++
        }
        return {meanAbsoluteError:total/n,peak:max,psnr:10*Math.log10(255**2*n/error)}
      },shots)
      const alternative=(await stat('test-results/'+asset+'.jpg')).size
      const shipped=(await stat('assets/scenes/'+asset+'.webp')).size
      console.log({width,mode,asset,alternative,shipped,...metrics})
    }
  }
}finally{await browser.close()}
