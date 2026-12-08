// The run's directory and the command's lines (piece 13's SPEC §8.2, §8.3, §8.9 items 3 and 7, §9.1 item 14): every
// line the command says goes through the world and into lines.txt; the directory is made under `runs`, named by the
// run's UTC time and its revision, mode 700, exclusively — a name that stands already gets `-2`, `-3`, … up to `-100` —
// and is never removed by the command. It holds each started program's stdout and stderr under its place, `<nn>-<name>.<k>`,
// `<k>` its place among every program the step started — the opening's as `opening.<k>`, the removal's as
// `removal.<k>`, the revision asked again as `revision.<k>`; the texts the proof keeps; and witness.log. A record that
// could not be written — a program's output, a line of lines.txt, a record of the run — is counted, never thrown: the
// run goes on, and its verdict says so (§9.1 item 14). A text a later step is given is no record: it must stand, and a
// failure to write it is the step's. Nothing in the directory is a secret: no command it starts prints one.
import { appendFileSync, chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { saidOfAThrow, type Answered } from "./judged.ts";
import { NotAnswered, type Called } from "./starter.ts";
import type { World } from "./world.ts";

/** A start that numbers what it starts and keeps what each printed. */
export type Start = (called: Called) => Promise<Answered>;

export type RunDirectory = {
  /** Says a line — on one line, no control character in it — and answers it as said. */
  say(line: string): string;
  /** Makes the directory under `runs` for the revision `rev`; the lines said so far and what the opening's programs printed go into it. */
  make(runs: string, rev: string): string;
  /** A start for the programs of one place — a step's `<nn>-<name>`, `opening`, `removal` or `revision` — counted from 1. */
  starting(place: string): Start;
  /** A text of the proof, kept under its name: in the directory, and for the steps that judge it. A failure to write it is thrown. */
  keep(name: string, text: string): void;
  kept(name: string): string;
  /** A record of the run that no later step is given, written once under its name — counted when it cannot be. */
  record(name: string, text: string): void;
  /** How many records could not be written: programs' outputs, records, lines of lines.txt. */
  notKept(): number;
};

/** A line's control characters replaced: every line stays one line (§8.2). */
const withoutControl = (line: string): string => line.replace(/[\u0000-\u001f\u007f]/g, "?");

/** `yyyymmdd-hhmmss` of `at`, in UTC. */
const stampOf = (at: Date): string => at.toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);

/** How many names a run's directory is tried under — the name, then `-2` … `-100` — before the command gives up. */
const NAMES_TRIED = 100;

/** The directory `<runs>/<name>`, made exclusively, mode 700; a name that stands already gets `-2`, `-3`, … (§8.9 item 7). */
function madeExclusively(runs: string, name: string): string {
  mkdirSync(runs, { recursive: true, mode: 0o700 });
  for (let n = 1; ; n += 1) {
    const directory = join(runs, n === 1 ? name : `${name}-${n}`);
    try {
      mkdirSync(directory, { mode: 0o700 });
    } catch (failure) {
      if ((failure as NodeJS.ErrnoException).code === "EEXIST" && n < NAMES_TRIED) continue;
      throw failure;
    }
    // The mode is said again: a umask may have taken from it.
    chmodSync(directory, 0o700);
    return directory;
  }
}

/** A file written once, never over another. */
const writtenOnce = (path: string, text: string): void => writeFileSync(path, text, { flag: "wx" });

export function aRunDirectory(world: World): RunDirectory {
  const texts = new Map<string, string>();
  // What was said and recorded before the directory stood: written into it once it does.
  const lines: string[] = [];
  const waiting: [string, string][] = [];
  let directory: string | undefined;
  let lost = 0;

  /** A record written once — or, before the directory stands, once it does; one that cannot be written is counted. */
  const recorded = (name: string, text: string): void => {
    if (directory === undefined) {
      waiting.push([name, text]);
      return;
    }
    try {
      writtenOnce(join(directory, name), text);
    } catch {
      lost += 1;
    }
  };

  return {
    say(line) {
      const said = withoutControl(line);
      lines.push(said);
      world.say(said);
      if (directory !== undefined) {
        try {
          appendFileSync(join(directory, "lines.txt"), `${said}\n`);
        } catch {
          // Said on stdout all the same: lines.txt is its copy, and the copy lost is counted.
          lost += 1;
        }
      }
      return said;
    },
    make(runs, rev) {
      const made = madeExclusively(runs, `${stampOf(new Date())}-${rev.slice(0, 12)}`);
      writtenOnce(join(made, "lines.txt"), lines.map((line) => `${line}\n`).join(""));
      directory = made;
      for (const [name, text] of waiting.splice(0)) recorded(name, text);
      return made;
    },
    starting(place) {
      let k = 0;
      return async (called) => {
        k += 1;
        const base = `${place}.${k}`;
        try {
          const ran = await world.start(called);
          recorded(`${base}.stdout`, ran.stdout);
          recorded(`${base}.stderr`, ran.stderr);
          return { ran };
        } catch (thrown) {
          // A program that ran and was not answered printed something until then: that is kept as well.
          if (thrown instanceof NotAnswered) {
            recorded(`${base}.stdout`, thrown.stdout);
            recorded(`${base}.stderr`, thrown.stderr);
          }
          return { thrown: saidOfAThrow(thrown) };
        }
      };
    },
    keep(name, text) {
      if (directory === undefined) throw new Error(`no run's directory to keep ${name} in`);
      // A text a later step is given must stand: a failure to write it is the step's.
      writtenOnce(join(directory, name), text);
      texts.set(name, text);
    },
    kept(name) {
      return texts.get(name) ?? "";
    },
    record: recorded,
    notKept: () => lost,
  };
}
