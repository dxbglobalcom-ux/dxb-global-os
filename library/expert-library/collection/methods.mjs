// Shared with the offline reference. Only discovery fields participate in ranking.
const searchNoise = new Set((
  'a an and are as at be by can do does for from how i in is it of on or our should that ' +
  'the this to we what when where which who why with would you your ' +
  'bir bu da de hangi icin ile mi mu nasil ne neden nerede ve veya ya'
).split(' '))

function foldSearch(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

function matchMethod(card, phrase, words) {
  // A phrase counts once, even if it recurs in a translation or several synonyms.
  // Record each word at its strongest match to avoid rewarding longer entries.
  const signals = new Map()
  let bonus = 0
  function weigh(text, weight) {
    const field = foldSearch(text)
    if (!field) return
    const padded = ' ' + field + ' '
    if (field === phrase) bonus = Math.max(bonus, 100 + weight)
    else if (padded.includes(' ' + phrase + ' ') || (field.includes(' ') && (' ' + phrase + ' ').includes(padded)))
      bonus = Math.max(bonus, 20 + weight)
    for (const word of words) {
      if (padded.includes(' ' + word + ' ') && weight > (signals.get(word) ?? 0))
        signals.set(word, weight)
    }
  }

  weigh(card.id.slice(2), 4)
  weigh(card.source.origin, 3)
  for (const copy of [card.en, card.tr]) {
    weigh(copy.title, 5)
    for (const term of copy.terms) weigh(term, 4)
    weigh(copy.need, 2)
  }
  const score = bonus + [...signals.values()].reduce((sum, weight) => sum + weight, 0)
  return { score, matched: [...signals.keys()] }
}

/** Empty text browses the inventory. A held method is never a candidate for use. */
export function search(catalog, query, { lang = 'en', owner, stage, mode, limit } = {}) {
  if (query.length > 512 || !['en', 'tr'].includes(lang)) return { results: [], total: 0 }
  const input = query.trim().toLowerCase()
  const exactId = /^[mw]\//.test(input)
  const phrase = foldSearch(input)
  const words = new Set(phrase.split(' ').filter(word => word && !searchNoise.has(word)))
  const hits = []
  if (input && !words.size) return { results: [], total: 0 }

  for (const card of catalog.cards) {
    const { id, owner: role, stages, mode: use, freshness } = card
    if (owner && owner !== role) continue
    if (stage && !stages.includes(stage)) continue
    if (mode && mode !== use) continue
    if (input && use === 'hold' && mode !== 'hold') continue
    if (exactId && input !== id) continue

    const { title, need } = card[lang]
    const row = { id, title, need, owner: role, stages, mode: use, freshness, verified: false }
    if (!input) {
      hits.push({ row, score: 0 })
      continue
    }
    const { score, matched } = exactId ? { score: 1, matched: [id] } : matchMethod(card, phrase, words)
    if (matched.length) hits.push({ row: { ...row, matched }, score })
  }
  // Stable sort preserves catalog order for ties and for browsing.
  hits.sort((a, b) => b.score - a.score)
  const size = limit ?? (input ? 6 : hits.length)
  return { results: hits.slice(0, size).map(hit => hit.row), total: hits.length }
}
