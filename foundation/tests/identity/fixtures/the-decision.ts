import type { Request } from "./the-platform.ts";

type Caller = Pick<Request, "bearer" | "apikey" | "headers">;

/** All three names reach the function. A null proposal cannot leave a decision, even as the CEO. */
export const decisionProbe = ({ bearer, apikey, headers }: Caller): Request => ({
  method: "POST", path: "/rest/v1/rpc/memory_decide", bearer, apikey, headers, body: { proposal: null, accept: true, reason: null },
});

// Supply every named argument so the API finds the intended signature.
// A missing key or question makes a successful write impossible.
const rulingProbe = ({ bearer, apikey, headers }: Caller): Request => ({
  method: "POST", path: "/rest/v1/rpc/ruling_write", bearer, apikey, headers,
  body: { key: null, base: 0, covers: "Qenlu", reach: "all", refuses: false, withdraws: false, phrases: null, matches: null },
});

const answerProbe = ({ bearer, apikey, headers }: Caller): Request => ({
  method: "POST", path: "/rest/v1/rpc/screen_decide", bearer, apikey, headers,
  body: { screening: null, allow: true, words: null },
});

const choiceProbe = ({ bearer, apikey, headers }: Caller): Request => ({
  method: "POST", path: "/rest/v1/rpc/choice_decide", bearer, apikey, headers,
  body: { ask: null, picked: 1, words: null },
});

const verdictProbe = ({ bearer, apikey, headers }: Caller): Request => ({
  method: "POST", path: "/rest/v1/rpc/verdict_write", bearer, apikey, headers,
  body: { request: null, job: null, artifact: 1, level: null, words: "Ziv" },
});

const releaseProbe = ({ bearer, apikey, headers }: Caller): Request => ({
  method: "POST", path: "/rest/v1/rpc/action_decide", bearer, apikey, headers,
  body: { request: null, action_hash: null, approve: true, words: null },
});

export const writeProbes = [decisionProbe, rulingProbe, answerProbe, choiceProbe, verdictProbe, releaseProbe] as const;
