// Run from project root with "node tools/trailer.mjs". Pass --proof for a contact sheet only.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { mkdtemp, copyFile, rename } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const proof = process.argv.includes('--proof')
const dir = await mkdtemp(join(tmpdir(), 'jungle-teaser-'))
const output = join(dir, proof ? 'proof.jpg' : 'trailer.mp4')
console.log('Rendering', output)
const server = await createServer({
  configFile: false,
  cacheDir: join(dir, 'vite'),
  server: { host: '127.0.0.1', port: 5529, hmr: false, watch: null },
  plugins: [
    {
      name: 'jq-trailer',
      configureServer(server) {
        server.middlewares.use('/teaser.html', (_req, res) => {
          res.setHeader('Content-Type', 'text/html')
          res.end(
            '<!doctype html><link rel="icon" href="data:,"><body><script type="module" src="/tools/trailer.tsx"></script>',
          )
        })
      },
    },
  ],
})
await server.listen()
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.on('pageerror', (e) => console.error(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 280))
})
const fps = 24
// File, timeline start, duration, gain, fade-in, fade-out.
const tracks = [
  ['music-1', 0, 8.2, 0.62, 0.45, 1],
  ['jungle', 0, 7.8, 0.35, 0.8, 0.55],
  ['voice-1', 0.48, 6.82, 1, 0.01, 0.05],
  ['wolf', 7.64, 2.36, 0.82, 0.03, 0.34],
  ['combat', 7.57, 12.3, 0.52, 0.44, 1.15],
  ['voice-4', 10.09, 6.72, 1, 0.02, 0.06],
  ['jaguar', 16.8, 2.1, 0.83, 0.1, 0.3],
  ['music-8', 18.85, 16.15, 0.71, 0.7, 1.26],
  ['voice-8', 21.83, 6.43, 1, 0.01, 0.04],
]
const inputs = tracks.flatMap(([name]) => ['-i', 'public/audio/' + name + '.mp3'])
const mix =
  tracks
    .map(
      ([, at, duration, gain, fadeIn, fadeOut], i) =>
        '[' +
        (i + 1) +
        ':a]atrim=0:' +
        duration +
        ',afade=in:st=0:d=' +
        fadeIn +
        ',afade=out:st=' +
        (duration - fadeOut) +
        ':d=' +
        fadeOut +
        ',volume=' +
        gain +
        ',adelay=' +
        Math.round(at * 1000) +
        '|' +
        Math.round(at * 1000) +
        '[a' +
        i +
        ']',
    )
    .join(';') +
  ';' +
  tracks.map((_, i) => '[a' + i + ']').join('') +
  'amix=inputs=' +
  tracks.length +
  ':duration=longest:dropout_transition=1000,volume=' +
  tracks.length +
  ',alimiter=limit=0.93[out]'
const cmd = [
  '-hide_banner',
  '-loglevel',
  'error',
  '-f',
  'image2pipe',
  '-framerate',
  String(fps),
  '-vcodec',
  'mjpeg',
  '-i',
  'pipe:0',
]
if (proof) cmd.push('-vf', 'scale=400:225,tile=4x5', '-frames:v', '1')
else
  cmd.push(
    ...inputs,
    '-filter_complex',
    mix,
    '-map',
    '0:v',
    '-map',
    '[out]',
    '-vf',
    'scale=in_range=full:out_range=limited,format=yuv420p,eq=contrast=1.035:saturation=1.14',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-color_range',
    'tv',
    '-preset',
    'fast',
    '-crf',
    '20',
    '-movflags',
    '+faststart',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-t',
    '35',
  )
const encoder = spawn(process.env.FFMPEG || ffmpeg.path, [...cmd, output], {
  windowsHide: true,
  stdio: ['pipe', 'inherit', 'inherit'],
})
const exit = once(encoder, 'close')
try {
  await page.goto(server.resolvedUrls.local[0] + 'teaser.html')
  await page.waitForFunction(() => window.ready)
  const samples = [
    0.9, 3.96, 4, 7.55, 7.65, 9.95, 10, 13.68, 13.75, 16.71, 16.75, 18.96, 19, 21.46, 21.5, 25.45, 25.5,
    28.45, 28.54, 32,
  ]
  for (let i = 0; i < (proof ? samples.length : fps * 35); i++) {
    const data = await page.evaluate(
      (t) =>
        Promise.race([
          window.capture(t),
          new Promise((_, reject) => setTimeout(() => reject('Frame timed out'), 20000)),
        ]),
      proof ? samples[i] : i / fps,
    )
    if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await once(encoder.stdin, 'drain')
    if (!proof && i % 48 === 0) console.log(i / fps, 'seconds rendered')
  }
  encoder.stdin.end()
  const [code] = await exit
  if (code !== 0) throw new Error('FFmpeg exited with ' + code)
} finally {
  if (encoder.exitCode === null) encoder.kill()
  await browser.close()
  await server.close()
}
if (!proof) {
  const staging = 'node_modules/.trailer-' + process.pid + '.mp4'
  await copyFile(output, staging)
  await rename(staging, 'public/trailer.mp4')
}
