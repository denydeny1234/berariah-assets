export function initTitleParallax() {
  const wrap = document.querySelector('.heroTitle')
  if (!wrap) {
    console.warn('[TitleParallax] .heroTitle not found')
    return
  }

  const items = [
    { el: wrap.querySelector('.heroTitle__word--the'),  strength: 4 },
    { el: wrap.querySelector('.heroTitle__word--city'), strength: 10 },
    { el: wrap.querySelector('.heroTitle__word--of'),   strength: 6 },
    { el: wrap.querySelector('.heroTitle__word--joy'),  strength: 12 }
  ].filter(i => i.el)

  // If nothing found, stop
  if (!items.length) {
    console.warn('[TitleParallax] No .heroTitle__word items found')
    return
  }

  const target = { x: 0, y: 0 }
  const current = { x: 0, y: 0 }
  let active = false

  const lerp = (a, b, t) => a + (b - a) * t

  const onMove = (e) => {
    const r = wrap.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height

    // normalize 0..1 => -1..1
    target.x = (px - 0.5) * 2
    target.y = (py - 0.5) * 2
  }

  const onEnter = () => { active = true }
  const onLeave = () => {
    active = false
    target.x = 0
    target.y = 0
  }

  wrap.addEventListener('mousemove', onMove, { passive: true })
  wrap.addEventListener('mouseenter', onEnter)
  wrap.addEventListener('mouseleave', onLeave)

  const tick = () => {
    // smooth follow
    current.x = lerp(current.x, target.x, 0.10)
    current.y = lerp(current.y, target.y, 0.10)

    const amp = active ? 1 : 0.9

    for (const item of items) {
      const s = item.strength
      const x = current.x * s * amp
      const y = current.y * (s * 0.55) * amp

      item.el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    requestAnimationFrame(tick)
  }

  tick()
}
