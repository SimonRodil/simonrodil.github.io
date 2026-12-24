import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { SiteBackground } from '../components/SiteBackground'
import { UniverseProvider } from '../components/HeroBackground'
import { LanguageProvider, useLanguage } from '../context/LanguageContext'
import { showcaseCopy } from './copy'
import { unlockShowcase } from './protectedPayload'
import { installPreviewGuard } from './previewGuard'
import { ShowcaseHeader } from './ShowcaseHeader'
import { ShowcaseHero } from './ShowcaseHero'
import { ShowcaseGallery } from './ShowcaseGallery'
import { ShowcaseFooter } from './ShowcaseFooter'
import { EmailPreviewModal } from './EmailPreviewModal'

function NotFoundView() {
  return (
    <main className="showcase-root flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-6 text-center">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-[var(--color-muted)]">
          404
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--color-text)]">
          Not Found
        </h1>
      </div>
    </main>
  )
}

function ShowcaseContent() {
  const { lang } = useLanguage()
  const c = showcaseCopy[lang]
  const [state, setState] = useState({ status: 'loading', payload: null })
  const [selectedEmail, setSelectedEmail] = useState(null)

  useEffect(() => installPreviewGuard(), [])

  useEffect(() => {
    let cancelled = false

    unlockShowcase()
      .then((payload) => {
        if (!cancelled) setState({ status: 'ready', payload })
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'not-found', payload: null })
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (state.status === 'ready') {
      document.title = c.meta.title
    } else if (state.status === 'not-found') {
      document.title = '404 Not Found'
    }
  }, [state.status, c])

  const closeModal = useCallback(() => setSelectedEmail(null), [])

  if (state.status === 'loading') {
    return <div className="showcase-root min-h-screen bg-[var(--color-bg)]" aria-busy="true" />
  }

  if (state.status === 'not-found') {
    return <NotFoundView />
  }

  const { emails } = state.payload
  const categories = ['all', ...new Set(emails.map((email) => email.category))]

  return (
    <div className="showcase-root relative min-h-screen overflow-x-hidden">
      <SiteBackground />

      <div className="relative z-10 flex min-h-screen flex-col">
        <ShowcaseHeader />

        <main className="flex-1">
          <ShowcaseHero emails={emails} />

          <section
            id="showcase"
            aria-label={c.nav.breadcrumb}
            className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-4 pb-8 md:px-6 md:pt-6 md:pb-12"
          >
            <ShowcaseGallery
              emails={emails}
              categories={categories}
              lang={lang}
              copy={c}
              onSelect={setSelectedEmail}
            />
          </section>
        </main>

        <ShowcaseFooter />
      </div>

      <AnimatePresence>
        {selectedEmail && (
          <EmailPreviewModal
            key={selectedEmail.slug}
            email={selectedEmail}
            onClose={closeModal}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ShowcaseApp() {
  return (
    <UniverseProvider>
      <LanguageProvider>
        <ShowcaseContent />
      </LanguageProvider>
    </UniverseProvider>
  )
}
