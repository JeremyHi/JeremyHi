import assert from 'node:assert/strict'

export async function testMobileScroll(browser,base) {
  const results=[]
  const phone={width:390,height:700,isMobile:true,hasTouch:true,deviceScaleFactor:3}
  for(const scene of ['light','dark']){
    const context=await browser.createBrowserContext()
    const page=await context.newPage()
    await page.setViewport(phone)
    await page.evaluateOnNewDocument(scene=>{
      localStorage.setItem('scene',scene)
      const proto=WebGL2RenderingContext.prototype
      const draw=proto.drawElements
      window.draws=0
      proto.drawElements=function(...args){
        window.draws++
        return draw.apply(this,args)
      }
    },scene)
    await page.goto(base+'/')
    await page.waitForSelector('html[data-scene='+scene+'] #flight:not([hidden])')
    await page.waitForFunction(()=>window.draws>=3)
    const result=await page.evaluate(async()=>{
      const canvas=document.querySelector('#flight')
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      const largeHeight=innerHeight
      const original=Object.getOwnPropertyDescriptor(window,'innerHeight')
      // Headless Chrome has no collapsing toolbar. Vary the reported visible
      // height independently of the large CSS viewport during a round trip.
      const changes=[]
      const observer=new MutationObserver(records=>changes.push(...records))
      observer.observe(canvas,{attributes:true,attributeFilter:['width','height']})
      let peak=0, draws=0
      function toolbar(height){
        Object.defineProperty(window,'innerHeight',{configurable:true,value:height})
        dispatchEvent(new Event('resize'))
      }
      for(const step of [1,2,3,4,5,6,5,4,3,2,1,0]){
        toolbar(largeHeight-60+10*step)
        scrollTo(0,10*step)
        await frame()
        peak=Math.max(peak,scrollY)
        const before=window.draws
        await frame()
        await frame()
        draws+=window.draws-before
      }
      const bufferWrites=changes.length
      const last=window.draws
      const deadline=performance.now()+3000
      while(window.draws===last){
        if(performance.now()>deadline)throw Error("Animation did not resume after scroll")
        await frame()
      }
      // While paused, a toolbar change alone must not reframe the scene.
      document.querySelector('#motion').click()
      await frame()
      changes.length=0
      toolbar(largeHeight-30)
      await frame()
      Object.defineProperty(window,'innerHeight',original)
      observer.disconnect()
      const overscroll=getComputedStyle(document.documentElement).overscrollBehaviorY
      return {peak,draws,bufferWrites,pausedWrites:changes.length,overscroll}
    })
    await page.setViewport({...phone,width:700,height:390})
    await page.waitForFunction(()=>document.querySelector('#flight').width>document.querySelector('#flight').height)
    await context.close()
    results.push({scene,...result})
  }
  console.table(results)
  for(const row of results){
    assert.ok(row.peak>=50,'page must actually scroll')
    assert.equal(row.bufferWrites,0,row.scene+' canvas resized during toolbar motion')
    assert.equal(row.draws,0,row.scene+' kept drawing during continuous scroll')
    assert.equal(row.pausedWrites,0,row.scene+' paused canvas resized with toolbar')
    assert.equal(row.overscroll,'none','touch homepage must contain vertical overscroll')
  }
}
