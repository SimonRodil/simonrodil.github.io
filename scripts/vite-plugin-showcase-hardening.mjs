const SHOWCASE_PATH_RE = /^\/showcase-email-templates(?:\/(?:index\.html)?)?$/
const PAYLOAD_PATH_PREFIX = '/showcase/payload/'

const PREVIEW_BOT_RE =
  /(bot|crawler|spider|slurp|preview|embed|facebookexternalhit|whatsapp|telegram|discord|slack|twitterbot|linkedinbot|pinterest|skype|reddit|applebot|googlebot|bingbot|yandex|duckduckbot|baiduspider|embedly|quora link preview|outbrain|vkshare|w3c_validator)/i

const PROD_CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' blob: data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ')

const PROD_META_CSP = PROD_CSP.replace("; frame-ancestors 'none'", '')

const DEV_CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' blob: data:",
  "connect-src 'self' ws: wss:",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ')

const COMMON_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
  'X-Frame-Options': 'DENY',
  'Cache-Control': 'no-store, no-cache, must-revalidate, private, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
}

function applyHeaders(res, csp) {
  for (const [name, value] of Object.entries(COMMON_HEADERS)) {
    res.setHeader(name, value)
  }
  res.setHeader('Content-Security-Policy', csp)
}

function createHardeningMiddleware({ dev }) {
  const csp = dev ? DEV_CSP : PROD_CSP

  return (req, res, next) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    } catch {
      return next()
    }

    const isShowcaseDocument = SHOWCASE_PATH_RE.test(pathname)
    const isPayload = pathname.startsWith(PAYLOAD_PATH_PREFIX)
    if (!isShowcaseDocument && !isPayload) return next()

    applyHeaders(res, csp)

    // Re-apply at write time so static servers cannot overwrite the headers.
    const originalWriteHead = res.writeHead.bind(res)
    res.writeHead = (...args) => {
      applyHeaders(res, csp)
      return originalWriteHead(...args)
    }

    if (isShowcaseDocument) {
      const userAgent = String(req.headers['user-agent'] ?? '')
      if (PREVIEW_BOT_RE.test(userAgent)) {
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end('Not Found')
        return
      }
    }

    next()
  }
}

export function showcaseHardeningPlugin() {
  return [
    {
      name: 'showcase-hardening-meta',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          const filename = String(ctx.filename ?? '').replace(/\\/g, '/')
          if (!filename.endsWith('showcase-email-templates/index.html')) return html

          const meta = `<meta http-equiv="Content-Security-Policy" content="${PROD_META_CSP}" />`
          return html.replace('</head>', `    ${meta}\n  </head>`)
        },
      },
    },
    {
      name: 'showcase-hardening-server',
      configureServer(server) {
        server.middlewares.use(createHardeningMiddleware({ dev: true }))
      },
      configurePreviewServer(server) {
        server.middlewares.use(createHardeningMiddleware({ dev: false }))
      },
    },
  ]
}
