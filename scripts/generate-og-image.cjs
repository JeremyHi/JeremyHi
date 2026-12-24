const fs = require('node:fs')
const path = require('node:path')
const puppeteer = require('puppeteer-core')

const root = path.resolve(__dirname, '..')
const assets = path.join(root, 'assets')
const {cards, url, gallery} = require('./share-cards.cjs')

async function card(page, {id, name, phase, caption}) {
  // The homepage stills put the shoreline halfway down the source frame.
  const photo = fs.readFileSync(path.join(assets, 'scenes', 'pier-' + phase + '.webp')).toString('base64')
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#91bfe7;color:#082540;font-family:"Helvetica Neue",Arial,sans-serif}
    img,main{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    img{object-position:center top}
    main{background:linear-gradient(#e0f2ff66,transparent 46%),linear-gradient(transparent 81%,#041426df)}
    header{margin:28px 54px;display:flex;align-items:center;justify-content:space-between;
      font-size:28px;font-weight:500;letter-spacing:-.035em}
    b{font:bold 64px/.95 Georgia,serif;letter-spacing:-.09em}
    span::before{content:"";display:inline-block;width:11px;height:11px;border-radius:50%;
      background:#128065;vertical-align:4px;margin-right:12px}
    section{position:absolute;inset:84px 8% auto;text-align:center}
    h1{margin:0;font-weight:650;font-size:128px;letter-spacing:-.055em;line-height:1.1;white-space:nowrap}
    p{margin:6px 0 0;font-size:40px;font-weight:500;letter-spacing:-.04em;white-space:nowrap}
    .dark{color:#fff;background:linear-gradient(#02163877,#02153796 39%,transparent 64%,transparent 81%,#041426bb)}
    .dark h1{font-family:Georgia,serif;font-weight:normal;letter-spacing:-.04em}
    .dark span::before{background:#69e6bc}
  </style><img src="data:image/webp;base64,${photo}"><main class="${phase === 'day' ? 'light' : 'dark'}">
  <header><b>jh.</b><span></span></header>
  <section><h1></h1><p></p></section></main>`)
  await page.evaluate(async (name, caption, host) => {
    await document.images[0].decode()
    document.querySelector('span').textContent = host
    for (const [tag, text, max] of [['h1',name,128],['p',caption,40]]) {
      const line = document.querySelector(tag)
      line.textContent = text
      for (let size = max; line.scrollWidth > line.clientWidth && size >= max * .6; size -= 2)
        line.style.fontSize = size + 'px'
      if (line.scrollWidth > line.clientWidth) throw Error('Card overflow: ' + text)
    }
  }, name, caption, new URL(url).host)
  for (const quality of [90, 86, 82, 78, 74, 70, 66, 62]) {
    const bytes = await page.screenshot({type:'jpeg', quality})
    if (bytes.length >= 100000) continue
    fs.writeFileSync(path.join(assets, 'og', 'pier-' + id + '.jpg'), bytes)
    console.log(id, bytes.length, 'bytes, quality', quality)
    return
  }
  throw Error('Image exceeds 100 KB: ' + id)
}

async function icons(page) {
  const dir = path.join(assets, 'favicon')
  const layers = []
  for (const size of [16, 32, 48, 180, 192, 512]) {
    await page.setViewport({width:size,height:size})
    await page.setContent(`<style>
      body{margin:0;background:linear-gradient(#91bfe7,#e0f2ff);color:#082540;
        display:grid;place-items:center;height:100vh}
      b{font:bold 80vw/1 Georgia,serif;letter-spacing:-.09em;transform:translate(-4%, -6%)}
    </style><b>jh.</b>`)
    const png = await page.screenshot({type:'png'})
    const name = size === 180 ? 'apple-touch-icon' :
      (size < 180 ? 'favicon-' : 'android-chrome-') + size + 'x' + size
    if (size !== 48) fs.writeFileSync(path.join(dir, name + '.png'), png)
    if (size <= 48) layers.push({size,png})
  }
  // ICO directory followed by the three PNG representations.
  const header = Buffer.alloc(6 + 16 * layers.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(layers.length, 4)
  let offset = header.length
  layers.forEach(({size,png}, i) => {
    const at = 6 + 16 * i
    header[at] = header[at+1] = size
    header.writeUInt16LE(1, at+4)
    header.writeUInt16LE(32, at+6)
    header.writeUInt32LE(png.length, at+8)
    header.writeUInt32LE(offset, at+12)
    offset += png.length
  })
  const ico = Buffer.concat([header, ...layers.map(layer => layer.png)])
  for (const folder of [dir, root]) fs.writeFileSync(path.join(folder,'favicon.ico'), ico)
}

async function generate(key) {
  const selected = cards.filter(card => !key || card.id === key)
  if (!selected.length) throw Error('Unknown page: ' + key)
  const executablePath = [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p))
  if (!executablePath) throw Error('Set CHROME_BIN to a Chrome/Chromium executable')
  const browser = await puppeteer.launch({executablePath, args:process.env.CI ? ['--no-sandbox'] : []})
  try {
    const page = await browser.newPage()
    await page.setViewport({width:1200,height:630})
    fs.mkdirSync(path.join(assets,'og'), {recursive:true})
    for (const entry of selected) await card(page, entry)
    if (!key) await icons(page)
    fs.writeFileSync(path.join(root, 'docs/share-previews.md'), gallery())
  } finally {
    await browser.close()
  }
}
generate(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1 })
