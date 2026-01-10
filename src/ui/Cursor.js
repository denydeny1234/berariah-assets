export class Cursor {
  constructor() {
    this.el = document.querySelector('.cursor')
    this.label = this.el?.querySelector('.cursor__label')
    if (!this.el || !this.label) return

    this.isHovering3D = false
    this.isHoveringClickable = false

    // Mouse positions
    this.target = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    this.current = { x: this.target.x, y: this.target.y }

    this.lerpFactor = 0.12

    this.setText('MOVE ME')
    this.startHintLoop()

    this.bind()
    this.bindClickableHover()
    this.tick()
  }

  /* ---------------------------
     Mouse movement (smooth)
  ---------------------------- */
  bind() {
    window.addEventListener(
      'mousemove',
      (e) => {
        this.target.x = e.clientX
        this.target.y = e.clientY
      },
      { passive: true }
    )
  }

  tick() {
    this.current.x += (this.target.x - this.current.x) * this.lerpFactor
    this.current.y += (this.target.y - this.current.y) * this.lerpFactor

    this.el.style.transform = `translate3d(${this.current.x}px, ${this.current.y}px, 0)`

    requestAnimationFrame(() => this.tick())
  }

  /* ---------------------------
     CLICKABLE HOVER DETECTION
  ---------------------------- */
  bindClickableHover() {
    const isClickable = (el) =>
      el.closest('a, button, [data-cursor="click"]')

    document.addEventListener(
      'mouseover',
      (e) => {
        if (isClickable(e.target)) {
          this.isHoveringClickable = true
          this.el.classList.add('is-click')
          this.setText('CLICK')
        }
      },
      { passive: true }
    )

    document.addEventListener(
      'mouseout',
      (e) => {
        if (this.isHoveringClickable && !isClickable(e.relatedTarget)) {
          this.isHoveringClickable = false
          this.el.classList.remove('is-click')
          this.restoreHint()
        }
      },
      { passive: true }
    )
  }

  /* ---------------------------
     Hint loop (MOVE / SCROLL)
  ---------------------------- */
  startHintLoop() {
    this.stopHintLoop()

    this._hintState = 'MOVE'

    this._hintInterval = setInterval(() => {
      if (this.isHovering3D || this.isHoveringClickable) return

      this._hintState = this._hintState === 'MOVE' ? 'SCROLL' : 'MOVE'
      this.setText(this._hintState === 'MOVE' ? 'MOVE ME' : 'SCROLL')
    }, 5000)
  }

  stopHintLoop() {
    if (this._hintInterval) clearInterval(this._hintInterval)
    this._hintInterval = null
  }

  restoreHint() {
    // Restore correct hint after CLICK
    if (this.isHovering3D) {
      this.setText('MOVE ME')
    } else {
      this.setText(this._hintState === 'MOVE' ? 'MOVE ME' : 'SCROLL')
    }
  }

  /* ---------------------------
     Text + emphasis
  ---------------------------- */
  setText(text) {
    this.label.textContent = text

    if (text === 'SCROLL') {
      this.el.classList.add('is-scroll-hint')
      clearTimeout(this._scrollHintTimeout)
      this._scrollHintTimeout = setTimeout(() => {
        this.el.classList.remove('is-scroll-hint')
      }, 900)
    }
  }

  /* ---------------------------
     3D hover hook (unchanged)
  ---------------------------- */
  setHovering3D(isHovering) {
    if (this.isHovering3D === isHovering) return
    this.isHovering3D = isHovering

    if (isHovering) {
      this.setText('MOVE ME')
      this._hintState = 'MOVE'
    }
  }
}
