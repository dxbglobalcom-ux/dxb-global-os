// kanel 4.0.6 run through its library (its CLI joins the config path to the working directory).
const { processDatabase } = require("/tmp/p33-2IpQ/m5/gens/node_modules/kanel");
processDatabase(require("/tmp/p33-2IpQ/m5/gens/kanel.config.cjs")).then(() => console.log("kanel done"), (e) => { console.error("kanel failed", e); process.exit(1); });
