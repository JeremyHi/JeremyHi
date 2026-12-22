import assert from 'node:assert/strict'

export async function testMotion(browser,base) {
  const context=await browser.createBrowserContext()
  const page=await context.newPage()
  const selected=()=>page.$eval('[aria-pressed=true]',e=>e.dataset.mode)
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}])
  await page.goto(base+'/')
  await page.waitForSelector('[data-mode=light][aria-pressed=true]')
  assert.equal(await selected(),'light')
  const webgl=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))
  for(const mode of ['light','dark']){
    await page.click('[data-mode='+mode+']')
    await page.waitForSelector('[data-mode='+mode+'][aria-pressed=true]')
    assert.equal(await selected(),mode)
    if(mode==='dark'){
      await page.evaluate(async()=>{if(document.activeViewTransition)await document.activeViewTransition.finished})
      await new Promise(resolve=>setTimeout(resolve,650))
    }
    if(webgl){
      await page.waitForSelector('#flight:not([hidden])')
      const frame=()=>page.screenshot({clip:{x:50,y:230,width:320,height:200}})
      const original=await frame()
      await new Promise(resolve=>setTimeout(resolve,400))
      assert.notDeepEqual(await frame(),original)
      await page.click('#motion')
      const still=await frame()
      await new Promise(resolve=>setTimeout(resolve,200))
      assert.deepEqual(await frame(),still)
      await page.click('#motion')
    }
  }
  await page.goto(base+'/work/')
  await page.waitForSelector('[data-mode=dark][aria-pressed=true]')
  assert.equal(await selected(),'dark')
  if(webgl)await page.waitForSelector("#motion:not([hidden])")
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  await page.waitForSelector('#flight[hidden]')
  await page.waitForSelector('#motion[hidden]')
  await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"no-preference"}])
  await page.evaluateOnNewDocument(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
  await page.goto(base+'/')
  assert(await page.$('#flight[hidden]'))
  await page.click('[data-mode=light]')
  await page.waitForSelector('[data-mode=light][aria-pressed=true]')
  assert.equal(await selected(),'light')
  await context.close()
}
