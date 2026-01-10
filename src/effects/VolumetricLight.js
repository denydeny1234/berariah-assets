function hexToRgb(hex) {
  const h = hex.replace('#', '')
  const n = parseInt(h, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export class VolumetricLight {
  constructor({ canvas, color = '#3B0D0A' }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')

    this.rgb = hexToRgb(color)

    this.dpr = Math.min(window.devicePixelRatio, 2)
    this.w = 0
    this.h = 0
    this.time = 0

    this.resize = this.resize.bind(this)
    window.addEventListener('resize', this.resize)

    this.resize()
    this.render()
  }

  resize() {
    this.w = window.innerWidth
    this.h = window.innerHeight

    this.canvas.width = this.w * this.dpr
    this.canvas.height = this.h * this.dpr
    this.canvas.style.width = `${this.w}px`
    this.canvas.style.height = `${this.h}px`

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
  }

  drawLight({ x, spread, strength, offset }) {
    const { r, g, b } = this.rgb
    const topY = this.h * 0.12
    const bottomY = this.h * 1.05

    const grad = this.ctx.createLinearGradient(x, topY, x, bottomY)

    grad.addColorStop(0.0, `rgba(${r},${g},${b},${strength})`)
    grad.addColorStop(0.25, `rgba(${r},${g},${b},${strength * 0.45})`)
    grad.addColorStop(0.6, `rgba(${r},${g},${b},${strength * 0.15})`)
    grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`)

    this.ctx.fillStyle = grad
    this.ctx.beginPath()
    this.ctx.moveTo(x - spread, topY)
    this.ctx.lineTo(x + spread, topY)
    this.ctx.lineTo(x + spread * 1.6, bottomY)
    this.ctx.lineTo(x - spread * 1.6, bottomY)
    this.ctx.closePath()
    this.ctx.fill()
  }

  render() {
    this.time += 0.01
    this.ctx.clearRect(0, 0, this.w, this.h)

    this.ctx.globalCompositeOperation = 'screen'

    const lights = [
      { x: this.w * 0.28, spread: 90, phase: 0 },
      { x: this.w * 0.45, spread: 110, phase: 1.2 },
      { x: this.w * 0.62, spread: 95, phase: 2.4 }
    ]

    for (const l of lights) {
      const pulse = 0.08 + Math.sin(this.time + l.phase) * 0.03
      this.drawLight({
        x: l.x,
        spread: l.spread,
        strength: pulse
      })
    }

    requestAnimationFrame(() => this.render())
  }

  destroy() {
    window.removeEventListener('resize', this.resize)
  }
}
