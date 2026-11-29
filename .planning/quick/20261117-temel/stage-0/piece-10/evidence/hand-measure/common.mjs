// Shared by the measuring scripts. Addresses come from the bench's own code and are never printed.
const R = '/home/dxb/DxB Global OS';
export const pg = (await import(`${R}/node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/index.js`)).default;
export const lib = await import(`${R}/packages/outbox-executor/node_modules/pg-boss/dist/index.js`);
export const plans = await import(`${R}/packages/outbox-executor/node_modules/pg-boss/dist/plans.js`);
const bench = await import(`${R}/foundation/bench/src/bench.ts`);
const logins = await import(`${R}/foundation/bench/src/logins.ts`);
export const adminUrl = () => bench.connectionString();
export const engineUrl = () => logins.loginConnectionString('os_engine');
export async function client(url) { const c = new pg.Client({ connectionString: url }); await c.connect(); return c; }
// The chain's own way of running a file's text (foundation/chain/src/session.ts:98-104).
export async function chainExecute(c, text) {
  await c.query("select pg_catalog.set_config('os_chain.file', $1, true) is not null", [text]);
  await c.query("do $w$ begin execute pg_catalog.current_setting('os_chain.file'); end $w$");
}
export function stripTx(text) {
  const t = text.replace(/^\s*BEGIN;\n/, '\n').replace(/\n\s*COMMIT;\n\s*$/, '\n');
  if (/\bBEGIN;|\bCOMMIT;/.test(t)) throw new Error('BEGIN/COMMIT still in text');
  return t;
}
export const err = (e) => `${e.code ?? ''} ${e.message}`;
