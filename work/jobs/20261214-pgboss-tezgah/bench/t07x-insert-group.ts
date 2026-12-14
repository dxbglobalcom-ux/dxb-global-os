// T07x — does insert() store a job's group the way send() does? (found while T07 was built)
import { check, done, dropSchemas, native, newBoss, pool } from "./lib.ts";
const p = pool();
await dropSchemas(p, "t07x_boss");
const boss = await newBoss("t07x_boss");
await boss.createQueue("g");
const [viaInsert] = (await boss.insert("g", [{ data: { via: "insert" }, group: { id: "seats" } }], { returnId: true } as any)) as string[];
const viaSend = (await boss.send("g", { via: "send" }, { group: { id: "seats" } })) as string;
const rows = (await p.query(`select data->>'via' via, group_id from t07x_boss.job where id = any($1)`, [[viaInsert, viaSend]])).rows;
native("T07x group_id as stored", rows);
check("T07x confirmed: insert() drops group (group_id NULL) while send() stores it", rows.find((r) => r.via === "insert")?.group_id === null && rows.find((r) => r.via === "send")?.group_id === "seats", rows);
await boss.stop({ graceful: false });
await dropSchemas(p, "t07x_boss");
await p.end();
done();
