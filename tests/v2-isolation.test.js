const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const Session = require('../src/session')
const Rules = require('../src/rules')
const scope = 'https://example.org/dummycardgame/v2/'

function storage(entries) {
 const items = new Map(entries)
 return {
  getItem: key => items.get(key) ?? null,
  setItem: (key, value) => items.set(key, String(value))
 }
}

test('v2 starts independently and preserves the Classic hand during saves', () => {
 const classic = JSON.stringify({state: Rules.deal(Rules.deck), locale: 'th', version: 1})
 const local = storage([['dummy.solo.v1', classic]])
 assert.equal(Session.restore(local), null)
 const next = {state: Rules.deal(Rules.deck), locale: 'en', version: 1}
 assert.equal(Session.save(local, next), true)
 assert.deepEqual(Session.restore(local), next)
 assert.equal(local.getItem('dummy.solo.v1'), classic)
 assert.equal(local.getItem('dummy.v2.solo.v1'), JSON.stringify(next))
})

test('v2 keeps display preferences independent', () => {
 const localStorage = storage([['dummy.noticeSeconds', '40']])
 const duration = vm.runInNewContext(fs.readFileSync('src/bills.js', 'utf8') + '\nduration', {
  localStorage, document: {addEventListener() {}}
 })
 assert.equal(duration(), 3)
 assert.equal(duration(12), 12)
 assert.equal(duration(), 12)
 assert.equal(localStorage.getItem('dummy.noticeSeconds'), '40')
})

test('v2 room recovery does not read or replace Classic data', () => {
 const localStorage = storage([['together.recovery.sample', '"classic"']])
 const room = vm.runInNewContext(fs.readFileSync('src/online.js', 'utf8') + '\nRoom', {
  localStorage, location: new URL(scope)
 })
 assert.equal(room.read('recovery.sample'), null)
 assert.equal(room.write('recovery.sample', 'second'), true)
 assert.equal(room.read('recovery.sample'), 'second')
 assert.equal(localStorage.getItem('together.recovery.sample'), '"classic"')
})

test('install identity and launch scope point to the v2 app', () => {
 const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest'))
 for (const key of ['scope', 'id', 'start_url']) assert.equal(new URL(manifest[key], scope).href, scope)
 assert.match(manifest.name, /Dummy 2/)
 assert.match(manifest.short_name, /Dummy 2/)
})

test('v2 worker activation only replaces its own obsolete cache', async () => {
 const handlers = {}, names = new Set([
  'dummy-solo:/dummycardgame/:classic',
  'dummy-v2:/dummycardgame/v2/:previous',
  'dummy-v2:/test-host/:test'
 ])
 const caches = {keys: async () => [...names], delete: async key => names.delete(key)}
 const self = {registration: {scope}, clients: {claim() {}}, addEventListener: (name, fn) => handlers[name] = fn}
 vm.runInNewContext(fs.readFileSync('src/worker.js', 'utf8'), {self, caches, URL, ASSETS_HERE: []})
 let activation
 handlers.activate({waitUntil: promise => activation = promise})
 await activation
 assert.deepEqual([...names], ['dummy-solo:/dummycardgame/:classic', 'dummy-v2:/test-host/:test'])
 let handled = false
 handlers.fetch({request: new Request(new URL('../', scope)), respondWith: () => handled = true})
 assert.equal(handled, false)
})

test('a nested review on loopback leaves the root room fixture alone', () => {
 let requests = 0
 const location = new URL('http://127.0.0.1:8787/dummycardgame/v2/')
 const room = vm.runInNewContext(fs.readFileSync('src/online.js', 'utf8') + '\nRoom', {
  location, addEventListener() {}, AbortSignal, fetch: async () => {
   requests++
   return {ok: true, json: async () => ({playTogether: false})}
  }
 })
 assert.equal(room.init(), false)
 assert.equal(requests, 0)
})
