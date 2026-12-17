import { signIn } from "../memory/fixtures/doors.ts";
import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { commission } from "./cases/commission.ts";
import { givers } from "./cases/givers.ts";
import { replay } from "./cases/replay.ts";
import { races } from "./cases/together.ts";
import { publication } from "./cases/publication.ts";
import { whole } from "./cases/whole.ts";
import { parts } from "./cases/parts.ts";

describe("piece 24 — birth", () => instance((test, sysid) => {
  signIn(test, sysid);
  commission(test);
  givers(test);
  replay(test);
  races(test);
  publication(test);
  whole(test);
  parts(test);
}));
