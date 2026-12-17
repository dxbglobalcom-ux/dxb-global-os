import { lookup } from "node:dns/promises";
import { createServer, isIPv4, Socket } from "node:net";
import { address, type Report } from "./contract.ts";

function publicIPv4(ip: string) {
  const [a, b] = ip.split(".").map(Number);
  return isIPv4(ip) && a !== 0 && a !== 10 && a !== 127 && a < 224 &&
    !(a === 169 && b === 254) && !(a === 172 && b >= 16 && b <= 31) &&
    !(a === 192 && b === 168) && !(a === 100 && b >= 64 && b <= 127);
}

// Connect to the checked number. A second lookup would give the name another chance to change.
async function resolve(host: string) {
  if (isIPv4(host)) return host;
  const answers = await lookup(host, { all: true, family: 4 });
  if (!answers.length || !answers.every(a => publicIPv4(a.address))) throw Error();
  return answers[0].address;
}

export async function road(path: string, maker: string, fail: (error: Error) => void, token = "") {
  const [host, port] = maker.split(":");
  const counts = new Map<string, Report["asked"][number]>();
  const peers = new Set<Socket>();
  let closing = false;
  let pending: Promise<string> | undefined;
  function record(target?: string) {
    const readable = address(target) && (!token || !target.includes(token));
    const names = counts.size - Number(counts.has("unreadable")) - Number(counts.has("others"));
    const name = !readable ? "unreadable" : counts.has(target) || names < 50 ? target : "others";
    const row = counts.get(name) ?? { name, times: 0, let: 0 };
    counts.set(name, row);
    row.times++;
    return row;
  }

  const server = createServer(client => {
    client.on("error", () => client.destroy());
    if (closing) return client.destroy();
    const full = peers.size >= 32;
    peers.add(client);
    let remote: Socket | undefined;
    let timer: NodeJS.Timeout;
    let answered = false;
    client.once("close", () => {
      clearTimeout(timer);
      peers.delete(client);
      remote?.destroy();
    });
    function deny(code: number) {
      if (answered || closing || client.destroyed) return;
      answered = true;
      clearTimeout(timer);
      client.off("data", receive);
      remote?.destroy();
      client.end("HTTP/1.1 " + code + " Refused\r\nConnection: close\r\n\r\n", () => client.destroy());
    }
    if (full) return deny(503);

    async function tunnel(row: Report["asked"][number], extra: Buffer) {
      timer = setTimeout(() => deny(502), 20_000);
      pending ??= resolve(host).finally(() => { pending = undefined; });
      const ip = await pending;
      if (answered || closing || client.destroyed) return;
      const upstream = remote = new Socket();
      upstream.on("error", () => answered ? client.destroy() : deny(502));
      upstream.once("close", () => {
        if (!answered) deny(502);
        else if (!client.writableEnded) client.end();
      });
      upstream.connect(Number(port), ip, () => {
        if (answered || closing || client.destroyed) return upstream.destroy();
        answered = true;
        clearTimeout(timer);
        row.let++;
        client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
        if (extra.length) upstream.write(extra);
        upstream.pipe(client);
        client.pipe(upstream);
      });
    }

    const header = Buffer.alloc(16384);
    let used = 0;
    function receive(chunk: Buffer) {
      const previous = used;
      used += chunk.copy(header, used);
      const end = header.subarray(0, used).indexOf("\r\n\r\n", Math.max(0, previous - 3));
      if (end === -1 && used < header.length) return;
      client.pause();
      client.off("data", receive);
      clearTimeout(timer);
      const lines = end < 0 ? [] : header.toString("latin1", 0, end).split("\r\n");
      const match = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+) ([!-~]+) HTTP\/1\.[01]$/.exec(lines.shift() ?? "");
      const row = record(match?.[2]);
      if (!match || lines.some(line => !/^[!#$%&'*+.^_`|~0-9A-Za-z-]+:[\t -~]*$/.test(line))) return deny(400);
      if (match[1] !== "CONNECT") return deny(405);
      if (match[2] !== maker) return deny(403);
      void tunnel(row, chunk.subarray(end + 4 - previous)).catch(() => deny(502));
    }
    timer = setTimeout(() => { record(); deny(400); }, 10_000);
    client.on("data", receive);
  });
  await new Promise<void>((ready, reject) => {
    server.once("error", reject);
    server.listen(path, () => {
      server.off("error", reject);
      server.on("error", fail);
      ready();
    });
  });
  return () => new Promise<Report>(done => {
    closing = true;
    server.close(() => done({ asked: [...counts.values()] }));
    for (const socket of peers) socket.destroy();
  });
}
