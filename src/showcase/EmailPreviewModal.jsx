import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { useLanguage } from '../context/LanguageContext'
import { showcaseCopy } from './copy'
import { loadAssetUrl } from './protectedPayload'
import { CloseIcon, MonitorIcon, PhoneIcon } from './ShowcaseIcons'

const PREVIEW_MODES = {
  desktop: {
    frame: 'max-w-[802px] rounded-xl border border-white/10 bg-[#0d1115]',
    bar: 'h-9 justify-between border-b border-white/10 px-3.5',
  },
  mobile: {
    frame:
      'max-w-[402px] rounded-[2rem] border-[6px] border-[#15191e] bg-[#0d1115] ring-1 ring-white/15',
    bar: 'h-[22px] justify-center border-b border-white/5',
  },
}

const FOCUSABLE_SELECTOR = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

export function EmailPreviewModal({ email, onClose }) {
  const { lang } = useLanguage()
  const c = showcaseCopy[lang]

  const [mode, setMode] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
      ? 'mobile'
      : 'desktop',
  )
  const [assets, setAssets] = useState({})

  const dialogRef = useRef(null)
  const scrollRef = useRef(null)

  const activePreview = email.previews[mode]
  const currentAsset = assets[mode]
  const isLoaded = currentAsset?.status === 'ready'
  const hasError = currentAsset?.status === 'error'
  const showLoading = !currentAsset

  useEffect(() => {
    let cancelled = false

    for (const previewMode of ['desktop', 'mobile']) {
      loadAssetUrl(email.previews[previewMode])
        .then((url) => {
          if (!cancelled) {
            setAssets((current) => ({
              ...current,
              [previewMode]: { status: 'ready', url },
            }))
          }
        })
        .catch(() => {
          if (!cancelled) {
            setAssets((current) => ({
              ...current,
              [previewMode]: { status: 'error' },
            }))
          }
        })
    }

    return () => {
      cancelled = true
    }
  }, [email])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [mode])

  useEffect(() => {
    const root = document.getElementById('root')
    const wasInert = root?.hasAttribute('inert') ?? false
    const previousOverflow = document.body.style.overflow
    const previousActive = document.activeElement

    document.body.style.overflow = 'hidden'
    root?.setAttribute('inert', '')

    const focusFrame = window.requestAnimationFrame(() => {
      dialogRef.current?.focus({ preventScroll: true })
    })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') return

      const dialog = dialogRef.current
      if (!dialog) return

      const focusable = Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (element) => element.getClientRects().length > 0,
      )

      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!dialog.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
        return
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.cancelAnimationFrame(focusFrame)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (root && !wasInert) root.removeAttribute('inert')
      if (previousActive instanceof HTMLElement && previousActive.isConnected) {
        previousActive.focus({ preventScroll: true })
      }
    }
  }, [onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <motion.div
      className="showcase-surface fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-0 backdrop-blur-md sm:p-4 md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="email-preview-title"
        tabIndex={-1}
        className="relative flex h-[100dvh] w-full max-w-[1180px] flex-col overflow-hidden border border-[var(--color-border)] bg-[var(--color-bg-elevated)] shadow-2xl outline-none sm:h-[min(92dvh,900px)] sm:rounded-2xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 flex-col gap-3 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-6 md:px-6 md:py-4">
          <div className="flex min-w-0 items-start justify-between gap-3 md:items-center">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--color-muted)] md:text-xs">
                <span className="text-[var(--color-accent)]">{email.client}</span>
                <span className="hidden text-[var(--color-border)] sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="hidden truncate sm:inline">{c.categories[email.category]}</span>
              </p>
              <h2
                id="email-preview-title"
                className="mt-1 truncate text-base font-semibold tracking-tight text-[var(--color-text)] md:text-lg"
              >
                {email.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={c.modal.close}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] md:hidden"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 md:justify-end">
            <div
              role="group"
              aria-label={c.modal.viewMode}
              className="inline-flex rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-1"
            >
              <button
                type="button"
                onClick={() => setMode('desktop')}
                aria-pressed={mode === 'desktop'}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${
                  mode === 'desktop'
                    ? 'bg-[var(--color-accent)] text-[var(--color-bg)] shadow-sm'
                    : 'text-[var(--color-muted)]'
                }`}
              >
                <MonitorIcon className="h-3.5 w-3.5" />
                <span>{c.modal.desktop}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('mobile')}
                aria-pressed={mode === 'mobile'}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${
                  mode === 'mobile'
                    ? 'bg-[var(--color-accent)] text-[var(--color-bg)] shadow-sm'
                    : 'text-[var(--color-muted)]'
                }`}
              >
                <PhoneIcon className="h-3.5 w-3.5" />
                <span>{c.modal.mobile}</span>
              </button>
            </div>

            <span className="hidden items-center gap-1.5 text-[11px] text-[var(--color-muted)] xl:inline-flex">
              <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
              {c.modal.hint}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label={c.modal.close}
              className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] md:inline-flex"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className="showcase-stage relative min-h-0 flex-1 overflow-hidden p-3 sm:p-5 md:p-7"
          aria-busy={showLoading}
        >
          <div className="relative flex h-full w-full items-center justify-center">
            {!hasError && (
              <div
                key={mode}
                className={`relative flex h-full w-full flex-col overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ${PREVIEW_MODES[mode].frame}`}
              >
                <div
                  className={`flex shrink-0 items-center bg-[#0d1115] ${PREVIEW_MODES[mode].bar}`}
                  aria-hidden="true"
                >
                  {mode === 'desktop' ? (
                    <>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-white/15" />
                        <span className="h-2 w-2 rounded-full bg-white/15" />
                        <span className="h-2 w-2 rounded-full bg-white/15" />
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white/40">
                        <MonitorIcon className="h-3 w-3" />
                        {c.modal.desktopPreview}
                      </span>
                      <span className="w-8" />
                    </>
                  ) : (
                    <span className="h-1.5 w-14 rounded-full bg-white/20" />
                  )}
                </div>

                <div
                  ref={scrollRef}
                  role="region"
                  aria-label={c.modal.imageAlt(email.client, email.title, c.modal[mode])}
                  tabIndex={0}
                  className="showcase-preview-scroll relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent)]"
                >
                  {isLoaded && (
                    <img
                      key={mode}
                      src={currentAsset.url}
                      width={activePreview.width}
                      height={activePreview.height}
                      alt={c.modal.imageAlt(email.client, email.title, c.modal[mode])}
                      draggable={false}
                      decoding="async"
                      onError={() =>
                        setAssets((current) => ({
                          ...current,
                          [mode]: { status: 'error' },
                        }))
                      }
                      className="showcase-no-callout block h-auto w-full select-none"
                    />
                  )}
                </div>
              </div>
            )}

            {showLoading && (
              <div
                className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#070b0e]/85 backdrop-blur-sm"
                role="status"
                aria-live="polite"
              >
                <span
                  className="h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium tracking-wide text-[var(--color-muted)]">
                  {c.modal.loading}
                </span>
              </div>
            )}

            {hasError && (
              <div className="flex max-w-sm flex-col items-center gap-3 px-6 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-lg font-semibold text-[var(--color-accent)]">
                  !
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    {c.modal.errorTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                    {c.modal.errorMessage}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
