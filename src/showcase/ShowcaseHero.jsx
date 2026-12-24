import { motion } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { showcaseCopy } from './copy'
import { ProtectedImage } from './ProtectedImage'
import { MonitorIcon, PhoneIcon } from './ShowcaseIcons'

export function ShowcaseHero({ emails }) {
  const { lang } = useLanguage()
  const c = showcaseCopy[lang]
  const reduced = useReducedMotion()

  const featured = emails[0]
  const mobileFeatured = emails[1] ?? emails[0]
  const brandsCount = new Set(emails.map((email) => email.client)).size

  const fadeUp = (delay = 0) => ({
    initial: reduced ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  })

  return (
    <section className="relative overflow-hidden pt-28 pb-10 md:pt-36 md:pb-14">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div>
          <motion.p
            {...fadeUp(0)}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/80 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--color-muted)] backdrop-blur-sm sm:text-[11px]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
            {c.hero.eyebrow}
          </motion.p>

          <motion.h1
            {...fadeUp(0.08)}
            className="mt-5 text-balance text-4xl font-semibold leading-[1.06] tracking-tight text-[var(--color-text)] sm:text-5xl xl:text-6xl"
          >
            <span className="block">{c.hero.titleLine1}</span>
            <span className="block text-[var(--color-accent)]">{c.hero.titleLine2}</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.16)}
            className="mt-5 max-w-xl text-base leading-relaxed text-[var(--color-muted)] md:text-lg"
          >
            {c.hero.lead}
          </motion.p>

          <motion.div {...fadeUp(0.24)} className="mt-7 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-baseline gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/80 px-3.5 py-2">
              <span className="text-sm font-semibold text-[var(--color-text)]">{emails.length}</span>
              <span className="text-xs text-[var(--color-muted)]">{c.hero.stats.templates}</span>
            </span>
            <span className="inline-flex items-baseline gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/80 px-3.5 py-2">
              <span className="text-sm font-semibold text-[var(--color-text)]">{brandsCount}</span>
              <span className="text-xs text-[var(--color-muted)]">{c.hero.stats.brands}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/80 px-3.5 py-2 text-xs font-medium text-[var(--color-text)]">
              <MonitorIcon className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              <PhoneIcon className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              {c.hero.stats.views}
            </span>
          </motion.div>

          <motion.p {...fadeUp(0.3)} className="mt-4 text-xs text-[var(--color-muted)]">
            <span className="mr-1.5 font-medium text-[var(--color-accent)]">//</span>
            {c.hero.hint}
          </motion.p>
        </div>

        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto hidden h-[370px] w-full max-w-[520px] lg:block"
          aria-hidden="true"
        >
          <div className="absolute inset-x-6 top-6 bottom-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.14),transparent_65%)] blur-2xl" />

          <div className="absolute top-0 right-0 w-[420px] -rotate-[1.5deg] overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)]">
            <div className="flex h-9 items-center justify-between border-b border-[var(--color-border)] bg-[#0d0f12] px-3.5">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
              </span>
              <span className="rounded-md border border-[var(--color-border)]/80 bg-[var(--color-bg)] px-6 py-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--color-muted)]">
                Desktop
              </span>
              <span className="w-8" />
            </div>
            <ProtectedImage
              asset={featured.thumbnail}
              alt=""
              loading="eager"
              fetchPriority="high"
              className="aspect-[4/3] w-full object-cover object-top"
              placeholderClassName="aspect-[4/3] w-full bg-[#0c0e11]"
            />
          </div>

          <div className="absolute bottom-0 left-0 w-[150px] rotate-[3deg] overflow-hidden rounded-[1.8rem] border-[5px] border-[#15191e] bg-[#0d0f12] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)] ring-1 ring-white/10">
            <div className="flex h-5 items-center justify-center">
              <span className="h-1.5 w-12 rounded-full bg-white/15" />
            </div>
            <div className="overflow-hidden rounded-b-[1.35rem] bg-white">
              <ProtectedImage
                asset={mobileFeatured.mobileThumbnail}
                alt=""
                loading="eager"
                className="h-[250px] w-full object-cover object-top"
                placeholderClassName="h-[250px] w-full bg-[#0c0e11]"
              />
            </div>
          </div>

          <div className="absolute right-1 bottom-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/95 px-3 py-1.5 text-[11px] font-medium text-[var(--color-text)] shadow-xl backdrop-blur">
            <MonitorIcon className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            <span className="text-[var(--color-border)]">/</span>
            <PhoneIcon className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            <span>{c.hero.stats.views}</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
