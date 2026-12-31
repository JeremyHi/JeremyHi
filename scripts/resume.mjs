// Print only public Work text. Parse the rendered pages offline so a build
// never loads the skyline, third-party resources or application scripts.
import {readFile, writeFile} from 'node:fs/promises'
import puppeteer from 'puppeteer-core'
import {launchOptions} from './browser.mjs'

const read = route => readFile('_site/' + route + 'index.html', 'utf8')
const inputs = await Promise.all([read(''), read('work/'), read('contact/')])
const browser = await puppeteer.launch(launchOptions())
try {
  const page = await browser.newPage()
  await page.setOfflineMode(true)
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @page { size: letter; margin: .65in .72in }
    body { margin:0; font:11pt/1.34 Arial,sans-serif; color:#19232d }
    h1 { margin:0; font:bold 26pt Georgia,serif }
    header { margin:4pt 0 6pt; font-size:12pt }
    a { color:inherit; text-decoration:none }
    h2 { margin:18pt 0 6pt; font-size:10pt; letter-spacing:1.3pt;
         text-transform:uppercase; color:#234965; border-bottom:1px solid; padding-bottom:4pt }
    article { break-inside:avoid }
    h3 { margin:10pt 0 3pt; font-size:12pt }
    ul { margin:0; padding-left:15pt }
    li { margin:3pt 0 }
  </style><main></main>`)
  await page.evaluate(([home, work, contact]) => {
    const parse = html => new DOMParser().parseFromString(html, 'text/html')
    const main = document.querySelector('main')
    function add(tag, text, parent = main) {
      const el = document.createElement(tag)
      el.textContent = text
      parent.append(el)
      return el
    }
    const site = parse(home)
    const name = site.querySelector('.hero h1').textContent.trim()
    document.title = name + ' - Resume'
    add('h1', name)
    add('header', site.querySelector('.role').textContent.trim())
    const email = parse(contact).querySelector('[href^="mailto:"]').getAttribute('href')
    add('a', email.slice(7)).href = email
    const url = new URL(site.querySelector('[rel=canonical]').href)
    main.append('   ·   ')
    add('a', url.host).href = url.href
    main.append('   ·   ')
    add('a', 'github.com/JeremyHi').href = 'https://github.com/JeremyHi'
    add('p', site.querySelector('.hero .role + p').textContent.trim().replace(/\s+/g, ' '))
    const projects = parse(work)
    const roles = {
      mural: 'Lead engineer and manager',
      gemini: 'Identity verification',
      edmunds: 'API platform',
      cryptosym: 'CEO'
    }
    const sections = [
      ['Experience', ['mural', 'gemini', 'edmunds']],
      ['Independent projects', ['propheseer-marketing', 'propheseer', 'cryptosym']]
    ]
    for (const [title, ids] of sections) {
      add('h2', title)
      for (const id of ids) {
        const project = projects.getElementById(id)
        const article = add('article', '')
        const heading = add('h3', '', article)
        add('a', project.querySelector('h3').textContent.trim(), heading).href =
          new URL('/work/' + id + '/', url).href
        if (roles[id]) heading.append(' — ' + roles[id])
        const list = add('ul', '', article)
        const details = project.querySelectorAll('.project-detail-body p')
        if (!details.length) throw Error('Missing Work details for ' + id)
        for (const p of details) add('li', p.textContent.trim(), list)
      }
    }
  }, inputs)
  const pdf = await page.pdf({preferCSSPageSize:true, tagged:true})
  await writeFile('_site/Jeremy-Hi-Resume.pdf', pdf)
} finally {
  await browser.close()
}
