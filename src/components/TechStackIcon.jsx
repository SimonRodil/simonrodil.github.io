import { TECH_STACK_ICONS } from './techStackIcons'

export function TechStackIcon({ name, className }) {
  const svg = TECH_STACK_ICONS[name]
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
