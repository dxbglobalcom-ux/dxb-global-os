// Shared by this hand's scripts. Addresses come from the bench's own code and are never printed.
const R = '/home/dxb/DxB Global OS';
export const pg = (await import(`${R}/node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/index.js`)).default;
const B = `${R}/foundation/clock/node_modules/pg-boss/dist`;
export const lib = await import(`${B}/index.js`);
export const plans = await import(`${B}/plans.js`);
export const clock = await import(`${R}/foundation/clock/src/index.ts`);
const bench = await import(`${R}/foundation/bench/src/bench.ts`);
const logins = await import(`${R}/foundation/bench/src/logins.ts`);
const only54522 = (u) => { if (new URL(u).port !== '54522') throw new Error('not the foundation bench port'); return u; };
export const adminUrl = () => only54522(bench.connectionString());
export const engineUrl = () => only54522(logins.loginConnectionString('os_engine'));
export async function client(url) { const c = new pg.Client({ connectionString: url }); await c.connect(); return c; }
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
