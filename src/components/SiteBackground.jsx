import { lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useUniverse } from './HeroBackground'

const DESKTOP_QUERY = '(min-width: 768px)'
const SideRays = lazy(() => import('./SideRays'))

export function SiteBackground() {
  const { activeUniverse } = useUniverse()
  const isUniverseActive = !!activeUniverse
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(DESKTOP_QUERY).matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_QUERY)
    const update = () => setIsDesktop(mediaQuery.matches)
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [])

  return (
    <>
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 hidden md:block"
        animate={{ opacity: isUniverseActive ? 0 : 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {isDesktop && (
          <Suspense fallback={null}>
            <SideRays
              speed={1.2}
              rayColor1="#4ade80"
              rayColor2="#2a6265"
              intensity={2.2}
              spread={10.8}
              origin="top-right"
              tilt={10}
              saturation={1.2}
              blend={0.6}
              falloff={2.2}
              opacity={0.45}
            />
          </Suspense>
        )}
      </motion.div>
      <div className="mobile-radial-bg pointer-events-none fixed inset-0 z-0 md:hidden" />
    </>
  )
}
