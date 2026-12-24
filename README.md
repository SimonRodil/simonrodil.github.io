# Simón Rodil — Portfolio CV

Bilingual (EN/ES) portfolio CV built with React, Vite, Tailwind CSS, and Framer Motion. Deployed on GitHub Pages.

**Live site:** [simonrodil.github.io](https://simonrodil.github.io/)

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy

Push to `v2`. GitHub Actions builds and deploys to `main` automatically.

## Update content

Edit `src/data/resume.en.js` and `src/data/resume.es.js`.

### CV download (hidden for now)

The CV download buttons are hidden via `SHOW_CV_DOWNLOAD = false` in `src/config/features.js`, and the PDFs are kept locally in `resumes.local/` (gitignored, not deployed) so they are not served from the website.

To re-enable them: copy `resumes.local/resume-en.pdf` and `resumes.local/resume-es.pdf` back into `public/` and set `SHOW_CV_DOWNLOAD = true`.

The WhatsApp contact card and phone number were also removed from the resume data; the footer now shows LinkedIn and email only.

## Email templates showcase (`#k` access)

The hardened showcase lives at `/showcase-email-templates/` and is **only unlocked with the key in the URL fragment**:

```text
/showcase-email-templates/#k=<SHOWCASE_PAYLOAD_KEY>
```

- The fragment (`#k=...`) is read only in the browser and is never sent to the server or logs. Do not move the key to `?k=...`.
- Without the fragment, or with an invalid key, the page renders a generic `404 Not Found`.
- The key is stored locally in `.env.local` as `SHOWCASE_PAYLOAD_KEY` (gitignored). Losing it requires regenerating the encrypted payload, which changes the share link.
- The local share link and access notes are kept in `showcase-access.local.md` (gitignored).
- The payload in `public/showcase/payload/*.bin` (encrypted manifest + WebP previews and thumbnails) is AES-256-GCM encrypted. Only encrypted `.bin` files are committed.
- Template metadata and source paths live in `scripts/showcase-sources.local.json` (gitignored). Regenerate the encrypted assets locally with `node scripts/generate-showcase-assets.mjs`; use `SHOWCASE_SOURCE_ROOT` if the workspace path differs.
- Right-click (`contextmenu`) is always blocked on the showcase, in both development and production. The rest of the interaction guard (copy/cut/drag, shortcuts, blur, frame-busting) is enabled in production via `.env.production` (`VITE_ENABLE_PREVIEW_GUARD=true`) and disabled in development. To debug a production build without the extra guard: `VITE_ENABLE_PREVIEW_GUARD=false npm run build`.
- Server/edge headers (`X-Robots-Tag`, `X-Frame-Options`, CSP, `Cache-Control`, `Referrer-Policy`) and the `404` for preview-bot user agents are applied by the Vite hardening plugin in dev/preview and documented in `public/_headers` for edge hosts that support it. GitHub Pages itself does not apply custom response headers.
