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

// Check common Turkish plural, possessive and case endings in order.
// Folding merges ı/i and ü/u, so each high vowel appears once.
const turkishEndings = [
  ['ler', 'lar'],
  ['i', 'u', 'si', 'su'],
  ['i', 'u', 'yi', 'yu', 'ni', 'nu', 'e', 'a', 'ye', 'ya', 'ne', 'na', 'de', 'da', 'te', 'ta',
    'nde', 'nda', 'den', 'dan', 'ten', 'tan', 'nden', 'ndan', 'in', 'un', 'nin', 'nun',
    'le', 'la', 'yle', 'yla']
]

// True when word is base plus at least one ending, each slot used at most once.
// Buffer n, s and y follow a vowel. An ending that opens with a vowel follows a consonant.
function inflects(word, base, slot = 0) {
  if (!word.startsWith(base)) return false
  if (word === base) return slot > 0
  const vowelFinal = /[aeiou]$/.test(base)
  for (let i = slot; i < turkishEndings.length; i++) {
    for (const ending of turkishEndings[i]) {
      const joins = /^[aeiou]/.test(ending) ? !vowelFinal : /^[nsy]/.test(ending) ? vowelFinal : true
      const next = base + ending
      if (joins && inflects(word, next, i + 1)) return true
    }
  }
  return false
}

function matchMethod(card, phrase, words) {
  // A phrase counts once, even if it recurs in a translation or several synonyms.
  // Record each word at its strongest match to avoid rewarding longer entries.
  const signals = new Map()
  let bonus = 0
  function weigh(text, weight, { keyword, turkish } = {}) {
    const field = foldSearch(text)
    if (!field) return
    const padded = ' ' + field + ' '
    const fieldWords = turkish ? field.split(' ').filter(base => base.length >= 5) : []
    if (field === phrase) bonus = Math.max(bonus, 100 + weight)
    else if (padded.includes(' ' + phrase + ' ') || (field.includes(' ') && (' ' + phrase + ' ').includes(padded)))
      bonus = Math.max(bonus, 20 + weight)
    // A curated one-word term named inside a longer request outranks incidental overlap.
    else if (keyword && words.has(field)) bonus = Math.max(bonus, 10 + weight)
    // An inflected Turkish form counts just below the same field's exact word.
    for (const word of words) {
      const credit = padded.includes(' ' + word + ' ') ? weight
        : fieldWords.some(base => inflects(word, base)) ? weight - 0.5 : 0
      if (credit > (signals.get(word) ?? 0)) signals.set(word, credit)
    }
  }

  weigh(card.id.slice(2), 4)
  weigh(card.source.origin, 3)
  for (const lang of ['en', 'tr']) {
    const copy = card[lang]
    const turkish = lang === 'tr'
    weigh(copy.title, 5, { turkish })
    for (const term of copy.terms) weigh(term, 4, { turkish, keyword: true })
    weigh(copy.need, 2, { turkish })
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
