const assert = require('node:assert/strict')
const fs = require('node:fs')
const http = require('node:http')
const {chromium} = require(require.resolve('playwright', {paths: [process.cwd(), process.cwd() + '/../yahtzee']}))

async function main() {
 const base = '/dummycardgame/', nested = base + 'v2/'
 let holdIcon, releaseIcon
 const iconRequested = new Promise(resolve => { holdIcon = resolve })
 const iconAllowed = new Promise(resolve => { releaseIcon = resolve })
 const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname
  if (pathname === base) return res.end('<!doctype html><title>Classic fixture</title>')
  if (pathname === base + 'sw.js') {
   res.setHeader('Content-Type', 'text/javascript')
   return res.end('self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()))')
  }
  if (!pathname.startsWith(nested)) { res.writeHead(404); return res.end() }
  const file = pathname.slice(nested.length) || 'index.html'
  if (!['sw.js', 'index.html', 'manifest.webmanifest'].includes(file) && !/^icons\/icon-\d+\.png$/.test(file)) {
   res.writeHead(404)
   return res.end()
  }
  if (file === 'icons/icon-512.png') { holdIcon(); await iconAllowed }
  res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' :
   file.endsWith('.html') ? 'text/html' : file.endsWith('.png') ? 'image/png' : 'application/manifest+json')
  res.end(fs.readFileSync(file))
 })
 const browser = await chromium.launch({channel: process.env.BROWSER || 'msedge', headless: true})
 try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const page = await browser.newPage()
  await page.goto(origin + base)
  await page.evaluate(() => navigator.serviceWorker.register('./sw.js'))
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  const Rules = require('../src/rules')
  const classicRecord = JSON.stringify({state: Rules.deal(Rules.deck), version: 1, locale: 'th'})
  await page.evaluate(record => {
   localStorage.setItem('dummy.solo.v1', record)
   localStorage.setItem('dummy.setShare', '27')
  }, classicRecord)
  await page.goto(origin + nested)
  await Promise.race([iconRequested, new Promise((_, reject) => {
   const timer = setTimeout(() => reject(Error('v2 cache installation did not start')), 10000)
   timer.unref()
  })])
  assert.equal(await page.evaluate(() => navigator.serviceWorker.controller.scriptURL), origin + base + 'sw.js')
  assert.equal(await page.evaluate(() => ready), false, 'Classic controller must not mark v2 offline ready')
  assert.equal(await page.evaluate(() => restored), null)
  assert.deepEqual(await page.evaluate(() => {
   fitSetPanels()
   const initial = preferredShare
   saveSplit(47)
   return [initial, localStorage.getItem('dummy.setShare'), localStorage.getItem('dummy.v2.setShare')]
  }), [65, '27', '47'])
  releaseIcon()
  await page.waitForFunction(() => ready && navigator.serviceWorker.controller.scriptURL.endsWith('/v2/sw.js'))
  await page.context().setOffline(true)
  const response = await page.reload()
  assert.ok(response.fromServiceWorker())
  await page.waitForFunction(() => ready)
  assert.equal(await page.evaluate(() => { fitSetPanels(); return preferredShare }), 47)
  assert.equal(await page.evaluate(() => localStorage.getItem('dummy.solo.v1')), classicRecord)
  assert.equal(await page.title(), 'Dummy 2 · ' + fs.readFileSync('src/version.txt', 'utf8').trim())
  console.log('Classic control during install, v2 control after activation, and offline v2 reload passed')
 } finally {
  releaseIcon()
  await browser.close()
  if (server.listening) await new Promise(resolve => server.close(resolve))
 }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
