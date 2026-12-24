import { motion } from 'framer-motion'
import SideRays from './SideRays'
import { useUniverse } from './HeroBackground'

export function SiteBackground() {
  const { activeUniverse } = useUniverse()
  const isUniverseActive = !!activeUniverse

  return (
    <>
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 hidden md:block"
        animate={{ opacity: isUniverseActive ? 0 : 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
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
      </motion.div>
      <div className="mobile-radial-bg pointer-events-none fixed inset-0 z-0 md:hidden" />
    </>
  )
}
