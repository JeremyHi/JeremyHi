import { initProjects } from './accordion'
import { initCopy } from './copy'

// Only these static pages share the scene shell. External links, project
// redirects, downloads and ordinary fragment navigation stay native.
const routes = new Set(['/', '/work/', '/contact/', '/socials/', '/crypto/'])
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const shell = document.querySelector<HTMLElement>('#shell')!
const metadata = 'title,link[rel=canonical],meta[name=description],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]'

function enhance() {
  initProjects()
  initCopy()
  const note = document.querySelector<HTMLDetailsElement>('.scene-note')
  note?.addEventListener('toggle', () => {
    if (note.open) note.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
  })
}

export function navigation(pageChanged: () => void) {
  let current = location.pathname
  let pending: AbortController | undefined
  const pages = new Map([[current, document.documentElement.outerHTML]])
  enhance()

  async function visit(url: URL, back: boolean) {
    pending?.abort()
    const request = pending = new AbortController()
    try {
      let html = pages.get(url.pathname)
      if (!html) {
        const response = await fetch(url.pathname, { signal: request.signal })
        if (!response.ok || response.redirected) throw Error('Use regular navigation')
        html = await response.text()
        if (request.signal.aborted) return
        pages.set(url.pathname, html)
      }
      const next = new DOMParser().parseFromString(html, 'text/html')
      const main = next.querySelector('main')
      if (!main || !next.querySelector('#shell')) throw Error('No shared layout')
      if (!back) history.pushState(null, '', url)
      current = url.pathname
      document.head.querySelectorAll(metadata).forEach(node => node.remove())
      document.head.append(...next.head.querySelectorAll(metadata))
      shell.classList.toggle('landing', current === '/')
      shell.querySelector('main')!.replaceWith(main)
      const active = next.querySelector('nav a[aria-current]')?.getAttribute('href')
      shell.querySelectorAll('nav a').forEach(link => {
        if (active && active === link.getAttribute('href')) link.setAttribute('aria-current','page')
        else link.removeAttribute('aria-current')
      })
      document.querySelector('.scene-note')?.remove()
      const note = next.querySelector('.scene-note')
      if (note) shell.after(note)
      pageChanged()
      enhance()
      const target = document.getElementById(url.hash.slice(1))
      if (target) target.scrollIntoView()
      else if (!back) scrollTo(0, 0)
      const focus = target?.querySelector('summary') ?? target ?? main
      focus.focus({preventScroll:true})
      if (!reduced.matches && main.animate)
        main.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'})
    } catch {
      if (!request.signal.aborted) location.assign(url.href)
    }
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (!(event.target instanceof Element)) return
    const a = event.target.closest('a')
    if (!(a instanceof HTMLAnchorElement) || a.target || a.hasAttribute('download')) return
    const url = new URL(a.href)
    if (url.origin !== location.origin || url.search || !routes.has(url.pathname)) return
    pending?.abort()
    if (url.pathname === current) return
    event.preventDefault()
    void visit(url, false)
  })
  window.addEventListener('popstate', () => {
    pending?.abort()
    if (current !== location.pathname) void visit(new URL(location.href), true)
  })
}
