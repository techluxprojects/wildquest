import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
const packages = [
  'react',
  'react-dom',
  'react-reconciler',
  'scheduler',
  '@react-three/fiber',
  'three',
  'its-fine',
  'react-use-measure',
  'suspend-react',
  'zustand',
  'use-sync-external-store',
  'react-is',
  'base64-js',
  'buffer',
  'ieee754',
  'lucide-react',
  'sql.js',
  'howler',
  '@fontsource/barlow',
  '@fontsource/barlow-condensed',
  '@fontsource/cinzel',
]
const notices = packages.map((name) => {
  const dir = 'node_modules/' + name + '/'
  if (!existsSync(dir)) return ''
  const pkg = JSON.parse(readFileSync(dir + 'package.json', 'utf8'))
  const license = readdirSync(dir).find((f) => /^licen[cs]e(\..*)?$/i.test(f))
  const text = license
    ? readFileSync(dir + license, 'utf8')
    : JSON.stringify(pkg.author ?? pkg.repository) + '\n' + pkg.license
  return name + ' ' + pkg.version + '\n' + text
})
writeFileSync('public/third-party-notices.txt', notices.join('\n\n------------------\n\n'))
