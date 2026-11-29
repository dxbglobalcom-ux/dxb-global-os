// What a subscriber or a listener has seen so far, and the one way a delivery case waits (piece 9's SPEC §5 T2): FOR
// something in that record, with a bound. Nothing here sleeps for its own sake — the bound's timer is all the waiting
// there is, it ends the moment the thing is seen, and what it answers when it runs out is "not seen", never an error:
// the case says what that means.

export type Watch<T> = {
  /** Everything seen so far, in the order it came. */
  readonly seen: readonly T[];
  /** One more, as it comes: every wait that stands is asked again. */
  note(item: T): void;
  /** The first one seen that is `wanted` — there already, or coming within `withinMs`; none once the bound has passed. */
  first(wanted: (item: T) => boolean, withinMs: number): Promise<T | undefined>;
};

export function aWatch<T>(): Watch<T> {
  const seen: T[] = [];
  const waits = new Set<() => void>();
  return {
    seen,
    note(item) {
      seen.push(item);
      for (const look of [...waits]) look();
    },
    first: (wanted, withinMs) =>
      new Promise((resolve) => {
        const ended = (found: T | undefined): void => {
          clearTimeout(bound);
          waits.delete(look);
          resolve(found);
        };
        const look = (): void => {
          const found = seen.find(wanted);
          if (found !== undefined) ended(found);
        };
        const bound = setTimeout(() => ended(undefined), Math.max(0, withinMs));
        waits.add(look);
        look();
      }),
  };
}
