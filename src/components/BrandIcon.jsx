import { BRAND_ICONS } from './brandIcons'

export function BrandIcon({ name, color, className }) {
  const svg = BRAND_ICONS[name]
  if (!svg) return null

  return (
    <span
      className={className}
      style={{ display: 'inline-block', lineHeight: 0, color }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
