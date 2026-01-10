import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Tiny DOM physics:
 * - Tags bounce inside viewport bounds
 * - Cursor repels nearby tags (like “throwing” them)
 * - On enter section 2 => “firework” burst positions/velocities
 */
export function initTagPhysics() {

    const section4 = document.querySelector('#section-4')
  const section2 = document.querySelector('#section-2')
  const box = document.querySelector('.tagBox')
  if (!section2 || !box) return

  const tags = Array.from(box.querySelectorAll('.tag'))
  if (!tags.length) return

  // Respect reduced motion
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduceMotion) {
    document.body.classList.add('is-tags-on')
    // Just place them statically and stop.
    placeStatic(tags)
    return
  }

  // Cursor position (screen space)
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false }
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX
    mouse.y = e.clientY
    mouse.active = true
  }, { passive: true })

  // State per tag
  const state = tags.map((el, i) => ({
    el,
    w: 0,
    h: 0,
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    rot: [-10, 10, -16, 14, -8, 12][i % 6],
    rotV: (Math.random() * 2 - 1) * 0.35
  }))

  const measure = () => {
    for (const s of state) {
      const r = s.el.getBoundingClientRect()
      s.w = r.width
      s.h = r.height
    }
  }

  // Run after fonts/layout
  requestAnimationFrame(() => {
    measure()
  })

  window.addEventListener('resize', () => {
    measure()
    clampAll()
  }, { passive: true })

  const clampAll = () => {
    const W = window.innerWidth
    const H = window.innerHeight
    for (const s of state) {
      s.x = clamp(s.x, 0, W - s.w)
      s.y = clamp(s.y, 0, H - s.h)
    }
  }

  // “Fireworks” launch
  const launch = () => {
    document.body.classList.add('is-tags-on')

    measure()

    const W = window.innerWidth
    const H = window.innerHeight

    // Start around the 3D model zone (center-bottom-ish)
    const originX = W * 0.52
    const originY = H * 0.62

    state.forEach((s, i) => {
      // Spread positions a bit so they don’t stack
      const angle = (-Math.PI * 0.9) + (i / (state.length - 1)) * (Math.PI * 1.3)
      const power = 18 + Math.random() * 10

      s.x = originX + Math.cos(angle) * (20 + Math.random() * 30)
      s.y = originY + Math.sin(angle) * (20 + Math.random() * 20)

      // Initial velocity = firework burst
      s.vx = Math.cos(angle) * power
      s.vy = Math.sin(angle) * power - 6

      // Small random spin
      s.rotV = (Math.random() * 2 - 1) * 0.25

      // Keep inside bounds
      s.x = clamp(s.x, 0, W - s.w)
      s.y = clamp(s.y, 0, H - s.h)
    })

    // Optional: tiny GSAP pop (scale feel) without changing layout
    gsap.fromTo(
      box,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: 'power2.out' }
    )
  }

  const hide = () => {
    document.body.classList.remove('is-tags-on')
  }

  // Show only while inside section 2 (200vh)
 // Show from Section 2 start → hide only when Section 4 begins
ScrollTrigger.create({
  trigger: section2,
  start: 'top top',
  endTrigger: section4 || section2, // fallback if section4 doesn't exist yet
  end: 'top top',
  onEnter: launch,
  onEnterBack: launch,
  onLeave: hide,
  onLeaveBack: () => document.body.classList.add('is-tags-on') // keep visible going back
})

  // Physics loop
  let rafId = 0
  const tick = () => {
    rafId = requestAnimationFrame(tick)

    if (!document.body.classList.contains('is-tags-on')) return

    const W = window.innerWidth
    const H = window.innerHeight

    // Tunables (feel)
    const friction = 0.92            // lower = slows faster
    const bounce = 0.82              // wall bounce energy
    const cursorRadius = 140         // cursor influence distance
    const cursorForce = 1.25         // how strong the “throw”
    const maxSpeed = 28              // safety cap

    for (const s of state) {
      // Cursor repulsion
      if (mouse.active) {
        const cx = mouse.x
        const cy = mouse.y
        const px = s.x + s.w * 0.5
        const py = s.y + s.h * 0.5

        const dx = px - cx
        const dy = py - cy
        const d = Math.hypot(dx, dy)

        if (d > 0.001 && d < cursorRadius) {
          const t = 1 - d / cursorRadius // 0..1
          const push = (t * t) * cursorForce * 18

          s.vx += (dx / d) * push
          s.vy += (dy / d) * push
        }
      }

      // Clamp speed
      s.vx = clamp(s.vx, -maxSpeed, maxSpeed)
      s.vy = clamp(s.vy, -maxSpeed, maxSpeed)

      // Integrate
      s.x += s.vx
      s.y += s.vy

      // Walls bounce (invisible box)
      if (s.x <= 0) { s.x = 0; s.vx *= -bounce }
      if (s.x >= W - s.w) { s.x = W - s.w; s.vx *= -bounce }
      if (s.y <= 0) { s.y = 0; s.vy *= -bounce }
      if (s.y >= H - s.h) { s.y = H - s.h; s.vy *= -bounce }

      // Friction
      s.vx *= friction
      s.vy *= friction

      // Slight rotation based on velocity (feels alive)
      // ✅ much slower rotation response
s.rot += s.rotV + s.vx * 0.006


      // Render
      s.el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${s.rot}deg)`
    }
  }

  tick()

  // Cleanup if needed later
  return () => cancelAnimationFrame(rafId)
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}

function placeStatic(tags) {
  const W = window.innerWidth
  const H = window.innerHeight
  const presets = [
    [W * 0.18, H * 0.40],
    [W * 0.70, H * 0.54],
    [W * 0.32, H * 0.62],
    [W * 0.64, H * 0.70],
    [W * 0.14, H * 0.74],
    [W * 0.36, H * 0.80]
  ]
  tags.forEach((el, i) => {
    const [x, y] = presets[i % presets.length]
    el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(i%2?10:-12)}deg)`
  })
}
