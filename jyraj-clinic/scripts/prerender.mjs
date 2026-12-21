// Pre-renders every route to static HTML (real content + page-specific SEO tags), then writes sitemap.xml and robots.txt.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')
const entry = fs.readdirSync(ssrDir).find((f) => /^entry-server.*\.(js|mjs)$/.test(f))
const { render } = await import(pathToFileURL(path.join(ssrDir, entry)).href)
const assets = path.join(ssrDir, 'assets')
const seoFile = fs.readdirSync(assets).find((f) => /^seo.*\.(js|mjs)$/.test(f))
const seo = await import(pathToFileURL(path.join(assets, seoFile)).href)
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const routes = seo.allRoutes()
for (const route of routes) {
  const m = seo.getSeo(route)
  let html = await render(route)
  let out = template
    .replace(/<title>.*?<\/title>/s, `<title>${esc(m.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(m.description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${m.canonical}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(m.title)}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(m.description)}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${m.canonical}" />`)
    .replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${m.image}" />`)
    .replace(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${m.type}" />`)
    .replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(m.title)}" />`)
    .replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(m.description)}" />`)
    .replace(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${m.image}" />`)
    .replace('<!--head-extra-->', m.jsonld ? `<script type="application/ld+json" id="ld-json">${JSON.stringify(m.jsonld).replace(/</g, '\\u003c')}</script>` : '')
    .replace('<!--app-html-->', html)
  const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, out)
}

const today = new Date().toISOString().slice(0, 10)
const prio = (r) => (r === '/' ? '1.0' : r.startsWith('/speciality') || r.startsWith('/doctor') || r === '/contact' ? '0.8' : '0.6')
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${seo.SITE}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod><priority>${prio(r)}</priority></url>`).join('\n')}\n</urlset>\n`)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${seo.SITE}/sitemap.xml\n`)
fs.rmSync(ssrDir, { recursive: true, force: true })
console.log(`Pre-rendered ${routes.length} pages, sitemap.xml and robots.txt`)
