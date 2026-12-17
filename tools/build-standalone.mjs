import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
const builtHtml = await readFile(resolve(dist, 'index.html'), 'utf8')

const cssMatch = builtHtml.match(/<link [^>]*href="\/?(?:\.\/)?(assets\/[^"]+\.css)"[^>]*>/)
const jsMatch = builtHtml.match(/\s*<script [^>]*src="\/?(?:\.\/)?(assets\/[^"]+\.js)"[^>]*><\/script>/)

if (!cssMatch || !jsMatch) {
  throw new Error('Could not locate the Vite CSS/JS bundles in dist/index.html')
}

const css = await readFile(resolve(dist, cssMatch[1]), 'utf8')
const bundledJs = await readFile(resolve(dist, jsMatch[1]), 'utf8')
const js = bundledJs
  .replaceAll('/assets/', './public/assets/')
  .replaceAll('</script>', '<\\/script>')

// Keep the site's metadata and omit the file:// redirect back to this page.
const standalone = builtHtml
  .replace(/\s*<script id="file-redirect">[\s\S]*?<\/script>/, '')
  .replace(cssMatch[0], () => `<style>${css}</style>`)
  .replace(jsMatch[0], '')
  .replace('</body>', () => `  <script>${js}</script>\n  </body>`)

await writeFile(resolve(root, 'mainframe-standalone.html'), standalone)
console.log('Generated mainframe-standalone.html for direct file:// viewing')
