// Vite copies public/ unchanged. Give each deployed game module its own
// content URL, including transitive imports, so an update cannot mix cached
// modules from two releases. The standalone development server needs no build.
import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export async function versionGameAssets(dir) {
  const index = join(dir, 'index.html')
  const files = (await readdir(dir)).filter(name => /^[\w.-]+\.(js|css)$/.test(name)).sort()
  const versions = new Map(await Promise.all(files.map(async name => {
    const bytes = await readFile(join(dir, name))
    const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
    return [name, name + '?v=' + digest]
  })))
  const imports = {}
  for (const [name, url] of versions) {
    if (name.endsWith('.js')) imports['./' + name] = './' + url
  }
  const html = (await readFile(index, 'utf8'))
    .replace(/(href|src)="([\w.-]+\.(?:js|css))"/g, (tag, attr, name) =>
      versions.has(name) ? `${attr}="${versions.get(name)}"` : tag)
    .replace('</head>', `<script type="importmap">${JSON.stringify({ imports })}</script>\n</head>`)
  await writeFile(index, html)
}
