function hexToRgb(hex) {
  const h = hex.replace('#', '').trim()
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export class Smoke {
  constructor({ canvas, color = '#3B0D0A' }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.rgb = hexToRgb(color)

    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = 0
    this.h = 0

    this.puffs = []

    this._onMove = this.onMove.bind(this)
    this._onResize = this.resize.bind(this)

    window.addEventListener('mousemove', this._onMove, { passive: true })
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
    // small bursts of smoke on cursor
    this.spawn(e.clientX, e.clientY, 2)
  }

  spawn(x, y, count = 1) {
    for (let i = 0; i < count; i++) {
      this.puffs.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        r: 22 + Math.random() * 26,
        vr: 14 + Math.random() * 18,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.18 - Math.random() * 0.32,
        a: 0.18 + Math.random() * 0.12,
        life: 1.0
      })
    }

    if (this.puffs.length > 240) {
      this.puffs.splice(0, this.puffs.length - 240)
    }
  }

  drawPuff(p) {
    const { r, g, b } = this.rgb

    const grad = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
    grad.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, ${p.a})`)
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${p.a * 0.22})`)
    grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0)`)

    this.ctx.fillStyle = grad
    this.ctx.beginPath()
    this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    this.ctx.fill()
  }

  tick() {
    this.ctx.clearRect(0, 0, this.w, this.h)

    // Additive blending makes smoke look like it catches light
    this.ctx.globalCompositeOperation = 'lighter'

    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i]

      p.x += p.vx
      p.y += p.vy
      p.r += p.vr * 0.01
      p.life -= 0.015
      p.a *= 0.986

      this.drawPuff(p)

      if (p.life <= 0 || p.a < 0.01) {
        this.puffs.splice(i, 1)
      }
    }

    requestAnimationFrame(() => this.tick())
  }

  destroy() {
    window.removeEventListener('mousemove', this._onMove)
    window.removeEventListener('resize', this._onResize)
  }
}
