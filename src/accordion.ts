// Native details/summary supplies the disclosure interaction without JS.
// This module only enhances deep links and motion.
function targetFromHash(): HTMLElement | null {
  if (!window.location.hash) return null
  let id: string
  try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { return null }
  const target = document.getElementById(id)
  return target?.classList.contains('project') ? target : null
}

function revealTarget(): void {
  const target = targetFromHash()
  if (!target) return
  const disclosure = target.querySelector<HTMLDetailsElement>('details[data-project-details]')
  if (disclosure) setOpen(disclosure, true, false)
  requestAnimationFrame(() => target.scrollIntoView({block: 'start', behavior: 'auto'}))
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const running = new Map<HTMLDetailsElement, Animation>()

// Measure the current frame before cancelling so rapid taps reverse smoothly.
function setOpen(details: HTMLDetailsElement, open: boolean, animate = true) {
  const body = details.querySelector<HTMLElement>('.project-detail-body')!
  const height = details.open ? body.getBoundingClientRect().height : 0
  const opacity = details.open ? getComputedStyle(body).opacity : '0'
  running.get(details)?.cancel()
  running.delete(details)
  details.classList.remove('closing')
  if (!animate || reduced.matches || !body.animate) {
    details.open = open
    return
  }
  details.open = true
  details.classList.toggle('closing', !open)
  const motion = body.animate([
    { height: height + 'px', opacity },
    { height: (open ? body.scrollHeight : 0) + 'px', opacity: Number(open) }
  ], { duration: open ? 260 : 190, easing: 'cubic-bezier(.22,.7,.25,1)' })
  running.set(details, motion)
  motion.onfinish = () => {
    if (running.get(details) !== motion) return
    running.delete(details)
    details.open = open
    details.classList.remove('closing')
  }
}

for (const details of document.querySelectorAll<HTMLDetailsElement>('details[data-project-details]')) {
  details.querySelector('summary')!.addEventListener('click', event => {
    event.preventDefault()
    setOpen(details, !details.open || details.classList.contains('closing'))
  })
}
// Project URLs arrive with one disclosure already open in the HTML.
if (location.hash) revealTarget()
else document.querySelector('details[data-project-details][open]')?.closest('article')?.scrollIntoView()
window.addEventListener('hashchange', revealTarget)

// Track a single highlight per glass panel, leaving touch and reduced motion static.
const lighting = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
for (const panel of document.querySelectorAll<HTMLElement>('.work-group')) {
  let frame = 0
  let x = 0, y = 0
  function clearLight() {
    cancelAnimationFrame(frame)
    frame = 0
    panel.classList.remove('is-lit')
  }
  panel.addEventListener('pointermove', event => {
    if (!lighting.matches || event.pointerType === 'touch') return
    x = event.clientX
    y = event.clientY
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const rect = panel.getBoundingClientRect()
      panel.style.setProperty('--light-x', (x - rect.left) + 'px')
      panel.style.setProperty('--light-y', (y - rect.top) + 'px')
      panel.classList.add('is-lit')
    })
  })
  panel.addEventListener('pointerleave', clearLight)
  panel.addEventListener('pointercancel', clearLight)
  lighting.addEventListener('change', clearLight)
}
