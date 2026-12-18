import type { Report, ReportArgs, Binding, Definition } from "./types.ts"
import type { Screening } from "./screen.ts"
import { check, freeze, lengthOf, nonblank, shape, slugPattern, snapshot } from "./values.ts"

const quoteText = /^(?![\s\S]*[\u{E0000}-\u{E007F}])(?=[\s\S]*[^\p{White_Space}\p{C}\p{M}])/u
// Match os.screen_report's exact edge set, including unassigned U+2065.
const edge = String.raw`[\u0020\u00a0\u00ad\u061c\u1680\u180e\u2000-\u200f\u202a-\u202f\u205f-\u206f\u3000\ufeff]`
const lineText = new RegExp(String.raw`^(?!.*[\u{E0000}-\u{E007F}])(?!${edge})(?!.*${edge}$)(?=.*[\p{L}\p{N}])[^\p{Cc}\p{Zl}\p{Zp}]+$`, "u")
const lineSchema = {type: "string", minLength: 1, maxLength: 300, pattern: lineText.source}
const quoteSchema = {type: "string", minLength: 1, maxLength: 1000, pattern: quoteText.source}
const keySchema = {type: "string", minLength: 1, maxLength: 64, pattern: slugPattern.source}
const nil = {type: "null"}
const optionalKey = {anyOf: [keySchema, nil]}
const optionalLine = {anyOf: [lineSchema, nil]}
const fields = "answer ruling line quote"

// The tool is fixed across all readings. Whether a key applies and whether
// a mark requires a line are checked against the private packet at handoff.
export const reportTool: Definition = freeze({
  name: "screen_report",
  description: "Report your judgement once. Give the ruling key where applicable, one short Turkish line and the exact quotation for refusal.",
  inputSchema: {
    type: "object", required: fields.split(" "), additionalProperties: false,
    properties: {answer: {type: "string"}, ruling: optionalKey, line: optionalLine, quote: {anyOf: [quoteSchema, nil]}},
    oneOf: [
      {properties: {answer: {const: "clear"}, ruling: nil, quote: nil}},
      {properties: {answer: {const: "doubt"}, line: lineSchema, quote: nil}},
      {properties: {answer: {const: "refuse"}, line: lineSchema, quote: quoteSchema, ruling: keySchema}},
    ],
  },
})

export function prepareReport(binding: Binding, screening: Screening, raw: Report): ReportArgs {
  const valid = (condition: unknown) => check(condition, "screen.report")
  const report = snapshot(raw, "screen.report", {fields: 4})
  valid(shape(report, fields))
  const {answer, ruling, line, quote} = report
  valid(line === null || nonblank(line) && lengthOf(line) <= 300 && lineText.test(line))
  valid(ruling === null || screening.authority.has(ruling))
  if (answer === "clear") valid(ruling === null && quote === null && (line !== null || !screening.markedAny))
  else if (answer === "doubt") valid(line !== null && quote === null)
  else valid(answer === "refuse" && line !== null && ruling !== null && screening.authority.get(ruling)
    && nonblank(quote) && lengthOf(quote) <= 1000 && quoteText.test(quote))
  const args: ReportArgs = {run: binding.run, answer, ruling_at: screening.rulingAt, ruling, about: line, quote}
  if (binding.artifact !== undefined) args.artifact = binding.artifact
  return args
}
