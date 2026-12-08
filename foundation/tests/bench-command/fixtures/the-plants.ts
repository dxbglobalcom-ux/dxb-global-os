// SPEC §8.7 A.11's planted faults, each one named edit of the measured pair (fixtures/measured/: the three committed
// texts, `clean.*`, and the three looks once the auditor stood, `audited.*`). Each says the parts of the line by which
// the last look must be red: some line `theLook` answers holds every one of `keys` — the planted line itself when a
// line is added or changed, the line or the object's name when one is taken away (§8.5: red "by each line that breaks
// it"). The lines are the measured texts' own, copied here as they stand there.
import type { Looks, Texts } from "./the-package.ts";
import { withLine, withLineReplaced, withoutLine } from "./the-texts.ts";

export type Pair = { committed: Texts; looked: Looks };
export type Plant = { name: string; edit: (pair: Pair) => Pair; keys: readonly string[] };

const inTheLook = (which: keyof Looks, change: (text: string) => string) => ({ committed, looked }: Pair): Pair => ({ committed, looked: { ...looked, [which]: change(looked[which]) } });
const added = (which: keyof Looks, line: string) => inTheLook(which, (text) => withLine(text, line));
const gone = (which: keyof Looks, line: string) => inTheLook(which, (text) => withoutLine(text, line));
const changed = (which: keyof Looks, line: string, by: string) => inTheLook(which, (text) => withLineReplaced(text, line, by));
/** A line added to the committed snapshot and to the snapshot's look alike: the chain grew by it before the call. */
const grown = (line: string, ...inTheLooks: { which: keyof Looks; line: string }[]) => ({ committed, looked }: Pair): Pair => {
  const now: Looks = { ...looked, snapshot: withLine(looked.snapshot, line) };
  for (const { which, line: extra } of inTheLooks) now[which] = withLine(now[which], extra);
  return { committed: { ...committed, snapshot: withLine(committed.snapshot, line) }, looked: now };
};

const JOB = "grant relation os_clock.job to dxb_bench_auditor SELECT option f by os_owner stored";
const LIVENESS = "grant relation os.liveness to dxb_bench_auditor SELECT option f by os_owner stored";
const OS_CLOCK = "grant schema os_clock to dxb_bench_auditor USAGE option f by os_owner stored";
const ROLE = "role dxb_bench_auditor super f inherit t createrole f createdb f login t replication f bypassrls t connlimit -1 validuntil -";
const AUTHID = "added row pg_authid role dxb_bench_auditor";
const PLATFORM_DEFAULT = "grant function net.check_worker_is_up() to PUBLIC EXECUTE option f by supabase_admin default";

const INSERT = "grant relation os.liveness to dxb_bench_auditor INSERT option f by os_owner stored";
const WITH_GRANT_OPTION = JOB.replace("option f", "option t");
const STRANGER = "grant relation os.liveness to os_stranger SELECT option f by os_owner stored";
const AS_GRANTOR = "grant relation os.liveness to os_reader SELECT option f by dxb_bench_auditor stored";
const MEMBER_OF_OWNER = "member os_owner has dxb_bench_auditor admin f inherit t set t by postgres";
const OWNER_MEMBER_OF_IT = "member dxb_bench_auditor has os_owner admin f inherit t set t by postgres";
const DEFAULT_ACL = "default-acl for os_owner in * on r to dxb_bench_auditor SELECT option f";
const THIRD_OUTSIDE = "added row pg_auth_members role membership membership of role os_owner in role dxb_bench_auditor";
const A_COLUMN = "column os.liveness 1 id type text not-null t identity - generated - collation - default -";

