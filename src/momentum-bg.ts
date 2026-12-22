/**
 * momentum-bg
 *
 * A calm, site-wide ambient background: small accent-blue "cursor block"
 * pixels (echoing the typewriter's █) drift very slowly left -> right with a
 * gentle vertical wander, wrapping seamlessly for continuous flow.
 *
 * Built to be light and soothing: canvas + requestAnimationFrame with
 * delta-time and subpixel motion. The loop pauses when the tab is hidden and
 * it fully respects prefers-reduced-motion (renders a single static field).
 */

interface Particle {
  x: number
  y: number
  size: number
  vx: number // px/sec, horizontal drift
  vy: number // px/sec, slow vertical wander baseline
  baseAlpha: number
  phase: number // for gentle opacity "breathing"
  twinkle: number // breathing speed
  ox: number // cursor-repel displacement, springs back to 0
  oy: number
}

const ACCENT = '85, 170, 255' // #55aaff
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)')

function initMomentumBg() {
  // Run on any content page (every page wraps its body in .main-content).
  if (!document.querySelector('.main-content')) return

  const canvas = document.createElement('canvas')
  canvas.className = 'momentum-bg-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.appendChild(canvas)

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  let width = 0
  let height = 0
  let dpr = Math.min(window.devicePixelRatio || 1, 2)
  let particles: Particle[] = []

  function rand(min: number, max: number) {
    return min + Math.random() * (max - min)
  }

  function particleCount() {
    // Modest, and lighter on small screens.
    return Math.max(18, Math.min(60, Math.floor(width / 24)))
  }

  function makeParticle(seedAcrossX: boolean): Particle {
    return {
      x: seedAcrossX ? rand(0, width) : rand(-40, -2),
      y: rand(0, height),
      size: Math.round(rand(2, 4)),
      vx: rand(8, 22),
      vy: rand(-3, 3),
      baseAlpha: rand(0.18, 0.42),
      phase: rand(0, Math.PI * 2),
      twinkle: rand(0.15, 0.5),
      ox: 0,
      oy: 0
    }
  }

  function buildParticles() {
    const n = particleCount()
    particles = []
    for (let i = 0; i < n; i++) particles.push(makeParticle(true))
  }

  function resize() {
    width = window.innerWidth
    height = window.innerHeight
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function draw(t: number, still = false) {
    ctx!.clearRect(0, 0, width, height)
    ctx!.fillStyle = `rgb(${ACCENT})`
    for (const p of particles) {
      const breathe = 0.78 + 0.22 * Math.sin(t * p.twinkle + p.phase)
      const alpha = p.baseAlpha * breathe
      // At 120 Hz the slowest particles move only 0.067 CSS pixels per frame.
      // Snap only the static field, so moving edges blend between device pixels.
      const x = p.x + p.ox
      const y = p.y + p.oy
      if (still) {
        ctx!.fillStyle = `rgba(${ACCENT}, ${alpha})`
        ctx!.fillRect(Math.floor(x), Math.floor(y), p.size, p.size)
      } else {
        ctx!.globalAlpha = alpha
        ctx!.fillRect(x, y, p.size, p.size)
      }
    }
    ctx!.globalAlpha = 1
  }

  // ---- Animated field or static reduced-motion view. ----
  resize()
  buildParticles()

  let last: number | undefined
  let elapsed = 0
  let running = false
  let rafId = 0

  // Cursor repel: pixels near the pointer drift away, then ease back to rest.
  const REPEL_RADIUS = 130 // px
  const REPEL_ACCEL = 1100 // push strength
  const RELAX = 7 // spring-back rate per second
  const MAX_OFFSET = 26 // clamp on displacement
  let pointerX = -9999 // offscreen = inactive
  let pointerY = -9999

  function frame(now: number) {
    if (!running) return
    // Paint once per display tick. Bound the step after a stall or resume.
    const dt = Math.min((now - (last ?? now)) / 1000, 0.05)
    last = now
    elapsed += dt
    // Integrate the spring over elapsed time, independent of refresh rate.
    const decay = Math.exp(-RELAX * dt)
    const push = REPEL_ACCEL * (1 - decay) / RELAX

    for (const p of particles) {
      p.x += p.vx * dt
      p.y += Math.sin(elapsed * 0.4 + p.phase) * 4 * dt + p.vy * dt * 0.05
      // Wrap horizontally (continuous left -> right flow).
      if (p.x - p.size > width) {
        Object.assign(p, makeParticle(false))
        p.x = -p.size
      }
      // Soft vertical wrap.
      if (p.y > height + p.size) p.y = -p.size
      else if (p.y < -p.size) p.y = height + p.size

      // Cursor repel: ease the displacement back toward rest, then push away
      // from the pointer when within range. The balance settles particles into
      // a soft parting around the cursor and relaxes them when it leaves.
      p.ox *= decay
      p.oy *= decay
      const dx = p.x + p.ox - pointerX
      const dy = p.y + p.oy - pointerY
      const d2 = dx * dx + dy * dy
      if (d2 < REPEL_RADIUS * REPEL_RADIUS) {
        const d = Math.sqrt(d2) || 0.0001
        const f = 1 - d / REPEL_RADIUS
        p.ox += (dx / d) * f * push
        p.oy += (dy / d) * f * push
        p.ox = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, p.ox))
        p.oy = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, p.oy))
      }
    }

    draw(elapsed)
    rafId = window.requestAnimationFrame(frame)
  }

  function start() {
    if (running) return
    running = true
    last = undefined
    rafId = window.requestAnimationFrame(frame)
  }

  function stop() {
    running = false
    if (rafId) window.cancelAnimationFrame(rafId)
  }

  // Never animate if the user asks for reduced motion or the tab is hidden.
  function syncMotion() {
    if (REDUCED.matches || document.hidden) {
      stop()
      if (REDUCED.matches) draw(0, true)
    } else start()
  }
  canvas.classList.add('is-visible')
  syncMotion()
  REDUCED.addEventListener('change', syncMotion)

  // Track the cursor (canvas is fixed/inset:0, so clientX/Y are canvas coords).
  // mousemove (not pointer/touch) means hover-less touch devices never trigger it.
  window.addEventListener('mousemove', (e) => {
    pointerX = e.clientX
    pointerY = e.clientY
  }, { passive: true })
  const clearPointer = () => {
    pointerX = -9999
    pointerY = -9999
  }
  window.addEventListener('mouseleave', clearPointer)
  window.addEventListener('blur', clearPointer)

  // Pause work while the tab is hidden.
  document.addEventListener('visibilitychange', syncMotion)

  // Debounced resize.
  let resizeTimer = 0
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      resize()
      buildParticles()
      if (REDUCED.matches) draw(0, true)
    }, 150)
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMomentumBg)
} else {
  initMomentumBg()
}
