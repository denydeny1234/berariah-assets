import * as THREE from 'three'
import gsap from 'gsap'
import { Assets } from './Assets.js'
import { HoverRaycaster } from './HoverRaycaster.js'

export class World {
  constructor(experience) {
    this.experience = experience
    this.assets = new Assets()

    this.model = null
    this.hover = null

    // Lights
    this.lights = {
      ambient: null,
      warmKey: null,
      warmFill: null,
      rim: null,
      hoverSpot: null
    }

    // Light base values
    this.base = {
      ambient: 0.6,
      key: 2.2,
      fill: 0.9,
      rim: 1.2
    }

    // Face camera
    this.baseRotation = new THREE.Euler(0, -Math.PI / 2, 0)

    // Hover FX state
    this.hoverFX = {
      strength: 0, // animated 0..1
      lastPulse: 0
    }

    // Smoke system
    this.smoke = {
      group: new THREE.Group(),
      sprites: [],
      texture: null,
      max: 45,
      spawnAcc: 0
    }

    this.setupLights()
    this.setupHoverSpotlight()
    this.setupSmokeSystem()
    this.loadModel()
  }

  setupLights() {
    const scene = this.experience.scene

    this.lights.ambient = new THREE.AmbientLight(0xffffff, this.base.ambient)
    scene.add(this.lights.ambient)

    this.lights.warmKey = new THREE.DirectionalLight(0xffa24a, this.base.key)
    this.lights.warmKey.position.set(2.5, 4.5, 3.0)
    scene.add(this.lights.warmKey)

    this.lights.warmFill = new THREE.DirectionalLight(0xff7a2f, this.base.fill)
    this.lights.warmFill.position.set(-3.5, 2.2, 2.5)
    scene.add(this.lights.warmFill)

    this.lights.rim = new THREE.DirectionalLight(0xffffff, this.base.rim)
    this.lights.rim.position.set(0, 3.5, -4.0)
    scene.add(this.lights.rim)
  }

  setupHoverSpotlight() {
    const scene = this.experience.scene

    const spot = new THREE.SpotLight(0xff8a2a, 0) // starts OFF
    spot.angle = Math.PI * 0.20
    spot.penumbra = 0.8
    spot.decay = 2
    spot.distance = 30

    // stage reflector position
    spot.position.set(4.2, 6.2, 6.4)

    // target will be updated toward hit point
    spot.target.position.set(0, 1.2, 0)

    scene.add(spot)
    scene.add(spot.target)

    this.lights.hoverSpot = spot
  }

  setupSmokeSystem() {
    const scene = this.experience.scene
    scene.add(this.smoke.group)

    // Create a soft smoke texture (radial blur) using a canvas
    const size = 128
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')

    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0.0, 'rgba(255,255,255,0.35)')
    g.addColorStop(0.35, 'rgba(255,255,255,0.16)')
    g.addColorStop(1.0, 'rgba(255,255,255,0.0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)

    const tex = new THREE.CanvasTexture(canvas)
    tex.minFilter = THREE.LinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.smoke.texture = tex

    // Build a pool of sprites (performance)
    for (let i = 0; i < this.smoke.max; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.smoke.texture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0
      })

      // Warm orange tint (beer vapor)
      mat.color = new THREE.Color('#F8931F')

      const s = new THREE.Sprite(mat)
      s.visible = false
      s.scale.set(0.25, 0.25, 0.25)

      s.userData = {
        life: 0,
        maxLife: 1,
        vel: new THREE.Vector3(),
        spin: (Math.random() - 0.5) * 1.2
      }