/** §8.7 A.11's list, each planted alone, in the contract's order; where a fault can stand in the snapshot's look and in the separation's, each is planted. */
export const PLANTS: readonly Plant[] = [
  { name: "the auditor given another privilege on a relation (INSERT on os.liveness), in the snapshot's look", edit: added("snapshot", INSERT), keys: [INSERT] },
  { name: "the auditor given another privilege on a relation (INSERT on os.liveness), in the separation's look", edit: added("separation", INSERT), keys: [INSERT] },
  { name: "SELECT with the grant option (os_clock.job), in the snapshot's look", edit: changed("snapshot", JOB, WITH_GRANT_OPTION), keys: [WITH_GRANT_OPTION] },
  { name: "SELECT with the grant option (os_clock.job), in the separation's look", edit: changed("separation", JOB, WITH_GRANT_OPTION), keys: [WITH_GRANT_OPTION] },
  { name: "a relation without its line (os_clock.job), in the snapshot's look", edit: gone("snapshot", JOB), keys: ["os_clock.job"] },
  { name: "a relation without its line (os_clock.job), in the separation's look", edit: gone("separation", JOB), keys: ["os_clock.job"] },
  { name: "a schema without its line (os_clock), in the snapshot's look", edit: gone("snapshot", OS_CLOCK), keys: ["os_clock"] },
  { name: "a schema without its line (os_clock), in the separation's look", edit: gone("separation", OS_CLOCK), keys: ["os_clock"] },
  {
    name: "a flip on an object that carries no line of the auditor's (the platform's net.check_worker_is_up(), default become stored), in the separation's look",
    edit: changed("separation", PLATFORM_DEFAULT, PLATFORM_DEFAULT.replace(/ default$/, " stored")),
    keys: ["net.check_worker_is_up()"],
  },
  { name: "a line gone that is not a flip (a column of os.liveness), in the snapshot's look", edit: gone("snapshot", A_COLUMN), keys: [A_COLUMN] },
  { name: "a line gone that is not a flip (becomes postgres os_owner), in the separation's look", edit: gone("separation", "becomes postgres os_owner"), keys: ["becomes postgres os_owner"] },
  { name: "stored become default on the auditor's own line (os.liveness), in the snapshot's look", edit: changed("snapshot", LIVENESS, LIVENESS.replace(/ stored$/, " default")), keys: [LIVENESS.replace(/ stored$/, " default")] },
  { name: "a line added that names another role (a grant to os_stranger), in the snapshot's look", edit: added("snapshot", STRANGER), keys: [STRANGER] },
  {
    name: "a line added that names another role (a role os_stranger), in the separation's look",
    edit: added("separation", ROLE.replace("dxb_bench_auditor", "os_stranger")),
    keys: [ROLE.replace("dxb_bench_auditor", "os_stranger")],
  },
  { name: "the auditor as a grantor, in the snapshot's look", edit: added("snapshot", AS_GRANTOR), keys: [AS_GRANTOR] },
  { name: "the auditor as a member of os_owner, in the separation's look", edit: added("separation", MEMBER_OF_OWNER), keys: [MEMBER_OF_OWNER] },
  { name: "the auditor as a member of os_owner, in the snapshot's look", edit: added("snapshot", MEMBER_OF_OWNER), keys: [MEMBER_OF_OWNER] },
  { name: "os_owner as a member of the auditor, in the separation's look", edit: added("separation", OWNER_MEMBER_OF_IT), keys: [OWNER_MEMBER_OF_IT] },
  { name: "its role line with super t", edit: changed("separation", ROLE, ROLE.replace("super f", "super t")), keys: [ROLE.replace("super f", "super t")] },
  { name: "its role line with createrole t", edit: changed("separation", ROLE, ROLE.replace("createrole f", "createrole t")), keys: [ROLE.replace("createrole f", "createrole t")] },
  { name: "a default-ACL line that names it, in the separation's look", edit: added("separation", DEFAULT_ACL), keys: [DEFAULT_ACL] },
  { name: "a default-ACL line that names it, in the snapshot's look", edit: added("snapshot", DEFAULT_ACL), keys: [DEFAULT_ACL] },
  { name: "a third outside line", edit: added("outside", THIRD_OUTSIDE), keys: [THIRD_OUTSIDE] },
  { name: "an outside line gone: one of the auditor's two", edit: gone("outside", AUTHID), keys: ["pg_authid role dxb_bench_auditor"] },
  {
    name: "an outside line gone: one the committed outside text holds",
    edit: gone("outside", "added row pg_policy policy os_broadcast_read on realtime.messages"),
    keys: ["added row pg_policy policy os_broadcast_read on realtime.messages"],
  },
  {
    name: 'a relation whose name holds a space (os."a b"): in the committed snapshot, and in both looks with its auditor\'s line',
    edit: ({ committed, looked }) => {
      const relation = 'relation os."a b" kind r owner os_owner persistence p rowsecurity f force f replident d options -';
      const grant = 'grant relation os."a b" to dxb_bench_auditor SELECT option f by os_owner stored';
      return {
        committed: { ...committed, snapshot: withLine(committed.snapshot, relation) },
        looked: { ...looked, snapshot: withLine(withLine(looked.snapshot, relation), grant), separation: withLine(looked.separation, grant) },
      };
    },
    keys: ['os."a b"'],
  },
];

