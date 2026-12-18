import { sections, type DeskRow, type Head, type Opening } from "./types.ts"
import type { Reader } from "./reads.ts"
import { check, id, lengthOf, natural, nonblank, object, positive, projectionData, shape, slug, text, uuid } from "./values.ts"

const maximum = new Map<string, number>([
  ["spec", 1], ["answer", 1], ["brief", 1], ["terms", 1], ["card", 1], ["plan", 1],
  ["handover", 1], ["own_result", 1], ["decision", 40], ["input", 20],
])
const outcomes = ["done", "failed", "broken", "lost", "outage", "withdrawn", "job_ended"]
const headKeys = "ordinal entry kind part headline place why outcome stands latest ended desk_at artifact"
const kinds = sections.filter(name => !["input", "check_note", "own_note", "own_result"].includes(name))
const kindOf = (section: string) => section === "own_result" ? "result"
  : section === "own_note" || section === "check_note" ? "note" : section

function validHeadline(title: unknown) {
  return nonblank(title) && lengthOf(title) <= 200 && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(title)
}

function validateStatus(row: Head | Opening) {
  const {kind, outcome, stands, part} = row
  check(kind && kinds.some(name => name === kind) && validHeadline(row.headline))
  check(part === null || uuid(part))
  check(outcome === null || ((kind === "result" || kind === "handover") && outcomes.includes(outcome)))
  if (kind === "result") {
    check(typeof stands === "boolean" && (!stands || outcome === "done"))
  } else check(stands === null)
}

function empty(row: Head, except: string[] = []) {
  return headKeys.split(" ").every(key =>
    key === "desk_at" || except.includes(key) || row[key as keyof Head] === null)
}

function validateHead(row: Head, section: string) {
  const {entry, artifact, part, latest, ended, place, why, kind, stands} = row
  check(id(row.ordinal))
  if (entry === null && artifact === null) {
    check(["spec", "brief", "result"].includes(section) && empty(row, ["ordinal", "part"]))
    check(section === "result" ? uuid(part) : part === null)
    return
  }
  check(part === null || uuid(part))
  if (section === "input") {
    check((place === null || nonblank(place)) && nonblank(why))
  } else if (section === "all") {
    check(entry === row.ordinal && latest === null && place === null && why === null)
  } else {
    check(place === null && why === null && kind === kindOf(section))
  }
  if (artifact !== null) {
    check(section === "input" && id(artifact) && entry === null && kind === null && validHeadline(row.headline))
    check(row.outcome === null && typeof stands === "boolean" && ended === null)
    check(latest === null || id(latest) && latest > artifact)
    return
  }
  check(id(entry))
  validateStatus(row)
  if (section === "result") check(uuid(part) && stands === true)
  if (latest !== null) {
    check(section === "input" && id(latest) && latest > entry && typeof ended === "boolean")
  } else check(ended === null)
}

export function checkedDesk(rows: DeskRow[], budget: number) {
  check(rows.length > 0 && rows.length <= Math.floor(budget / 80) + 7)
  const {slice_key, desk_at} = rows[0] ?? {}
  check(uuid(slice_key) && natural(desk_at))
  const counts = new Map<string, number>()
  const seen = new Set<string>()
  const order = new Map<string, number>(sections.map((name, i) => [name, i]))
  let charge = 600
  for (const row of rows) {
    check(shape(row, headKeys + " slice_key section body whole left_out"))
    const {section, ordinal, entry, whole, body, left_out} = row
    check(row.slice_key === slice_key && row.desk_at === desk_at && section && order.has(section))
    check(ordinal === null || id(ordinal))
    const address = section + "/" + ordinal
    check(!seen.has(address))
    seen.add(address)
    if (left_out !== null) {
      check(["check_note", "input", "own_result", "own_note", "note", "open_item", "result"].includes(section))
      check(id(left_out) && empty(row) && whole === null && body === null)
      continue
    }
    const count = (counts.get(section) ?? 0) + 1
    counts.set(section, count)
    check(count <= (maximum.get(section) ?? Infinity))
    validateHead(row, section)
    charge += 80 + lengthOf(row.headline ?? "")
    check(charge <= budget)
    check(entry === null ? whole === null : typeof whole === "boolean")
    check(body === null || whole === true && row.latest === null && text(body))
  }
  check(counts.has("spec") && counts.has("brief"))
  rows.sort((a,b) => order.get(a.section!)! - order.get(b.section!)!
    || (a.ordinal ?? Infinity) - (b.ordinal ?? Infinity))
  const originals = new Map<number, DeskRow>()
  for (const row of rows) {
    if (!row.entry) continue
    const original = originals.get(row.entry)
    if (!original) {
      if (row.whole && ["spec", "brief", "answer", "terms", "plan"].includes(row.section!)) check(row.body)
      originals.set(row.entry, row)
      continue
    }
    // Input notes name the sender, while own_note names the addressee.
    const separateParts = row.kind === "note" && (row.section === "input" || original.section === "input")
    check(row.kind === original.kind && (row.part === original.part || separateParts) && row.headline === original.headline
      && row.latest === original.latest && row.ended === original.ended && row.outcome === original.outcome
      && row.stands === original.stands && row.body === null)
  }
  return {sliceKey: slice_key, deskAt: desk_at}
}

