import { spawn } from 'node:child_process'
import { createCipheriv, randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

/**
 * Generates the encrypted, image-only showcase payload from the original email HTML files.
 * The HTML sources stay outside this repository; only AES-GCM encrypted .bin files are committed.
 *
 * Usage:
 *   node scripts/generate-showcase-assets.mjs
 *   SHOWCASE_SOURCE_ROOT="/path/to/CodeCrew Simon" node scripts/generate-showcase-assets.mjs
 *
 * Template metadata is read from scripts/showcase-sources.local.json (gitignored).
 * The AES-256 key is read from SHOWCASE_PAYLOAD_KEY or .env.local (gitignored).
 * If neither exists, a new key is generated and stored in .env.local.
 */

const ROOT = process.cwd()
const SOURCE_ROOT = process.env.SHOWCASE_SOURCE_ROOT ?? '/Volumes/SSK Drive/CodeCrew Simon'
const PUBLIC_SHOWCASE_DIR = path.join(ROOT, 'public/showcase')
const PAYLOAD_DIR = path.join(PUBLIC_SHOWCASE_DIR, 'payload')
const ENV_LOCAL_PATH = path.join(ROOT, '.env.local')

const SOURCES_FILE =
  process.env.SHOWCASE_SOURCES_FILE ?? path.join(ROOT, 'scripts/showcase-sources.local.json')

async function loadSources() {
  if (!existsSync(SOURCES_FILE)) {
    throw new Error(
      `Sources file not found: ${SOURCES_FILE}. Create it locally (it is gitignored) with the template metadata.`,
    )
  }

  const sources = JSON.parse(await readFile(SOURCES_FILE, 'utf8'))
  if (!Array.isArray(sources) || sources.length === 0) {
    throw new Error('Sources file must contain a non-empty JSON array.')
  }
  return sources
}

const VIEWPORTS = {
  desktop: { width: 800, height: 1000, mobile: false, thumbHeight: 600 },
  mobile: { width: 390, height: 844, mobile: true, thumbHeight: 760 },
}

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean)

