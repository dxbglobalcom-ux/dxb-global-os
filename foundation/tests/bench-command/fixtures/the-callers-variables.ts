// Variables planted in the case's own process, and put back (SPEC §8.2: no environment variable changes a step, a path,
// a bound or a verdict; §8.3: a program is started with PATH and HOME and nothing else of the caller's). The asynchronous
// twin of bench/fixtures/the-callers-shell.ts's `withThePlanted`: the variables stand until the work has ended.

/** What each of `planted` is in this process now — undefined for one that is not set. */
export const asTheyStand = (planted: Readonly<Record<string, string>>): Record<string, string | undefined> =>
  Object.fromEntries(Object.keys(planted).map((name) => [name, process.env[name]]));

/** `work` with `planted` set in this process's environment until it has ended; every variable put back as it stood, however it ends. */
export async function withThePlanted<T>(planted: Readonly<Record<string, string>>, work: () => Promise<T>): Promise<T> {
  const before = asTheyStand(planted);
  Object.assign(process.env, planted);
  try {
    return await work();
  } finally {
    for (const [name, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}
