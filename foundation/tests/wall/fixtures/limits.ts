// Milliseconds. Contract timers are exercised under a separate process watchdog.
export const limit = { file: 215_000, case: 105_000, test: 125_000, event: 35_000, tool: 15_000, gone: 12_000, poll: 25,
  close: 5_000, lateScope: 500, restore: 1_500, held: 12_000, drain: 5_000, minute: 60_000,
  maker: 20_000, lingering: 10_000, clockSlack: 250 };

export async function until(label: string, ready: () => boolean, ms = limit.event) {
  const end = Date.now() + ms;
  while (!ready()) {
    if (Date.now() > end) throw new Error(`Timed out after ${ms} ms waiting for ${label}`);
    await new Promise(resolve => setTimeout(resolve, limit.poll));
  }
}

export async function bounded<T>(label: string, work: Promise<T>, ms = limit.event): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([work, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} did not answer in ${ms} ms`)), ms);
    })]);
  } finally { clearTimeout(timer); }
}
