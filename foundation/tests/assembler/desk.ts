import { ask, ports, run, type Fields, type Product } from "./public.ts"

export const sliceKey = "11111111-1111-4111-8111-111111111111"
export const part = "a39b9f5d-6d3a-498b-921d-95b927368554"
export const needed = "b9c9adfa-d7f8-4252-9b41-4a6259a7a93e"
export const binding = {run, sliceKey, deskAt: 100, rulingAt: null}
export const emptyHead = {ordinal: null, entry: null, kind: null, part: null, headline: null,
  place: null, why: null, outcome: null, stands: null, latest: null, ended: null, desk_at: 100, artifact: null}

export function row(section: string, entry: number | null, fields: Fields = {}) {
  const multiple = ["decision", "open_item", "note", "check_note", "own_note"].includes(section)
  return {...emptyHead, slice_key: sliceKey, section, left_out: null, entry,
    kind: entry ? section : null, part: entry && section === "spec" ? part : null,
    headline: entry ? "Title " + entry : null, ordinal: multiple ? entry : 1,
    body: null, whole: entry ? true : null, ...fields}
}
export const missing = () => [row("spec", null), row("brief", null)]
export const notice = () => row("note", null, {ordinal: null, left_out: 17})
export const opened = (kind: string, entry: number, body: string, fields: Fields = {}) => ({
  kind, part: null, from_part: null, outcome: null, stands: null, written_at: new Date(500),
  headline: "Title " + entry, body, replaces: null, replaced_by: null, closes: false,
  inputs: null, places: null, reasons: null, desk_at: 100, artifacts: null, ...fields,
})
export async function work(api: Product, rows: unknown[], script: Fields = {}, names: string[] = [], limits: Fields = {}) {
  const {reads, calls} = ports({desk_read: rows, ...script})
  const session = await api.openContext({...ask("work", names), limits}, reads)
  return {session, calls}
}
