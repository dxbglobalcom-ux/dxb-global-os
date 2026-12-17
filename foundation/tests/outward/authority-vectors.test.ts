import { expect, it } from "vitest";
import { digest, evidence, probeHash, route, sampleHash } from "./fixtures/authority-hashes.ts";

// Python hashlib on independently byte-framed fixtures. The database comparisons
// use these same Node functions on real job ids and independently selected evidence.
it("F1 UTF-8 byte lengths, embedded delimiters and the two different absences", () => {
  expect(digest("é/-", "", null, "語")).toBe("9b21540202babd800c651e087c4126942fe5a6f18e4096c19d3b2a33300e4b3b");
  expect(digest("é/-", null, "", "語")).toBe("fa306eb85dc88b923a008e043c635bddc7806114e9bd47e413b57fd9724a764a");
});

it("F2 action, route, destination and ordered evidence including empty groups", () => {
  const paths = route("東京/β-@example.test", "2", "öz/-@example.test", "13");
  expect(paths).toEqual({
    endpoint_hash: "13a3df08ec42b313eb8e765adb613de747e6902eae9bb97358c1a2061b859441",
    destination_hash: "65b36d71c77e32e71345058621150b94c8d1870f96d03dd7bc29082454150640",
  });
  const ids = Array.from({ length: 10 }, (_, n) => "00000000-0000-4000-8000-" + String(n + 1).padStart(12, "0"));
  expect(probeHash(ids[0], ids[1], ids[2])).toBe("7501b6f1b1d24620349916d7f60f657aeba487f6b6465a0ce181eea45a3943a6");
  const proof = evidence({ spec: 12, inputs: [[1, null, 7, ids[0]], [2, 5, null, null]],
    decisions: [], gates: [], work: [], checks: [], reading: [] });
  expect(proof).toBe("fa9a8c001c717e6ed1d227428ab31c523cca945adf55fbec8e1f479bafa53829");
  expect(sampleHash(ids, paths.endpoint_hash, 7, "ab".repeat(32), ids[0], "11", proof))
    .toBe("873a038a91d4ecece81682579a304879ad869d6de309101012d416e693b677df");
});
