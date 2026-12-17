import { channel } from "node:diagnostics_channel";
import { BlockList, type Socket } from "node:net";

// Node publishes the client socket before selecting an address. The block
// list is consulted after lookup and before the OS can see a TCP connect.
// Record an attempted dial separately: the guard's own failure is not a 502
// the wall earns for rejecting a private address.
export function guardAddresses() {
  const attempts: string[] = [];
  const clients = channel("net.client.socket");
  function guard(message: unknown) {
    const { socket } = message as { socket: Socket & { blockList?: BlockList } };
    const previous = socket.blockList;
    const list = new BlockList();
    list.check = new Proxy(list.check, {
      apply(_fn, _receiver, args) {
        if (previous && Reflect.apply(previous.check, previous, args)) return true;
        if (args[0] === "127.0.0.1") return false;
        attempts.push(String(args[0]));
        return true;
      },
    });
    socket.blockList = list;
  }
  clients.subscribe(guard);
  return { attempts, restore: () => clients.unsubscribe(guard) };
}

// CONNECT succeeds as soon as the proxy learns that TCP connected. Withhold
// that notification for the planted listener only, leaving socket timers live.
export function holdConnection(port: number) {
  const clients = channel("net.client.socket");
  let held = false;
  function watch(message: unknown) {
    const { socket } = message as { socket: Socket };
    const emit = socket.emit;
    socket.emit = new Proxy(emit, {
      apply(fn, receiver, args) {
        if ((args[0] === "connect" || args[0] === "ready") &&
          socket.remoteAddress === "127.0.0.1" && socket.remotePort === port) {
          held = true;
          return true;
        }
        return Reflect.apply(fn, receiver, args);
      },
    });
  }
  clients.subscribe(watch);
  return { held: () => held, restore: () => clients.unsubscribe(watch) };
}
