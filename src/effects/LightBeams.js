function hexToRgb(hex) {
  const h = hex.replace('#', '').trim()
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export class LightBeams {
  constructor({ canvas, color = '#F8931F' }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')

    this.rgb = hexToRgb(color)

    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = 0
    this.h = 0

    this.t = 0

    // Mouse influence (0..1)
    this.mouse = { x: 0, y: 0, power: 0 }

    this._onMove = this.onMove.bind(this)
    this._onLeave = this.onLeave.bind(this)
    this._onResize = this.resize.bind(this)

    window.addEventListener('mousemove', this._onMove, { passive: true })
    window.addEventListener('mouseleave', this._onLeave, { passive: true })
    window.addEventListener('resize', this._onResize, { passive: true })

    this.resize()
    this.tick()
  }

  resize() {
    this.w = window.innerWidth
    this.h = window.innerHeight

    this.canvas.width = Math.floor(this.w * this.dpr)
    this.canvas.height = Math.floor(this.h * this.dpr)
    this.canvas.style.width = `${this.w}px`
    this.canvas.style.height = `${this.h}px`

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
  }

  onMove(e) {
    this.mouse.x = e.clientX
    this.mouse.y = e.clientY
    // bump power quickly; it decays over time
    this.mouse.power = Math.min(1, this.mouse.power + 0.18)
  }

  onLeave() {
    this.mouse.power *= 0.5
  }

  drawBeam({ x, y, angle, length, width, alpha }) {
    const { r, g, b } = this.rgb

    this.ctx.save()
    this.ctx.translate(x, y)
    this.ctx.rotate(angle)

    // A beam is a long soft triangle/rectangle with gradient
    const grad = this.ctx.createLinearGradient(0, 0, length, 0)
    grad.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, ${alpha})`)
    grad.addColorStop(0.25, `rgba(${r}, ${g}, ${b}, ${alpha * 0.35})`)
    grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0)`)

    this.ctx.fillStyle = grad
    this.ctx.beginPath()
    this.ctx.moveTo(0, -width * 0.5)
    this.ctx.lineTo(length, -width)
    this.ctx.lineTo(length, width)
    this.ctx.lineTo(0, width * 0.5)
    this.ctx.closePath()
    this.ctx.fill()

    this.ctx.restore()
  }

  tick() {
    this.t += 0.016

    // Clear
    this.ctx.clearRect(0, 0, this.w, this.h)

    // Additive blending for light
    this.ctx.globalCompositeOperation = 'lighter'

    // Base intensity (subtle)
    const base = 0.08

    // Mouse boosts intensity around cursor
    const mouseBoost = this.mouse.power * 0.22

    // “Reflector line” origin: near top area (like stage lights)
    const originY = this.h * 0.15

    // Several beams, slightly different angles and movement
    const beams = [
      { ox: this.w * 0.25, phase: 0.0 },
      { ox: this.w * 0.45, phase: 1.7 },
      { ox: this.w * 0.65, phase: 3.2 },
      { ox: this.w * 0.82, phase: 4.6 }
    ]

    for (const b of beams) {
      // gentle sweeping angles
      const sweep = Math.sin(this.t * 0.6 + b.phase) * 0.18
      const angle = Math.PI / 2 + sweep // pointing downward

      // subtle shimmer (like haze)
      const shimmer = 0.5 + 0.5 * Math.sin(this.t * 1.7 + b.phase * 2.0)

      // mouse proximity: stronger when mouse is near this beam origin
      const dx = this.mouse.x - b.ox
      const dy = this.mouse.y - originY
      const dist = Math.sqrt(dx * dx + dy * dy)
      const proximity = Math.max(0, 1 - dist / (this.w * 0.55))

      const alpha = base + shimmer * 0.06 + mouseBoost * proximity
      const length = this.h * (0.95 + shimmer * 0.08)
      const width = 80 + shimmer * 40

      this.drawBeam({
        x: b.ox,
        y: originY,
        angle,
        length,
        width,
        alpha
      })
    }

    // Decay mouse power smoothly
    this.mouse.power *= 0.90
    if (this.mouse.power < 0.001) this.mouse.power = 0

    requestAnimationFrame(() => this.tick())
  }

  destroy() {
    window.removeEventListener('mousemove', this._onMove)
    window.removeEventListener('mouseleave', this._onLeave)
    window.removeEventListener('resize', this._onResize)
  }
}
