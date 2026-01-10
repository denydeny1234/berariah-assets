import './style.css'
import { Experience } from './three/Experience.js'
import { FloatingSmoke } from './effects/FloatingSmoke.js'
import { initNav } from './ui/nav.js'
import { Cursor } from './ui/Cursor.js'
import { runIntro } from './ui/Intro.js'
import { initTitleParallax } from './ui/TitleParallax.js'
import { initChapterTitleAnim } from './ui/ChapterTitleAnim.js'
import { initTagPhysics } from './ui/TagPhysics.js'





window.scrollTo(0, 0)
runIntro()
initNav()
initTitleParallax()
initChapterTitleAnim()
initTagPhysics()


const webglCanvas = document.querySelector('canvas.webgl')
const experience = new Experience({ canvas: webglCanvas })

const smokeCanvas = document.querySelector('#smoke')
new FloatingSmoke({ canvas: smokeCanvas, color: '#F8931F' })

const cursor = new Cursor()

const connectCursorToHover = () => {
  const hover = experience.world?.hover
  if (!hover) return requestAnimationFrame(connectCursorToHover)

  hover.onHoverChange = (isHovering) => {
    cursor.setHovering3D(isHovering)
  }
}
connectCursorToHover()


