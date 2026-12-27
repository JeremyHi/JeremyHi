import { createServer } from 'node:http'
import { readFile, stat, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'

export const siteRoot = resolve(process.env.TEST_SITE_DIR || '_site')
export const reportDir = resolve('test-results')

const mime = {
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8'
}

export function chromePath() {
  return [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    .filter(Boolean)
    .find(existsSync)
}

export function launchOptions() {
  const executablePath = chromePath()
  assert.ok(executablePath, 'Set CHROME_BIN to a working Chrome/Chromium executable')
  return {
    executablePath,
    headless: true,
    args: process.env.CI ? ['--no-sandbox', '--disable-dev-shm-usage'] : []
  }
}

export async function withSite(run) {
  await mkdir(reportDir, { recursive: true })
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      let file = resolve(siteRoot, '.' + path)
      if (file !== siteRoot && !file.startsWith(siteRoot + sep)) {
        res.writeHead(403).end()
        return
      }
      if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html')
      const bytes = await readFile(file)
      res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' }).end(bytes)
    } catch {
      res.writeHead(404).end('not found')
    }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = 'http://127.0.0.1:' + server.address().port
  let browser
  try {
    browser = await puppeteer.launch(launchOptions())
    await run(browser, base)
  } finally {
    if (browser) await browser.close()
    await new Promise(resolve => server.close(resolve))
  }
}

export function isDirectRun(metaUrl) {
  return Boolean(process.argv[1]) && metaUrl === pathToFileURL(resolve(process.argv[1])).href
}

// The city draws its visible tiles in one batched call, which drawArrays
// never sees. Count those as geometry too.
export async function countBatches(page) {
  await page.evaluateOnNewDocument(() => {
    const proto = WebGL2RenderingContext.prototype, get = proto.getExtension
    proto.getExtension = function (name) {
      const batch = get.call(this, name)
      if (name === 'WEBGL_multi_draw' && batch && !batch.counted) {
        const draw = batch.multiDrawArraysWEBGL
        batch.counted = true
        batch.multiDrawArraysWEBGL = (...args) => {
          window.draws++
          return draw.apply(batch, args)
        }
      }
      return batch
    }
  })
}

export async function detectWebgl(browser) {
  const page = await browser.newPage()
  try {
    return await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
  } finally {
    await page.close()
  }
}
