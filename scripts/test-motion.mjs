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
  // Interrupt an in-progress switch while paused. Only the final choice should persist.
  if(webgl)await page.click('#motion')
  await page.evaluate(async()=>{
    for(const scene of ['light','dark','light','dark','light']){
      document.querySelector('[data-mode='+scene+']').click()
      await new Promise(resolve=>setTimeout(resolve,90))
    }
  })
  await page.waitForSelector('[data-mode=light][aria-pressed=true]')
  await page.evaluate(async()=>{if(document.activeViewTransition)await document.activeViewTransition.finished})
  assert.equal(await page.evaluate(()=>localStorage.getItem('scene')),'light')
  if(webgl){
    assert.equal(await page.$eval('#motion',e=>e.textContent),'Play · Mountain flight')
    await page.click('#motion')
  }
  await page.click('[data-mode=dark]')
  await page.waitForSelector('[data-mode=dark][aria-pressed=true]')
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
