import { emptyHead } from "./desk.ts"
import { ask, ports, type Fields, type Product } from "./public.ts"

export const model = "claude-opus-5-5"
export const revision = "9223372036854775807"
export const screen = {...ask("screen", ["screen_report"]), model}
export const at = "2026-03-20T05:30:01.111111Z"
export const rules = [
  {ruling_at: revision, key: "blue", version: 45, covers: "Sample A", refuses: false, marked: true},
  {ruling_at: revision, key: "ochre", version: 18, covers: "Sample B", refuses: true, marked: false},
]
export const order = ["headline", "words", "output", "done", "measure"].map((name, i) =>
  ({place: i+1, name, words: "Field "+(i+1)+" 🐦"}))
export const clear = {answer: "clear", line: null, ruling: null, quote: null}
export const doubt = {...clear, answer: "doubt", line: "Bir soru."}
export const refuse = {...clear, answer: "refuse", line: "Bu örnek.", ruling: "ochre", quote: order[1].words}
export async function readOrder(api: Product, script: Fields = {}, request: Fields = screen) {
  const {reads, calls} = ports({order_read: order, rulings_read: rules, desk_headlines: [emptyHead], ...script})
  const session = await api.openContext(request, reads)
  return {session, packet: await session.turn({}), calls}
}

export const subject = {artifact: 777, manifestHash: "a1".repeat(32)}
export const inspectName = "inspect_sample"
export const delivery = {...ask("delivery", [inspectName, "screen_report"]), delivery: {...subject, inspectionTool: inspectName}}
