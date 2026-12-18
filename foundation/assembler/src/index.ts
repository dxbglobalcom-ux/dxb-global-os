import { configure, instructions } from "./fixed.ts"
import { Reader } from "./reads.ts"
import { readDesk, type Desk } from "./desk.ts"
import { screenDelivery, screenOrder, type Screening } from "./screen.ts"
import { prepareReport } from "./report.ts"
import { nextTurn } from "./turn.ts"
import { check, ContextRefused, freeze, lengthOf, shape, snapshot } from "./values.ts"
import { frames, type Ask, type Binding, type Packet, type Reads, type Report,
  type ReportArgs, type Session, type Subject, type Turn } from "./types.ts"

export { ContextRefused }
export type { Ask, Binding, Definition, Limits, Lookup, Packet, Prepared, Reads, Recall, Report,
  ReportArgs, Session, Subject, Turn } from "./types.ts"

type Issued = {prompt: string, screening?: Screening}
const issued = new WeakMap<Packet, Issued>()

function authenticate(packet: Packet, run: string, proof: Subject[]) {
  const saved = issued.get(packet)
  check(saved && packet.binding.run === run, "context.binding")
  const {artifact, manifestHash} = packet.binding
  if (artifact === undefined) check(proof.length === 0, "context.binding")
  else {
    check(proof.length === 1, "context.binding")
    const subject = snapshot(proof[0], "context.binding", {fields: 2})
    check(shape(subject, "artifact manifestHash") && subject.artifact === artifact
      && subject.manifestHash === manifestHash, "context.binding")
  }
  return saved
}

export function forModel(packet: Packet, run: string, ...proof: [] | [Subject]) {
  return {prompt: authenticate(packet, run, proof).prompt}
}

export function reportFor(packet: Packet, run: string, report: Report, ...proof: [] | [Subject]): ReportArgs {
  const {screening} = authenticate(packet, run, proof)
  check(screening, "context.binding")
  return prepareReport(packet.binding, screening, report)
}

function render(parts: Record<typeof frames[number], string>, room: number) {
  const shares = {} as Packet["usage"]["shares"]
  let characters = 0
  let bytes = 0
  const prompt = frames.map(name => {
    const section = "[" + name + "]\n" + parts[name] + "\n"
    const size = {characters: lengthOf(section), bytes: Buffer.byteLength(section)}
    characters += size.characters
    bytes += size.bytes
    check(characters <= room, "context.limit")
    shares[name] = size
    return section
  }).join("")
  const offset = "[seat]\n".length + parts.seat.length + 1
  check(prompt.startsWith("[standing]\n" + parts.standing + "\n[book]\n", offset), "context.standing")
  return {prompt, shares, characters, bytes}
}

export async function openContext(request: Ask, reads: Reads): Promise<Session> {
  try {
    const {ask, limits, tools, bookText, toolsText, withheld} = configure(request)
    const {run, model, mode} = ask
    const reader = new Reader(ask, reads, limits)
    const {seat, standing} = await instructions(ask, limits.total)
    let desk: Desk | undefined
    let screening: (Screening & {opened: string}) | undefined
    if (mode === "work") desk = await readDesk(reader, limits)
    if (mode === "screen") screening = await screenOrder(reader, limits.total)
    if (mode === "delivery") screening = await screenDelivery(reader, limits.total, ask.delivery)
    const binding: Binding = {run, sliceKey: desk?.sliceKey ?? null, deskAt: desk?.deskAt ?? null,
      rulingAt: screening?.rulingAt ?? null}
    if (mode === "delivery") {
      binding.artifact = ask.delivery.artifact
      binding.manifestHash = ask.delivery.manifestHash
    }
    const slice = desk?.slice ?? screening?.slice ?? ""
    const opened = desk?.opened ?? screening?.opened ?? ""
    const selection = mode === "screen" ? {model, effort: "medium" as const} : null
    let busy = false
    let previous = ""
    let successful = 0
    return freeze({
      selection,
      async turn(input: Turn) {
        check(!busy, "context.busy")
        busy = true
        try {
          const {turn, history, memory, tokens} = await nextTurn(input, ask, limits, reader, desk, previous)
          const {prompt, shares, characters, bytes} = render({
            seat, standing, book: bookText, tools: toolsText, slice, opened, history, memory, turn,
          }, limits.total - limits.reserve - withheld)
          const usage = {model, tokens, shares, characters, bytes, reserve: limits.reserve, turn: successful + 1,
            opens: reader.opens, deskRows: desk?.deskRows ?? 0}
          const packet = freeze({binding, tools, usage})
          issued.set(packet, {prompt, screening})
          previous = history
          successful++
          return packet
        } catch (error) {
          if (error instanceof ContextRefused) throw error
          throw new ContextRefused("context.source")
        } finally {
          busy = false
        }
      },
    })
  } catch (error) {
    if (error instanceof ContextRefused) throw error
    throw new ContextRefused("context.input")
  }
}
