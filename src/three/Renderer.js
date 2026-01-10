import * as THREE from 'three'

export class Renderer {
  constructor(experience) {
    this.experience = experience

    this.instance = new THREE.WebGLRenderer({
      canvas: this.experience.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    })

    this.instance.outputColorSpace = THREE.SRGBColorSpace
    this.instance.setClearAlpha(0)

    this.resize()
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio, 2)

    this.instance.setSize(w, h)
    this.instance.setPixelRatio(dpr)
  }

  render() {
    this.instance.render(this.experience.scene, this.experience.camera.instance)
  }
}
