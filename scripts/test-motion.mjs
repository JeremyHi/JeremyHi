import assert from 'node:assert/strict'

// Drive the built animation with a controlled clock, independent of CI's display.
export async function testMotion(browser, base) {
  for (const hz of [60, 120]) {
    const page = await browser.newPage()
    await page.setViewport({ width: 1000, height: 700 })
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }])
    await page.evaluateOnNewDocument(() => {
      Math.random = () => 0.5 // Start at (500, 350), moving right at 15 px/s.
      const pending = new Map()
      let nextId = 0
      window.requestAnimationFrame = fn => { pending.set(++nextId, fn); return nextId }
      window.cancelAnimationFrame = id => pending.delete(id)
      window.tick = time => {
        const callbacks = Array.from(pending.values())
        pending.clear()
        callbacks.forEach(fn => fn(time))
      }
      const context = CanvasRenderingContext2D.prototype
      const clear = context.clearRect
      const fill = context.fillRect
      window.framesDrawn = []
      context.clearRect = function (...args) {
        window.framesDrawn.push([])
        return clear.apply(this, args)
      }
      context.fillRect = function (...args) {
        window.framesDrawn.at(-1).push(args[0])
        return fill.apply(this, args)
      }
    })
    await page.goto(base + '/')
    const positions = await page.evaluate(rate => {
      for (let i = 0; i <= 2 * rate; i++) {
        if (i === rate / 2) window.dispatchEvent(new MouseEvent('mousemove', { clientX: 430, clientY: 350 }))
        if (i === rate) window.dispatchEvent(new Event('blur'))
        window.tick(i * 1000 / rate)
      }
      return window.framesDrawn.map(points => points[0])
    }, hz)
    assert.equal(positions.length, 2 * hz + 1, 'one draw per refresh at ' + hz + ' Hz')
    assert.ok(Math.abs(positions[1] - positions[0] - 15 / hz) < 0.001, 'subpixel drift')
    assert.ok(positions[hz - 1] > 520, 'cursor should repel the particle')
    assert.ok(Math.abs(positions.at(-1) - 530) < 0.1, 'drift should recover after blur')
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
    await page.waitForFunction(n => window.framesDrawn.length > n, {polling: 20, timeout: 3000}, positions.length)
    assert.equal(await page.evaluate(() => {
      const count = window.framesDrawn.length
      window.tick(2200)
      return window.framesDrawn.length - count
    }), 0, 'reduced motion must stop the loop')
    await page.close()
  }
}
