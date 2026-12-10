// A schema file's text applied by the installer in the chain's form (session.ts:98-104), in a transaction that is
// ALWAYS rolled back: says whether it applies and, if not, the server's error with its SQLSTATE and where.
// usage: node file-probe.mjs <path to .sql>
import { readFileSync } from 'node:fs';
import { client, adminUrl, chainExecute } from './c.mjs';
const text = readFileSync(process.argv[2], 'utf8');
const c = await client(adminUrl());
await c.query('begin');
try { await chainExecute(c, text); console.log('FILE_APPLIES (rolled back)'); }
catch (e) { console.log(`FILE_FAILS ${e.code} ${e.message}`); console.log('where:', (e.where || '').split('\n').slice(0, 4).join(' | ')); }
await c.query('rollback'); await c.end();
