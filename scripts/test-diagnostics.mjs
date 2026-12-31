import assert from 'node:assert/strict'
import {withSite,isDirectRun} from './browser.mjs'

export async function testDiagnostics(browser,base){
  const context=await browser.createBrowserContext()
  const p=await context.newPage()
  try{
    await p.setViewport({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true})
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
    await p.goto(base+'/')
    const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pier-trace-v1')||'[]'))
    assert.deepEqual(await read(),[])
    await p.goto(base+'/diagnostics/')
    assert.equal(await p.$('canvas'),null)
    const run=await p.$eval('#start',a=>a.href)
    await p.goto(run+'&private=do-not-log')
    await p.waitForFunction(()=>localStorage.getItem('pier-trace-v1')?.includes('"still"'))
    const client=await p.createCDPSession()
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:90,y:240},{x:220,y:300}]})
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:2})
    await p.waitForFunction(()=>localStorage.getItem('pier-trace-v1')?.includes('zoom settled'))
    const events=(await read())[0].events
    assert.ok(events.some(e=>e.step==='two fingers down'))
    assert.ok(events.some(e=>e.step==='zoom started'&&e.scale>1.9))
    await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1})
    await p.waitForFunction(()=>localStorage.getItem('pier-trace-v1')?.includes('zoom reset'))
    await p.reload()
    const runs=await read()
    assert.equal(runs.length,2)
    assert.match(runs[0].bundle,/^[0-9a-f]{16}$/)
    assert.ok(!JSON.stringify(runs).includes('do-not-log'))
    const reader=await context.newPage()
    await reader.goto(base+'/diagnostics/')
    await reader.waitForFunction(()=>document.querySelector('textarea').value.length>0)
    assert.equal(await reader.$eval('textarea',t=>JSON.parse(t.value).length),2)
    await reader.click('#clear')
    assert.deepEqual(await read(),[])
    console.log('PASS opt-in diagnostic traces, reload, independent reader and clearing')
  }finally{await context.close()}
}
if(isDirectRun(import.meta.url))await withSite(testDiagnostics)
