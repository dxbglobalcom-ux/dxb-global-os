import { types } from "node:util"

export type Code = "context.input" | "context.source" | "context.tools" | "context.read" | "context.binding"
  | "memory.no_such_entry" | "context.limit" | "context.moved" | "context.busy" | "context.standing" | "screen.report" | "screen.no_rulings"

export class ContextRefused extends Error {
  readonly code: Code
  constructor(code: Code) {
    super(code)
    this.code = code
    this.stack = "ContextRefused " + code
  }
}

export function check(valid: unknown, code: Code = "context.source"): asserts valid {
  if (!valid) throw new ContextRefused(code)
}

export function input(valid: unknown): asserts valid {
  check(valid, "context.input")
}

export const text = (value: unknown): value is string => typeof value === "string"
export const nonblank = (value: unknown): value is string => text(value) && /[^\p{White_Space}\p{C}\p{M}]/u.test(value)
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const slug = (value: unknown): value is string => text(value) && slugPattern.test(value)
export const keyName = (value: unknown): value is string => text(value) && value.length <= 64 && slug(value)
export const natural = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0
export const positive = (value: unknown): value is number => natural(value) && value > 0
export const id = (value: unknown): value is number => positive(value) && value <= 2147483647
export const uuid = (value: unknown): value is string => text(value)
  && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/iu.test(value) && /[1-9a-f]/iu.test(value)
export const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value) && !types.isDate(value)

export function shape(value: unknown, keys: string, optional = "") {
  if (!object(value)) return false
  const required = keys ? keys.split(" ") : []
  const allowed = optional ? required.concat(optional.split(" ")) : required
  return required.every(key => Object.hasOwn(value, key)) && Object.keys(value).every(key => allowed.includes(key))
}

export function compare(a: string, b: string) {
  return Buffer.compare(Buffer.from(a), Buffer.from(b))
}

type CopyBudget = {fields: number, arrayLength?: number, textUnits?: number, dates?: boolean}

// Read data descriptors only. JSON re-encoding would run getters and toJSON,
// silently erase properties and allow invalid scalar values to reach the prompt.
export function snapshot<T>(value: T, code: Code, budget: CopyBudget): T {
  let {fields, arrayLength = fields, textUnits = Infinity, dates = false} = budget
  const overflow = code === "context.binding" || code === "screen.report" ? code : "context.limit"
  const done = new Map<object, object>()
  const path = new Set<object>()
  function copy(item: unknown): unknown {
    if (item === null || typeof item === "boolean" || Number.isFinite(item)) return item
    if (text(item)) {
      textUnits -= item.length
      check(textUnits >= 0, overflow)
      check(!/[\ud800-\udfff]/u.test(item), code)
      return item
    }
    check(typeof item === "object" && !types.isProxy(item) && !path.has(item), code)
    if (dates && types.isDate(item)) {
      const ms = Date.prototype.getTime.call(item)
      check(Number.isFinite(ms) && !Reflect.ownKeys(item).length, code)
      return new Date(ms)
    }
    if (done.has(item)) return done.get(item)
    const array = Array.isArray(item)
    const proto = Object.getPrototypeOf(item)
    check(array ? proto === Array.prototype : proto === null || proto === Object.prototype, code)
    // Ordinary arrays have an own length data property. Reject a batch
    // before allocating its key list and reserve all siblings before descent.
    if (array) check(item.length <= arrayLength && item.length <= fields, overflow)
    const keys = Reflect.ownKeys(item)
    if (array) check(keys.length === item.length + 1, code)
    fields -= array ? item.length : keys.length
    check(fields >= 0, overflow)
    const result = array ? [] : {}
    path.add(item)
    for (const [index, key] of keys.entries()) {
      if (array && key === "length") continue
      check(text(key) && !/[\ud800-\udfff]/u.test(key) && (!array || key === String(index)), code)
      const field = Object.getOwnPropertyDescriptor(item, key)
      check(field?.enumerable && Object.hasOwn(field, "value"), code)
      Object.defineProperty(result, key, {value: copy(field.value), writable: true, enumerable: true, configurable: true})
    }
    path.delete(item)
    done.set(item, result)
    return result
  }
  try {
    return copy(value) as T
  } catch (error) {
    if (error instanceof ContextRefused) throw error
    throw new ContextRefused(code)
  }
}

// Desk projections arrive as JSON text. Keep the original text for delivery
// and validate the decoded values separately before using any of their fields.
export function projectionData(body: string): unknown {
  try {
    return snapshot(JSON.parse(body), "context.source", {fields: body.length})
  } catch {
    throw new ContextRefused("context.source")
  }
}

export function freeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const item of Object.values(value)) freeze(item)
    Object.freeze(value)
  }
  return value
}

export function lengthOf(value: string) {
  let n = 0
  for (let i = 0; i < value.length; i++, n++) if (value.codePointAt(i)! > 0xffff) i++
  return n
}

// Encode directly in byte order, even for integer-looking object keys.
// Limit growing output before joining an oversized list or escaped string.
export function json(value: unknown, limit: number): string {
  const chunks: string[] = []
  function add(chunk: string) {
    limit -= lengthOf(chunk)
    check(limit >= 0, "context.limit")
    chunks.push(chunk)
  }
  function encode(item: unknown) {
    if (Array.isArray(item)) {
      add("[")
      for (const [i, child] of item.entries()) {
        if (i) add(",")
        encode(child)
      }
      add("]")
    } else if (object(item)) {
      add("{")
      for (const [i, key] of Object.keys(item).sort(compare).entries()) {
        if (i) add(",")
        encode(key)
        add(":")
        encode(item[key])
      }
      add("}")
    } else if (text(item)) {
      check(item.length <= limit * 2, "context.limit")
      add(JSON.stringify(item).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029").replace(/\u0085/g, "\\u0085"))
    } else {
      check(item === null || typeof item === "boolean" || Number.isFinite(item))
      add(JSON.stringify(item))
    }
  }
  encode(value)
  return chunks.join("")
}

export class Lines {
  private lines: string[] = []
  private room: number
  constructor(limit: number, previous = "") {
    this.room = limit - lengthOf(previous)
    if (previous) this.lines.push(previous)
  }
  put(value: unknown) {
    const line = json(value, this.room)
    this.room -= lengthOf(line) + (this.lines.length ? 1 : 0)
    check(this.room >= 0, "context.limit")
    this.lines.push(line)
  }
  render() {
    return this.lines.join("\n")
  }
}