      this.smoke.group.add(s)
      this.smoke.sprites.push(s)
    }
  }

  spawnSmokeBurst(position, strength = 1) {
    // spawn 6–10 sprites
    const count = Math.floor(6 + strength * 6)

    for (let i = 0; i < count; i++) {
      const s = this.getFreeSmokeSprite()
      if (!s) return

      s.visible = true
      s.material.opacity = 0.0001

      s.position.copy(position)

      // spread around cursor hit point
      s.position.x += (Math.random() - 0.5) * 0.35
      s.position.y += (Math.random() - 0.5) * 0.25
      s.position.z += (Math.random() - 0.5) * 0.35

      // size
      const base = 0.18 + Math.random() * 0.22
      const scale = base * (0.9 + strength * 0.9)
      s.scale.set(scale, scale, scale)

      // velocity (float upward + drift)
      s.userData.vel.set(
        (Math.random() - 0.5) * 0.08,
        0.10 + Math.random() * 0.14,
        (Math.random() - 0.5) * 0.08
      )
      s.userData.life = 0
      s.userData.maxLife = 0.9 + Math.random() * 0.6
    }
  }

  getFreeSmokeSprite() {
    // find a sprite that is currently "dead"
    for (const s of this.smoke.sprites) {
      if (!s.visible) return s
    }
    return null
  }

  updateSmoke(dt, hoverStrength) {
    // Continuous gentle emission while hovering
    if (hoverStrength > 0.01 && this.hover) {
      this.smoke.spawnAcc += dt * (0.9 + hoverStrength * 2.0)
      if (this.smoke.spawnAcc >= 0.08) {
        this.smoke.spawnAcc = 0
        // small continuous puffs
        this.spawnSmokeBurst(this.hover.hitPoint, 0.25)
      }
    }

    // Update sprites
    for (const s of this.smoke.sprites) {
      if (!s.visible) continue

      s.userData.life += dt
      const t = s.userData.life / s.userData.maxLife

      // Fade in then out (soft)
      const fadeIn = Math.min(1, t / 0.18)
      const fadeOut = 1 - Math.max(0, (t - 0.55) / 0.45)
      const alpha = fadeIn * fadeOut

      // Keep it darker (not too bright)
      s.material.opacity = alpha * 0.32

      // Move
      s.position.addScaledVector(s.userData.vel, dt)

      // expand slowly
      const grow = 1 + dt * 0.35
      s.scale.multiplyScalar(grow)

      // light swirl
      s.userData.vel.x += Math.sin((this.timeSec + s.id) * 1.2) * dt * 0.02
      s.userData.vel.z += Math.cos((this.timeSec + s.id) * 1.1) * dt * 0.02

      if (t >= 1) {
        s.visible = false
        s.material.opacity = 0
      }
    }
  }

  setHoverSpotStrength(v) {
    // Spotlight intensity + slight warm key boost
    this.lights.hoverSpot.intensity = v * 26.0
    this.lights.warmKey.intensity = this.base.key + v * 0.8
  }

  frameModelBottomCenter(object3D) {
    const camera = this.experience.camera.instance

    const box = new THREE.Box3().setFromObject(object3D)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())

    object3D.position.sub(center)

    const distance = camera.position.z
    const fovRad = (camera.fov * Math.PI) / 180
    const viewHeight = 2 * Math.tan(fovRad / 2) * distance

    const fill = 0.92
    const safeHeight = viewHeight * fill
    const currentHeight = Math.max(size.y, 0.0001)

    const scale = safeHeight / currentHeight
    object3D.scale.setScalar(scale)

    const box2 = new THREE.Box3().setFromObject(object3D)
    const size2 = box2.getSize(new THREE.Vector3())

    const bottomPadding = viewHeight * 0.14
    const targetBottomY = -viewHeight / 2 + bottomPadding
    const currentBottomY = -size2.y / 2

    object3D.position.y += targetBottomY - currentBottomY
  }

  async loadModel() {
    const gltf = await this.assets.loadGLB('/character.glb')
    this.model = gltf.scene

    this.model.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = true
      child.receiveShadow = true
    })

    this.experience.scene.add(this.model)

    this.frameModelBottomCenter(this.model)
    this.model.rotation.copy(this.baseRotation)

    // start raycaster
    this.hover = new HoverRaycaster(this.experience, this.model)
  }

  setFlash(strength) {
    const s = THREE.MathUtils.clamp(strength, 0, 1)
    this.lights.warmKey.intensity = this.base.key + s * 3.0
    this.lights.warmFill.intensity = this.base.fill + s * 1.4
    this.lights.rim.intensity = this.base.rim + s * 1.2
    this.lights.ambient.intensity = this.base.ambient + s * 0.25
  }

  update() {
    if (!this.model) return

    // Time
    const now = (this.experience.time?.elapsed ?? performance.now()) * 0.001
    const dt = Math.min(0.05, now - (this.timeSec ?? now))
    this.timeSec = now

    // Raycast
    this.hover?.update()
    const h = this.hover?.hoverStrength ?? 0

    // Spotlight aims at hover point (so it feels like a real reflector)
    if (this.lights.hoverSpot) {
      if (h > 0.01) {
        this.lights.hoverSpot.target.position.lerp(this.hover.hitPoint, 0.25)
      }
      // Smooth intensity
      if (this._lastHoverTarget !== h) {
        this._lastHoverTarget = h
        gsap.to(this.hoverFX, {
          strength: h,
          duration: h > 0 ? 0.18 : 0.30,
          ease: 'power2.out',
          onUpdate: () => this.setHoverSpotStrength(this.hoverFX.strength)
        })
      }
    }

    // Click pulse -> a stronger burst
    const pulse = this.hover?.pulse ?? 0
    if (pulse > this.hoverFX.lastPulse + 0.15) {
      this.spawnSmokeBurst(this.hover.hitPoint, 1.0)
    }
    this.hoverFX.lastPulse = pulse

    // Update smoke
    this.updateSmoke(dt, h)
  }
}
