// Bundle the same discovery code and curated data used by the local reader.
import { readFileSync, writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
if (args.length > 1 || (args.length && args[0] !== '--check')) {
  throw new Error('Usage: node render.mjs [--check]')
}

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const output = new URL('../../../work/Codex/2026-12-17 - Teklif ve site paketi/Holding skills.html', import.meta.url)
const catalog = JSON.parse(read('catalog.json'))
const methods = read('methods.mjs')
if (!/^export function search\(/m.test(methods) || /<\/script/i.test(methods)) {
  throw new Error('Expected the standalone search module')
}

const blocks = {
  catalog: JSON.stringify(catalog).replaceAll('<', '\\u003c'),
  methods: methods.replace(/^export function search\(/m, 'function search('),
}
const html = read('reference.html').replace(/<!-- (catalog|methods) -->/g, (_, key) => blocks[key])
if (args.length) {
  if (read(output) !== html) throw new Error('Offline reference is stale. Run node render.mjs')
} else {
  writeFileSync(output, html, 'utf8')
}
console.log(`${args.length ? 'Verified' : 'Wrote'} offline reference · ${catalog.asOf} · ${catalog.cards.length} entries`)