const CHROME_FLAGS = [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  '--mute-audio',
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function withTimeout(promise, ms, label) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Timed out after ${ms}ms: ${label}`)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

function parseEnvFile(contents) {
  const values = {}
  for (const line of contents.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const separator = trimmed.indexOf('=')
    if (separator === -1) continue
    const key = trimmed.slice(0, separator).trim()
    let value = trimmed.slice(separator + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    values[key] = value
  }
  return values
}

async function loadOrCreateKey() {
  let encoded = process.env.SHOWCASE_PAYLOAD_KEY

  if (!encoded && existsSync(ENV_LOCAL_PATH)) {
    const env = parseEnvFile(await readFile(ENV_LOCAL_PATH, 'utf8'))
    encoded = env.SHOWCASE_PAYLOAD_KEY
  }

  if (!encoded) {
    encoded = randomBytes(32).toString('base64url')
    const existing = existsSync(ENV_LOCAL_PATH)
      ? await readFile(ENV_LOCAL_PATH, 'utf8')
      : ''
    const separator = existing && !existing.endsWith('\n') ? '\n' : ''
    await writeFile(
      ENV_LOCAL_PATH,
      `${existing}${separator}SHOWCASE_PAYLOAD_KEY=${encoded}\n`,
      { mode: 0o600 },
    )
    console.log('✓ Generated SHOWCASE_PAYLOAD_KEY in .env.local (gitignored)')
  }

  const key = Buffer.from(encoded, 'base64url')
  if (key.length !== 32) {
    throw new Error('SHOWCASE_PAYLOAD_KEY must be a 32-byte key encoded as base64url.')
  }
  return key
}

function encryptBuffer(key, plainBuffer) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(plainBuffer), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, encrypted, tag])
}

async function writeEncryptedAsset(key, buffer) {
  const id = randomBytes(12).toString('hex')
  await writeFile(path.join(PAYLOAD_DIR, `${id}.bin`), encryptBuffer(key, buffer))
  return id
}

function findChrome() {
  const chromePath = CHROME_CANDIDATES.find((candidate) => existsSync(candidate))
  if (!chromePath) {
    throw new Error('Chrome was not found. Set CHROME_PATH to run the asset generator.')
  }
  return chromePath
}

class CdpClient {
  constructor(url) {
    this.url = url
    this.nextId = 1
    this.pending = new Map()
    this.listeners = new Map()
    this.socket = null
  }

  async connect() {
    if (typeof WebSocket === 'undefined') {
      throw new Error('This script needs Node.js 22+ (built-in WebSocket client).')
    }

    this.socket = new WebSocket(this.url)
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true })
      this.socket.addEventListener('error', reject, { once: true })
    })

    this.socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data)
      if (message.id) {
        const entry = this.pending.get(message.id)
        if (!entry) return
        this.pending.delete(message.id)
        if (message.error) entry.reject(new Error(JSON.stringify(message.error)))
        else entry.resolve(message.result)
        return
      }
      const handlers = this.listeners.get(message.method) ?? []
      handlers.forEach((handler) => handler(message.params))
    })
  }

  send(method, params = {}) {
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }

  once(method) {
    return new Promise((resolve) => {
      const handler = (params) => {
        this.listeners.set(
          method,
          (this.listeners.get(method) ?? []).filter((item) => item !== handler),
        )
        resolve(params)
      }
      this.listeners.set(method, [...(this.listeners.get(method) ?? []), handler])
    })
  }

  close() {
    this.socket?.close()
  }
}

async function launchChrome(chromePath) {
  const userDataDir = await mkdtemp(path.join(tmpdir(), 'showcase-chrome-'))
  const child = spawn(
    chromePath,
    [
      ...CHROME_FLAGS,
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  )

  let port = null
  for (let attempt = 0; attempt < 150; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error(`Chrome exited before DevTools was ready (code ${child.exitCode}).`)
    }
    const portFile = path.join(userDataDir, 'DevToolsActivePort')
    if (existsSync(portFile)) {
      const contents = await readFile(portFile, 'utf8').catch(() => '')
      const candidate = contents.split('\n')[0]?.trim()
      if (candidate && /^\d+$/.test(candidate)) {
        port = Number(candidate)
        break
      }
    }
    await sleep(100)
  }

  if (!port) {
    child.kill('SIGTERM')
    throw new Error('Timed out waiting for Chrome DevTools port.')
  }

  return { child, userDataDir, port }
}

async function connectToPage(port) {
  const response = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })
  if (!response.ok) {
    throw new Error(`Could not create a Chrome page target (HTTP ${response.status}).`)
  }
  const target = await response.json()
  const client = new CdpClient(target.webSocketDebuggerUrl)
  await client.connect()
  await client.send('Page.enable')
  await client.send('Runtime.enable')
  return client
}

async function evaluate(client, expression, awaitPromise = false) {
  const result = await client.send('Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
  })
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text)
  }
  return result.result.value
}

async function navigate(client, url) {
  const loaded = client.once('Page.loadEventFired')
  await client.send('Page.navigate', { url })
  await Promise.race([loaded, sleep(15000)])
}

async function waitForRender(client) {
  const startedAt = Date.now()

  while (Date.now() - startedAt < 20000) {
    const state = await evaluate(
      client,
      `(() => {
        const images = [...document.images]
        return {
          readyState: document.readyState,
          pendingImages: images.filter((image) => !image.complete).length,
        }
      })()`,
    )

    if (state.readyState === 'complete' && state.pendingImages === 0) break
    await sleep(250)
  }

  await evaluate(
    client,
    `document.fonts && document.fonts.ready
      ? Promise.race([
          document.fonts.ready.then(() => true),
          new Promise((resolve) => setTimeout(() => resolve(true), 4000)),
        ])
      : true`,
    true,
  )

  // Replace the only visible build token with a real year before capturing.
  await evaluate(
    client,
    `(() => {
      const year = String(new Date().getFullYear())
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      const nodes = []
      while (walker.nextNode()) nodes.push(walker.currentNode)
      for (const node of nodes) {
        if (node.nodeValue && node.nodeValue.includes('{%')) {
          node.nodeValue = node.nodeValue.replace(/\\{%\\s*current_year\\s*%\\}/g, year)
        }
      }
      return true
    })()`,
    true,
  )
  await sleep(600)
}

async function measureDocument(client) {
  return evaluate(
    client,
    `(() => {
      const html = document.documentElement
      const body = document.body
      return {
        height: Math.ceil(Math.max(
          html.scrollHeight,
          html.offsetHeight,
          body.scrollHeight,
          body.offsetHeight,
          body.getBoundingClientRect().height,
        )),
        scrollWidth: Math.max(html.scrollWidth, body.scrollWidth),
      }
    })()`,
  )
}

async function captureMode({ client, slug, sourceUrl, mode }) {
  const viewport = VIEWPORTS[mode]

  await client.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.mobile,
  })
  await client.send('Emulation.setTouchEmulationEnabled', { enabled: viewport.mobile })

  await navigate(client, sourceUrl)
  await waitForRender(client)

  const dimensions = await measureDocument(client)
  if (dimensions.height < 100) {
    throw new Error(`Unexpected screenshot height for ${slug} (${mode}): ${dimensions.height}px`)
  }
  if (dimensions.height > 16000) {
    throw new Error(
      `Screenshot too tall for a single WebP (${slug} ${mode}: ${dimensions.height}px). Split the preview before continuing.`,
    )
  }
  if (dimensions.scrollWidth > viewport.width + 2) {
    console.warn(
      `  ! ${slug} (${mode}) has horizontal overflow: content ${dimensions.scrollWidth}px vs viewport ${viewport.width}px`,
    )
  }

  const capture = await withTimeout(
    client.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: {
        x: 0,
        y: 0,
        width: viewport.width,
        height: dimensions.height,
        scale: 1,
      },
    }),
    60000,
    `screenshot ${slug} (${mode})`,
  )
  const png = Buffer.from(capture.data, 'base64')

  const previewBuffer = await sharp(png)
    .webp({ quality: 74, effort: 5, smartSubsample: true })
    .toBuffer()

  const thumbHeight = Math.min(viewport.thumbHeight, dimensions.height)
  const thumbBuffer = await sharp(png)
    .extract({ left: 0, top: 0, width: viewport.width, height: thumbHeight })
    .resize(viewport.width, viewport.thumbHeight, { fit: 'cover', position: 'top' })
    .webp({ quality: 72, effort: 5, smartSubsample: true })
    .toBuffer()

  return {
    width: viewport.width,
    height: dimensions.height,
    thumbWidth: viewport.width,
    thumbHeight: viewport.thumbHeight,
    previewBuffer,
    thumbBuffer,
  }
}

async function prepareSourceUrl(source, outputDir) {
  let html = await readFile(source.filePath, 'utf8')
  const year = String(new Date().getFullYear())

  html = html
    .replace(/\{%\s*current_year\s*%\}/gi, year)
    .replace(/\*\|CURRENT_YEAR\|\*/gi, year)

  if (Array.isArray(source.localAssetDirs) && source.localAssetDirs.length > 0) {
    const urls = [...new Set(html.match(/https?:\/\/[^"'\s)]+/g) ?? [])]

    for (const url of urls) {
      const fileName = decodeURIComponent(path.basename(url.split('?')[0]))

      for (const dir of source.localAssetDirs) {
        const candidate = path.join(dir, fileName)
        if (existsSync(candidate)) {
          html = html.split(url).join(pathToFileURL(candidate).href)
          break
        }
      }
    }
  }

  const localFile = path.join(outputDir, `${source.slug}.html`)
  await writeFile(localFile, html)
  return pathToFileURL(localFile).href
}

async function main() {
  const sources = await loadSources()
  const sourceFiles = sources.map((source) => {
    const filePath = path.isAbsolute(source.source)
      ? source.source
      : path.join(SOURCE_ROOT, source.source)
    if (!existsSync(filePath)) {
      throw new Error(`Source email not found for ${source.slug}: ${filePath}`)
    }
    return { ...source, filePath }
  })

  const key = await loadOrCreateKey()
  const chromePath = findChrome()
  const { child, userDataDir, port } = await launchChrome(chromePath)
  let client = null

  try {
    await rm(PUBLIC_SHOWCASE_DIR, { recursive: true, force: true })
    await mkdir(PAYLOAD_DIR, { recursive: true })
    const localSourcesDir = path.join(userDataDir, 'local-sources')
    await mkdir(localSourcesDir, { recursive: true })

    client = await connectToPage(port)
    const emails = []

    for (const source of sourceFiles) {
      const sourceUrl = await prepareSourceUrl(source, localSourcesDir)
      const desktop = await captureMode({ client, slug: source.slug, sourceUrl, mode: 'desktop' })
      const mobile = await captureMode({ client, slug: source.slug, sourceUrl, mode: 'mobile' })

      const [previewDesktopId, previewMobileId, thumbDesktopId, thumbMobileId] = await Promise.all([
        writeEncryptedAsset(key, desktop.previewBuffer),
        writeEncryptedAsset(key, mobile.previewBuffer),
        writeEncryptedAsset(key, desktop.thumbBuffer),
        writeEncryptedAsset(key, mobile.thumbBuffer),
      ])

      emails.push({
        slug: source.slug,
        client: source.client,
        title: source.title,
        date: source.date,
        dateLabel: source.dateLabel,
        category: source.category,
        description: source.description,
        thumbnail: {
          id: thumbDesktopId,
          width: desktop.thumbWidth,
          height: desktop.thumbHeight,
        },
        mobileThumbnail: {
          id: thumbMobileId,
          width: mobile.thumbWidth,
          height: mobile.thumbHeight,
        },
        previews: {
          desktop: { id: previewDesktopId, width: desktop.width, height: desktop.height },
          mobile: { id: previewMobileId, width: mobile.width, height: mobile.height },
        },
      })

      console.log(
        `✓ ${source.slug} — desktop ${desktop.width}×${desktop.height}, mobile ${mobile.width}×${mobile.height}`,
      )
    }

    const manifest = { version: 1, emails }
    await writeFile(
      path.join(PAYLOAD_DIR, 'manifest.bin'),
      encryptBuffer(key, Buffer.from(JSON.stringify(manifest), 'utf8')),
    )

    console.log(`✓ encrypted payload: ${emails.length * 4 + 1} files in public/showcase/payload`)
  } finally {
    client?.close()
    child.kill('SIGTERM')
    await sleep(300)
    await rm(userDataDir, { recursive: true, force: true })
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
