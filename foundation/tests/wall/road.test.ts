import { trial } from "./fixtures/trial.ts";
for (const test of ["echo", "local", "capacity", "grammar", "names"]) trial("road", "S CONNECT — " + test, test);
trial("lookup", "A Connections 2 through 32 wait for one maker lookup");
for (const ip of ["10.9.8.7", "172.16.0.1", "172.31.255.254", "192.168.3.2", "169.254.1.2", "127.2.3.4"]) {
  trial("lookup", "A Maker name resolving to " + ip + " is refused before dialing", ip);
}
trial("road", "A Pending maker connection returns 502 after twenty seconds", "silent");
