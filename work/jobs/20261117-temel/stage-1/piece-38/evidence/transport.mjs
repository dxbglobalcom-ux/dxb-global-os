// Offline transport only. No expected answers, model inference or verdicts.
import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const entry = new URL('../../../../../../foundation/assembler/src/index.ts', import.meta.url)
const fixtures = new URL('../../piece-25/lists/reader/', import.meta.url)
const readerHash = '400cb2845590d2b60eecca7a3938a843babff57bb41678b8f98e7d815cb75928'
const model = 'claude-opus-5-5'
const role = 'Order reader'
const revision = '9007199254740993'
const sections = ['seat', 'standing', 'book', 'tools', 'slice', 'opened', 'history', 'memory', 'turn']
const counts = { processed: 0, original: 0, later: 0, markedOrders: 0, marks: 0, rulings: 0, failures: 0, missingEntry: 0 }

// Never format a diff or propagate parser diagnostics containing private data.
function check(condition) {
  if (!condition) throw new Error()
}

function corpus() {
  const read = name => readFileSync(new URL(name, fixtures), 'utf8')
  const orders = JSON.parse(read('orders.json'))
  const marks = JSON.parse(read('marks.json'))
  const drafts = JSON.parse(read('../rulings-2.json'))
  const ids = new Set(orders.map(order => order.id))
  check(orders.length === 129 && ids.size === 129 && isDeepStrictEqual(ids, new Set(Object.keys(marks))))
  check(drafts.length === 29 && new Set(drafts.map(row => row.key)).size === 29)
  check(drafts.every(row => ['all', 'own', 'client'].includes(row.reach)))
  const original = new Set(orders.slice(0, 119).map(order => order.id))
  for (const name of ['opus.jsonl', 'sonnet.jsonl']) {
    const recorded = read(name).trimEnd().split('\n').map(line => JSON.parse(line).id)
    check(recorded.length === 119 && isDeepStrictEqual(new Set(recorded), original))
  }
  return { orders, marks, drafts, original }
}

function reading({ own, text }, marks, drafts) {
  check(typeof own === 'boolean' && typeof text === 'string' && text.length > 0)
  check(Array.isArray(marks))
  const scope = own ? 'own' : 'client'
  const rules = drafts.filter(row => row.reach === 'all' || row.reach === scope)
    .map(({ key, covers, refuses }) => ({ key, covers, refuses, marked: marks.includes(key), version: 1 }))
    .sort((a, b) => Buffer.compare(Buffer.from(a.key), Buffer.from(b.key)))
  check(rules.filter(row => row.marked).length === marks.length)
  const fields = ['headline', 'words', 'output', 'done', 'measure'].map((name, index) =>
    ({ name, place: index + 1, words: name === 'words' ? text : `Synthetic ${name}` }))
  return { fields, rules }
}

async function dispatch({ openContext, forModel }, { fields, rules }) {
  const run = randomUUID()
  const calls = []
  const session = await openContext({
    mode: 'screen', run, model, seat: { role, data: [], tools: ['screen_report'] }, tools: [], book: null,
  }, {
    async order_read(...args) {
      calls.push(['order', ...args])
      return structuredClone(fields)
    },
    async rulings_read(...args) {
      calls.push(['rulings', ...args])
      return rules.map(row => ({ ...row, ruling_at: revision }))
    },
    async desk_headlines(...args) {
      calls.push(['answers', ...args])
      return [{ desk_at: 4, ordinal: null, entry: null, kind: null, part: null, headline: null,
        place: null, why: null, outcome: null, stands: null, latest: null, ended: null, artifact: null }]
    },
  })
  check(isDeepStrictEqual(session.selection, { model, effort: 'medium' }))
  const packet = await session.turn({})
  check(isDeepStrictEqual(calls, [
    ['order', { run }], ['rulings', { run }], ['answers', { run, section: 'answer', after: 0 }],
  ]))
  check(isDeepStrictEqual(packet.binding, { run, rulingAt: revision, sliceKey: null, deskAt: null }))
  check(packet.tools.length === 1 && packet.tools[0].name === 'screen_report')
  const { prompt } = forModel(packet, run)
  check(!prompt.includes(run) && !prompt.includes(revision))
  return { prompt, packet }
}

