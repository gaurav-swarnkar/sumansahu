import type { Plugin } from 'vite'
import { PROFILES, SHARE_IMAGE, SITE_NAME, SITE_URL, notFound, pages, type PageMeta } from '../src/data/seo'

/*
 * Writes one HTML file per address, so that search engines and link previews get the
 * right title, description and text without running the app:
 *   index.html, pages/about.html, pages/project/….html, pages/blog.html, pages/404.html
 * The server picks the file (public/.htaccess); blog.php fills in pages/blog.html.
 * Everything comes from src/data/seo.ts. A build for another address (the preview) is
 * marked noindex.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const json = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

const person = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#suman`,
  name: SITE_NAME,
  jobTitle: 'Product Designer',
  url: `${SITE_URL}/`,
  sameAs: Object.values(PROFILES),
}

function structuredData(path: string, meta: PageMeta) {
  const url = SITE_URL + path
  if (path === '/') return [{ '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: SITE_NAME, url, publisher: { '@id': person['@id'] } }, person]
  if (path === '/about') return [{ '@type': 'ProfilePage', url, name: meta.title, mainEntity: person }]
  if (path.startsWith('/project/')) {
    const crumb = (position: number, name: string, item: string) => ({ '@type': 'ListItem', position, name, item })
    return [
      { '@type': 'CreativeWork', name: meta.heading, description: meta.description, url, image: `${SITE_URL}/${SHARE_IMAGE}`, author: person },
      { '@type': 'BreadcrumbList', itemListElement: [crumb(1, 'Projects', `${SITE_URL}/projects`), crumb(2, meta.heading, url)] },
    ]
  }
  return []
}

function head(path: string, meta: PageMeta, base: string) {
  const isCopy = base !== '/'
  const image = `${SITE_URL}${base}${SHARE_IMAGE}`
  const url = SITE_URL + path
  const data = structuredData(path, meta)
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex || isCopy ? 'noindex' : 'index, follow, max-image-preview:large'}" />`,
    ...(meta.noindex ? [] : [`<link rel="canonical" href="${url}" />`]),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Suman Sahu, product designer" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(data.length ? [`<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': data })}</script>`] : []),
  ].join('\n    ')
}

function plainText(meta: PageMeta, base: string) {
  const links = Object.entries(pages).map(([to, p]) => `<li><a href="${base}${to.slice(1)}">${esc(p.heading)}</a></li>`)
  return `<noscript><main><h1>${esc(meta.heading)}</h1>${(meta.text ?? []).map((t) => `<p>${esc(t)}</p>`).join('')}</main><nav><ul>${links.join('')}</ul></nav></noscript>`
}

export default function sitePages(): Plugin {
  let base = '/'
  return {
    name: 'site-pages',
    enforce: 'post',
    configResolved(config) {
      base = config.base
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const shell = bundle['index.html']
        if (!shell || shell.type !== 'asset') return
        const html = String(shell.source)
          // tags added by the Figma site settings: every page brings its own
          .replace(/\s*<title>[\s\S]*?<\/title>/, '')
          .replace(/\s*<meta (?:name|property)="(?:description|robots|og:[^"]*|twitter:[^"]*)"[^>]*>/g, '')
        const page = (path: string, meta: PageMeta) =>
          html
            .replace('<!-- seo -->', () => `<!-- seo:start -->\n    ${head(path, meta, base)}\n    <!-- seo:end -->`)
            .replace('<!-- plain text -->', () => `<!-- text:start -->${plainText(meta, base)}<!-- text:end -->`)

        for (const [path, meta] of Object.entries(pages)) {
          if (path === '/') shell.source = page(path, meta)
          else this.emitFile({ type: 'asset', fileName: `pages${path}.html`, source: page(path, meta) })
        }
        this.emitFile({ type: 'asset', fileName: 'pages/404.html', source: page('/404', notFound) })
        // sitemap.php adds the blog articles to these
        this.emitFile({ type: 'asset', fileName: 'pages/addresses.json', source: JSON.stringify(Object.keys(pages)) })
      },
    },
  }
}
