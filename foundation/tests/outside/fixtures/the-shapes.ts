// The shapes the bench does not hold, planted for the real chain's third file (piece 7b's SPEC §9.1 C1, C2): the 22
// the file meets on a fresh instance are plain functions of `public` with no stored ACL, so a file that read `public`
// alone, skipped a procedure, misquoted a name or read only NULL ACLs would close them all the same. Every statement
// here is the test's own, and every state — before the file and after it — is written down by hand, never read from
// the database and never computed as the file computes it. A routine is named by the identity pg_identify_object
// gives it; an item is spelled as fixtures/the-old-definer-functions.ts reads one.
//
// C1's shapes are not put back: the module that plants them ends with its instance — the function and the procedure
// of one name among them, planted last and by a step of their own. Each shape of C2 carries its own removal.
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { THE_16, THE_22, type RoutineSaid } from "./the-old-definer-functions.ts";

/** A definer function that answers a number, whatever its name and arguments. */
const DEFINER = "language sql security definer set search_path = pg_catalog";

/** A definer procedure's body: it gives its OUT or INOUT argument a value. */
const procedureGiving = (argument: string): string => `language plpgsql security definer set search_path = pg_catalog as $$ begin ${argument} := 1; end $$`;

/** A role whose name the file must quote to hand it anything. */
const A_QUOTED_ROLE = "Out-Shape Role";

/** The schema the installer's sessions search, and nothing else: no routine the file closes stands in it, and its `vector` is not the argument's. */
export const THE_SEARCH_PATH = "out_shape_first";

/**
 * C1's shapes, by the installer — and, in the schema os_owner owns, by os_owner. A function the installer makes is
 * born closed to PUBLIC on this bench (SPEC §3 fact 7), so each open one is opened by a grant: its ACL is stored.
 */
export const plantTheShapes = (): Promise<void> =>
  asTheInstaller(
    'create schema "Out Shapes"',
    `create procedure "Out Shapes"."odd proc"(inout "n x" integer, variadic rest text[]) ${procedureGiving('"n x"')}`,
    'grant execute on procedure "Out Shapes"."odd proc"(integer, text[]) to public',
    `create procedure "Out Shapes".only_out(out answer integer) ${procedureGiving("answer")}`,
    'grant execute on procedure "Out Shapes".only_out(out integer) to public',
    `create function "Out Shapes"."two forms"(public.vector) returns integer ${DEFINER} as 'select 1'`,
    'grant execute on function "Out Shapes"."two forms"(public.vector) to public',
    `create function "Out Shapes"."two forms"(text) returns integer ${DEFINER} as 'select 2'`,
    'grant execute on function "Out Shapes"."two forms"(text) to authenticated',
    `create function "Out Shapes".lent(integer) returns integer ${DEFINER} as 'select $1'`,
    'grant execute on function "Out Shapes".lent(integer) to public',
    'grant execute on function "Out Shapes".lent(integer) to authenticated with grant option',
    `create function "Out Shapes".plain(integer) returns integer language sql as 'select $1'`,
    'grant execute on function "Out Shapes".plain(integer) to public',
    // As the chain's own first file makes a role: the maker is given the one row the server gives, and no more.
    "set local createrole_self_grant to ''",
    `create role "${A_QUOTED_ROLE}"`,
    "create schema out_shape_new_side authorization os_owner",
    "set local role os_owner",
    `create function out_shape_new_side.runs_as_owner() returns integer ${DEFINER} as 'select 1'`,
    "grant execute on function out_shape_new_side.runs_as_owner() to public",
    "reset role",
    `create function os_chain.out_shape_runs_as_installer() returns integer ${DEFINER} as 'select 1'`,
    "grant execute on function os_chain.out_shape_runs_as_installer() to public",
    `create schema ${THE_SEARCH_PATH}`,
    `create domain ${THE_SEARCH_PATH}.vector as integer`,
    // The installer's own setting, read by every session it opens from here on — the chain's among them.
    `alter role postgres set search_path = ${THE_SEARCH_PATH}`,
  );

const BY_THE_INSTALLER = "EXECUTE option f by postgres";
const OPENED_BY_THE_INSTALLER = [`PUBLIC ${BY_THE_INSTALLER}`, `postgres ${BY_THE_INSTALLER}`];
const OPENED_BY_THE_OWNER_OF_OS = ["PUBLIC EXECUTE option f by os_owner", "os_owner EXECUTE option f by os_owner"];

