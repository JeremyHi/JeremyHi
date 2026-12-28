import assert from 'node:assert/strict'
import {withSite,isDirectRun} from './browser.mjs'

export async function testDiagnostics(browser,base){
  const context=await browser.createBrowserContext()
  const p=await context.newPage()
  try{
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
    await p.goto(base+'/')
    const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pier-trace-v1')||'[]'))
    assert.deepEqual(await read(),[])
    await p.goto(base+'/diagnostics/')
    assert.equal(await p.$('canvas'),null)
    const run=await p.$eval('#start',a=>a.href)
    await p.goto(run+'&private=do-not-log')
    await p.waitForFunction(()=>localStorage.getItem('pier-trace-v1')?.includes('"still"'))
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
