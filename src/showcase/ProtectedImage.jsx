import { useEffect, useState } from 'react'
import { loadAssetUrl } from './protectedPayload'

export function ProtectedImage({
  asset,
  alt = '',
  className = '',
  placeholderClassName = '',
  loading = 'lazy',
  fetchPriority,
}) {
  const [src, setSrc] = useState(null)

  useEffect(() => {
    let cancelled = false

    loadAssetUrl(asset)
      .then((url) => {
        if (!cancelled) setSrc(url)
      })
      .catch(() => {
        if (!cancelled) setSrc(null)
      })

    return () => {
      cancelled = true
    }
  }, [asset])

  if (!src) {
    return <div className={placeholderClassName || className} aria-hidden="true" />
  }

  return (
    <img
      src={src}
      width={asset.width}
      height={asset.height}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      fetchPriority={fetchPriority}
      className={`showcase-no-callout select-none ${className}`}
    />
  )
}
