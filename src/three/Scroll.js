import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export class Scroll {
  constructor(experience) {
    this.experience = experience

    // Sections
    this.section1 = document.querySelector('#section-1')
    this.section2 = document.querySelector('#section-2')
    this.section3 = document.querySelector('#section-3')

    // Safety
    if (!this.section1 || !this.section3) {
      console.warn('[Scroll] Missing section elements (#section-1 / #section-3).')
      return
    }

    // ✅ Background should be visible immediately on load
    document.body.classList.add('is-bg-on')
    document.body.classList.remove('is-bg-off')

    this.toggleBackgroundOver300vh()
    this.flashOnSection1()
    this.cinematicCameraShotsOver300vh()

    ScrollTrigger.refresh()
  }

  toggleBackgroundOver300vh() {
    // Background ON from section 1 start
    // Background OFF only after section 3 ends (300vh done)
    ScrollTrigger.create({
      trigger: this.section1,
      start: 'top top',
      endTrigger: this.section3,
      end: 'bottom top',
      onEnter: () => this.setBackground(true),
      onEnterBack: () => this.setBackground(true),
      onLeave: () => this.setBackground(false),
      onLeaveBack: () => this.setBackground(true) // going back into section 3 -> keep it on
    })
  }

  setBackground(isOn) {
    if (isOn) {
      document.body.classList.add('is-bg-on')
      document.body.classList.remove('is-bg-off')
    } else {
      document.body.classList.remove('is-bg-on')
      document.body.classList.add('is-bg-off')
    }
  }

  cinematicCameraShotsOver300vh() {
    const waitForModel = () => {
      const world = this.experience.world
      const model = world?.model
      if (!model) return requestAnimationFrame(waitForModel)

      const camera = this.experience.camera.instance
      const camRig = this.experience.camera
      const onUpdate = () => camRig.updateLook()

      // Timeline across 300vh: section 1 -> section 3
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.section1,
          start: 'top top',
          endTrigger: this.section3,
          end: 'bottom top',
          scrub: true
        },
        defaults: { ease: 'none' }
      })

      // SHOT 1 (start)
      tl.to(camera.position, { x: 0.0, y: 5.0, z: 3.6, duration: 1, onUpdate }, 0)
      tl.to(camRig.target,   { x: 0.0, y: 1.2, z: 0.0, duration: 1, onUpdate }, 0)

      // SHOT 2 (higher / slightly different angle)
      tl.to(camera.position, { x: 6.0, y: 3.0, z: 4.0, duration: 1, onUpdate }, 1)
      tl.to(camRig.target,   { x: 0.0, y: 1.0, z: 0.0, duration: 1, onUpdate }, 1)

      // SHOT 3 (side / more dynamic)
      tl.to(camera.position, { x: 2.2, y: 0.8, z: 3.4, duration: 1, onUpdate }, 2)
      tl.to(camRig.target,   { x: 0.2, y: 1.1, z: 0.0, duration: 1, onUpdate }, 2)

      // SHOT 4 (final hero)
      tl.to(camera.position, { x: 0.8, y: 0.5, z: 3.1, duration: 1, onUpdate }, 3)
      tl.to(camRig.target,   { x: 0.0, y: 1.15, z: 0.0, duration: 1, onUpdate }, 3)

      // Subtle extra rotation across the whole timeline
      tl.to(model.rotation, { y: model.rotation.y + 0.35, duration: 4 }, 0)
    }

    waitForModel()
  }

  flashOnSection1() {
    const waitForLights = () => {
      const world = this.experience.world
      if (!world?.lights?.warmKey) return requestAnimationFrame(waitForLights)

      const flash = () => {
        // Quick punch, then fade out
        gsap.fromTo(
          { v: 0 },
          { v: 1 },
          {
            duration: 0.22,
            ease: 'power2.out',
            onUpdate() {
              world.setFlash(this.targets()[0].v)
            },
            onComplete: () => {
              gsap.to({ v: 1 }, {
                v: 0,
                duration: 0.7,
                ease: 'power2.out',
                onUpdate() {
                  world.setFlash(this.targets()[0].v)
                }
              })
            }
          }
        )
      }

      ScrollTrigger.create({
        trigger: this.section1,
        start: 'top top',
        end: 'bottom top',
        onEnter: flash,
        onEnterBack: flash
      })
    }

    waitForLights()
  }
}
