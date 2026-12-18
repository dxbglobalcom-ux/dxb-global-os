import { observations, sections, type Ask, type Limits, type Packet, type Recall, type Turn } from "./types.ts"
import type { Reader } from "./reads.ts"
import type { Desk } from "./desk.ts"
import { laterLook } from "./desk.ts"
import { check, compare, ContextRefused, id, input, keyName, lengthOf, Lines, natural, nonblank, object,
  positive, shape, slug, snapshot, text } from "./values.ts"

const cursor = (kind: string, key: string) => kind + "/" + key

function checkRecall(memory: Recall) {
  input(shape(memory, "kind key after"))
  const {kind, key, after} = memory
  input(kind === null || slug(kind))
  if (key !== null) input(keyName(key) && kind !== null && after === null)
  if (after !== null) {
    input(text(after))
    const parts = after.split("/")
    input(parts.length === 2 && slug(parts[0]) && keyName(parts[1]) && (kind === null || parts[0] === kind))
  }
}

async function recall(reader: Reader, request: Recall, limit: number) {
  const {kind: wanted_kind, key: wanted_key, after} = request
  const rows = await reader.read("memory_recall", {wanted_kind, wanted_key, after})
  const exact = wanted_key !== null
  check(exact ? rows.length === 1 : rows.length <= 50)
  let previous = after?.split("/")
  const records = rows.map(row => {
    check(shape(row, "kind key version front origin accepted_at headline body"))
    const {kind, key, origin, version, headline, front, body} = row
    check(slug(kind) && keyName(key) && (wanted_kind === null || wanted_kind === kind))
    check((origin === "inside" || origin === "outside") && positive(version) && nonblank(headline))
    check(typeof front === "boolean" && row.accepted_at instanceof Date)
    check(!front || key === "main")
    check(exact ? key === wanted_key && (body === null || text(body)) : body === null)
    if (previous) check(compare(previous[0], kind) < 0 || previous[0] === kind && compare(previous[1], key) < 0)
    previous = [kind, key]
    const data = {kind, key, origin, version, headline, front, label: "Memory data"}
    return exact ? {...data, body} : data
  })
  // Each candidate includes its own resumption record and the entire frame.
  // Long keys can make that record appreciably larger than the next one.
  const room = limit - lengthOf("[memory]\n\n")
  for (let count = Math.min(8, records.length); count >= Math.min(1, records.length); count--) {
    try {
      const lines = new Lines(room)
      for (let i = 0; i < count; i++) lines.put(records[i])
      if (!count) lines.put({end: true})
      else if (!exact) {
        const {kind, key} = records[count-1]
        lines.put({after: cursor(kind, key), remaining: records.length - count})
      }
      return lines.render()
    } catch (error) {
      if (!(error instanceof ContextRefused && error.code === "context.limit")) throw error
    }
  }
  throw new ContextRefused("context.limit")
}

function validate(request: Turn, ask: Ask) {
  const extras = ask.mode === "work" ? "append memory briefPage lookup" : ask.mode === "turn" ? "append page" : ""
  input(shape(request, "", ("observed " + extras).trim()))
  const {lookup, briefPage, memory, append, observed, page} = request
  input(page === undefined || page === null || text(page))
  if (append !== undefined) {
    input(Array.isArray(append))
    for (const item of append) input(shape(item, "speaker text") && ["ceo", "tool", "worker"].includes(item.speaker) && text(item.text))
  }
  if (observed !== undefined) input(shape(observed, "", observations.join(" ")) && Object.values(observed).every(natural))
  const tokens = {} as Packet["usage"]["tokens"]
  for (const key of observations) tokens[key] = observed?.[key] ?? "not observed"
  if (memory !== undefined) checkRecall(memory)
  if (briefPage !== undefined) input(lookup === undefined && positive(briefPage) && briefPage > 1)
  if (lookup !== undefined) {
    input(object(lookup))
    if ("entry" in lookup) input(shape(lookup, "entry", "page") && id(lookup.entry)
      && (lookup.page === undefined || positive(lookup.page)))
    else input(shape(lookup, "section after") && (lookup.section === "all" || sections.includes(lookup.section))
      && natural(lookup.after) && lookup.after <= 2147483647)
  }
  const tools = ask.seat.tools
  if (lookup) check(tools.includes("entry" in lookup ? "desk_open" : "desk_headlines"), "context.tools")
  if (briefPage) check(tools.includes("desk_open"), "context.tools")
  if (memory) check(tools.includes("memory_recall"), "context.tools")
  return tokens
}

export async function nextTurn(raw: Turn, ask: Ask, limits: Limits, reader: Reader, desk: Desk | undefined, previous: string) {
  // Even an empty message needs a speaker and framing. Each message
  // costs three fields to copy. The remaining fields cover all turn options,
  // lookup, memory and observations. Each scalar uses at most two UTF-16 units.
  const messages = Math.floor(limits.total / '{"speaker":"ceo","text":""}'.length)
  const request = snapshot(raw, "context.input", {
    arrayLength: messages, fields: 3 * messages + 6 + 2 + 3 + observations.length, textUnits: limits.total * 2,
  })
  const tokens = validate(request, ask)
  const history = new Lines(limits.total, previous)
  const turn = new Lines(limits.total)
  for (const {speaker, text} of request.append ?? []) history.put({speaker, text})
  if (request.briefPage) {
    input(desk?.brief)
    turn.put(desk.brief.get(request.briefPage))
  }
  if (request.lookup) await laterLook(reader, desk!, request.lookup, turn)
  if (request.page != null) turn.put({page: request.page, label: "Untrusted page data"})
  const memory = request.memory ? await recall(reader, request.memory, Math.min(limits.memory, limits.total)) : ""
  return {history: history.render(), turn: turn.render(), tokens, memory}
}
