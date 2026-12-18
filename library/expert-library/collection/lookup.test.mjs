import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync,
  rmSync, symlinkSync, writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'

const here = import.meta.dirname
const roots = { m: 'marketingskills/skills', w: 'wondelai-skills' }
const shelf = home => join(home, '.local/share/dxb/skills')
const catalog = () => JSON.parse(readFileSync(join(here, 'catalog.json'), 'utf8'))
const ids = result => result.results.map(row => row.id)
const price = 'w/negotiation'
const held = ['w/drive-motivation', 'w/predictable-revenue']

// Exercise the public command from outside its project with writes and child processes denied.
function cli(home, dir = here) {
  return (command, ...args) => {
    const { status, error, stdout, stderr } = spawnSync(process.execPath, [
      '--permission', '--allow-fs-read=*', '--disable-warning=ExperimentalWarning',
      join(dir, 'lookup.mjs'), command, ...args,
    ], { cwd: tmpdir(), env: { HOME: home }, encoding: 'utf8', timeout: 10000 })
    assert.ifError(error)
    assert.equal(stderr, '')
    assert.doesNotMatch(stdout, /SKILL\.md|PRIVATE_FIXTURE|\.local\/share|private-input/)
    assert.ok(!stdout.includes(home))
    return { status, data: JSON.parse(stdout) }
  }
}

function success({ status, data }) {
  assert.equal(status, 0)
  return data
}

function rejected({ status, data }) {
  assert.ok(status > 0)
  assert.deepEqual(Object.keys(data), ['error'])
  assert.match(data.error, /^[\w.-]{1,80}$/)
}

function verified(result) {
  const { ok, counts } = success(result)
  assert.equal(ok, true)
  assert.deepEqual(counts, { m: 53, w: 66 })
}

function readCard(run, book, id, lang) {
  const card = book.cards.find(c => c.id === id)
  const result = success(run('read', id, '--lang', lang))
  for (const key of ['id', 'owner', 'mode', 'stages', 'freshness', 'related'])
    assert.deepEqual(result[key], card[key])
  for (const key of ['title', 'need', 'method', 'limit', 'compare', 'measure'])
    assert.equal(result[key], card[lang][key])
  const source = { ...card.source, verified: true, line: card.anchor, revision: book.sources[id[0]].revision }
  for (const [key, value] of Object.entries(source)) assert.equal(result.source[key], value)
  const output = JSON.stringify(result)
  assert.ok(!output.includes(card[lang === 'en' ? 'tr' : 'en'].method))
  assert.ok(!book.cards.some(c => c.id !== id && output.includes(c[lang].method)))
}

test('browse all methods as metadata, including held entries', () => {
  const list = success(cli(homedir())('list', '--lang', 'tr'))
  const { cards } = catalog()
  assert.equal(list.results.length, 119)
  assert.deepEqual(ids(list).sort(), cards.map(c => c.id).sort())
  for (const row of list.results) {
    const c = cards.find(card => card.id === row.id)
    assert.equal(row.title, c.tr.title)
    assert.equal(row.need, c.tr.need)
    for (const key of ['mode', 'stages', 'owner', 'freshness']) assert.deepEqual(row[key], c[key])
    assert.ok(!('method' in row || 'en' in row || 'tr' in row))
  }
  const checks = success(cli(homedir())('list', '--owner', 'sales', '--stage', 'verify', '--mode', 'check'))
  const expected = cards.filter(c => c.owner === 'sales' && c.stages.includes('verify') && c.mode === 'check')
  assert.deepEqual(ids(checks).sort(), expected.map(c => c.id).sort())
})

test('choose by need across languages, accents, punctuation, titles and framework names', () => {
  const run = cli(homedir())
  const book = catalog()
  for (const [query, id, lang] of [
    [price, price, 'en'],
    ['price objection', price, 'tr'],
    ['How do I handle a price objection?', price, 'en'],
    ['FİYAT İTİRAZI', price, 'en'],
    ['rakip teklifi', 'm/sales-enablement', 'tr'],
    ['competing quote', 'm/sales-enablement', 'en'],
    ['Never Split the Difference', price, 'tr'],
    ['orneklem buyuklugu', 'm/ab-testing', 'tr'],
    ['circuit-breaker', 'w/release-it', 'en'],
    ['Veri tabanından bağımsız iş kuralları', 'w/clean-architecture', 'en'],
  ]) {
    const { results } = success(run('find', query, '--lang', lang))
    assert.equal(results[0]?.id, id, query)
    const card = book.cards.find(c => c.id === id)
    assert.equal(results[0].title, card[lang].title)
    assert.equal(results[0].mode, card.mode)
    for (const row of results) {
      assert.ok(Array.isArray(row.matched) && row.matched.length)
      assert.notEqual(row.mode, 'hold')
      assert.ok(!('method' in row || 'en' in row || 'tr' in row))
    }
  }
})

