// Exercise the public release without altering the site or the visitor clock.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import puppeteer from 'puppeteer-core'
import {launchOptions} from './browser.mjs'

const base=process.env.PREVIEW_URL||'https://jeremyhi.us/'
if(!process.env.PREVIEW_URL){
  const release=await fetch(base+'release.txt')
  assert.equal(release.status,200)
  const sha=(await release.text()).trim()
  assert.equal(sha,process.env.GITHUB_SHA)
  console.log('Live release',sha)
  const redirect=await fetch('https://www.jeremyhi.us/work/',{redirect:'manual'})
  assert.equal(redirect.status,301)
  assert.equal(redirect.headers.get('location'),base+'work/')
  assert.equal((await fetch(base+'sitemap.xml')).status,200)
  console.log('PASS www redirect and sitemap')
}
await mkdir('test-results',{recursive:true})
const options=launchOptions()
const browser=await puppeteer.launch({...options,args:[...options.args,'--enable-unsafe-swiftshader']})
try{
  for(const [width,height,isMobile] of [[1440,900,false],[390,844,true]]){
    const context=await browser.createBrowserContext()
    const page=await context.newPage()
    page.setDefaultTimeout(120000)
    await page.setViewport({width,height,isMobile,hasTouch:isMobile})
    const errors=[],held=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setRequestInterception(true)
    let hold=true
    page.on('request',req=>{
      if(hold&&/\/maps\/(pier\.|walls|windows|clouds)/.test(req.url()))held.push(req)
      else req.continue()
    })
    const response=await page.goto(base,{waitUntil:'domcontentloaded'})
    assert.equal(response.status(),200)
    await page.waitForSelector('.sky-load:not([hidden])')
    await page.waitForFunction(()=>performance.getEntriesByName('first-contentful-paint').length>0)
    assert.ok(held.length)
    assert.ok(await page.$('#flight[hidden]'))
    const initial=await page.evaluate(()=>{
      const heading=document.querySelector('main h1')
      const link=document.querySelector('.primary-nav a[href="/work/"]')
      const r=link.getBoundingClientRect()
      const title=heading.getBoundingClientRect()
      return {heading:heading.innerText,visible:heading.checkVisibility({opacityProperty:true})&&title.top>=0&&title.bottom<innerHeight,
        work:link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
        projects:document.querySelectorAll('a.featured-project').length,
        overflow:document.documentElement.scrollWidth>innerWidth,
        fcpMs:Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime)}
    })
    console.log(width,'while model requests are held',JSON.stringify(initial))
    assert.ok(initial.visible&&initial.heading.includes('Jeremy Hi')&&initial.work&&initial.projects>0&&!initial.overflow)
    await page.screenshot({path:'test-results/'+width+'-loading.png'})
    hold=false
    await Promise.all(held.map(req=>req.continue()))
    await page.waitForSelector('#flight:not([hidden])')
    await page.waitForSelector('.sky-load[hidden]')
    assert.equal(await page.$eval('#sky-progress',p=>p.value),100)
    assert.equal(await page.$eval('#flight',c=>c.getContext('webgl2').getError()),0)
    await page.screenshot({path:'test-results/'+width+'-ready.png'})
    await page.click('.primary-nav a[href="/work/"]')
    await page.waitForFunction(()=>location.pathname==='/work/'&&!!document.querySelector('#flight:not([hidden])'))
    assert.deepEqual(errors,[])
    console.log('PASS',width,'content before model, live WebGL and navigation')
    await context.close()
  }
}finally{await browser.close()}
