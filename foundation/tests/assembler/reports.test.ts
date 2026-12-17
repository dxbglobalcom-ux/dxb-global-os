import { expect, test } from "vitest"
import { product, refused, run, other, leak } from "./public.ts"
import { clear, doubt, refuse, readOrder, revision } from "./screen.ts"

// Evaluate the emitted declaration against actual calls, separately from reportFor.
// Only the JSON Schema vocabulary needed for a flat report and its three alternatives.
type Schema = {
  type?: string | string[], required?: string[], properties?: Record<string, Schema>,
  additionalProperties?: boolean, const?: unknown, enum?: unknown[], pattern?: string,
  minLength?: number, maxLength?: number, anyOf?: Schema[], oneOf?: Schema[], allOf?: Schema[],
  not?: Schema, if?: Schema, then?: Schema, else?: Schema,
}
function permits(schema: Schema | boolean, value: unknown): boolean {
  if (typeof schema === "boolean") return schema
  if (schema.type && ![schema.type].flat().includes(value === null ? "null" : Array.isArray(value) ? "array" : typeof value)) return false
  if ("const" in schema && schema.const !== value) return false
  if (schema.enum && !schema.enum.includes(value)) return false
  if (typeof value === "string") {
    const length = [...value].length
    if (length < (schema.minLength ?? 0) || length > (schema.maxLength ?? Infinity)) return false
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) return false
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if (schema.required?.some(key => !Object.hasOwn(value, key))) return false
    for (const [key, item] of Object.entries(value)) {
      if (!permits(schema.properties?.[key] ?? schema.additionalProperties ?? true, item)) return false
    }
  }
  const matches = (branch: Schema) => permits(branch, value)
  if (schema.if && !permits(matches(schema.if) ? schema.then ?? true : schema.else ?? true, value)) return false
  if (schema.oneOf && schema.oneOf.filter(matches).length !== 1) return false
  if (schema.allOf && !schema.allOf.every(matches)) return false
  if (schema.anyOf && !schema.anyOf.some(matches)) return false
  return !schema.not || !matches(schema.not)
}

test("the advertised schema and the actual report independently enforce the shape of all alternatives", async () => {
  const api = await product()
  const {packet} = await readOrder(api)
  const schema = packet.tools[0].inputSchema
  for (const answer of ["clear", "doubt", "refuse", "invented"]) {
    for (const ruling of [null, refuse.ruling]) for (const line of [null, doubt.line]) for (const quote of [null, refuse.quote]) {
      const report = {answer, ruling, line, quote}
      const legal =
        answer === "clear" && ruling === null && quote === null ||
        answer === "doubt" && line !== null && quote === null ||
        answer === "refuse" && line !== null && ruling !== null && quote !== null
      expect(permits(schema, report), JSON.stringify(report)).toBe(legal)
      if (legal && line !== null) {
        expect(api.reportFor(packet, run, report)).toStrictEqual({run, answer, ruling, about: line, quote, ruling_at: revision})
      } else {
        await refused(api, "screen.report", () => api.reportFor(packet, run, report))
      }
    }
  }
  const omitted = Object.keys(refuse).map(key => Object.fromEntries(Object.entries(refuse).filter(([field]) => field !== key)))
  const extra = ["run", "ruling_at", "about", "artifact", "manifestHash", "answerKey"].map(key => ({...refuse, [key]: leak}))
  for (const bad of [null, [], ...omitted, ...extra, {...refuse, line: false}, {...refuse, quote: 42}, {...doubt, ruling: 1}]) {
    expect(permits(schema, bad)).toBe(false)
    await refused(api, "screen.report", () => api.reportFor(packet, run, bad))
  }
})

test("authority, visibility and Unicode edges are checked against the exact packet", async () => {
  const api = await product()
  const {packet} = await readOrder(api)
  const line = "A"+"🪺".repeat(299)
  const quote = "B"+"🐦".repeat(999)
  for (const report of [{...refuse, line, quote}, {...refuse, line: "A", quote: "B"}, {...doubt, ruling: "blue"}]) {
    expect(permits(packet.tools[0].inputSchema, report)).toBe(true)
    expect(api.reportFor(packet, run, report)).toStrictEqual({run, answer: report.answer, ruling: report.ruling,
      about: report.line, quote: report.quote, ruling_at: revision})
  }
  for (const bad of [
    {...refuse, ruling: "blue"}, {...doubt, ruling: "other"}, {...refuse, ruling: "other"},
    ...["", " ", " x", "x ", "\u200b", "a\nb", "a\u0085b", line+"a"].map(line => ({...refuse, line})),
    ...["", "   ", "\u200b", quote+"x"].map(quote => ({...refuse, quote})),
  ]) await refused(api, "screen.report", () => api.reportFor(packet, run, bad))
  await refused(api, "context.binding", () => api.reportFor({...packet}, run, refuse))
  await refused(api, "context.binding", () => api.reportFor(packet, other, refuse))
  await refused(api, "context.binding", () => api.reportFor(packet, run, clear, {}))
})