test('find an appropriate method from ordinary sales questions in either language', () => {
  const run = cli(homedir())
  for (const [query, expected, lang] of [
    ['indirim', 'w/negotiation', 'tr'],
    ['müşteri teklifi pahalı buldu', 'w/negotiation', 'tr'],
    ['müşteri indirim istiyor', 'w/negotiation', 'tr'],
    ['indirim talebi', 'w/negotiation', 'tr'],
    ['teklif çok pahalı', 'w/negotiation', 'tr'],
    ['fiyatı düşürmek', 'w/negotiation', 'tr'],
    ['pazarlık', 'w/negotiation', 'tr'],
    ['fiyatı yüksek', 'w/negotiation', 'tr'],
    ['fiyat itirazını nasıl karşılarız', 'w/negotiation', 'tr'],
    ['The buyer asks for a discount.', 'w/negotiation', 'en'],
    ['Too expensive?', 'w/negotiation', 'en'],
    ['customer asks for a discount', 'w/negotiation', 'en'],
    ['fiyati yuksek', 'w/negotiation', 'en'],
    ['the price is too high', 'w/negotiation', 'en'],
    ['ek hizmet', 'm/offers', 'tr'],
    ['ÇAPRAZ SATIŞ', 'm/offers', 'tr'],
    ['additional services', 'm/offers', 'en'],
    ['cross selling', 'm/offers', 'en'],
    ['Optional extras', 'm/offers', 'en'],
    ['değer önerisi', 'w/hundred-million-offers', 'tr'],
    ['Value proposition', 'w/hundred-million-offers', 'en'],
    ['Müşteri başka firmanın teklifinin daha ucuz olduğunu söylüyor', 'm/sales-enablement', 'tr'],
    ['rakibin teklifi daha ucuz', 'm/sales-enablement', 'tr'],
    ['rakiplerin tekliflerini karşılaştırmak', 'm/sales-enablement', 'tr'],
    ['the competing quote is lower', 'm/sales-enablement', 'en'],
    ['ürün fiyatı', 'm/schema', 'tr'],
    ['Müşteri daha önce ne denedi', 'w/mom-test', 'tr'],
    ['Önceki denemeler', 'w/mom-test', 'tr'],
    ['What have they tried?', 'w/mom-test', 'en'],
    ['Previous attempts', 'w/mom-test', 'en'],
  ]) {
    const matches = success(run('find', query, '--lang', lang))
    assert.equal(matches.results[0]?.id, expected, query)
  }
})

test('Turkish noun endings add evidence without allowing arbitrary prefix matches', async () => {
  const { search } = await import('./methods.mjs')
  const book = catalog()
  for (const lang of ['en', 'tr']) {
    const [match] = search(book, 'rakiplerden aldığımız teklifler', { lang }).results
    assert.equal(match?.id, 'm/sales-enablement')
    assert.ok(match.matched.includes('rakiplerden'))
    assert.ok(match.matched.includes('teklifler'))
    for (const query of ['fiyatzzzz', 'teklifxxler', 'pazarlikzzz', 'discountish'])
      assert.deepEqual(search(book, query, { lang }).results, [], query)
  }
})

test('shared search and command agree on ranking, windows and strict filters', async () => {
  const { search } = await import('./methods.mjs')
  const run = cli(homedir())
  const book = catalog()
  assert.equal(search(book, '').results.length, 119)
  const broad = search(book, 'buyer')
  assert.ok(broad.total > 6)
  assert.equal(broad.results.length, 6)
  const first = success(run('find', 'buyer', '--limit', '2'))
  assert.equal(first.total, broad.total)
  assert.deepEqual(ids(first), ids(broad).slice(0, 2))
  assert.deepEqual(ids(success(run('find', 'buyer'))), ids(broad))
  const find = owner => success(run('find', price, '--owner', owner, '--stage', 'price'))
  assert.equal(ids(find('sales'))[0], price)
  assert.deepEqual(ids(find('engineering')), [])
  assert.ok(!ids(success(run('find', price, '--stage', 'retain'))).includes(price))
  for (const query of ['qzxvzz998', 'the', 've']) assert.deepEqual(ids(success(run('find', query))), [])
})

