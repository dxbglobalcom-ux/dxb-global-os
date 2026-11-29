// openClock(os_engine).start() and stop(), nothing else; error events counted.
import { engineUrl, clock, err } from './c.mjs';
const boss = clock.openClock(engineUrl()); const errs = [];
boss.on('error', (e) => errs.push(err(e)));
try { await boss.start(); console.log('START_OK'); } catch (e) { console.log('START_REFUSED', err(e)); }
await new Promise((r) => setTimeout(r, 4000));
await boss.stop({ graceful: true, timeout: 3000 }).catch(() => {}); console.log('error events:', JSON.stringify(errs));
