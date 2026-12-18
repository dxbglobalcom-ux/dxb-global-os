import { createHash } from 'node:crypto'
import { closeSync, constants, fstatSync, lstatSync, openSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { search } from './methods.mjs'

// The catalog supplies the revision and hashes. Neither callers nor catalog text
// may choose a filesystem root. No shelf code is imported or run.
const shelves = {
  m: { root: 'marketingskills/skills', repository: 'coreyhaines31/marketingskills', count: 53 },
  w: { root: 'wondelai-skills', repository: 'wondelai/skills', count: 66 },
}
const codes = {
  lang: ['en', 'tr'],
  owner: ['sales', 'web', 'engineering', 'product', 'media', 'editorial', 'growth', 'operations', 'strategy', 'research', 'commerce', 'advertising'],
  stage: ['discover', 'position', 'scope', 'price', 'design', 'build', 'communicate', 'verify', 'deliver', 'retain', 'improve'],
  mode: ['apply', 'adapt', 'check', 'hold'],
}
const flags = {
  list: ['lang', 'owner', 'stage', 'mode'],
  find: ['lang', 'owner', 'stage', 'limit'],
  read: ['lang'],
  verify: [],
}
const methodId = /^[mw]\/[a-z0-9]+(?:-[a-z0-9]+)*$/

function parse([command, ...args]) {
  if (!Object.hasOwn(flags, command)) return
  const options = {}
  let text = ''
  if (command === 'find' || command === 'read') {
    text = args.shift()
    if (!text?.trim() || text.length > 512 || text.startsWith('--')) return
    if (command === 'read' && !methodId.test(text)) return
  }
  while (args.length) {
    const flag = args.shift()
    const key = flag.slice(2)
    if (!flag.startsWith('--') || !flags[command].includes(key) || Object.hasOwn(options, key)) return
    const value = args.shift()
    if (key === 'limit') {
      if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) return
      options.limit = Number(value)
    } else {
      if (!codes[key].includes(value)) return
      options[key] = value
    }
  }
  return { command, text, options }
}

function fields(record, names) {
  return record && typeof record === 'object' && !Array.isArray(record) &&
    Object.keys(record).length === names.length && names.every(key => Object.hasOwn(record, key))
}

function label(value) {
  return typeof value === 'string' && value.trim() !== '' && !/[\u0000-\u001f]/.test(value)
}

function unique(values, min, max) {
  return Array.isArray(values) && values.length >= min && values.length <= max &&
    new Set(values).size === values.length && values.every(label)
}

const prose = ['title', 'need', 'method', 'limit', 'compare', 'measure']
function validCard(card) {
  if (!fields(card, ['id', 'owner', 'stages', 'mode', 'freshness', 'anchor', 'related', 'en', 'tr', 'source'])) return false
  const { id, owner, stages, mode, freshness, anchor, related, source } = card
  if (!label(id) || !methodId.test(id) || !codes.owner.includes(owner) || !codes.mode.includes(mode) ||
      !['stable', 'recheck', 'conflict'].includes(freshness) ||
      !unique(stages, 1, codes.stage.length) || !stages.every(stage => codes.stage.includes(stage)) ||
      !unique(related, 1, 3) || related.includes(id) ||
      !related.every(ref => methodId.test(ref) || /^E[1-9]\d?$/.test(ref))) return false

  if (!Number.isSafeInteger(anchor) || anchor < 1 || !fields(source, ['sha256', 'version', 'heading', 'origin']) ||
      !label(source.sha256) || !/^[a-f0-9]{64}$/.test(source.sha256) ||
      !label(source.version) || !label(source.heading) || !(source.origin === '' || label(source.origin))) return false
  return codes.lang.every(lang => fields(card[lang], [...prose, 'terms']) &&
    prose.every(key => label(card[lang][key])) && unique(card[lang].terms, 3, 7))
}

function validCatalog(book) {
  if (!fields(book, ['version', 'asOf', 'sources', 'experts', 'cards']) || book.version !== 1 ||
      !label(book.asOf) || !/^\d{4}-\d\d-\d\d$/.test(book.asOf) ||
      !fields(book.sources, Object.keys(shelves))) return false
  for (const [prefix, shelf] of Object.entries(shelves)) {
    const source = book.sources[prefix]
    if (!fields(source, ['root', 'repository', 'revision']) || source.root !== shelf.root ||
        source.repository !== shelf.repository || !label(source.revision) || !/^[a-f0-9]{40}$/.test(source.revision)) return false
  }
  const expertIds = Array.from({ length: 71 }, (_, i) => 'E' + (i + 1)).filter(id => id !== 'E58' && id !== 'E62')
  return fields(book.experts, expertIds) && Object.values(book.experts).every(label) &&
    Array.isArray(book.cards) && book.cards.every(validCard) &&
    new Set(book.cards.map(card => card.id)).size === book.cards.length
}