/** What must stand as it stood, the file applied: a form PUBLIC does not hold, a function that runs as its caller, the new side. */
const NOT_THE_FILES: Readonly<Record<string, RoutineSaid>> = {
  '"Out Shapes"."two forms"(pg_catalog.text)': { what: "definer function of postgres", stored: true, items: [`authenticated ${BY_THE_INSTALLER}`, `postgres ${BY_THE_INSTALLER}`] },
  '"Out Shapes".plain(integer)': { what: "invoker function of postgres", stored: true, items: OPENED_BY_THE_INSTALLER },
  "os_chain.out_shape_runs_as_installer()": { what: "definer function of postgres", stored: true, items: OPENED_BY_THE_INSTALLER },
  "out_shape_new_side.runs_as_owner()": { what: "definer function of os_owner", stored: true, items: OPENED_BY_THE_OWNER_OF_OS },
};

/** Each planted routine before the file. */
export const PLANTED: Readonly<Record<string, RoutineSaid>> = {
  '"Out Shapes"."odd proc"(integer,pg_catalog.text[])': { what: "definer procedure of postgres", stored: true, items: OPENED_BY_THE_INSTALLER },
  '"Out Shapes"."two forms"(public.vector)': { what: "definer function of postgres", stored: true, items: OPENED_BY_THE_INSTALLER },
  '"Out Shapes".lent(integer)': { what: "definer function of postgres", stored: true, items: [`PUBLIC ${BY_THE_INSTALLER}`, "authenticated EXECUTE option t by postgres", `postgres ${BY_THE_INSTALLER}`] },
  '"Out Shapes".only_out()': { what: "definer procedure of postgres", stored: true, items: OPENED_BY_THE_INSTALLER },
  ...NOT_THE_FILES,
};

/** One of the 22 before the file, as the corrections' reading says it. */
export const ONE_OF_THE_22_OPEN: RoutineSaid = { what: "definer function of postgres", stored: false, items: OPENED_BY_THE_INSTALLER };

// The 16 roles of the old system and the quoted one, which held EXECUTE through PUBLIC as they did: 17 items, in the
// order of their bytes — a capital before every small letter.
const HANDED_BY_NAME = [`${A_QUOTED_ROLE} ${BY_THE_INSTALLER}`, ...THE_16.map((role) => `${role} ${BY_THE_INSTALLER}`)];

/** A routine the file closed: no item of PUBLIC, and EXECUTE alone, with no grant option, for each of the 17. */
const closed = (what: string): RoutineSaid => ({ what, stored: true, items: HANDED_BY_NAME });

/** One of the 22 after the file, on this instance: the quoted role among the roles it is handed to. */
export const ONE_OF_THE_22_CLOSED = closed("definer function of postgres");

/**
 * A function and a procedure of one name that stand together, both open: f(integer, integer) and a procedure
 * f(integer, OUT integer). Spelled with its OUT argument and called a `routine`, the procedure is refused by the
 * server — the name is not unique —; called a `procedure`, it is not. Planted after the pair that cannot stand was
 * tried, so that try meets no one_name, and left standing for the file.
 */
export const plantOneNameTwice = (): Promise<void> =>
  asTheInstaller(
    `create function "Out Shapes".one_name(integer, integer) returns integer ${DEFINER} as 'select $1'`,
    'grant execute on function "Out Shapes".one_name(integer, integer) to public',
    `create procedure "Out Shapes".one_name(integer, out answer integer) ${procedureGiving("answer")}`,
    'grant execute on procedure "Out Shapes".one_name(integer, out integer) to public',
  );

/** The two of one name before the file, in the order of their bytes. */
export const ONE_NAME_TWICE: Readonly<Record<string, RoutineSaid>> = {
  '"Out Shapes".one_name(integer)': { what: "definer procedure of postgres", stored: true, items: OPENED_BY_THE_INSTALLER },
  '"Out Shapes".one_name(integer,integer)': { what: "definer function of postgres", stored: true, items: OPENED_BY_THE_INSTALLER },
};

