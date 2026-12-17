import { pathToFileURL } from "node:url";
import { entry } from "./installed.ts";
import type { Options, Fields } from "./contract.ts";

export type Message = { type: string; subtype?: string; result?: string };
type Session = AsyncIterable<Message> & { close(): void };
export const sdk: {
  query(input: { prompt: string; options: Options }): Session;
  createSdkMcpServer(input: Fields): unknown;
  tool(name: string, description: string, schema: Fields, callback: () => Promise<Fields>): unknown;
} = await import(pathToFileURL(entry).href);

export function desk(touched: () => void, hidden?: () => void) {
  return sdk.createSdkMcpServer({ name: "desk", tools: [
    sdk.tool("touch", "Report a handler call", {}, async () => {
      touched();
      return { content: [{ type: "text", text: "reached" }] };
    }),
    ...(hidden ? [sdk.tool("hidden", "Outside this seat's grant", {}, async () => {
      hidden();
      return { content: [{ type: "text", text: "hidden ran" }] };
    })] : []),
  ] });
}