/** Beyond the list, from §8.5 items 3, 5 and 6: what else a look must not let through. */
export const FURTHER: readonly Plant[] = [
  {
    name: "the auditor as an owner (of os.liveness), in the snapshot's look",
    edit: changed(
      "snapshot",
      "relation os.liveness kind r owner os_owner persistence p rowsecurity f force f replident d options -",
      "relation os.liveness kind r owner dxb_bench_auditor persistence p rowsecurity f force f replident d options -",
    ),
    keys: ["relation os.liveness kind r owner dxb_bench_auditor"],
  },
  {
    name: "the auditor a grantee of a function, in the snapshot's look",
    edit: added("snapshot", "grant function os.liveness_beat() to dxb_bench_auditor EXECUTE option f by os_owner stored"),
    keys: ["grant function os.liveness_beat() to dxb_bench_auditor EXECUTE option f by os_owner stored"],
  },
  { name: "the separation's look without the auditor's power line", edit: gone("separation", "power dxb_bench_auditor passes-row-security by attribute"), keys: ["passes-row-security"] },
  {
    name: 'a schema whose name holds a space ("a b"): in the committed snapshot, and in both looks with its auditor\'s line',
    edit: ({ committed, looked }) => {
      const schema = 'schema "a b" owner os_owner';
      const grant = 'grant schema "a b" to dxb_bench_auditor USAGE option f by os_owner stored';
      return {
        committed: { ...committed, snapshot: withLine(committed.snapshot, schema) },
        looked: { ...looked, snapshot: withLine(withLine(looked.snapshot, schema), grant), separation: withLine(looked.separation, grant) },
      };
    },
    keys: ['"a b"'],
  },
  {
    name: 'an owner whose name holds a space ("an owner", of os.spaced): in the committed snapshot, and in both looks with its auditor\'s line',
    edit: ({ committed, looked }) => {
      const relation = 'relation os.spaced kind r owner "an owner" persistence p rowsecurity f force f replident d options -';
      const grant = 'grant relation os.spaced to dxb_bench_auditor SELECT option f by "an owner" stored';
      return {
        committed: { ...committed, snapshot: withLine(committed.snapshot, relation) },
        looked: { ...looked, snapshot: withLine(withLine(looked.snapshot, relation), grant), separation: withLine(looked.separation, grant) },
      };
    },
    keys: ["os.spaced"],
  },
];

/** Several of the list's faults, each on lines no other touches, planted together: the look is never cut short. */
export const TOGETHER: readonly Plant[] = PLANTS.filter((plant) =>
  [
    "the auditor given another privilege on a relation (INSERT on os.liveness), in the snapshot's look",
    "a schema without its line (os_clock), in the separation's look",
    "the auditor as a grantor, in the snapshot's look",
    "os_owner as a member of the auditor, in the separation's look",
    "its role line with super t",
    "a third outside line",
    "a line gone that is not a flip (a column of os.liveness), in the snapshot's look",
  ].includes(plant.name),
);

/**
 * A relation whose name holds an escape (a backslash, spelled `\\` by the form), with its auditor's line spelled as
 * the text spells it: explained — a name is carried as the text spells it, never unescaped and spelled again (§8.5 item 6).
 */
