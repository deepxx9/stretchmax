// Renders tools/poses.ts to public/diagrams/<id>/<n>.webp using the Vite dev server.
// Usage: npx vite --port 5173 &  then  node scripts/render_diagrams.cjs [id ...]
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const BASE = process.env.DIAGRAM_URL || 'http://localhost:5173/tools/diagram.html'
const OUT = path.join(__dirname, '..', 'public', 'diagrams')

;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const page = await browser.newPage({ viewport: { width: 720, height: 480 } })
  page.on('console', (m) => m.type() === 'error' && console.error('[page]', m.text()))
  page.on('pageerror', (e) => console.error('[page]', e.message))
  await page.goto(BASE)
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 })
  const only = process.argv.slice(2)
  const ids = (await page.evaluate(() => Object.keys(window.POSES))).filter((id) => !only.length || only.includes(id))
  const manifest = {}
  for (const id of ids) {
    const n = await page.evaluate((id) => window.POSES[id].length, id)
    fs.rmSync(path.join(OUT, id), { recursive: true, force: true })
    fs.mkdirSync(path.join(OUT, id), { recursive: true })
    for (let i = 0; i < n; i++) {
      const url = await page.evaluate(([id, i]) => window.renderFrame(window.POSES[id][i]), [id, i])
      fs.writeFileSync(path.join(OUT, id, `${i}.webp`), Buffer.from(url.split(',')[1], 'base64'))
    }
    manifest[id] = n
    console.log(id, n)
  }
  if (!only.length) {
    fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'diagrams.json'), JSON.stringify(manifest, null, 2) + '\n')
  }
  await browser.close()
})()
