import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const {
  outputFiles: [{ text }],
} = await build({
  entryPoints: ['src/tour.js'],
  define: { __LOCAL_DEV__: 'false' },
  bundle: true,
  write: false,
  loader: { '.woff2': 'dataurl', '.webp': 'dataurl', '.bin': 'base64' },
  minify: true,
  legalComments: 'none',
  target: 'es2020',
})
const html = readFileSync('src/page.html', 'utf8').replace(
  '<!-- runtime -->',
  () => '<script>' + text.replaceAll('</script', '<\\/script') + '</script>',
)
writeFileSync(
  'index.html',
  html +
    '\n<!--\n' +
    'UofTA original code. Music and third-party materials are excluded.\n' +
    readFileSync('LICENSE', 'utf8') +
    '\n' +
    readFileSync('node_modules/three/LICENSE', 'utf8') +
    '\n' +
    readFileSync('assets/Anton-OFL.txt', 'utf8') +
    '\n' +
    readFileSync('assets/Outfit-OFL.txt', 'utf8') +
    '\n-->',
)
