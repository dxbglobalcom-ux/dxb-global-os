import type { Client } from "pg";
import { expect } from "vitest";
import { rpc } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";

export type Term = [phrase: string, match: string];
type Options = { base?: number; reach?: string; covers?: string; refuses?: boolean; withdraws?: boolean; inTransaction?: boolean };
type Ruling = { id: string; number: string; version: number };

export function request(key: string, terms: Term[] = [], opts: Options = {}) {
  const { base = 0, withdraws = false } = opts;
  return { key, base, covers: withdraws ? null : opts.covers ?? "Qenlu", reach: withdraws ? null : opts.reach ?? "all",
    refuses: withdraws ? null : opts.refuses ?? false, withdraws, phrases: terms.length ? terms.map(t => t[0]) : null,
    matches: terms.length ? terms.map(t => t[1]) : null };
}

// Ordinary scenes use his sign-in. Only an owner's deliberately uncommitted
// fixture (savepoint or guard probe) supplies the raw rows without an event.
export async function writeRuling(owner: Client, key: string, terms: Term[] = [], opts: Options = {}): Promise<Ruling> {
  const args = request(key, terms, opts);
  if (!opts.inTransaction) {
    expect(await rpc("ruling_write", args)).toEqual({ status: 200, body: args.base + 1 });
    return await one(owner, "select id,number,version from os.rulings where key=$1 and version=$2", [key, args.base + 1]) as Ruling;
  }
  const row = await one(owner, `insert into os.rulings(id,key,base,version,covers,reach,refuses,withdraws,written_by,written_at)
    select gen_random_uuid(),$1,$2::integer,$2::integer+1,$3,$4,$5,$6,id,clock_timestamp() from os.principals where is_ceo
    returning id,number,version`, [key, args.base, args.covers, args.reach, args.refuses, args.withdraws]);
  for (const [i, term] of terms.entries()) {
    await owner.query("insert into os.ruling_terms(ruling_id,number,phrase,match) values ($1,$2,$3,$4)",
      [row.id, i + 1, ...term]);
  }
  return row as Ruling;
}
