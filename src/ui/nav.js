export function initNav() {
  const nav = document.querySelector('#siteNav')
  if (!nav) return

  const btn = nav.querySelector('.nav__toggle')
  const panel = nav.querySelector('.nav__panel')
  const panelLinks = nav.querySelectorAll('.nav__panelLink')

  const open = () => {
    btn.setAttribute('aria-expanded', 'true')
    panel.hidden = false
    document.documentElement.classList.add('is-menu-open')
  }

  const close = () => {
    btn.setAttribute('aria-expanded', 'false')
    panel.hidden = true
    document.documentElement.classList.remove('is-menu-open')
  }

  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true'
    expanded ? close() : open()
  })

  // Close after clicking a link (mobile)
  panelLinks.forEach((a) => a.addEventListener('click', close))

  // Close on ESC
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })

  // If user resizes to desktop, ensure panel is closed
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) close()
  })

  close()
}
