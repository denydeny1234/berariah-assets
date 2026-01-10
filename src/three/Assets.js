import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export class Assets {
  constructor() {
    this.loader = new GLTFLoader()
  }

  loadGLB(url) {
    return new Promise((resolve, reject) => {
      this.loader.load(url, resolve, undefined, reject)
    })
  }
}
