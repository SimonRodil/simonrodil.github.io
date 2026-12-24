import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ProtectedImage } from './ProtectedImage'
import { MonitorIcon, PhoneIcon, ArrowUpRightIcon } from './ShowcaseIcons'

function EmailCard({ email, lang, copy, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(email)}
      className="flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]"
    >
      <div className="relative w-full overflow-hidden border-b border-[var(--color-border)] bg-[#090b0d]">
        <div
          className="flex h-8 items-center justify-between border-b border-[var(--color-border)]/70 bg-[#0c0e11] px-3.5"
          aria-hidden="true"
        >
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--color-muted)]">
            <MonitorIcon className="h-3 w-3" />
            {copy.modal.desktop}
          </span>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden">
          <ProtectedImage
            asset={email.thumbnail}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-top"
            placeholderClassName="h-full w-full bg-[#0c0e11]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-75"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm"
            aria-hidden="true"
          >
            <MonitorIcon className="h-3 w-3 text-[#67e8f9]" />
            <PhoneIcon className="h-3 w-3 text-[#67e8f9]" />
            {copy.card.devices}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--color-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-accent)]">
            {copy.categories[email.category]}
          </span>
          <span className="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-[11px] text-[var(--color-muted)]">
            {email.dateLabel[lang]}
          </span>
        </div>

        <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--color-text)] md:text-2xl">
          {email.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
          {email.description[lang]}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--color-border)]/70 pt-4">
          <span className="truncate text-xs text-[var(--color-muted)]">{email.client}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[var(--color-text)]">
            {copy.card.open}
            <ArrowUpRightIcon className="h-4 w-4" />
          </span>
        </div>
      </div>
    </button>
  )
}

export function ShowcaseGallery({ emails, categories, lang, copy, onSelect }) {
  const [activeCategory, setActiveCategory] = useState('all')
  const reduced = useReducedMotion()

  const visibleEmails = useMemo(
    () =>
      activeCategory === 'all'
        ? emails
        : emails.filter((email) => email.category === activeCategory),
    [activeCategory, emails],
  )

  const countFor = (category) =>
    category === 'all' ? emails.length : emails.filter((email) => email.category === category).length

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={copy.filters.label}
        >
          {categories.map((category) => {
            const active = activeCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={active}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${
                  active
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-bg)]'
                    : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-muted)]'
                }`}
              >
                <span>{category === 'all' ? copy.filters.all : copy.categories[category]}</span>
                <span className={active ? 'opacity-70' : 'text-[var(--color-accent)]'}>
                  {countFor(category)}
                </span>
              </button>
            )
          })}
        </div>

        <p className="shrink-0 text-xs text-[var(--color-muted)]" aria-live="polite">
          {copy.filters.projects(visibleEmails.length)}
        </p>
      </div>

      <motion.div layout className="mt-7 grid gap-6 md:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {visibleEmails.map((email, index) => (
            <motion.article
              layout
              key={email.slug}
              className="h-full"
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{
                duration: reduced ? 0 : 0.35,
                delay: reduced ? 0 : index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <EmailCard email={email} lang={lang} copy={copy} onSelect={onSelect} />
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
