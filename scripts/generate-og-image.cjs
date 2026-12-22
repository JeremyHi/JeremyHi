const fs = require('node:fs')
const path = require('node:path')
const puppeteer = require('puppeteer-core')

const root = path.resolve(__dirname, '..')
const assets = path.join(root, 'assets')
const cards = {
  home: ['light', 'Jeremy Hi', 'Software engineer & builder'],
  work: ['dark', 'Work', 'Payments, developer tools & independent projects'],
  contact: ['light', 'Contact', 'Work, collaborations or a quick hello'],
  socials: ['dark', 'Socials', 'GitHub, X & Indie Hackers'],
  crypto: ['light', 'Crypto addresses', 'Bitcoin, Ethereum & Solana'],
  mural: ['light', 'Mural Pay', 'Engineering & leadership in global payments'],
  propheseer: ['dark', 'Propheseer', 'One API for prediction markets'],
  crema: ['dark', 'Crema', 'An espresso journal & dial-in coach'],
  'propheseer-marketing': ['light', 'Propheseer marketing', 'Engagement analytics & scheduling'],
  jhipro: ['light', 'jhipro.com', 'Tracking the crowds at VITAL Brooklyn'],
  gemini: ['dark', 'Gemini', 'Event-driven identity verification'],
  edmunds: ['light', 'Edmunds', 'Matching algorithms & automotive APIs'],
  cryptosym: ['dark', 'CryptoSym', 'A simulator for practicing crypto trades'],
  'bcg-dappathon': ['dark', 'BCG DAppathon', 'A hotel payments prototype in 48 hours']
}

async function card(page, key) {
  const [mode, title, caption] = cards[key]
  const photo = fs.readFileSync(path.join(assets, 'scenes', mode + '-still.webp')).toString('base64')
  await page.setContent(`<style>
    body{margin:0;background:#d6efff;color:#082540;font-family:"Helvetica Neue",Arial,sans-serif}
    img,main{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    img{object-position:center 26%}
    main{background:linear-gradient(#d6efff55,#f4faffda 40%,#f4faff99 50%,transparent 66%,#02152963)}
    header{margin:32px 60px;display:flex;align-items:center;justify-content:space-between;
      font-size:28px;letter-spacing:-.03em}
    b{font:bold 64px/.95 Georgia,serif;letter-spacing:-.09em}
    section{position:absolute;inset:17% 5% auto;text-align:center}
    h1{margin:0;font-size:132px;letter-spacing:-.075em;line-height:1.1;white-space:nowrap}
    p{margin:16px 0 0;font-size:38px;letter-spacing:-.035em}
    .dark{color:#fffcf0;background:linear-gradient(#00160ebd,#01150e99 66%,#00150e66)}
    .dark section{top:32%}
    .dark h1{font-family:Georgia,serif;font-weight:normal;letter-spacing:-.055em}
    .dark p{color:#e3eee6}
  </style><img src="data:image/webp;base64,${photo}"><main class="${mode}">
  <header><b>jh.</b><span></span></header>
  <section><h1></h1><p></p></section></main>`)
  await page.evaluate(async (key, title, caption) => {
    await document.images[0].decode()
    document.querySelector('span').textContent = key === 'home' ? 'jeremyhi.us' : 'Jeremy Hi'
    document.querySelector('p').textContent = caption
    const heading = document.querySelector('h1')
    heading.textContent = title
    for (let size = 130; heading.scrollWidth > heading.clientWidth && size >= 60; size -= 2)
      heading.style.fontSize = size + 'px'
    if (heading.scrollWidth > heading.clientWidth) throw Error('Title overflow: ' + key)
  }, key, title, caption)
  for (const quality of [90, 86, 82, 78, 74]) {
    const bytes = await page.screenshot({type:'jpeg', quality})
    if (bytes.length >= 100000) continue
    fs.writeFileSync(path.join(assets, 'og', key + '.jpg'), bytes)
    console.log(key, bytes.length, 'bytes')
    return
  }
  throw Error('Image exceeds 100 KB: ' + key)
}

async function icons(page) {
  const dir = path.join(assets, 'favicon')
  const layers = []
  for (const size of [16, 32, 48, 180, 192, 512]) {
    await page.setViewport({width:size,height:size})
    await page.setContent(`<style>
      body{margin:0;background:linear-gradient(#83d3fa,#eff8ff);color:#082540;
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
  if (key && !Object.hasOwn(cards, key)) throw Error('Unknown page: ' + key)
  const executablePath = [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p))
  if (!executablePath) throw Error('Set CHROME_BIN to a Chrome/Chromium executable')
  const browser = await puppeteer.launch({executablePath, args:process.env.CI ? ['--no-sandbox'] : []})
  try {
    const page = await browser.newPage()
    await page.setViewport({width:1200,height:630})
    fs.mkdirSync(path.join(assets,'og'), {recursive:true})
    for (const id of key ? [key] : Object.keys(cards)) await card(page, id)
    if (!key) await icons(page)
  } finally {
    await browser.close()
  }
}
generate(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1 })
