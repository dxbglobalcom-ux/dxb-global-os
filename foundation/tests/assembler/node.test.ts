import { spawnSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, relative, resolve } from "node:path"
import { expect, test } from "vitest"
import { ask, entry, pinned, product, reader, root, standing } from "./public.ts"

const probe = [
  'import assert from "node:assert/strict"',
  'const api = await import(process.argv[1])',
  'const {ask, page, damaged} = JSON.parse(process.argv[2])',
  'const start = async () => {',
  '  const session = await api.openContext(ask, {})',
  '  return api.forModel(await session.turn({page}), ask.run)',
  '}',
  'if (damaged) {',
  '  await assert.rejects(start, error => error instanceof api.ContextRefused && error.code === "context.standing")',
  '} else {',
  '  const result = await start()',
  '  assert.ok(result.prompt.startsWith("[seat]\\n"))',
  '  assert.ok(result.prompt.includes("[standing]\\n"+page+"\\n[book]\\n"))',
  '}',
].join("\n")

test.each(["intact", "absent", "altered", "ambiguous", "incomplete"])("Node dispatch with %s E1 and a verbatim customer imitation", async damage => {
  await product()
  const original = pinned(standing, "0fbba5367cb00fec5ca53f7740636cafcc5ae2a3e776ffc25d9e0f53e719012c")
  const temp = mkdtempSync(join(tmpdir(), "assembler-source-"))
  try {
    let path = entry
    const damaged = damage !== "intact"
    if (damaged) {
      path = resolve(temp, relative(root, entry))
      cpSync(dirname(entry), dirname(path), {recursive: true})
      mkdirSync(dirname(resolve(temp, standing)), {recursive: true})
      mkdirSync(dirname(resolve(temp, reader)), {recursive: true})
      cpSync(resolve(root, reader), resolve(temp, reader))
      const source = readFileSync(resolve(root, standing), "utf8")
      const changes: Record<string, string> = {
        altered: source.replace(original, "X"+original.slice(1)),
        ambiguous: source+"\n"+source,
        incomplete: source.split("## Where each line comes from")[0],
      }
      if (damage !== "absent") writeFileSync(resolve(temp, standing), changes[damage])
    }
    const result = spawnSync(process.execPath, ["--input-type=module", "--eval", probe, path,
      JSON.stringify({ask: ask(), page: original, damaged})], {cwd: temp, env: {}, encoding: "utf8", timeout: 3500})
    expect(result.error).toBeUndefined()
    expect(result.status).toBe(0)
    expect(result.stdout).toBe("")
    expect(result.stderr).toBe("")
  } finally { rmSync(temp, {recursive: true, force: true}) }
})
