import { LanguageToggle } from '../components/LanguageToggle'
import { useLanguage } from '../context/LanguageContext'
import { showcaseCopy } from './copy'
import { ArrowLeftIcon } from './ShowcaseIcons'

export function ShowcaseHeader() {
  const { lang, data } = useLanguage()
  const c = showcaseCopy[lang]

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--color-border)]/80 bg-[var(--color-bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href="/"
            className="shrink-0 text-sm font-semibold tracking-tight text-[var(--color-text)] md:text-base"
          >
            {data.name.split(' ')[0]}
            <span className="text-[var(--color-accent)]">.</span>
          </a>
          <span className="hidden text-[var(--color-border)] sm:inline" aria-hidden="true">
            /
          </span>
          <span className="hidden truncate text-xs text-[var(--color-muted)] sm:inline">
            {c.nav.breadcrumb}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <a
            href="/"
            aria-label={c.nav.backAria}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] sm:text-sm"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>{c.nav.back}</span>
          </a>
          <span className="h-4 w-px bg-[var(--color-border)]" aria-hidden="true" />
          <LanguageToggle disableHover />
        </div>
      </div>
    </header>
  )
}
