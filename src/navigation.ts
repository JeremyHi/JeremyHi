import {mountLiquid} from './liquid'
import {initAccordion, revealTarget} from './accordion'
import {initCopy} from './copy'

const metadata = 'title, link[rel=canonical], meta[name=description], meta[name=robots], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]'

function section(doc: Document) {
  const main = doc.querySelector<HTMLElement>('main#main')
  const footer = doc.querySelector<HTMLElement>('footer.base')
  if (!main || !footer || !doc.querySelector('#shell > #flight')) throw Error('Unknown page layout')
  return {
    main, footer,
    note: doc.querySelector('.scene-note'),
    current: doc.querySelector('.primary-nav [aria-current]')?.getAttribute('href'),
    head: [...doc.head.querySelectorAll(metadata)],
    initialized: false
  }
}

export function navigation(bindScene: () => void) {
  const shell = document.getElementById('shell')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let active = section(document)
  // Retain the live controls and disclosure state once per generated path.
  const pages = new Map([[location.pathname, active]])
  let pending: AbortController | undefined
  let sequence = 0
  let entry = 0
  const positions = new Map<number, number>()
  history.replaceState({...history.state, entry}, '')
  history.scrollRestoration = 'manual'

  let releaseLiquid: (() => void) | undefined
  function mount() {
    releaseLiquid?.()
    releaseLiquid = mountLiquid(active.main)
    if (!active.initialized) {
      initAccordion()
      initCopy()
      active.initialized = true
    }
    bindScene()
  }
  mount()
  revealTarget()
  window.addEventListener('hashchange', revealTarget)

  async function visit(url: URL, back: boolean) {
    pending?.abort()
    const request = pending = new AbortController()
    try {
      let next = pages.get(url.pathname)
      if (!next) {
        const response = await fetch(url, {signal: request.signal})
        if (!response.ok || response.redirected || !response.headers.get('content-type')?.includes('text/html'))
          throw Error('Expected a static page')
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
        if (request.signal.aborted) return
        if (doc.querySelector<HTMLScriptElement>('script[type=module]')?.src !==
            document.querySelector<HTMLScriptElement>('script[type=module]')?.src)
          throw Error('Site version changed')
        next = section(doc)
        pages.set(url.pathname, next)
      }
      positions.set(entry, scrollY)
      if (!back) history.pushState({entry: ++sequence}, '', url)
      entry = history.state?.entry ?? ++sequence
      if (next !== active) {
        active.note?.remove()
        active.main.replaceWith(next.main)
        active.footer.replaceWith(next.footer)
        shell.classList.toggle('landing', !!next.note)
        if (next.note) shell.after(next.note)
        for (const node of active.head) node.remove()
        document.head.append(...next.head)
        for (const link of document.querySelectorAll('.primary-nav a')) {
          if (link.getAttribute('href') === next.current) link.setAttribute('aria-current', 'page')
          else link.removeAttribute('aria-current')
        }
        active = next
        mount()
        if (!reduced.matches && typeof active.main.animate === 'function') {
          for (const child of active.main.querySelectorAll('.hero, .featured, .subpage, .work-page .subpage-header, .work-group')) {
            child.animate([{opacity: 0}, {opacity: 1}], {duration: 180, easing: 'ease-out'})
          }
        }
      }
      active.main.focus({preventScroll: true})
      window.scrollTo(0, back ? positions.get(entry) ?? 0 : 0)
      if (!back || !positions.has(entry)) {
        if (url.hash === '#main') active.main.scrollIntoView()
        else revealTarget()
      }
    } catch {
      // A static document still works if fetching or enhancing it fails.
      if (!request.signal.aborted) location.assign(url.href)
    }
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return
    const link = event.target.closest<HTMLAnchorElement>('a[href]')
    if (!link || link.target || link.hasAttribute('download') || link.hasAttribute('data-copy-link')) return
    const url = new URL(link.href)
    if (url.origin !== location.origin || !/^\/(?:work\/(?:[\w-]+\/)?|contact\/|socials\/|crypto\/)?$/.test(url.pathname)) return
    if (url.hash && url.hash !== '#main' && url.pathname === location.pathname) {
      pending?.abort()
      return
    }
    event.preventDefault()
    if (url.href === location.href && active === pages.get(url.pathname)) {
      pending?.abort()
      active.main.focus({preventScroll: true})
      window.scrollTo(0, 0)
      return
    }
    void visit(url, false)
  })
  window.addEventListener('popstate', () => {
    if (active === pages.get(location.pathname) && location.hash && location.hash !== '#main') {
      pending?.abort()
      return
    }
    void visit(new URL(location.href), true)
  })
}