test('holds are browse-only even on an exact match', async () => {
  const { search } = await import('./methods.mjs')
  const run = cli(homedir())
  const book = catalog()
  const list = success(run('list', '--mode', 'hold'))
  assert.ok(list.results.every(row => row.mode === 'hold'))
  for (const id of held) {
    assert.ok(ids(list).includes(id))
    const title = book.cards.find(c => c.id === id).tr.title
    assert.ok(ids(search(book, title, { mode: 'hold' })).includes(id))
    assert.ok(!ids(search(book, title)).includes(id))
    assert.ok(!ids(success(run('find', id))).includes(id))
    rejected(run('read', id))
  }
})

test('reject malformed inputs, path overrides and requests to execute', () => {
  const run = cli(homedir())
  for (const args of [
    ['find', '   '], ['find', 'quote', '--limit', '0'], ['find', price, '--mode', 'hold'],
    ['list', '--lang', 'tr', '--lang', 'en'], ['list', '--stage', 'private-input'],
    ['read', 'w/private-input'], ['read', '../private-input'], ['verify', '--root', '/private-input'],
    ['activate', price], ['read', 'm/conversion-tracking', '--execute'],
  ]) rejected(run(...args))
})

test('installed sources verify both shelves and supply only the requested localized card', t => {
  if (!Object.values(roots).some(root => existsSync(join(shelf(homedir()), root))))
    return t.skip('No private shelf installed. Synthetic integrity tests still run.')
  const run = cli(homedir())
  verified(run('verify'))
  readCard(run, catalog(), price, 'tr')
  readCard(run, catalog(), 'm/sales-enablement', 'en')
})

test('isolated copy fails closed on absent, changed, redirected or inconsistent sources', t => {
  const home = mkdtempSync(join(tmpdir(), 'lookup-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const run = cli(home, home)
  for (const file of ['lookup.mjs', 'methods.mjs', 'catalog.json'])
    copyFileSync(join(here, file), join(home, file))
  function invalidInventory() {
    const { status, data } = run('verify')
    assert.ok(status > 0 && data.ok !== true)
    assert.ok(JSON.stringify(data).length < 16384)
  }
  rejected(run('read', price))
  invalidInventory()

  // Keep the real IDs, references and anchors. All source bytes are synthetic.
  const book = catalog()
  const save = () => writeFileSync(join(home, 'catalog.json'), JSON.stringify(book))
  const path = id => {
    assert.match(id, /^[mw]\/[a-z0-9-]+$/)
    return join(shelf(home), roots[id[0]], id.slice(2), 'SKILL.md')
  }
  for (const c of book.cards) {
    const header = ['---', 'name: ' + c.id.slice(2), 'metadata:', '  version: ' + c.source.version, '---']
    const body = header.join('\n') + '\n'.repeat(c.anchor - header.length) + '## ' + c.source.heading + '\nPRIVATE_FIXTURE\n'
    mkdirSync(dirname(path(c.id)), { recursive: true })
    writeFileSync(path(c.id), body)
    c.source.sha256 = createHash('sha256').update(body).digest('hex')
  }
  save()
  verified(run('verify'))
  readCard(run, book, price, 'en')
  readCard(run, book, 'm/conversion-tracking', 'tr')
  rejected(run('read', held[0]))
  const file = path(price)
  const original = readFileSync(file, 'utf8')
  writeFileSync(file, original + 'drift')
  rejected(run('read', price))
  invalidInventory()
  writeFileSync(file, original)
  renameSync(file, join(home, 'same-bytes'))
  rejected(run('read', price))
  invalidInventory()
  symlinkSync(join(home, 'same-bytes'), file)
  rejected(run('read', price))
  invalidInventory()
  renameSync(join(home, 'same-bytes'), file)
  verified(run('verify'))

  const extra = path('m/private-input')
  mkdirSync(dirname(extra))
  writeFileSync(extra, original)
  invalidInventory()
  rmSync(dirname(extra), { recursive: true })
  const card = book.cards.find(c => c.id === price)
  card.anchor++
  save()
  invalidInventory()
  card.anchor--
  const related = card.related
  card.related = ['E999']
  save()
  invalidInventory()
  card.related = related
  book.cards.pop()
  save()
  invalidInventory()
})
