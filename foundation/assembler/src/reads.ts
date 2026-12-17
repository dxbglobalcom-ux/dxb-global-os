import { types } from "node:util"
import type { Reads } from "./types.ts"
import { check, ContextRefused, input, snapshot, text } from "./values.ts"

type Ports = Required<Reads>
type Name = keyof Ports
const names: Name[] = ["desk_read", "desk_open", "desk_headlines", "order_read", "rulings_read", "memory_recall", "preparedDelivery"]

function outage(error: unknown) {
  if (!error || typeof error !== "object" || types.isProxy(error)) return false
  const code = Object.getOwnPropertyDescriptor(error, "code")?.value
  const message = Object.getOwnPropertyDescriptor(error, "message")?.value
  return code === "screen.no_rulings" || text(message) && message.startsWith("os.rulings_read: screen.no_rulings:")
}

// Capture the trusted methods once. Only the service can supply this adapter.
// A successful opening is a real receipt even when the turn subsequently fails.
export class Reader {
  readonly run: string
  opens = 0
  private ports = new Map<Name, (args: object) => Promise<unknown>>()

  constructor(run: string, reads: Reads) {
    this.run = run
    input(reads && typeof reads === "object" && !types.isProxy(reads) && !Array.isArray(reads))
    for (const name of names) {
      const field = Object.getOwnPropertyDescriptor(reads, name)
      if (!field) continue
      input(typeof field.value === "function" && !types.isProxy(field.value))
      this.ports.set(name, field.value)
    }
  }

  async read<K extends Name>(name: K, args: Omit<Parameters<Ports[K]>[0], "run">) {
    const method = this.ports.get(name)
    check(method, "context.read")
    let result: unknown
    try {
      result = await method({...args, run: this.run})
    } catch (error) {
      if ((name === "rulings_read" || name === "preparedDelivery") && outage(error)) throw new ContextRefused("screen.no_rulings")
      throw new ContextRefused("context.read")
    }
    if (name === "desk_open") this.opens++
    if (name !== "preparedDelivery") check(!types.isProxy(result) && Array.isArray(result))
    return snapshot(result, "context.source", name === "desk_open" || name === "memory_recall") as Awaited<ReturnType<Ports[K]>>
  }
}
