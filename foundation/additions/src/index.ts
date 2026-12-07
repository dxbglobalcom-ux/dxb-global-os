// The report of additions (piece 11's SPEC, `.planning/quick/20261117-temel/stage-0/piece-11/SPEC.md`):
// given an office's folder, its chain subject and a range of commits, every path those commits
// changed outside the two. It reports and forbids nothing. This is the frame: nothing is built yet.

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

/** A call that is not answered; its message is the reason, in one line. */
export class Refused extends Error {}

const notBuilt = (): never => {
  throw new Error("not built");
};

/** The office of two words, the folder normalised — or a refusal of their form (SPEC §3). */
export function officeOf(_folder: string, _subject: string): Office {
  return notBuilt();
}

/** Pure. The one place of a path: folder, then chain, then generated, then outside (SPEC §3). */
export function placeOf(_path: string, _office: Office): Place {
  return notBuilt();
}

/** Reads the commits of `<from>..<to>` in `repository`, each by itself (SPEC §4). */
export function reportOf(_repository: string, _office: Office, _range: string): Report {
  return notBuilt();
}

/** Pure. The report's text, line by line as SPEC §5 says; it ends with one newline. */
export function textOf(_report: Report): string {
  return notBuilt();
}
