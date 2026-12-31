import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = join(process.cwd(), 'dist')
const assets = readdirSync(join(dist, 'assets')).map((name) => `./assets/${name}`)
const swPath = join(dist, 'sw.js')
const sw = readFileSync(swPath, 'utf8')
const shell = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  ...assets,
]
const next = sw.replace(/const SHELL = \[[\s\S]*?\]/, `const SHELL = ${JSON.stringify(shell, null, 2)}`)
writeFileSync(swPath, next)
writeFileSync(join(dist, '404.html'), readFileSync(join(dist, 'index.html')))
writeFileSync(join(dist, '.nojekyll'), '')
