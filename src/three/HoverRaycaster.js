import * as THREE from 'three'
import gsap from 'gsap'

export class HoverRaycaster {
  constructor(experience, targetObject3D) {
    this.experience = experience
    this.camera = experience.camera.instance
    this.target = targetObject3D

    this.raycaster = new THREE.Raycaster()
    this.ndc = new THREE.Vector2()

    this.isHovering = false
    this.onHoverChange = null


    // Public state
    this.hoverStrength = 0
    this.hitPoint = new THREE.Vector3(999, 999, 999)
    this.pulse = 0

    this._onMove = (e) => {
      this.ndc.x = (e.clientX / window.innerWidth) * 2 - 1
      this.ndc.y = -(e.clientY / window.innerHeight) * 2 + 1
    }

    this._onDown = () => {
      // Stronger smoke burst on click
      gsap.fromTo(
        this,
        { pulse: 1 },
        { pulse: 0, duration: 0.7, ease: 'power2.out' }
      )
    }

    window.addEventListener('mousemove', this._onMove, { passive: true })
    window.addEventListener('pointerdown', this._onDown, { passive: true })
  }

 update() {
  if (!this.target) return

  this.raycaster.setFromCamera(this.ndc, this.camera)
  const hits = this.raycaster.intersectObject(this.target, true)

  const hoveringNow = hits.length > 0

  if (hoveringNow) {
    this.hitPoint.copy(hits[0].point)

    gsap.to(this, {
      hoverStrength: 1,
      duration: 0.18,
      ease: 'power2.out',
      overwrite: true
    })
  } else {
    gsap.to(this, {
      hoverStrength: 0,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: true
    })
  }

  // ✅ NEW: detect hover enter/leave once
  if (hoveringNow !== this.isHovering) {
    this.isHovering = hoveringNow
    if (this.onHoverChange) this.onHoverChange(hoveringNow)
  }
}

}
