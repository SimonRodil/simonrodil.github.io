import { UNIVERSE_ICONS } from './universeIcons'

export function UniverseIcon({ name, className }) {
  const svg = UNIVERSE_ICONS[name]
  if (!svg) return null

  return (
    <span
      className={className}
      style={{ display: 'inline-block', lineHeight: 0 }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
