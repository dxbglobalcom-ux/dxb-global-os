import type { Doors } from "../../chain/src/doors.ts"

export type Definition = {name: string, description: string, inputSchema: Record<string, unknown>}
export type Limits = {desk: number, memory: number, book: number, total: number, reserve: number}
export type Subject = {artifact: number, manifestHash: string}
export type Ask = {
  run: string
  model: string
  seat: {role: string, data: string[], tools: string[]}
  tools: Definition[]
  limits?: Partial<Limits>
} & (
  | {mode: "turn" | "work", book: null | {id: string, version: number, needs: string[], short: string}, withoutBook?: boolean}
  | {mode: "screen", book: null}
  | {mode: "delivery", book: null, delivery: Subject & {inspectionTool: string}}
)

export type DeskRow = Doors["desk_read"]["returns"][number] & {slice_key: string}
export type Head = Doors["desk_headlines"]["returns"][number]
export type Opening = Doors["desk_open"]["returns"][number]
export type Rulings = Doors["rulings_read"]["returns"]
export type Prepared = Subject & {
  run: string
  rulingAt: string
  rulings: Rulings
  previous: null | {allowed: boolean, words: string | null, at: string}[]
}
type Door = "desk_read" | "desk_headlines" | "desk_open" | "memory_recall" | "order_read" | "rulings_read"
/** Trusted service object. Implement each supplied reader as an own function
 * property. Calls retain the object as their receiver. Only unconditional
 * reads for the selected mode must be present at session creation. */
export type Reads = Partial<{
  [K in Door]: (args: Doors[K]["args"]) => Promise<K extends "desk_read" ? DeskRow[] : Doors[K]["returns"]>
} & {preparedDelivery: (args: Subject & {run: string}) => Promise<Prepared>}>

export const sections = Object.freeze(["spec", "answer", "card", "brief", "terms", "decision", "plan", "handover",
  "check_note", "input", "own_result", "own_note", "note", "open_item", "result"] as const)
export type Section = typeof sections[number]
export type Lookup = {entry: number, page?: number} | {section: Section | "all", after: number}
export type Recall = {kind: string | null, key: string | null, after: string | null}
export const observations = Object.freeze(["input", "previousThinking", "tools", "toolResults", "answerReserved"] as const)
type Reading = typeof observations[number]
export type Turn = {
  append?: {speaker: "ceo" | "worker" | "tool", text: string}[]
  page?: string | null
  lookup?: Lookup
  briefPage?: number
  memory?: Recall
  observed?: Partial<Record<Reading, number>>
}
export type Report = {answer: "clear" | "refuse" | "doubt", line: string | null,
  ruling: string | null, quote: string | null}
export type ReportArgs = Doors["screen_report"]["args"] & {artifact?: number}
export type Binding = {run: string, sliceKey: string | null, deskAt: number | null, rulingAt: string | null}
  & Partial<Subject>
export const frames = Object.freeze(["seat", "standing", "book", "tools", "slice", "opened", "history", "memory", "turn"] as const)
type Measure = {characters: number, bytes: number}
export type Packet = {
  binding: Binding
  tools: Definition[]
  usage: Measure & {
    model: string, turn: number, reserve: number, deskRows: number, opens: number
    tokens: Record<Reading, number | "not observed">
    shares: Record<typeof frames[number], Measure>
  }
}
export type Session = {
  selection: {model: string, effort: "medium"} | null
  turn(input: Turn): Promise<Packet>
}
