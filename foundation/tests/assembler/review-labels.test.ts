import { expect, test } from "vitest"
import { missing, opened, row, work } from "./desk.ts"
import { decoded, product, prompt, records, refused, sections, values } from "./public.ts"
import { readOrder } from "./screen.ts"

test("the card names only the specific front version missing at birth", async () => {
  const api = await product()
  const front = [
    {kind: "client-brand", origin: "outside", version: 6, whole: false, headline: "Palette", body: null},
    {kind: "client-language", origin: "outside", version: 8, whole: true, headline: "Language", body: "English"},
  ]
  const body = JSON.stringify({front, names: [], more: 0})
  const {session} = await work(api, [...missing(), row("card", 12, {body})])
  const details = records(sections(prompt(api, await session.turn({}))).opened)
  const notices = details.filter(item => item.entry === 12)
  expect(notices).toHaveLength(1)
  expect(values(notices[0])).toEqual(expect.arrayContaining(["client-brand", 6]))
  expect(values(notices[0])).not.toContain("client-language")
  expect(values(notices[0])).not.toContain(8)
  const notice = JSON.stringify(notices[0])
  expect(notice).toMatch(/birth|at creation|when .*created/i)
  expect(notice).toMatch(/not supplied|unavailable|not given|omitted|not provided/i)
})

test("a decision lookup accepts explicit page one just like the default and has no page two", async () => {
  const api = await product()
  const {session} = await work(api, missing(), {
    desk_open: [opened("decision", 9, "Keep the original trim")],
  }, ["desk_open"])
  const implicit = sections(prompt(api, await session.turn({lookup: {entry: 9}})))
  expect(decoded(implicit.turn)).toContain("Keep the original trim")
  await refused(api, "context.input", () => session.turn({lookup: {entry: 9, page: 2}}))
  const explicit = sections(prompt(api, await session.turn({lookup: {entry: 9, page: 1}})))
  expect(explicit.turn).toBe(implicit.turn)
})

test("the order reader locates rulings in [slice] and the order in [opened]", async () => {
  const api = await product()
  const {packet} = await readOrder(api)
  const {seat} = sections(prompt(api, packet))
  const clauses = decoded(seat).flatMap(value =>
    typeof value === "string" ? value.split(/[.!?\n;,]|\band\b/i) : [])
  expect({
    rulings: clauses.some(line => line.includes("[slice]") && /\brulings\b/i.test(line)),
    order: clauses.some(line => line.includes("[opened]") && /\border\b/i.test(line)),
  }).toStrictEqual({rulings: true, order: true})
})
