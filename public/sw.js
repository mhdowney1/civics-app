// Bump VERSION to drop every cache from older versions on activate.
const VERSION = 'v2'
const STATIC_CACHE = `civics-static-${VERSION}`
const RUNTIME_CACHE = `civics-runtime-${VERSION}`
// The offline study page and every file it needs, rebuilt as a whole.
const OFFLINE_CACHE = `civics-offline-${VERSION}`

const OFFLINE_URL = '/offline'
const PRECACHE_URLS = ['/data/questions.json', '/manifest.webmanifest']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE)
      await Promise.all(PRECACHE_URLS.map((u) => cache.add(u).catch(() => {})))
      await cacheOfflinePage().catch(() => {})
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC_CACHE, RUNTIME_CACHE, OFFLINE_CACHE]
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  )
})

// The page asks for a fresh copy once per visit, so the offline page keeps up
// with new deploys, the chosen language and the signed-in account.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'refresh-offline') {
    event.waitUntil(cacheOfflinePage().catch(() => {}))
  }
})

// Downloads /offline and the scripts, styles and fonts it references. The old
// copy is replaced only once every file has arrived, so a download cut short
// never leaves a broken offline page behind.
async function cacheOfflinePage() {
  const res = await fetch(OFFLINE_URL, { credentials: 'same-origin', cache: 'no-store' })
  if (!res.ok || res.redirected) throw new Error(`offline page: HTTP ${res.status}`)
  const html = await res.clone().text()

  const assets = new Set(staticUrls(html))
  for (const url of [...assets]) {
    if (!url.split('?')[0].endsWith('.css')) continue
    const css = await fetchAsset(url)
    if (css) for (const u of staticUrls(await css.clone().text())) assets.add(u)
  }

  const responses = new Map()
  for (const url of assets) {
    const r = await fetchAsset(url)
    if (!r) throw new Error(`offline asset failed: ${url}`)
    responses.set(url, r)
  }

  const cache = await caches.open(OFFLINE_CACHE)
  const stale = await cache.keys()
  await cache.put(OFFLINE_URL, res)
  for (const [url, r] of responses) await cache.put(url, r)
  const fresh = new Set([OFFLINE_URL, ...assets].map((u) => new URL(u, self.location.origin).href))
  await Promise.all(stale.filter((req) => !fresh.has(req.url)).map((req) => cache.delete(req)))
}

// Same-origin /_next/static/ URLs in HTML, the inline React payload (where
// quotes are escaped) or CSS url(...) values.
function staticUrls(text) {
  const out = new Set()
  for (const m of text.matchAll(/\/_next\/static\/[^"'\s)\\<>]+/g)) {
    out.add(m[0].replace(/&amp;/g, '&'))
  }
  return out
}

async function fetchAsset(url) {
  const cached = await caches.match(url)
  if (cached) return cached
  try {
    const r = await fetch(url)
    return r.ok ? r : null
  } catch {
    return null
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (url.pathname.startsWith('/api/')) return
  if (url.pathname.startsWith('/_next/data/')) return

  if (PRECACHE_URLS.includes(url.pathname)) {
    event.respondWith(cacheFirst(req, STATIC_CACHE))
    return
  }

  if (req.mode === 'navigate') {
    event.respondWith(navigate(req, url))
    return
  }

  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(cacheFirst(req, RUNTIME_CACHE))
  }
})

async function cacheFirst(req, cacheName) {
  const cached = await caches.match(req)
  if (cached) return cached
  const res = await fetch(req)
  if (res && res.ok) {
    const cache = await caches.open(cacheName)
    cache.put(req, res.clone())
  }
  return res
}

// Pages always come from the network. Without one, every page leads to the
// offline study page.
async function navigate(req, url) {
  try {
    return await fetch(req)
  } catch {
    const offline = await caches.match(OFFLINE_URL, { cacheName: OFFLINE_CACHE })
    if (offline) {
      if (url.pathname === OFFLINE_URL) return offline
      return Response.redirect(new URL(OFFLINE_URL, self.location.origin).href, 302)
    }
    return fallbackPage()
  }
}

// Only seen if the offline page could not be downloaded yet.
function fallbackPage() {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#F3EDE1"><title>Offline · Civics Study</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
background:#F3EDE1;color:#16233F;font:16px/1.5 ui-sans-serif,system-ui,-apple-system,sans-serif;
padding:calc(24px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom))}
main{max-width:360px;text-align:center}
.mark{font:600 20px Georgia,serif;margin-bottom:32px}.mark span{color:#B23B3B}
img{width:72px;height:72px;border-radius:18px;margin-bottom:20px}
h1{font:600 28px/1.2 Georgia,serif;margin:0 0 8px}
p{color:#4B5468;margin:0 0 24px}
button{font:600 16px ui-sans-serif,system-ui,sans-serif;background:#16233F;color:#FBF8F2;
border:0;border-radius:14px;padding:14px 24px;width:100%;cursor:pointer}
</style></head><body><main>
<img src="/icons/icon-192.png" alt="">
<div class="mark">Civics Study<span>.</span></div>
<h1>You're offline</h1>
<p>Connect to the internet once to set up offline study. After that, you can practice all 128 questions anywhere.</p>
<button onclick="location.reload()">Try again</button>
</main><script>addEventListener('online',()=>location.reload())</script></body></html>`,
    { headers: { 'content-type': 'text/html; charset=utf-8' }, status: 503 },
  )
}