function shelfDirectory(prefix) {
  let path = homedir()
  for (const part of ['.local', 'share', 'dxb', 'skills', ...shelves[prefix].root.split('/')]) {
    path = join(path, part)
    if (!lstatSync(path).isDirectory()) throw new Error('missing_shelf')
  }
  return path
}

function sourceMatches(card) {
  const [prefix, slug] = card.id.split('/')
  try {
    const dir = join(shelfDirectory(prefix), slug)
    if (!lstatSync(dir).isDirectory()) return false
    const file = join(dir, 'SKILL.md')
    if (!lstatSync(file).isFile()) return false
    const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    let bytes
    try {
      if (!fstatSync(fd).isFile()) return false
      bytes = readFileSync(fd)
    } finally {
      closeSync(fd)
    }
    const { sha256, version, heading } = card.source
    if (createHash('sha256').update(bytes).digest('hex') !== sha256) return false
    // Only the pinned front matter format and the exact heading are evidence.
    const lines = bytes.toString('utf8').split(/\r?\n/)
    const end = lines.indexOf('---', 1)
    if (lines[0] !== '---' || end < 1 || card.anchor <= end + 1) return false
    const header = lines.slice(1, end)
    const versionLine = header.find(line => /^\s*version:/.test(line))
    return header.includes('name: ' + slug) &&
      versionLine?.match(/^\s*version:\s*["']?([\w.+-]+)["']?\s*$/)?.[1] === version &&
      lines[card.anchor - 1]?.match(/^#{1,6}\s+(.+)$/)?.[1].trim() === heading
  } catch {
    return false
  }
}

function verify(book) {
  const ids = new Set(book.cards.map(card => card.id))
  const counts = {}
  for (const [prefix, shelf] of Object.entries(shelves)) {
    counts[prefix] = book.cards.filter(card => card.id.startsWith(prefix + '/')).length
    if (counts[prefix] !== shelf.count) return { error: 'wrong_count' }
    try {
      const root = shelfDirectory(prefix)
      for (const entry of readdirSync(root, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) return { error: 'redirected_entry' }
        if (!entry.isDirectory() || ids.has(prefix + '/' + entry.name)) continue
        if (lstatSync(join(root, entry.name, 'SKILL.md'), { throwIfNoEntry: false }))
          return { error: 'extra_source' }
      }
    } catch {
      return { error: 'missing_shelf' }
    }
  }
  const broken = book.cards.filter(card => card.related.some(id => !ids.has(id) && !Object.hasOwn(book.experts, id)))
  if (broken.length) return { error: 'broken_reference', ids: broken.map(card => card.id) }
  const changed = book.cards.filter(card => !sourceMatches(card))
  if (changed.length) return { error: 'source_mismatch', ids: changed.map(card => card.id) }
  return { ok: true, counts, scope: 'inventory_only' }
}

function read(book, id, lang = 'en') {
  const card = book.cards.find(entry => entry.id === id)
  if (!card || card.mode === 'hold') return { error: 'unavailable_method' }
  if (!sourceMatches(card)) return { error: 'source_mismatch' }
  const { owner, stages, mode, freshness, related, source, anchor } = card
  const { title, need, method, limit, compare, measure } = card[lang]
  const { repository, revision } = book.sources[id[0]]
  return {
    id, owner, stages, mode, freshness, title, need, method, limit, compare, measure, related,
    scope: 'reference_only',
    source: { ...source, line: anchor, repository, revision, verified: true },
  }
}

function run(request) {
  if (!request) return { error: 'invalid_arguments' }
  let book
  try {
    book = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'))
    if (!validCatalog(book)) return { error: 'invalid_catalog' }
  } catch {
    return { error: 'invalid_catalog' }
  }
  const { command, text, options } = request
  if (command === 'verify') return verify(book)
  if (command === 'read') return read(book, text, options.lang)
  return search(book, text, options)
}

const result = run(parse(process.argv.slice(2)))
if (result.error) process.exitCode = 1
console.log(JSON.stringify(result))