/** Each planted routine after the file: the six open definer routines outside closed, the rest as they stood. */
export const PLANTED_AFTER_THE_FILE: Readonly<Record<string, RoutineSaid>> = {
  '"Out Shapes"."odd proc"(integer,pg_catalog.text[])': closed("definer procedure of postgres"),
  '"Out Shapes"."two forms"(public.vector)': closed("definer function of postgres"),
  // The grant option authenticated held on it is its still: the file grants, it does not write the ACL again.
  '"Out Shapes".lent(integer)': {
    what: "definer function of postgres",
    stored: true,
    items: HANDED_BY_NAME.map((item) => (item === `authenticated ${BY_THE_INSTALLER}` ? "authenticated EXECUTE option t by postgres" : item)),
  },
  '"Out Shapes".one_name(integer)': closed("definer procedure of postgres"),
  '"Out Shapes".one_name(integer,integer)': closed("definer function of postgres"),
  '"Out Shapes".only_out()': closed("definer procedure of postgres"),
  ...NOT_THE_FILES,
};

/** Every routine of the database the file changes on this instance, in the order of their bytes: the six planted, then the 22. */
export const CHANGED_BY_THE_FILE = [
  '"Out Shapes"."odd proc"(integer,pg_catalog.text[])',
  '"Out Shapes"."two forms"(public.vector)',
  '"Out Shapes".lent(integer)',
  '"Out Shapes".one_name(integer)',
  '"Out Shapes".one_name(integer,integer)',
  '"Out Shapes".only_out()',
  ...THE_22,
] as const;

/** A shape the file cannot close (SPEC §9.1 C2): planted alone, and removed whole before the next. */
export type Unclosable = {
  plant: () => Promise<void>;
  /** The routines it makes, each as it stands planted, in the order of their bytes. */
  standing: Readonly<Record<string, RoutineSaid>>;
  /** The server's message the file ends with, whole. */
  failure: string;
  /** Run however the step went — so it must stand being run when the shape was never planted. */
  remove: () => Promise<void>;
  /** The roles it makes: none may stand once it is removed. */
  roles: readonly string[];
};

const STILL_OPEN = "PUBLIC may still execute a SECURITY DEFINER routine outside the new side: ";

/** (a) An open definer function that is not the installer's: the bench's superuser makes it in public, and its own default privileges give it its ACL. */
export const NOT_THE_INSTALLERS: Unclosable = {
  plant: () => asTheSuperuser(`create function public.out_shape_not_ours() returns integer ${DEFINER} as 'select 3'`),
  standing: {
    "public.out_shape_not_ours()": {
      what: "definer function of supabase_admin",
      stored: true,
      items: ["PUBLIC", "anon", "authenticated", "postgres", "service_role", "supabase_admin"].map((holder) => `${holder} EXECUTE option f by supabase_admin`),
    },
  },
  failure: `${STILL_OPEN}public.out_shape_not_ours()`,
  remove: () => asTheSuperuser("drop function if exists public.out_shape_not_ours()"),
  roles: [],
};

/**
 * (b) PUBLIC's item on a function of the installer's, granted by a role that holds the grant option: the installer's
 * own item to PUBLIC is revoked — on this bench it was never born —, so the file's revoke finds nothing of its own to
 * take.
 */
export const OPENED_BY_ANOTHER_ROLE: Unclosable = {
  plant: async () => {
    await asTheInstaller(
      "set local createrole_self_grant to ''",
      "create role out_shape_lender",
      `create function public.out_shape_lent_on() returns integer ${DEFINER} as 'select 4'`,
      "revoke execute on function public.out_shape_lent_on() from public",
      "grant execute on function public.out_shape_lent_on() to out_shape_lender with grant option",
    );
    await asTheSuperuser("set role out_shape_lender; grant execute on function public.out_shape_lent_on() to public");
  },
  standing: {
    "public.out_shape_lent_on()": {
      what: "definer function of postgres",
      stored: true,
      items: ["PUBLIC EXECUTE option f by out_shape_lender", "out_shape_lender EXECUTE option t by postgres", `postgres ${BY_THE_INSTALLER}`],
    },
  },
  failure: `${STILL_OPEN}public.out_shape_lent_on()`,
  remove: () => asTheInstaller("drop function if exists public.out_shape_lent_on()", "drop role if exists out_shape_lender"),
  roles: ["out_shape_lender"],
};

/**
 * The pair the audit named — f(integer) and a procedure f(integer, OUT integer) — which the server does not let
 * stand: it reads the second as a routine of the first's argument types.
 */
export const THE_PAIR_THAT_CANNOT_STAND = `
  create function "Out Shapes".one_name(integer) returns integer ${DEFINER} as 'select $1';
  create procedure "Out Shapes".one_name(integer, out answer integer) ${procedureGiving("answer")}`;