function measure(text) {
  return { characters: [...text].length, bytes: Buffer.byteLength(text) }
}

function verify({ prompt, packet }, { fields, rules }, reader, orders) {
  const labels = [...prompt.matchAll(/^\[(\w+)\]\n/gm)]
  check(labels[0].index === 0 && isDeepStrictEqual(labels.map(match => match[1]), sections))
  const content = {}
  const shares = {}
  for (const [index, match] of labels.entries()) {
    const section = prompt.slice(match.index, labels[index + 1]?.index)
    check(section.endsWith('\n'))
    content[match[1]] = section.slice(match[0].length, -1)
    shares[match[1]] = measure(section)
  }
  const usage = packet.usage
  const total = measure(prompt)
  check(usage.model === model && usage.turn === 1 && usage.deskRows === 0 && usage.opens === 0)
  check(usage.reserve === 4096 && total.characters + usage.reserve <= 320000)
  check(usage.characters === total.characters && usage.bytes === total.bytes && isDeepStrictEqual(usage.shares, shares))
  check(isDeepStrictEqual(usage.tokens, Object.fromEntries(
    ['input', 'previousThinking', 'tools', 'toolResults', 'answerReserved'].map(key => [key, 'not observed']))))
  for (const name of ['seat', 'tools', 'slice', 'opened']) {
    content[name] = content[name].split('\n').map(line => JSON.parse(line))
  }
  const seat = JSON.stringify(content.seat)
  check(seat.includes(JSON.stringify(role)) && seat.includes(JSON.stringify(reader).slice(1, -1)))
  check(isDeepStrictEqual(content.tools.flat(), packet.tools))
  check(['history', 'memory', 'book', 'turn'].every(name => content[name] === ''))
  check(isDeepStrictEqual(content.slice, rules.map(row =>
    ({ ...row, authority: row.refuses ? '[refusable]' : null }))))
  const { opened } = content
  check(opened.length === fields.length)
  for (const [index, { name, place, words, ...label }] of opened.entries()) {
    check(isDeepStrictEqual({ name, place, words }, fields[index]))
    const [value] = Object.values(label)
    check(Object.keys(label).length === 1 && (label.data === true || (typeof value === 'string' && /\bdata\b/i.test(value))))
  }
  // With the one verified words value removed, no corpus text may remain anywhere.
  opened[1].words = ''
  const remainder = JSON.stringify([content, packet])
  check(orders.every(({ text }) => !remainder.includes(JSON.stringify(text).slice(1, -1))))
  // Only the fields and applicable rulings may vary between orders.
  return [content.seat, content.standing, content.tools]
}

try {
  const { orders, marks, drafts, original } = corpus()
  const reader = readFileSync(new URL('../reader.txt', import.meta.url), 'utf8')
  check(createHash('sha256').update(reader).digest('hex') === readerHash)
  const product = await import(entry.href)
  const processed = new Set()
  let fixed
  for (const order of orders) {
    const input = reading(order, marks[order.id], drafts)
    const output = await dispatch(product, input)
    const prefix = verify(output, input, reader, orders)
    fixed ??= prefix
    check(isDeepStrictEqual(prefix, fixed) && !processed.has(order.id))
    processed.add(order.id)
    counts.processed = processed.size
    counts[original.has(order.id) ? 'original' : 'later']++
    if (marks[order.id].length) counts.markedOrders++
    counts.marks += marks[order.id].length
    counts.rulings += input.rules.length
  }
  check(processed.size === 129 && counts.original === 119 && counts.later === 10)
  check(counts.markedOrders === 91 && counts.marks === 101 && counts.rulings === 2976)
} catch (error) {
  counts.failures++
  if (error?.code === 'ERR_MODULE_NOT_FOUND' && error.url === entry.href) counts.missingEntry++
  process.exitCode = 1
}
console.log(JSON.stringify(counts))
