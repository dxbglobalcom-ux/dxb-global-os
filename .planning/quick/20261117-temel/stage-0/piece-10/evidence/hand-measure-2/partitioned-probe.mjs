// os_engine's started clock (openClock) asked createQueue('p10.partitioned', { partition: true }): the library's answer.
import { engineUrl, clock, err } from './c.mjs';
const boss = clock.openClock(engineUrl()); const errs = [];
boss.on('error', (e) => errs.push(err(e)));
await boss.start();
try { await boss.createQueue('p10.partitioned', { partition: true }); console.log('CREATED (unexpected)'); } catch (e) { console.log('REFUSED', err(e)); }
await boss.stop({ graceful: true, timeout: 3000 }); console.log('error events:', JSON.stringify(errs));
