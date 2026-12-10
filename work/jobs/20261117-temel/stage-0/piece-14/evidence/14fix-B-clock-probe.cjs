// Connection-free: what name pg 8.22.0 (the clock's driver, under pg-boss 12.25.1) gives a session whose options say
// os_clock, for each address; and what the planned reading of the clock's query words says.
const pg = require("/home/dxb/DxB Global OS/foundation/tests/node_modules/pg");

function driversName(address) {
  try {
    const client = new pg.Client({ connectionString: address, application_name: "os_clock" });
    return JSON.stringify(client.connectionParameters.application_name ?? null);
  } catch (error) {
    return `throws ${error.name}: ${error.message.split("\n")[0]}`;
  }
}

function urlOf(address) {
  try { return new URL(address, "postgres://base"); } catch {}
  try { return new URL(address.replace("@/", "@___DUMMY___/"), "postgres://base"); } catch { return undefined; }
}

function plannedWords(address) {
  let encoded = address;
  if (/ |%[^a-f0-9]|%[a-f0-9][^a-f0-9]/i.test(address)) {
    try { encoded = encodeURI(address).replace(/%25(\d\d)/g, "%$1"); } catch { return undefined; }
  }
  const words = [];
  for (const reading of [address, encoded]) {
    const url = urlOf(reading);
    if (url === undefined) return undefined;
    for (const [word] of url.searchParams) words.push(word);
  }
  return words;
}

const ADDRESSES = [
  "postgresql://nobody@127.0.0.1:1/nowhere",
  "postgres://u@h/d?application_name=pgboss",
  "postgres://u@h/d?sslmode=disable&application_name=pgboss",
  "postgres://u@h/d?APPLICATION_NAME=pgboss",
  "postgres://u@h/d?%61pplication_name=other",
  "postgres://u@h/d?application%5Fname=other",
  "postgres://u@h/d?app%6Cication_name=other",
  "postgres://u@h/d?sslmode=disable&%41PPLICATION_NAME=other",
  "postgres://u@h/d?Application_Name=other",
  "postgres://u@h/d?application_name=",
  "postgres://u@h/d?application_name",
  "postgres://u@h/d?x=a b&%61pplication_name=other",
  "postgres://u@h/d?x=a%zz&app%6Cication_name=other",
  "?application_name=other",
  "socket:/var/run/postgresql?db=d&application_name=other",
  "postgres://u@h/d?application_name=x&application_name=y",
  "postgres://u@h:99999/d",
  "postgres://u@[::1/d",
  "postgres://u:application_name=x@h/d",
  "postgres://u@h/application_name=x",
  "postgres://u@h/d?x=application_name",
  "postgres://u@h/d?application_namex=1",
  "postgres://u@h/d#?application_name=x",
];

process.env.PGAPPNAME = "from-the-shell";
for (const address of ADDRESSES) {
  const words = plannedWords(address);
  const verdict = words === undefined ? "REFUSED unreadable" : words.some((w) => w.toLowerCase() === "application_name") ? "REFUSED names itself" : "accepted";
  console.log(`${JSON.stringify(address)}\n    driver names it ${driversName(address)} · planned reading: ${verdict}${words ? ` ${JSON.stringify(words)}` : ""}`);
}
delete process.env.PGAPPNAME;
console.log("Date.parse of a network's Created:", Date.parse("2026-12-08T09:44:09.795663599+01:00"), new Date(Date.parse("2026-12-08T09:44:09.795663599+01:00")).toISOString());
