import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extname, resolve } from 'node:path'
import { execFile } from 'node:child_process'

const root = fileURLToPath(new URL('./dist/', import.meta.url))
if (!existsSync(root + 'index.html'))
  throw Error('Missing dist. Extract the complete game, or run npm run build in the source project.')
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain',
}
const url = 'http://127.0.0.1:4173/'
function open() {
  console.log(
    'Jungle Quest is ready at ' + url + '\nKeep this window open while playing. Press Ctrl+C to stop.',
  )
  if (process.argv.includes('--open') && process.platform === 'win32') execFile('explorer.exe', [url])
}
const server = createServer((req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, url).pathname)
    const file = resolve(root, path === '/' ? 'index.html' : '.' + path)
    const mime = types[extname(file).toLowerCase()]
    if (!file.startsWith(root) || !mime || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404)
      res.end()
      return
    }
    const size = statSync(file).size
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
    const start = range ? Number(range[1]) : 0,
      end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1
    if (start > end) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + size })
      res.end()
      return
    }
    const headers = {
      'Content-Length': end + 1 - start,
      'Accept-Ranges': 'bytes',
      'Content-Type': mime,
      'Cache-Control': 'no-cache',
    }
    if (range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size
    res.writeHead(range ? 206 : 200, headers)
    if (req.method === 'HEAD') res.end()
    else
      createReadStream(file, { start, end })
        .on('error', () => res.destroy())
        .pipe(res)
  } catch {
    res.writeHead(400)
    res.end()
  }
})
server.on('error', async (e) => {
  if (e.code === 'EADDRINUSE') {
    const page = await fetch(url)
      .then((r) => r.text())
      .catch(() => '')
    if (page.includes('<title>Jungle Quest')) {
      open()
      return
    }
  }
  console.error('Cannot open the local game server.', e.message)
  process.exitCode = 1
})
server.listen(4173, '127.0.0.1', open)
