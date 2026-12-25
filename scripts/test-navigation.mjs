import assert from 'node:assert/strict'
import {withSite, isDirectRun, detectWebgl} from './browser.mjs'
import {watchDraws} from './test-motion.mjs'
import {setClock} from './scenes/pier-clock.mjs'

export async function testNavigation(browser, base) {
  const webgl = await detectWebgl(browser)
  for (const mobile of [true, false]) {
    const page = await browser.newPage()
    const errors = [], models = [], documents = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => {
      if (request.isNavigationRequest()) documents.push(request.url())
      if (/\/pier\..*json$/.test(request.url())) models.push(request.url())
    })
    await watchDraws(page)
    await setClock(page, 'night')
    await page.setViewport(mobile ? {width:390,height:844,isMobile:true,hasTouch:true} : {width:1280,height:800})
    if (!mobile) await page.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}])
    await page.goto(base + (mobile ? '/' : '/contact/'))
    await page.waitForSelector('#ny-time:not([hidden])')
    if (mobile && webgl) {
      await page.waitForSelector('#flight:not([hidden])', {timeout:60000})
      await page.evaluate(() => document.querySelector('#water-toggle').click())
    }
    await page.evaluate(() => {
      window.canvas = document.querySelector('#flight')
      window.context = window.canvas.hidden ? null : window.canvas.getContext('webgl2')
    })
    // A persistent canvas can still move with the page or reframe on each
    // route. Freeze solar time and check both its bounds and geometry passes.
    const framing = () => page.evaluate(async () => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const layer = window.context ? window.canvas : document.body
      const style = getComputedStyle(layer, window.context ? null : '::before')
      const rect = window.canvas.getBoundingClientRect()
      return [style.position, rect.x, rect.y, style.width, style.height, window.draws]
    })
    const initial = await framing()
    assert.deepEqual(initial.slice(0, 3), ['fixed', 0, 0])
    async function go(path) {
      await page.evaluate(path => document.querySelector('a[href="'+path+'"]').click(), path)
      await page.waitForFunction(path => location.pathname === path, {}, path)
      assert.ok(await page.evaluate(() => {
        const canvas = document.querySelector('#flight')
        return canvas === window.canvas && (!window.context || (!canvas.hidden && canvas.getContext('webgl2') === window.context)) &&
          document.activeElement.id === 'main' && new URL(document.querySelector('link[rel=canonical]').href).pathname === location.pathname
      }), path)
      assert.deepEqual(await framing(), initial, path)
    }
    await go('/work/')
    await page.evaluate(() => {
      document.querySelector('#gemini details').open = true
      scrollTo(0, 420)
    })
    assert.equal(await page.evaluate(() => scrollY), 420)
    assert.deepEqual(await framing(), initial, 'scrolling moved the city')
    await go('/contact/')
    await page.goBack()
    assert.deepEqual(await framing(), initial, 'Back moved the city')
    assert.ok(await page.$('#gemini details[open]'))
    assert.equal(await page.evaluate(() => scrollY), 420)
    await page.goForward()
    assert.ok(await page.$('.primary-nav [href="/contact/"][aria-current]'))
    await go('/socials/')
    await go('/crypto/')
    assert.ok(await page.$('[data-copy-address]:not([hidden])'))
    await go('/')
    assert.ok(await page.$('#scene-open'))
    if (mobile && webgl) assert.equal(await page.$eval('#water-toggle', e => e.textContent), 'Resume water')
    await go('/work/mural/')
    assert.ok(await page.$('#mural details[open]'))
    assert.ok(await page.$('meta[name=robots][content=noindex]'))
    await go('/')
    assert.equal(await page.$('meta[name=robots]'), null)
    assert.equal(documents.length, 1)
    assert.equal(models.length, mobile && webgl ? 1 : 0)
    if (!mobile) {
      await page.setRequestInterception(true)
      page.on('request', request => {
        if (request.resourceType() === 'fetch' && request.url().endsWith('/work/gemini/')) return request.abort()
        return request.continue()
      })
      await page.evaluate(() => {
        document.querySelector('a[href="/work/propheseer/"]').click()
        document.querySelector('a[href="/contact/"]').click()
      })
      await page.waitForNetworkIdle()
      assert.equal(page.url(), base + '/contact/')
      await go('/')
      await Promise.all([
        page.waitForNavigation(),
        page.evaluate(() => document.querySelector('a[href="/work/gemini/"]').click())
      ])
      assert.ok(await page.$('#gemini details[open]'))
      assert.equal(documents.length, 2, 'failed fetch should use the static page')
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('PASS: persistent skyline, section controls, metadata and history')
}

if (isDirectRun(import.meta.url)) await withSite(testNavigation)
