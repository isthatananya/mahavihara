// Offline interaction checks. Uses a disposable browser profile and writes no files.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')

const html = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'Nalanda-3D.html')
if (!fs.existsSync(html)) throw new Error('Build the standalone game with npm run build first.')

async function testPlay() {
 const browser = await chromium.launch({
  executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true, args: ['--disable-webgl', '--disable-gpu', '--no-first-run']
 })
 try {
  const page = await browser.newPage({
   viewport: {width: 1366, height: 844}, offline: true, reducedMotion: 'reduce'
  })
  page.setDefaultTimeout(10000)
  const errors = [], requests = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()) })
  const el = selector => page.locator(selector)
  const click = selector => el(selector).click()
  const key = name => page.keyboard.press(name)
  const count = async (selector, n) => assert.equal(await el(selector).count(), n, selector)
  const has = async (selector, pattern) => assert.match(await el(selector).innerText(), pattern, selector)
  const sealCount = n => count('#quest .earned', n)
  const ready = async () => {
   await el('#load').waitFor({state: 'detached', timeout: 24000})
   await el('body.fallback').waitFor({state: 'attached'})
   await el('#modal').waitFor({state: 'hidden'})
  }
  const visit = async (i, selector) => {
   await key('m')
   await click('#inside [data-do="go:' + i + '"]')
   await el('#inside ' + selector).waitFor({state: 'visible'})
  }
  const close = async () => {
   await key('Escape')
   await el('#modal').waitFor({state: 'hidden'})
  }
  const imagesLoaded = async () => {
   await page.waitForFunction(() => {
    const images = [...document.querySelectorAll('#inside img')]
    return images.length && images.every(img => img.complete && img.naturalWidth > 0)
   })
  }
  const leaf = id => '.p-leaf[data-id="' + id + '"]'
  const tapLeaf = async (id, x, y = .5) => {
   const target = el(leaf(id))
   await target.waitFor({state: 'visible'})
   const box = await target.boundingBox()
   await target.click({position: {x: box.width * x, y: box.height * y}})
  }
  const looseTies = '.p-tie:not(.released)'
  const openBundle = async () => {
   await imagesLoaded()
   await count(looseTies, 2)
   assert.ok(await el('.p-nav select').isDisabled())
   await click('[data-tie="1"]')
   await count(looseTies, 1)
   assert.ok(await el('[data-p="next"]').isDisabled())
   await click('[data-tie="2"]')
   await count(looseTies, 0)
   assert.ok(await el('.p-nav select').isEnabled())
   await click(leaf(1))
   await el(leaf(3)).waitFor({state: 'visible'})
   await imagesLoaded()
  }
  try {
   await page.goto(pathToFileURL(html).href)
   await ready()
   await sealCount(0)

   // The three targets are fractions of the displayed leaf, independent of screen size.
   await visit(0, '.p-table')
   await has('.p-info', /1464/)
   await openBundle()
   await click(leaf(3))
   await el(leaf(5)).waitFor({state: 'visible'})
   await imagesLoaded()
   await click('[data-p="loupe"]')
   assert.ok(await el('.p-lens').isVisible())
   await click('[data-p="loupe"]')
   await tapLeaf(5, .51) // The miniature alone cannot bypass the two holes.
   await count('.p-found', 0)
   await tapLeaf(5, .324, .54)
   await count('.p-found', 1)
   await tapLeaf(5, .694, .46)
   await count('.p-found', 2)
   await sealCount(0)
   await tapLeaf(5, .51)
   await count('.p-found', 3)
   await sealCount(1)
   await close()
   console.log('PASS 1/5 · MS Add.1464, cords, page turns, lens and three targets')

   await visit(1, '.wc')
   assert.ok(await el('[data-hit="D"]').isDisabled())
   for (const [round, pattern] of ['D','DD','DDD','DDDDCCD'].entries()) {
    await click('.wc-float')
    if ((await el('.wc-float').innerText()).includes('Skip')) await click('.wc-float')
    assert.ok(await el('[data-hit="D"]').isEnabled())
    if (!round) {
     await click('[data-hit="C"]')
     await has('.wc-instruction', /other instrument/i)
     await count('.wc-score .played', 0)
    }
    for (const hit of pattern) await key(hit.toLowerCase())
    await sealCount(round === 3 ? 2 : 1)
   }
   await count('.wc-score .played', 13)
   await has('.wc-count', /complete/i)
   await close()
   console.log('PASS 2/5 · Water clock, wrong instrument and four morning signals')

   await visit(2, '.sv')
   const piece = i => '.sv-piece[data-piece="' + i + '"]'
   const slot = i => '.sv-zone[data-zone="' + i + '"]'
   await click(piece(2))
   await click(slot(0))
   await count('.sv-error', 1)
   await count('.sv-zone:disabled', 0)
   for (const [k, i] of [2,0,3,1].entries()) {
    if (k === 0) await el(piece(i)).dragTo(el(slot(i)))
    else {
     await click(piece(i))
     await click(slot(i))
    }
    await count('.sv-zone:disabled', k + 1)
    await count('.sv-piece:disabled', k + 1)
    await count('.sv [data-reveal][opacity="1"]', k + 1)
    await sealCount(k === 3 ? 3 : 2)
   }
   await close()
   console.log('PASS 3/5 · Site 1 plan, wrong placement, drag and tap controls')

   await visit(3, '.bk')
   await imagesLoaded()
   await click('.bk-glass')
   assert.ok(await el('.bk-lens').isVisible())
   await click('.bk-hint')
   await has('.bk-feedback', /neutral/i)
   await click('[data-stone="0"]')
   await count('.bk-miss', 1)
   await sealCount(3)
   await el('[data-stone="1"]').dragTo(el('.bk-gap').first())
   await count('.bk-done', 1)
   assert.deepEqual(await el('.bk-gap').allTextContents(), ['受','受'])
   await has('.bk-feedback', /vedanā/)
   await sealCount(4)
   await close()
   console.log('PASS 4/5 · Brick B plate, magnification, clue and both Chinese gaps')

   await visit(4, '.p-table')
   await has('.p-info', /1643/)
   await openBundle()
   await el('.p-nav select').selectOption({index: 11})
   await has(leaf(315), /157/)
   await click(leaf(315))
   await el(leaf(316)).waitFor({state: 'visible'})
   await imagesLoaded()
   await has('.p-omitted', /intervening folios omitted/)
   await tapLeaf(316, .17)
   await count('.p-found', 0)
   await sealCount(4)
   await tapLeaf(316, .836)
   await count('.p-found', 1)
   await sealCount(5)
   await click('#inside .last-verse[data-do="challenge"]')
   await count('#inside .gap', 3)
   await close()
   console.log('PASS 5/5 · MS Add.1643, jump to 157r and identify the right panel of 157v')

   await page.reload()
   await ready()
   await sealCount(5)
   for (const [book, id] of [[0,5],[4,316]]) {
    await visit(book, '.p-table')
    await count('.p-table.solved', 1)
    await count(leaf(id), 1)
    await click('[data-p="bind"]')
    await count(looseTies, 2)
    await count('.p-table.shut.tied', 1)
    await count(leaf(1), 1)
    await sealCount(5)
    await close()
   }
   await page.reload()
   await ready()
   await visit(4, '.p-table')
   await count(looseTies, 2)
   await count('.p-table.solved', 1)
   await sealCount(5)
   await close()
   assert.deepEqual(errors, [], 'Uncaught browser errors')
   assert.deepEqual(requests, [], 'Unexpected network requests')
   console.log('PASS All five seals, leaf positions and retied covers persist offline')
  } catch (error) {
   console.error(await page.evaluate(() => document.querySelector('#inside')?.innerText.slice(-650)))
   if (errors.length) console.error('Browser errors', errors)
   throw error
  }
 } finally {
  await browser.close()
 }
}
testPlay().catch(e => {console.error(e);process.exitCode = 1})
