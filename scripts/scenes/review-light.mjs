// Run against a built preview. Capture the WebGL canvas directly at a fixed wave phase.
import puppeteer from 'puppeteer-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {instants,setClock} from './pier-clock.mjs'
const [folder,...phases]=process.argv.slice(2)
await mkdir(folder,{recursive:true})
instants.golden='2026-06-21T23:00:00Z'
const browser=await puppeteer.launch({protocolTimeout:360000,executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader',...(process.env.CI?['--no-sandbox']:[])]})
try{
  const page=await browser.newPage()
  page.setDefaultTimeout(120000)
  await page.setViewport({width:1440,height:900,deviceScaleFactor:2})
  page.on('pageerror',console.error)
  page.on('console',msg=>{if(['warn','error'].includes(msg.type()))console.log(msg.text())})
  await page.evaluateOnNewDocument(()=>{
    const observer=new MutationObserver(()=>{
      const button=document.querySelector('#water-toggle')
      if(button&&!button.hidden){
        observer.disconnect()
        button.click()
      }
    })
    observer.observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})
  })
  for(const phase of phases.length?phases:['day','golden','sunset','blue','night']){
    const reset=await setClock(page,phase)
    await page.goto(process.env.PREVIEW_URL||'http://127.0.0.1:4000/',{waitUntil:'domcontentloaded'})
    await reset()
    await page.waitForSelector('#flight:not([hidden])',{timeout:120000})
    const data=await page.$eval('#flight',canvas=>canvas.toDataURL('image/png'))
    await writeFile(folder+'/'+phase+'.png',Buffer.from(data.split(',')[1],'base64'))
    // Render real zoom passes side by side at 8192 pixels across the city.
    // Only the review page receives the synthetic viewport coordinates.
    if(process.env.REVIEW_8K){
      const panorama=await page.evaluate(async()=>{
        const scene=document.querySelector('#flight')
        const width=scene.clientWidth,scale=8192/width
        const shore=Math.round(scene.clientHeight*Number(getComputedStyle(scene).getPropertyValue('--shore-ratio')))
        const canvas=document.createElement('canvas')
        canvas.width=8192
        canvas.height=1536
        const ctx=canvas.getContext('2d')
        for(let i=0;i<4;i++){
          const rect={scale:(scale+1e-8)/devicePixelRatio,width:width/4,height:1536/scale,
            offsetLeft:width*i/4,offsetTop:shore-1536/scale}
          for(const [key,value] of Object.entries(rect))Object.defineProperty(visualViewport,key,{configurable:true,value})
          visualViewport.dispatchEvent(new Event('resize'))
          const layer=await new Promise((resolve,reject)=>{
            const deadline=performance.now()+120000
            function poll(){
              const layer=document.querySelector('.skyline-detail')
              if(layer&&Math.abs(parseFloat(layer.style.left)-rect.offsetLeft)<.1)return resolve(layer)
              if(performance.now()>deadline)return reject(Error('Missing zoom tile '+i))
              requestAnimationFrame(poll)
            }
            poll()
          })
          if(layer.width!==2048||layer.height!==1536)throw Error('Unexpected tile size '+layer.width+'x'+layer.height)
          ctx.drawImage(layer,2048*i,0)
        }
        return canvas.toDataURL('image/png')
      })
      await writeFile(folder+'/'+phase+'-8k.png',Buffer.from(panorama.split(',')[1],'base64'))
    }
    console.log(phase,await page.$eval('#ny-time',e=>e.textContent))
  }
}finally{await browser.close()}
