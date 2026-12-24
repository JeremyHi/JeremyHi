// The renderer samples the gesture on its own clock. No extra frame loop.
export function sceneDrag(band: HTMLElement) {
  const button = band.querySelector('button')!
  const lifecycle = new AbortController()
  const { signal } = lifecycle
  let pointer: number | null = null
  let startX = 0, startY = 0, threshold = 0, range = 0
  let dragging = false, suppressClick = false
  let offset = 0, direction = 1
  let animation: { start: number | null, from: number, target: number } | null = null

  function sample(now: number) {
    if (animation) {
      // A busy compositor can delay the first preview frame past the
      // whole animation. Start it on the first draw, with one frame of motion.
      if (animation.start === null) {
        // A queued requestAnimationFrame may still carry the timestamp
        // from before a long task. Use the draw time on that first frame.
        now = Math.max(now, performance.now())
        animation.start = now - 1000 / 30
      }
      const { start, from, target } = animation
      const elapsed = Math.max(0, now - start)
      const remaining = (ms: number) => Math.max(0, 1 - ms / 360) ** 3
      if (!target) {
        offset = from * remaining(elapsed)
      } else if (elapsed < 570) {
        offset = target + (from - target) * Math.max(0, 1 - elapsed / 220) ** 3
      } else {
        offset = target * remaining(elapsed - 570)
      }
      if (elapsed >= (target ? 930 : 360)) animation = null
    }
    return offset
  }

  function finish() {
    const id = pointer
    pointer = null
    dragging = false
    band.classList.remove('dragging')
    if (id !== null && band.hasPointerCapture(id)) band.releasePointerCapture(id)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', cancel)
  }

  function reset() {
    if (pointer !== null) suppressClick = true
    finish()
    animation = null
    offset = 0
  }

  function move(e: PointerEvent) {
    if (e.pointerId !== pointer) return
    const dx = e.clientX - startX
    const dy = e.clientY - startY
    let delta = dx
    if (!dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return
      if (Math.abs(dx) < 1.5 * Math.abs(dy)) {
        suppressClick = true
        finish()
        return
      }
      dragging = true
      suppressClick = true
      animation = null
      band.setPointerCapture(e.pointerId)
      band.classList.add('dragging')
      delta -= Math.sign(dx) * threshold
    }
    startX = e.clientX
    offset = Math.max(-1, Math.min(1, offset + delta / range))
  }

  function end(e: PointerEvent) {
    if (e.pointerId !== pointer) return
    if (dragging) animation = { start: performance.now(), from: offset, target: 0 }
    finish()
  }

  function cancel(e: PointerEvent) {
    if (e.pointerId === pointer) reset()
  }

  window.addEventListener('pointerdown', e => {
    if (pointer !== null && e.pointerId !== pointer) reset()
  }, { capture: true, signal })
  band.addEventListener('pointerdown', e => {
    if (band.hidden || !e.isPrimary || e.button !== 0 || pointer !== null) return
    pointer = e.pointerId
    suppressClick = false
    startX = e.clientX
    startY = e.clientY
    range = Math.min(180, Math.max(80, innerWidth / 4))
    threshold = e.pointerType === 'mouse' ? 6 : 10
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', cancel)
  }, { signal })
  // A touch may initially be implicitly captured by the button.
  band.addEventListener('lostpointercapture', e => {
    if (e.target === band) cancel(e)
  }, { signal })
  function preview(target: number) {
    if (pointer !== null || band.hidden) return
    animation = { start: null, from: offset, target }
    direction = -target
  }
  button.addEventListener('click', e => {
    if (!suppressClick || e.detail === 0) preview(direction)
    suppressClick = false
  }, { signal })
  button.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    if (!e.repeat) preview(e.key === 'ArrowLeft' ? -1 : 1)
  }, { signal })
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && (pointer !== null || animation)) reset()
  }, { signal })
  for (const event of ['blur', 'resize', 'hashchange']) {
    window.addEventListener(event, reset, { signal })
  }

  function destroy() {
    reset()
    lifecycle.abort()
  }
  window.addEventListener('pagehide', event => {
    // History restoration reuses the same page and event listeners.
    if (event.persisted) reset()
    else destroy()
  }, { signal })

  return {
    sample,
    setEnabled(enabled: boolean) {
      if (enabled === !band.hidden) return
      if (!enabled) {
        reset()
        if (document.activeElement === button)
          document.querySelector<HTMLElement>('.quiet-link')?.focus({ preventScroll: true })
      }
      band.hidden = !enabled
    },
    reset,
    destroy
  }
}
