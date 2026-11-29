// usage: node sql.mjs <installer|owner|engine> "<stmt>" ["<stmt>" ...] — each statement on one session, in order;
// a refusal is printed with its SQLSTATE and the next statement still runs. Notices (warnings) are printed.
import { client, adminUrl, engineUrl, err } from './c.mjs';
const [mode, ...stmts] = process.argv.slice(2);
const c = await client(mode === 'engine' ? engineUrl() : adminUrl());
c.on('notice', (n) => console.log(`  NOTICE ${n.severity} ${n.code} ${n.message}`));
if (mode === 'owner') await c.query('set role os_owner');
const who = (await c.query('select current_user u, session_user s')).rows[0];
console.log(`[as ${who.u} (session ${who.s})]`);
for (const s of stmts) {
  try { const r = await c.query(s); console.log(`ok   ${s.replace(/\s+/g, ' ').slice(0, 160)}`); if (r.rows?.length) for (const row of r.rows) console.log('     ', JSON.stringify(row)); }
  catch (e) { console.log(`ERR  ${s.replace(/\s+/g, ' ').slice(0, 160)}\n     => ${err(e)}`); }
}
await c.end();