export async function headlines(reader: Reader, section: string, after: number) {
  const rows = await reader.read("desk_headlines", {section, after})
  check(rows.length >= 1 && rows.length <= (maximum.get(section) ?? 50))
  const deskAt = rows[0]?.desk_at
  check(natural(deskAt))
  let cursor = after
  for (const row of rows) {
    check(shape(row, headKeys) && row.desk_at === deskAt)
    if (row.ordinal === null) {
      check(rows.length === 1 && empty(row))
      return {deskAt, rows: []}
    }
    validateHead(row, section)
    check(row.ordinal > cursor)
    cursor = row.ordinal
  }
  return {deskAt, rows}
}

export async function openEntry(reader: Reader, entry: number, expectedAt?: number) {
  const rows = await reader.read("desk_open", {entry})
  const row = rows[0]
  check(rows.length === 1 && shape(row, "kind part from_part outcome stands written_at headline body replaces replaced_by closes inputs places reasons desk_at artifacts"))
  check(natural(row.desk_at))
  if (expectedAt !== undefined) check(row.desk_at === expectedAt, "context.moved")
  validateStatus(row)
  check(row.written_at instanceof Date && (row.from_part === null || uuid(row.from_part)))
  check(row.body === null || text(row.body))
  check(row.replaces === null || id(row.replaces) && row.replaces < entry)
  check(row.replaced_by === null || id(row.replaced_by) && row.replaced_by > entry)
  check(typeof row.closes === "boolean" && (!row.closes || row.replaces !== null))
  const {inputs, artifacts, places, reasons} = row
  for (const list of [inputs, artifacts, places, reasons]) check(list === null || Array.isArray(list))
  const n = places?.length ?? 0
  check(n ? reasons?.length === n && inputs?.length === n && artifacts?.length === n
    : places === null && reasons === null && inputs === null && artifacts === null)
  for (let i = 0; i < n; i++) {
    const item = inputs?.[i] ?? null
    const file = artifacts?.[i] ?? null
    check((id(item) && file === null || id(file) && item === null) && (places![i] === null || nonblank(places![i])) && nonblank(reasons![i]))
  }
  return row
}

export function withheldFront(body: string) {
  const card = projectionData(body)
  check(object(card) && shape(card, "front names more") && Array.isArray(card.front)
    && Array.isArray(card.names) && natural(card.more))
  const withheld: {kind: string, version: number}[] = []
  for (const item of card.front) {
    check(shape(item, "kind version origin headline body whole"))
    const {kind, version, origin, headline, body, whole} = item
    check(slug(kind) && positive(version) && (origin === "inside" || origin === "outside") && nonblank(headline))
    check(typeof whole === "boolean" && (body === null || whole && text(body)))
    if (!whole) withheld.push({kind, version})
  }
  return withheld
}

export function status(row: Head | Opening) {
  const messages: string[] = []
  if ("artifact" in row && row.artifact !== null) {
    const pin = "@" + row.artifact
    messages.push("Pinned artifact " + pin + (row.stands ? " is in force" : " is not in force"))
    if (row.latest !== null) messages.push("Newer version @" + row.latest + ". " + pin + " remains the input")
    return messages
  }
  if ("latest" in row && row.latest !== null) messages.push((row.ended ? "Closed by " : "Replaced by ") + row.latest)
  if ("replaced_by" in row && row.replaced_by !== null) messages.push("Historical, replaced by " + row.replaced_by)
  if ("closes" in row && row.closes) messages.push("Closes " + row.replaces)
  if (row.kind === "result" || row.kind === "handover") {
    if (row.outcome !== "done") messages.push("Did not finish")
    if (row.stands === false) messages.push("Result no longer stands")
  }
  return messages
}