export function aNameWithAnEscape({ committed, looked }: Pair): Pair {
  const relation = 'relation os."back\\\\slash" kind r owner os_owner persistence p rowsecurity f force f replident d options -';
  const grant = 'grant relation os."back\\\\slash" to dxb_bench_auditor SELECT option f by os_owner stored';
  return {
    committed: { ...committed, snapshot: withLine(committed.snapshot, relation) },
    looked: { ...looked, snapshot: withLine(withLine(looked.snapshot, relation), grant), separation: withLine(looked.separation, grant) },
  };
}

// ——— §9.1 item 8: the outside text since step 09's inventory — exactly the form's first line and §8.5 item 4's two lines ———

const MEMBERSHIP = "added row pg_auth_members role membership membership of role postgres in role dxb_bench_auditor";

export const SINCE: readonly Plant[] = [
  {
    name: "a third line since the inventory: a membership of the auditor in os_owner, made by the auditor's call",
    edit: added("outsideSince", "added row pg_auth_members role membership membership of role os_owner in role dxb_bench_auditor"),
    keys: ["membership of role os_owner in role dxb_bench_auditor"],
  },
  {
    name: "a third line since the inventory that names another role: a changed row of pg_authid for os_owner",
    edit: added("outsideSince", "changed row pg_authid role os_owner"),
    keys: ["changed row pg_authid role os_owner"],
  },
  { name: "one of the two lines gone since the inventory: the membership", edit: gone("outsideSince", MEMBERSHIP), keys: [MEMBERSHIP] },
  { name: "both lines gone since the inventory: nothing changed outside, the form's first line alone", edit: inTheLook("outsideSince", () => "outside-format 1\n"), keys: ["added row pg_authid role dxb_bench_auditor"] },
  { name: "a text since the inventory that is not of the form: its first line another's", edit: inTheLook("outsideSince", (text) => text.replace("outside-format 1", "snapshot-format 1")), keys: ["snapshot-format 1"] },
  { name: "an empty text since the inventory", edit: inTheLook("outsideSince", () => ""), keys: ["outside-since"] },
];

// ——— §9.1 item 9: the look and a chain that grows ———

const A_COMPOSITE = "relation os.a_pair kind c owner os_owner persistence p rowsecurity f force f replident n options -";
const ITS_GRANT = "grant relation os.a_pair to dxb_bench_auditor SELECT option f by os_owner stored";
const LIVENESS_DELETE = "grant relation os.liveness to os_owner DELETE option f by os_owner";
const LEDGER_DELETE = "grant relation os_chain.ledger to postgres DELETE option f by postgres";

/** A composite type grown in os: it owes no line of the auditor's — explained. */
export const A_COMPOSITE_TYPE_GROWN = grown(A_COMPOSITE);

export const GROWN: readonly Plant[] = [
  { name: "a composite type in os carrying a line of the auditor's (§9.1 item 9: it may carry none)", edit: grown(A_COMPOSITE, { which: "snapshot", line: ITS_GRANT }, { which: "separation", line: ITS_GRANT }), keys: [ITS_GRANT] },
  {
    name: "a part flipped on one object: os.liveness's DELETE line left default while its other seven lines flipped to stored",
    edit: changed("snapshot", `${LIVENESS_DELETE} stored`, `${LIVENESS_DELETE} default`),
    keys: [`${LIVENESS_DELETE} default`],
  },
  {
    name: "a part flipped on one object, in the separation's look: os_chain.ledger's DELETE line left default while its other seven lines flipped",
    edit: changed("separation", `${LEDGER_DELETE} stored`, `${LEDGER_DELETE} default`),
    keys: [`${LEDGER_DELETE} default`],
  },
  {
    name: "a fourth schema in the snapshot (os_extra, kept on purpose: the auditor's reach is three named schemas) — no line of the auditor's on it",
    edit: grown("schema os_extra owner os_owner"),
    keys: ["os_extra"],
  },
];
