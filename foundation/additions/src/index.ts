// The report of additions (piece 11's SPEC, `.planning/quick/20261117-temel/stage-0/piece-11/SPEC.md`):
// given an office's folder, its chain subject and a range of commits, every path those commits
// changed outside the two. It reports and forbids nothing.
import { readRange } from "./changes.ts";
import { officeOf } from "./place.ts";
import { reportFrom } from "./report.ts";

export { Refused } from "./refused.ts";
export { officeOf, placeOf } from "./place.ts";
export { textOf } from "./report.ts";

export type Office = { folder: string; subject: string };
export type Place = "folder" | "chain" | "generated" | "outside";
export type Kind = "added" | "modified" | "deleted";
/** One commit of the range that touched a path; `commit` is the full id. */
export type Sighting = { commit: string; kind: Kind };
/** A path and every sighting of it, in the order the commits were read. */
export type Entry = { path: string; seen: Sighting[] };
export type Report = {
  office: Office;
  from: string;
  to: string;
  commits: number;
  inside: { folder: number; chain: string[] };
  outside: Entry[];
  generated: Entry[];
};

/** Reads the commits of `<from>..<to>` in `repository`, each by itself (SPEC §4); the office's form is checked again. */
export function reportOf(repository: string, office: Office, range: string): Report {
  return reportFrom(officeOf(office.folder, office.subject), readRange(repository, range));
}
