import { createServer, createConnection, type Socket } from "node:net";
import { once } from "node:events";
import { bounded, until } from "./limits.ts";

export async function maker(path?: string) {
  const sockets = new Set<Socket>();
  let count = 0;
  const server = createServer(socket => {
    sockets.add(socket);
    count++;
    socket.on("close", () => sockets.delete(socket));
    socket.on("error", () => socket.destroy());
    socket.pipe(socket);
  });
  if (path) server.listen(path);
  else server.listen(0, "127.0.0.1");
  await bounded("test listener", once(server, "listening"));
  const address = server.address()!;
  // Prove the exact endpoint answers from an ordinary process before asking
  // a room to reach it. Counts below cover only the room's requests.
  const plain = typeof address === "string" ? createConnection(path!) : createConnection(address.port, "127.0.0.1");
  try {
    const reply = once(plain, "data");
    plain.write("x");
    const [byte] = await bounded("listener control", reply);
    if (byte.toString() !== "x") throw Error("wrong listener control reply");
  } finally { plain.destroy(); }
  await until("listener control to leave", () => sockets.size === 0);
  count = 0;
  return {
    address: typeof address === "string" ? address : "127.0.0.1:" + address.port,
    sockets, count: () => count,
    async stop() {
      for (const socket of sockets) socket.destroy();
      await new Promise<void>(resolve => server.close(() => resolve()));
    },
  };
}
