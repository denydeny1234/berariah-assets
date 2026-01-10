export function runIntro() {
  // Start in intro state
  document.body.classList.add('is-intro')

  // Ensure background is allowed to show
  document.body.classList.add('is-bg-on')
  document.body.classList.remove('is-bg-off')

  // Next paint -> allow CSS to apply "intro hidden"
  requestAnimationFrame(() => {
    // Small delay = "lights turning on" feeling
    setTimeout(() => {
      document.body.classList.add('is-intro-done')
      document.body.classList.remove('is-intro')
    }, 250)
  })
}
