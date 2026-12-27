// Fixed-clock endpoint comparisons. Skip camera travel and freeze water
// and cars in memory. The production bundle and timings are independent.
import {build} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import {withSite} from '../browser.mjs'
import {setClock} from './pier-clock.mjs'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'test-results/realism/current'
await mkdir(folder,{recursive:true})
const bundle=await build({build:{write:false},plugins:[{
  name:'camera-endpoints',enforce:'pre',transform(code,id){
    if(id.endsWith('/src/river.ts'))return code.replace('advance(dt:number){','advance(dt:number){dt=60;')
    if(id.endsWith('/src/flight.ts'))return code.replace('seconds+=dt','seconds=0').replace('streets?.step(Math.min(dt,.05),hour)','streets?.step(0,hour)')
  }
}]})
const body=bundle.output.find(o=>o.fileName==='flight.js').code
await withSite(async(browser,base)=>{
  for(const [phase,views] of [['day',['pier','landing','wall','overlook','rise']],['blue',['pier','landing']],['night',['pier','wall']]]){
    const page=await browser.newPage()
    await page.setViewport({width:1440,height:900})
    await setClock(page,phase)
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    await page.evaluateOnNewDocument(()=>{
      // Observe the actual view height, including camera easing. Fail if
      // the accelerated capture ever lands on a frame in transit.
      const gl=WebGL2RenderingContext.prototype
      const location=gl.getUniformLocation,write=gl.uniform4fv,eyes=new Set()
      gl.getUniformLocation=function(p,name){
        const slot=location.apply(this,arguments)
        if(name==='observer'&&slot)eyes.add(slot)
        return slot
      }
      gl.uniform4fv=function(slot,value){
        if(eyes.has(slot))window.lastHeight=value[1]
        return write.apply(this,arguments)
      }
    })
    page.on('console',m=>{if(['error','warn'].includes(m.type()))console.log(m.text())})
    await page.setRequestInterception(true)
    page.on('request',r=>{
      if(r.url().includes('/api/pier-traffic'))return r.respond({status:204})
      if(r.url().includes('/flight.js'))return r.respond({contentType:'text/javascript',body})
      return r.continue()
    })
    await page.goto(base)
    await page.waitForSelector('#river-rise:not([hidden])',{timeout:15000})
    await page.click('#river-rise')
    for(const view of views){
      if(view!=='pier')await page.click('[data-view='+view+']')
      await page.evaluate(()=>new Promise(done=>{
        let frames=12
        function next(){if(--frames)requestAnimationFrame(next);else done()}
        requestAnimationFrame(next)
      }))
      const expected={pier:5,landing:48,wall:5.8,overlook:318,rise:104}
      const height=await page.evaluate(()=>window.lastHeight)
      assert.ok(Math.abs(height-expected[view])<.001,view+' at '+height)
      assert.deepEqual(errors,[])
      const [data,error]=await page.$eval('#flight',c=>[c.toDataURL(),c.getContext('webgl2').getError()])
      assert.equal(error,0)
      await writeFile(folder+'/'+phase+'-'+view+'.png',Buffer.from(data.split(',')[1],'base64'))
      console.log(phase,view)
    }
    await page.close()
  }
})
