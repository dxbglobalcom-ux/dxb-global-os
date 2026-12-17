import { createHash } from "node:crypto";

type Field = string | number | null;
export function digest(...fields: Field[]) {
  const sha = createHash("sha256");
  for (const field of fields) {
    if (field === null) sha.update("-");
    else {
      const bytes = Buffer.from(String(field));
      sha.update(String(bytes.length)).update("/").update(bytes);
    }
  }
  return sha.digest("hex");
}

export function route(account: string, generation: string, email: string, contactGeneration: string) {
  return {
    endpoint_hash: digest("route-v1", "mail", account, generation, email, contactGeneration),
    destination_hash: digest("destination-v1", "mail", account, email),
  };
}

export function probeHash(company: string, job: string, part: string) {
  return digest("action-v1", "probe", null, "test", "autonomous", 1, company, job, part,
    null, null, null, null, null, null, null, null, null, null, null, null, null, null);
}

type Group = Field[][];
export function evidence(groups: {
  spec: number; inputs: Group; decisions: Group; gates: Group; work: Group; checks: Group; reading: Group;
}) {
  const rows = (tag: string, values: Group) => [tag, values.length, ...values.flat()];
  return digest("evidence-v1", "spec", 1, groups.spec, ...rows("inputs", groups.inputs),
    ...rows("decisions", groups.decisions), ...rows("gates", groups.gates), ...rows("work", groups.work),
    ...rows("checks", groups.checks), ...rows("reading", groups.reading), "corrections", 0, "executions", 0);
}

export function sampleHash(ids: string[], endpoint: string, version: number, manifest: string,
  report: string, revision: string, proof: string) {
  return digest("action-v1", "delivery", "sample", "test", "gated", 1, ...ids,
    endpoint, null, version, manifest, report, revision, proof);
}
