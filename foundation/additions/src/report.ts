// The report of a read range and its text (piece 11's SPEC §5). Pure: it is given what git said.
import type { Entry, Office, Report, Sighting } from "./index.ts";
import type { ReadRange } from "./changes.ts";
import { placeOf } from "./place.ts";

/** Pure. The report of `read` for `office`: each changed path put in its one place, every list by code unit. */
export function reportFrom(office: Office, read: ReadRange): Report {
  const folder = new Set<string>();
  const chain = new Set<string>();
  const listed = { outside: new Map<string, Sighting[]>(), generated: new Map<string, Sighting[]>() };
  for (const commit of read.commits) {
    for (const { path, kind } of commit.changes) {
      const place = placeOf(path, office);
      if (place === "folder") folder.add(path);
      else if (place === "chain") chain.add(path);
      else {
        const seen = listed[place].get(path) ?? [];
        seen.push({ commit: commit.id, kind });
        listed[place].set(path, seen);
      }
    }
  }
  return {
    office,
    from: read.from,
    to: read.to,
    commits: read.commits.length,
    inside: { folder: folder.size, chain: [...chain].sort(byCodeUnit) },
    outside: entriesOf(listed.outside),
    generated: entriesOf(listed.generated),
  };
}

/** Pure. The report's text, line by line as SPEC §5 says; it ends with one newline. */
export function textOf(report: Report): string {
  const entryLine = (word: string, entry: Entry): string =>
    `${word} ${JSON.stringify(entry.path)} ${entry.seen.map((sighting) => `${sighting.kind}@${sighting.commit}`).join(" ")}`;
  const lines = [
    `additions folder=${JSON.stringify(report.office.folder)} subject=${report.office.subject}`,
    `range ${report.from}..${report.to} commits=${report.commits}`,
    `inside folder=${report.inside.folder} chain=${report.inside.chain.length}`,
    ...report.inside.chain.map((path) => `chain ${JSON.stringify(path)}`),
    `outside ${report.outside.length}`,
    ...report.outside.map((entry) => entryLine("outside", entry)),
    `generated ${report.generated.length}`,
    ...report.generated.map((entry) => entryLine("generated", entry)),
    `ADDITIONS_REPORTED outside=${report.outside.length} generated=${report.generated.length}`,
  ];
  return `${lines.join("\n")}\n`;
}

const entriesOf = (seen: Map<string, Sighting[]>): Entry[] =>
  [...seen].sort(([a], [b]) => byCodeUnit(a, b)).map(([path, sightings]) => ({ path, seen: sightings }));

/** The order of UTF-16 code units — neither the locale's, nor code points', nor git's bytes. */
const byCodeUnit = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
