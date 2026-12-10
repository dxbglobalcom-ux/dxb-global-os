// pg_notify with PUBLIC's EXECUTE taken away: os_engine (openClock, default options: useListenNotify off) sends into
// p10.tick (notify false) and into p10.notify (a queue whose row says notify = true).
import { engineUrl, clock, err } from './c.mjs';
const boss = clock.openClock(engineUrl()); const errs = [];
boss.on('error', (e) => errs.push(err(e)));
await boss.start();
for (const q of ['p10.tick', 'p10.notify']) { try { await boss.send(q, { mark: 'p10-notify-probe' }); console.log(`send(${q}) ok`); } catch (e) { console.log(`send(${q}) REFUSED ${err(e)}`); } }
await boss.stop({ graceful: true, timeout: 3000 }); console.log('error events:', JSON.stringify(errs));
