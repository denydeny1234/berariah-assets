import * as THREE from 'three'

export class Camera {
  constructor(experience) {
    this.experience = experience

    this.instance = new THREE.PerspectiveCamera(
      35,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    )

    // This is the point the camera looks at (we animate this too)
    this.target = new THREE.Vector3(0, 1.2, 0)

    // Start camera position (low angle, closer)
    this.instance.position.set(2, 1, 6)
    

    this.updateLook()
    this.experience.scene.add(this.instance)
  }

  updateLook() {
    // Always keep camera looking at the target
    this.instance.lookAt(this.target)
  }

  resize() {
    this.instance.aspect = window.innerWidth / window.innerHeight
    this.instance.updateProjectionMatrix()
  }
}
