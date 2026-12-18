import { types } from "node:util"
import type { Ask, Limits, Reads } from "./types.ts"
import { check, ContextRefused, input, snapshot, text } from "./values.ts"

type Ports = Required<Reads>
type Name = keyof Ports
const names: Name[] = ["desk_read", "desk_open", "desk_headlines", "order_read", "rulings_read", "memory_recall", "preparedDelivery"]
const required: Record<Ask["mode"], Name[]> = {
  work: ["desk_read"], turn: [], screen: ["order_read", "rulings_read", "desk_headlines"], delivery: ["preparedDelivery"],
}

function reported(error: unknown, door: Name, expected: string) {
  if (!error || typeof error !== "object" || types.isProxy(error)) return false
  const code = Object.getOwnPropertyDescriptor(error, "code")?.value
  const message = Object.getOwnPropertyDescriptor(error, "message")?.value
  return code === expected || text(message) && message.startsWith("os." + door + ": " + expected + ":")
}

// Capture the trusted methods once. Only the service can supply this adapter.
// A successful opening is a real receipt even when the turn subsequently fails.
export class Reader {
  readonly run: string
  opens = 0
  private ports = new Map<Name, (args: object) => Promise<unknown>>()
  private readonly fields: number

  constructor(ask: Ask, reads: Reads, limits: Limits) {
    this.run = ask.run
    // Rows carry fewer properties than the desk charge or their rendered
    // record costs. A brief's source text does not spend this field budget.
    this.fields = Math.max(limits.total, limits.desk)
    input(reads && typeof reads === "object" && !types.isProxy(reads) && !Array.isArray(reads))
    for (const name of names) {
      const field = Object.getOwnPropertyDescriptor(reads, name)
      if (!field) continue
      const method = field.value
      input(typeof method === "function" && !types.isProxy(method))
      this.ports.set(name, args => Reflect.apply(method, reads, [args]))
    }
    for (const name of required[ask.mode]) check(this.ports.has(name), "context.read")
  }

  async read<K extends Name>(name: K, args: Omit<Parameters<Ports[K]>[0], "run">) {
    const method = this.ports.get(name)
    check(method, "context.read")
    let result: unknown
    try {
      result = await method({...args, run: this.run})
    } catch (error) {
      if ((name === "rulings_read" || name === "preparedDelivery") && reported(error, "rulings_read", "screen.no_rulings")) {
        throw new ContextRefused("screen.no_rulings")
      }
      if (name === "memory_recall" && "wanted_key" in args && args.wanted_key !== null
        && reported(error, name, "memory.no_such_entry")) throw new ContextRefused("memory.no_such_entry")
      throw new ContextRefused("context.read")
    }
    if (name === "desk_open") this.opens++
    if (name !== "preparedDelivery") check(!types.isProxy(result) && Array.isArray(result))
    const dates = name === "desk_open" || name === "memory_recall"
    return snapshot(result, "context.source", {dates, fields: this.fields}) as Awaited<ReturnType<Ports[K]>>
  }
}
