const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), path.resolve(__dirname,'../../../../yahtzee')] }))

// A supplied Classic build lets this test exercise the two actual apps on one origin.
// Pass an HTTPS site URL to exercise the deployment with a fresh browser profile.
async function localSite(classic) {
 const server = http.createServer((req, res) => {
  const route = new URL(req.url, 'http://localhost').pathname
  const match = /^\/dummycardgame\/(v2\/)?(index\.html|sw\.js|manifest\.webmanifest|icons\/icon-\d+\.png)?$/.exec(route)
  if (!match) { res.writeHead(404).end(); return }
  const file = match[2] || 'index.html'
  const content = fs.readFileSync(path.join(match[1] ? process.cwd() : classic, file))
  const types = { '.js':'text/javascript', '.html':'text/html; charset=utf-8', '.webmanifest':'application/manifest+json', '.png':'image/png' }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] }).end(content)
 })
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
 return { base: 'http://127.0.0.1:' + server.address().port + '/dummycardgame/', close: () => server.close() }
}

async function drawAndDeal(page) {
 for (let attempt = 0; attempt < 12; attempt++) {
  if (!await page.locator('#drawNow').isVisible()) break
  await page.locator('#drawNow').click()
 }
 await page.waitForFunction(() => !!Session.restore(localStorage) && !main.inert)
}

async function play() {
 const target = process.argv[2]
 if (!target) throw Error('Supply the Classic build directory or deployed root URL.')
 const site = /^https:\/\//.test(target) ? { base: target, close() {} } : await localSite(target)
 const browser = await chromium.launch({ channel: process.env.BROWSER || 'msedge', headless: true, args: ['--mute-audio'] })
 try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true })
  const errors = []
  context.on('page', page => page.on('pageerror', err => errors.push(err.message)))
  const classic = await context.newPage()
  const v2 = await context.newPage()
  const controlled = page => page.waitForFunction(() =>
   navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location.href).href)
  await classic.goto(site.base)
  await classic.locator('#startTable').click()
  await drawAndDeal(classic)
  await controlled(classic)
  const key = await classic.evaluate(() => Session.key)
  await classic.close()
  await v2.goto(new URL('v2/', site.base).href)
  await v2.locator('#clubHome').waitFor()
  const prior = await v2.evaluate(key => localStorage.getItem(key), key)
  assert(prior)
  assert.notEqual(await v2.evaluate(() => Session.key), key)
  for (const width of [320, 360, 390, 768]) {
   await v2.setViewportSize({ width, height:844 })
   assert(await v2.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await v2.setViewportSize({ width:390, height:844 })
  await v2.locator('#clubPlay').click()
  await v2.locator('#startTable').click()
  await drawAndDeal(v2)
  await controlled(v2)
  const expected = await v2.evaluate(() => ({ round:state.round, dealer:state.dealer, names:data.aliases }))
  await context.setOffline(true)
  await v2.reload()
  await v2.locator('#hand .card').first().waitFor()
  assert.deepEqual(await v2.evaluate(() => ({ round:state.round, dealer:state.dealer, names:data.aliases })), expected)
  assert.equal(await v2.evaluate(key => localStorage.getItem(key), key), prior)
  const other = await context.newPage()
  await other.goto(site.base)
  assert.equal(await other.evaluate(() => Session.key), key)
  await other.locator('#hand .card').first().waitFor()
  await controlled(other)
  assert.deepEqual(errors, [])
  console.log('Classic and Dummy 2 started real hands, saved independently and resumed offline from their own workers.')
 } finally {
  await browser.close()
  site.close()
 }
}
play().catch(err => { console.error(err); process.exitCode = 1 })
