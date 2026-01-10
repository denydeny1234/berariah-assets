function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export class FloatingSmoke {
  constructor({ canvas }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')

    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = 0
    this.h = 0
    this.t = 0

    // Smoke “wisps”: multiple layers, different drift speeds
    this.wisps = []

    // Cursor puffs (small)
    this.puffs = []

    // Cursor force breaks the wisps
    this.pointer = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, strength: 0 }

    this._onResize = this.resize.bind(this)
    this._onMove = this.onMove.bind(this)

    window.addEventListener('resize', this._onResize, { passive: true })
    window.addEventListener('mousemove', this._onMove, { passive: true })

    this.resize()
    this.createWisps()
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
    const x = e.clientX
    const y = e.clientY

    this.pointer.vx = x - this.pointer.px
    this.pointer.vy = y - this.pointer.py
    this.pointer.px = x
    this.pointer.py = y

    this.pointer.x = x
    this.pointer.y = y
    this.pointer.strength = Math.min(1, this.pointer.strength + 0.22)

    // small visible puffs
    this.spawnPuff(x, y, 2)
  }

  createWisps() {
    /**
     * Wisps are large soft blobs that overlap.
     * Overlap + drift at different speeds = smoke texture (no static/grain).
     */
    const count = 22
    this.wisps = []

    for (let i = 0; i < count; i++) {
      // bias to top/center (under lights)
      const cx = (Math.random() + Math.random() + Math.random()) / 3
      const x = this.w * (0.12 + cx * 0.76)

      const ty = Math.random() ** 1.4
      const y = this.h * (0.04 + ty * 0.92)

      this.wisps.push({
        x,
        y,
        // large radius but with variation -> “texture”
        r: 220 + Math.random() * 520,

        // darker base
        darkA: 0.10 + Math.random() * 0.08,

        // warm glow inside smoke (kept subtle so it doesn’t go yellow)
        glowA: 0.05 + Math.random() * 0.06,

        // drift speeds differ per wisp (texture movement)
        vx: 0.10 + Math.random() * 0.26,
        vy: 0.02 + Math.random() * 0.12,

        // swirl
        phase: Math.random() * Math.PI * 2,
        swirl: 0.6 + Math.random() * 1.0
      })
    }
  }

  spawnPuff(x, y, count = 1) {
    for (let i = 0; i < count; i++) {
      this.puffs.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 24,
        r: 22 + Math.random() * 30,
        vr: 24 + Math.random() * 36,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.16 - Math.random() * 0.6,
        a: 0.12 + Math.random() * 0.10,
        life: 1
      })
    }

    if (this.puffs.length > 320) {
      this.puffs.splice(0, this.puffs.length - 320)
    }
  }

  drawSoftBlob(x, y, r, rgba0, rgba1) {
    const g = this.ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0.0, rgba0)
    g.addColorStop(0.55, rgba1)
    g.addColorStop(1.0, 'rgba(0,0,0,0)')

    this.ctx.fillStyle = g
    this.ctx.beginPath()
    this.ctx.arc(x, y, r, 0, Math.PI * 2)
    this.ctx.fill()
  }

  applyCursorBreak(force) {
    if (force <= 0.01) return

    const radius = this.w * 0.32

    for (const c of this.wisps) {
      const dx = c.x - this.pointer.x
      const dy = c.y - this.pointer.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      const t = clamp01(1 - dist / radius)
      const push = t * t * force

      if (dist > 0.0001) {
        const nx = dx / dist
        const ny = dy / dist

        // push away + slight swirl
        c.x += nx * push * 24
        c.y += ny * push * 16
        c.x += -ny * push * 10
        c.y += nx * push * 10

        // carving effect: temporarily reduce density
        c.darkA *= 1 - push * 0.18
        c.glowA *= 1 - push * 0.22
      }

      // refill gently (smoke comes back)
      c.darkA = Math.min(c.darkA + 0.0006, 0.18)
      c.glowA = Math.min(c.glowA + 0.0006, 0.12)
    }
  }

  tick() {
    this.t += 0.016
    this.ctx.clearRect(0, 0, this.w, this.h)

    // Cursor force strength depends on speed
    const vx = this.pointer.vx
    const vy = this.pointer.vy
    const speed = Math.min(90, Math.sqrt(vx * vx + vy * vy))
    const force = this.pointer.strength * (0.35 + (speed / 90) * 0.9)

    // decay pointer
    this.pointer.strength *= 0.90
    this.pointer.vx *= 0.65
    this.pointer.vy *= 0.65

    // break smoke
    this.applyCursorBreak(force)

    // 1) DARK SMOKE (multiply) — makes it dissolved/black
    this.ctx.globalCompositeOperation = 'multiply'

    for (const c of this.wisps) {
      // motion (more obvious, but still cinematic)
      c.x += c.vx + Math.sin(this.t * 0.55 + c.phase) * (0.9 * c.swirl)
      c.y += c.vy + Math.cos(this.t * 0.48 + c.phase) * (0.7 * c.swirl)

      // wrap
      if (c.x - c.r > this.w) c.x = -c.r
      if (c.y - c.r > this.h) c.y = -c.r

      // masks: stronger top + center, fades bottom
      const yN = c.y / this.h
      const topBoost = 1 - smoothstep(0.18, 0.98, yN)

      const xN = c.x / this.w
      const centerBoost = clamp01(1 - Math.abs(xN - 0.5) * 1.8)

      const a = c.darkA * (0.55 + topBoost * 0.9) * (0.65 + centerBoost * 0.55)

      // warm dark brown (not pure black)
      this.drawSoftBlob(
        c.x,
        c.y,
        c.r,
        `rgba(18, 10, 8, ${a})`,
        `rgba(18, 10, 8, ${a * 0.25})`
      )
    }

    // 2) WARM AMBER LIGHT IN SMOKE (lighter) — subtle, not yellow wash
    this.ctx.globalCompositeOperation = 'lighter'

    for (const c of this.wisps) {
      const yN = c.y / this.h
      const topBoost = 1 - smoothstep(0.25, 0.98, yN)

      const a = c.glowA * (0.35 + topBoost * 0.9)

      // deep amber (less yellow)
      this.drawSoftBlob(
        c.x,
        c.y,
        c.r * 0.78,
        `rgba(190, 78, 18, ${a})`,
        `rgba(190, 78, 18, ${a * 0.25})`
      )
    }

    // 3) CURSOR PUFFS (amber)
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      const p = this.puffs[i]

      p.x += p.vx
      p.y += p.vy
      p.r += p.vr * 0.01
      p.life -= 0.022
      p.a *= 0.982

      const yN = p.y / this.h
      const topBoost = 1 - smoothstep(0.30, 0.98, yN)
      const a = p.a * (0.75 + topBoost * 0.7)

      this.drawSoftBlob(
        p.x,
        p.y,
        p.r,
        `rgba(200, 85, 22, ${a})`,
        `rgba(200, 85, 22, ${a * 0.22})`
      )

      if (p.life <= 0 || p.a < 0.01) {
        this.puffs.splice(i, 1)
      }
    }

    requestAnimationFrame(() => this.tick())
  }

  destroy() {
    window.removeEventListener('resize', this._onResize)
    window.removeEventListener('mousemove', this._onMove)
  }
}
