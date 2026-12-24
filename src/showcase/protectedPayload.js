const PAYLOAD_BASE = `${import.meta.env.BASE_URL}showcase/payload/`

let decryptionKey = null
const assetUrlCache = new Map()

function decodeBase64Url(value) {
  try {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
    const binary = atob(padded)
    return Uint8Array.from(binary, (character) => character.charCodeAt(0))
  } catch {
    return null
  }
}

function readKeyFromFragment() {
  if (typeof window === 'undefined') return null

  const hash = window.location.hash.replace(/^#/, '')
  if (!hash) return null

  let encoded = hash
  if (hash.includes('=')) {
    encoded = new URLSearchParams(hash).get('k') ?? ''
  }

  if (!/^[A-Za-z0-9_-]{43}$/.test(encoded)) return null

  const bytes = decodeBase64Url(encoded)
  return bytes?.length === 32 ? bytes : null
}

async function decryptBytes(key, data) {
  if (!(data instanceof Uint8Array) || data.byteLength < 28) {
    throw new Error('Invalid encrypted payload')
  }

  const iv = data.slice(0, 12)
  const ciphertext = data.slice(12)
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  return new Uint8Array(plain)
}

async function fetchEncrypted(fileName) {
  const response = await fetch(`${PAYLOAD_BASE}${fileName}`, {
    cache: 'no-store',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  })

  if (!response.ok) throw new Error('Payload unavailable')
  return new Uint8Array(await response.arrayBuffer())
}

export async function unlockShowcase() {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('WebCrypto unavailable')
  }

  const rawKey = readKeyFromFragment()
  if (!rawKey) throw new Error('Missing key')

  const key = await crypto.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, [
    'decrypt',
  ])

  const encryptedManifest = await fetchEncrypted('manifest.bin')
  const plainManifest = await decryptBytes(key, encryptedManifest)
  const manifest = JSON.parse(new TextDecoder().decode(plainManifest))

  if (
    !manifest ||
    manifest.version !== 1 ||
    !Array.isArray(manifest.emails) ||
    manifest.emails.length === 0
  ) {
    throw new Error('Invalid manifest')
  }

  decryptionKey = key
  return manifest
}

export function loadAssetUrl(asset) {
  if (!decryptionKey) return Promise.reject(new Error('Showcase locked'))

  const id = asset?.id
  if (typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id)) {
    return Promise.reject(new Error('Invalid asset'))
  }

  if (!assetUrlCache.has(id)) {
    const promise = (async () => {
      const encrypted = await fetchEncrypted(`${id}.bin`)
      const plain = await decryptBytes(decryptionKey, encrypted)
      return URL.createObjectURL(new Blob([plain], { type: 'image/webp' }))
    })()

    assetUrlCache.set(id, promise)
    promise.catch(() => assetUrlCache.delete(id))
  }

  return assetUrlCache.get(id)
}
