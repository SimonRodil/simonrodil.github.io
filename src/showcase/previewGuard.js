const GUARD_ENABLED = import.meta.env.VITE_ENABLE_PREVIEW_GUARD === 'true'
const GUARDED_EVENTS = ['copy', 'cut', 'dragstart']

/**
 * Interaction friction for the showcase page.
 * Right-click / contextmenu is always blocked (development and production).
 * Extra friction (copy/cut/drag, shortcuts, blur, frame-busting) is enabled in
 * production via .env.production; override with VITE_ENABLE_PREVIEW_GUARD=false.
 */
export function installPreviewGuard() {
  if (typeof window === 'undefined') return () => {}

  const blockContextMenu = (event) => {
    event.preventDefault()
    event.stopPropagation()
  }

  document.addEventListener('contextmenu', blockContextMenu, true)

  if (!GUARD_ENABLED) {
    return () => document.removeEventListener('contextmenu', blockContextMenu, true)
  }

  const blockEvent = (event) => {
    event.preventDefault()
    event.stopPropagation()
  }

  GUARDED_EVENTS.forEach((type) => document.addEventListener(type, blockEvent, true))

  const handleKeyDown = (event) => {
    const key = (event.key || '').toLowerCase()
    const modifier = event.ctrlKey || event.metaKey
    const devtoolsCombo =
      modifier && (event.shiftKey || event.altKey) && ['i', 'j', 'c'].includes(key)
    const blocked =
      key === 'f12' || devtoolsCombo || (modifier && ['u', 's', 'p'].includes(key))

    if (!blocked) return
    event.preventDefault()
    event.stopPropagation()
  }

  document.addEventListener('keydown', handleKeyDown, true)

  if (window.top !== window.self) {
    try {
      window.top.location.href = window.self.location.href
    } catch {
      document.documentElement.innerHTML = ''
    }
  }

  const setObscured = (obscured) => {
    document.documentElement.classList.toggle('showcase-obscured', obscured)
  }

  const handleBlur = () => setObscured(true)
  const handleFocus = () => setObscured(false)
  const handleVisibility = () => setObscured(document.hidden)

  window.addEventListener('blur', handleBlur)
  window.addEventListener('focus', handleFocus)
  document.addEventListener('visibilitychange', handleVisibility)

  return () => {
    document.removeEventListener('contextmenu', blockContextMenu, true)
    GUARDED_EVENTS.forEach((type) => document.removeEventListener(type, blockEvent, true))
    document.removeEventListener('keydown', handleKeyDown, true)
    window.removeEventListener('blur', handleBlur)
    window.removeEventListener('focus', handleFocus)
    document.removeEventListener('visibilitychange', handleVisibility)
    setObscured(false)
  }
}
