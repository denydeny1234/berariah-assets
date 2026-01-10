import * as THREE from 'three'
import { Camera } from './Camera.js'
import { Renderer } from './Renderer.js'
import { World } from './World.js'
import { Scroll } from './Scroll.js'

export class Experience {
  constructor({ canvas }) {
    this.canvas = canvas
    this.scene = new THREE.Scene()
    this.clock = new THREE.Clock()

    this.camera = new Camera(this)
    this.renderer = new Renderer(this)
    this.world = new World(this)
    this.scroll = new Scroll(this)

    this._onResize = this.onResize.bind(this)
    window.addEventListener('resize', this._onResize, { passive: true })

    this.tick()
  }

  onResize() {
    this.camera.resize()
    this.renderer.resize()
  }

  tick() {
    const dt = this.clock.getDelta()
    this.world.update(dt)
    this.renderer.render()
    requestAnimationFrame(() => this.tick())
  }
}
