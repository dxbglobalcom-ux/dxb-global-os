// The opening hook's clip(): a section over its budget is cut at the last sentence boundary inside it.
// The function is taken from the hook's own text, so the test measures the code that runs.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const HOOK = fileURLToPath(new URL('../../../.claude/hooks/spec-bootstrap.sh', import.meta.url))

function clip(text: string, budget: number): string[] {
  const script = `source <(sed -n '/^clip() {/,/^}/p' "$1"); clip "$2" "$3"`
  return execFileSync('bash', ['-c', script, 'clip', HOOK, text, String(budget)], { encoding: 'utf8' })
    .replace(/\n$/, '')
    .split('\n')
}

describe('clip(): the cut ends on a sentence', () => {
  it('prints a text inside its budget whole, with no notice', () => {
    expect(clip('İyi.', 50)).toEqual(['İyi.'])
  })
  it('a period at a line\'s end is a boundary: bullets that end ".\\n" and hold no ". "', () => {
    const out = clip('- one; two.\n- three; four.\n- five (six seven eight) nine', 40)
    expect(out[0]).toBe('- one; two.')
    expect(out[1]).toBe('- three; four.')
    expect(out[2]).toMatch(/^\(\+\d+ more lines/)
  })
  it('an absent boundary never wins: only ". " present, the cut backs off to it', () => {
    const out = clip('One. Two three four five six seven', 20)
    expect(out[0]).toBe('One.')
    expect(out[1]).toMatch(/^\(\+0 more lines/)
  })
  it('only " · " present: the cut backs off to it', () => {
    expect(clip('alpha · beta gamma delta epsilon', 20)[0]).toBe('alpha.')
  })
  it('the budget falling exactly after a line\'s closing period keeps that line', () => {
    // 'A. Son cümle.\n' is 15 bytes ("ü" is two): the whole first line fits
    const out = clip('A. Son cümle.\nDevamı', 15)
    expect(out[0]).toBe('A. Son cümle.')
    expect(out[1]).toMatch(/^\(\+1 more lines/)
  })
  it('always says that it cut', () => {
    const out = clip('merhabalar dünya', 6)
    expect(out[out.length - 1]).toMatch(/the cut paragraph continues/)
  })
})
