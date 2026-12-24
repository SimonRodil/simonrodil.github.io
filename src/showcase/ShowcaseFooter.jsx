import { useLanguage } from '../context/LanguageContext'
import { showcaseCopy } from './copy'

export function ShowcaseFooter() {
  const { lang, data } = useLanguage()
  const c = showcaseCopy[lang]
  const year = new Date().getFullYear()

  return (
    <footer className="mt-16 border-t border-[var(--color-border)] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-[var(--color-muted)] sm:flex-row sm:items-center md:px-6">
        <p>
          © {year} {data.name}. {c.footer.rights}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href="/">{c.footer.back}</a>
          <span className="h-3 w-px bg-[var(--color-border)]" aria-hidden="true" />
          <a href={`mailto:${data.contact.email}`}>{c.footer.contact}</a>
        </div>
      </div>
    </footer>
  )
}
