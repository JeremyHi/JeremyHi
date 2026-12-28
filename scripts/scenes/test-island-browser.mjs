import {withSite} from '../browser.mjs'
import {setClock} from './pier-clock.mjs'
import assert from 'node:assert/strict'
await withSite(async(browser,base)=>{
 const page=await browser.newPage(),errors=[],requests=[]
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.url().includes('/island-')){requests.push(r.url());if(!r.ok())errors.push(r.url())}})
 page.on('console',m=>{if(/WebGL: INVALID|Could not load Manhattan/.test(m.text()))errors.push(m.text())})
 await page.setViewport({width:768,height:540})
 await setClock(page,'day')
 await page.goto(base)
 await page.waitForSelector('#river-rise:not([hidden])')
 assert.equal(requests.length,0)
 await page.click('#river-rise')
 await page.waitForSelector('#river-view[open]')
 await page.$eval('[data-view=midtown]',el=>el.click())
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/2_7.json')))
 console.log('Midtown requested')
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('island-worker')))
 const controls=await page.evaluate(()=>[...document.querySelectorAll('[data-view]')].map(b=>b.dataset.view))
 assert.ok(controls.includes('inwood')&&controls.includes('central'))
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/3_8.json')))
 await new Promise(done=>setTimeout(done,2000))
 assert.ok(!errors.length,errors.join(','))
 assert.equal(await page.$eval('#flight',c=>c.getContext('webgl2').getError()),0)
 console.log('PASS built viewer, worker, requested island assets',requests.length)
})
