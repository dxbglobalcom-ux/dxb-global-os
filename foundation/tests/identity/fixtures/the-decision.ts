import type { Request } from "./the-platform.ts";

/** All three names reach the function. A null proposal cannot leave a decision, even as the CEO. */
export const decisionProbe = ({ bearer, apikey, headers }: Pick<Request, "bearer" | "apikey" | "headers">): Request => ({
  method: "POST", path: "/rest/v1/rpc/memory_decide", bearer, apikey, headers, body: { proposal: null, accept: true, reason: null },
});
