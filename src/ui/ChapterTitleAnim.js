import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function initChapterTitleAnim() {
  const section = document.querySelector('#section-2')
  if (!section) return

  const words = [
    section.querySelector('.chapterWord--where'),
    section.querySelector('.chapterWord--nights'),
    section.querySelector('.chapterWord--turn'),
    section.querySelector('.chapterWord--into'),
    section.querySelector('.chapterWord--memories')
  ]

  // Initial off-screen positions
  gsap.set(words[0], { xPercent: -120 })
  gsap.set(words[1], { xPercent: -120 })

  gsap.set(words[2], { xPercent: 100 })
  gsap.set(words[3], { xPercent: 100 })
  gsap.set(words[4], { xPercent: 100 })

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top bottom',   // 🔥 starts immediately when section enters
      end: 'bottom top',
      scrub: true
    },
    defaults: { ease: 'none' }
  })

  /*
    Timeline structure (normalized):
    0.0 → WHERE
    0.2 → NIGHTS
    0.45 → TURN
    0.65 → INTO
    0.85 → MEMORIES
  */

  tl.to(words[0], { xPercent: 0, duration: 0.5 }, 0.0)
  tl.to(words[1], { xPercent: 0, duration: 0.5 }, 0.2)

  tl.to(words[2], { xPercent: 0, duration: 0.5 }, 0.45)
  tl.to(words[3], { xPercent: 0, duration: 0.5 }, 0.65)
  tl.to(words[4], { xPercent: 0, duration: 0.5 }, 0.85)
}
