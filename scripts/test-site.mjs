import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { testMotion } from './test-motion.mjs';

const root = resolve(process.env.TEST_SITE_DIR || '_site');
const report = resolve('test-results');
const slugs=['mural','propheseer','propheseer-marketing','jhipro','gemini','edmunds','cryptosym','bcg-dappathon'];
const mime={'.jpg':'image/jpeg','.webp':'image/webp','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json','.xml':'application/xml'};
const server = createServer(async(req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file=resolve(root,'.'+path);
    if (file!==root&&!file.startsWith(root+sep)) {res.writeHead(403).end(); return}
    if ((await stat(file)).isDirectory()) file=resolve(file,'index.html')
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(bytes)
  } catch {res.writeHead(404).end('not found')}
});
await mkdir(report,{recursive:true});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const executablePath=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find(existsSync);
let browser;
try {
  assert.ok(executablePath,'Set CHROME_BIN to a working Chrome/Chromium executable');
  browser=await puppeteer.launch({executablePath,headless:true,args:process.env.CI ? ['--no-sandbox','--disable-dev-shm-usage'] : []});
  await testMotion(browser, base);
  const pages=['/','/work/','/contact/','/socials/','/crypto/'];
  const origin = 'https://jeremyhi.us';
  const output = name => readFile(resolve(root, name), 'utf8');
  const sitemap = await output('sitemap.xml');
  const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), m => m[1]);
  assert.deepEqual(urls.sort(), pages.map(path => origin + path).sort());
  assert.equal((await output('robots.txt')).trim(), 'Sitemap: ' + origin + '/sitemap.xml');
  const feed = await output('feed.xml');
  assert.ok(feed.includes('<id>' + origin + '/feed.xml</id>'));
  assert.ok(Number.isFinite(Date.parse(feed.match(/<updated>(.*?)<\/updated>/)?.[1])));
  const images = new Set()
  const imagePage = await browser.newPage()
  for (const path of [...pages, ...slugs.map(slug => '/work/' + slug + '/')]) {
    const html = await output(path.slice(1) + 'index.html');
    assert.ok(html.includes('<link rel="canonical" href="' + origin + path + '">'), path);
    assert.ok(!html.includes('{%') && !html.includes('{{'), 'unrendered Liquid in ' + path);
    const imagePath = '/assets/og/' + (path.split('/').at(-2) || 'home') + '.jpg'
    assert.ok(html.includes('property="og:image" content="' + origin + imagePath + '"'),path)
    assert.ok(html.includes('name="twitter:image" content="' + origin + imagePath + '"'),path)
    const bytes = await readFile(resolve(root, imagePath.slice(1)))
    assert.ok(bytes.length < 100000, imagePath + ' exceeds 100 KB')
    images.add(bytes.toString('base64'))
    const dimensions = await imagePage.evaluate(async url => {
      const img = new Image()
      img.src = url
      await img.decode()
      return [img.naturalWidth, img.naturalHeight]
    }, base + imagePath)
    assert.deepEqual(dimensions, [1200, 630], imagePath)
  }
  await imagePage.close()
  assert.equal(images.size, pages.length + slugs.length, 'duplicate preview image')
  for (const name of ['_config.yml', 'CNAME', 'package.json', 'deploy', 'scripts', 'docs', '_generator']) {
    assert.ok(!existsSync(resolve(root, name)), 'private build input published: ' + name);
  }
  // Check share metadata before following redirect, and exact stable targets.
  for (const slug of slugs) {
    const r=await fetch(base+'/work/'+slug+'/');assert.equal(r.status,200);
    const html=await r.text();
    assert.ok(html.includes('/work/#'+slug),slug+' target')
  }
  for (const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]) {
    const context=await browser.createBrowserContext();
    const p=await context.newPage();
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.setViewport({width,height,isMobile:name==='mobile',hasTouch:name==='mobile'});
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    for (const path of pages) {
      const response=await p.goto(base+path,{waitUntil:'networkidle0'});
      assert.equal(response?.status(),200,path);
      assert.ok(await p.$eval('main',e=>!!e.textContent?.trim()),'missing main content');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'overflow at '+name+' '+path);
      const locals=await p.$$eval('[href],[src]',els=>els.map(e=>e.getAttribute('href')||e.getAttribute('src')).filter(x=>x?.startsWith('/')));
      for (const url of new Set(locals)) assert.ok((await fetch(base+url)).ok,'missing local path '+url);
      if(path==='/') {
        assert.equal(await p.$eval('#flight', e=>e.hidden),true)
        const trigger='#scene-open'
        const dialog='#scene-dialog'
        const activate=selector=>name==='mobile'?p.tap(selector):p.click(selector)
        assert.equal(await p.$eval(trigger,e=>e.textContent),'cool site, huh?')
        assert.equal(await p.$eval(dialog,e=>e.open),false)
        await p.focus(trigger)
        const position=await p.evaluate(()=>scrollY)
        await p.keyboard.press('Enter')
        await p.waitForSelector(dialog+':modal',{visible:true})
        assert.equal(await p.evaluate(()=>document.activeElement.id),'scene-close')
        assert.ok(await p.$eval(dialog,e=>{
          const title=document.getElementById(e.getAttribute('aria-labelledby'))
          const box=e.getBoundingClientRect()
          const start=e.querySelector('p').getBoundingClientRect()
          return title?.textContent==='Behind the skyline' && box.top>=0 && box.bottom<=innerHeight
            && start.top<innerHeight && e.scrollWidth===e.clientWidth
        }),'story should open in view')
        await p.screenshot({path:resolve(report,'scene-story-'+name+'.png')})
        await p.keyboard.press('Tab')
        assert.ok(await p.evaluate(()=>document.activeElement.closest('#scene-dialog')!==null))
        await activate('.scene-credits summary')
        await p.waitForSelector('.scene-credits[open] a',{visible:true})
        assert.ok(await p.$eval('.scene-credits',e=>e.querySelectorAll('li').length===6))
        await p.keyboard.press('Escape')
        await p.waitForSelector(trigger+':focus')
        assert.equal(await p.evaluate(()=>scrollY),position)
        await activate(trigger)
        await p.waitForSelector(dialog+':modal')
        assert.ok(await p.$eval('.scene-body',e=>e.scrollTop===0&&!e.querySelector('details').open))
        await activate('#scene-close')
        await p.waitForSelector(trigger+':focus')
        await activate(trigger)
        await p.waitForSelector(dialog+':modal')
        if(name==='mobile')await p.touchscreen.tap(5,5)
        else await p.mouse.click(5,5)
        await p.waitForSelector(trigger+':focus')
        assert.equal(await p.$eval(dialog,e=>e.open),false)
        await p.evaluate(()=>window.scrollTo(0,0))
      }
      if(path!=='/') assert.equal(await p.$eval('[aria-current="page"]',e=>e.pathname),path)
      if(path==='/'||path==='/work/') await p.screenshot({path:resolve(report,(path==='/'?'home':'work')+'-'+name+'.png'),fullPage:true});
    }
    await p.goto(base+'/work/#gemini',{waitUntil:'networkidle0'});
    assert.equal(await p.$eval('#gemini details',e=>e.open),true,'deep link did not open');
    await p.evaluate(()=>{location.hash='jhipro'});
    await p.waitForFunction(()=>document.querySelector('#jhipro details').open);
    await p.goto(base+'/work/jhipro/',{waitUntil:'networkidle0'});
    await p.waitForFunction(()=>location.pathname==='/work/'&&location.hash==='#jhipro'&&document.querySelector('#jhipro details')?.open);
    await p.focus('#mural summary');await p.keyboard.press('Enter');
    assert.equal(await p.$eval('#mural details',e=>e.open),true,'keyboard disclosure failed');
    assert.deepEqual(errors,[]);
    await context.close();
  }
  // Exercise the normal-motion path separately from the reduced-motion matrix.
  // Stub clipboard writes to avoid modifying a developer's system clipboard.
  const interaction = await browser.createBrowserContext()
  const page = await interaction.newPage()
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async value => {
        if (window.denyCopy) throw new Error('permission denied')
        window.copiedValue = value
      }
    } })
  })
  await page.goto(base + '/')
  assert.equal(await page.$('.modes,[data-mode]'),null)
  assert.match(await page.$eval('#ny-time',e=>e.textContent),/^NYC · /)
  await Promise.all([page.waitForNavigation(), page.click('.featured-project')])
  assert.equal(page.url(), base + '/work/#mural')
  assert(await page.$('#mural details[open]'))
  await page.click('#mural summary')
  await page.waitForSelector('#mural details:not([open])')
  // Check before a slow browser round trip can outlast the animation.
  const animating = await page.evaluate(() => {
    const summary = document.querySelector('#mural summary')
    summary.click()
    summary.click()
    summary.click()
    return document.querySelector('#mural .project-detail-body').getAnimations().length > 0
  })
  assert(animating)
  await page.waitForFunction(() => document.querySelector('#mural details').open &&
    !document.querySelector('#mural .project-detail-body').getAnimations().length)
  for (const slug of slugs) {
    const selector = '#' + slug + ' [data-copy-link]'
    await page.click(selector)
    assert.equal(await page.evaluate(() => window.copiedValue), base + '/work/' + slug + '/')
    assert.equal(await page.$eval(selector, e => e.textContent), 'copied ✓')
  }
  await page.evaluate(() => { window.denyCopy = true })
  await page.click('#mural [data-copy-link]')
  const field = await page.waitForSelector('#mural .manual-copy')
  assert.equal(await field.evaluate(e => e.value.slice(e.selectionStart,e.selectionEnd)),base + '/work/mural/')
  assert.equal(page.url(), base + '/work/#mural')
  await page.keyboard.press('Escape')
  assert.equal(await page.$('.manual-copy'), null)
  for (const slug of slugs) {
    await page.goto(base + '/work/' + slug + '/', {waitUntil:'domcontentloaded'})
    await page.waitForFunction(id => location.pathname === '/work/' && location.hash === '#' + id &&
      document.getElementById(id)?.querySelector('details')?.open, {}, slug)
  }
  await page.goto(base + '/crypto/')
  const wallets = await page.$$('.wallet')
  assert.equal(wallets.length, 3)
  for (const wallet of wallets) {
    const address = await wallet.$eval('code', e => e.textContent)
    assert.equal(await wallet.$eval('a', e => e.getAttribute('href').split(':')[1]), address)
    await (await wallet.$('button')).click()
    assert.equal(await page.evaluate(() => window.copiedValue), address)
  }
  await interaction.close()

  // No JavaScript: native details are still usable and hero/nav remain visible.
  const noJS=await browser.createBrowserContext();const p=await noJS.newPage();
  await p.setJavaScriptEnabled(false);await p.goto(base+'/');
  assert.ok(await p.$('h1'));assert.ok(await p.$('.primary-nav a'));
  await p.click('.scene-fallback>summary')
  assert.ok(await p.$('.scene-fallback[open]'))
  await p.click('.scene-credits summary')
  assert.ok(await p.$('.scene-credits[open] a'))
  await p.goto(base+'/work/');await p.click('#mural summary');assert.ok(await p.$('#mural details[open]'));
  await noJS.close();
  // JS module unavailable: no persistent inline CSS visibility gate.
  const blocked=await browser.createBrowserContext();const q=await blocked.newPage();
  await q.setRequestInterception(true);
  q.on('request',r=>r.url().includes('/assets/js/dist/')?r.abort():r.continue());
  await q.goto(base+'/',{waitUntil:'networkidle0'});
  assert.equal(await q.$eval('.primary-nav',e=>getComputedStyle(e).opacity),'1');
  assert.ok(await q.$eval('h1',e=>e.textContent.includes("Jeremy Hi")));
  await q.click('.scene-fallback>summary')
  assert.ok(await q.$('.scene-fallback[open] .scene-story'))
  await blocked.close();
  console.log('PASS: local links, share metadata, desktop/mobile layout, deep links, keyboard, no-JS and blocked-module navigation');
} finally {
  if(browser) await browser.close()
  await new Promise(resolve=>server.close(resolve))
}
