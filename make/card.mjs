// The picture for link previews: the first fold, half way over.
//   PLAYWRIGHT=/path/to/playwright/index.mjs node make/card.mjs URL OUT.png
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright')
const [url, out] = process.argv.slice(2)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 4 / 3 })
await p.goto(url)
await p.addStyleTag({ content: '#controls, #how, .tab { visibility: hidden }' })
await p.waitForTimeout(500)
const r = await p.evaluate(() => {
  const q = [...document.querySelectorAll('#sheet button.p')].map(e => e.getBoundingClientRect())
  return { l: Math.min(...q.map(e => e.left)), r: Math.max(...q.map(e => e.right)), t: Math.min(...q.map(e => e.top)), b: Math.max(...q.map(e => e.bottom)) }
})
const at = (x, y) => [r.l + x * (r.r - r.l), r.t + y * (r.b - r.t)]
await p.mouse.move(...at(.97, .3))
await p.mouse.down()
await p.mouse.move(...at(.8, .3), { steps: 5 })
await p.waitForTimeout(300)
await p.screenshot({ path: out, clip: { x: 0, y: 5, width: 900, height: 472.5 } })
await b.close()
