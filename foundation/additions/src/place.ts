// The office's two words and the one place of a changed path (piece 11's SPEC §3). Pure: no file, no git.
import type { Office, Place } from "./index.ts";
import { Refused } from "./refused.ts";

/**
 * The files a tool writes and no hand does. A new kind joins here, and joining is a change to the
 * foundation, said as such (SPEC §3).
 */
const GENERATED = { files: ["pnpm-lock.yaml"], directories: ["foundation/locks"] } as const;

const SUBJECT = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;
const SCHEMA_FILE = /^db\/schema\/[0-9]+-([^/]*)\.sql$/;
const FUNCTION_FILE = /^db\/functions\/([^/]*)\.sql$/;
const REFERENCE = "db/reference/";

/** The office of two words, the folder normalised — or a refusal of their form (SPEC §3). */
export function officeOf(folder: string, subject: string): Office {
  const normalised = folder.endsWith("/") ? folder.slice(0, -1) : folder;
  if (normalised.split("/").some((segment) => segment === "" || segment === "." || segment === ".."))
    throw new Refused(`the folder is not a relative path of plain segments: ${JSON.stringify(folder)}`);
  if (!SUBJECT.test(subject)) throw new Refused(`the subject is not of the form ${SUBJECT.source}: ${JSON.stringify(subject)}`);
  return { folder: normalised, subject };
}

/** Pure. The one place of a path: folder, then chain, then generated, then outside (SPEC §3). */
export function placeOf(path: string, office: Office): Place {
  if (path === office.folder || path.startsWith(`${office.folder}/`)) return "folder";
  if (isTheSubjects(path, office.subject)) return "chain";
  if (GENERATED.files.some((file) => path === file) || GENERATED.directories.some((dir) => hasRest(path, `${dir}/`))) return "generated";
  return "outside";
}

/** Whether a chain file is named for `subject`: a schema, function or reference file of SPEC §3's shapes. */
function isTheSubjects(path: string, subject: string): boolean {
  const schema = SCHEMA_FILE.exec(path)?.[1];
  if (schema !== undefined) return schema === subject || hasRest(schema, `${subject}-`);
  const functionName = FUNCTION_FILE.exec(path)?.[1];
  if (functionName !== undefined) return functionName === subject || hasRest(functionName, `${subject}_`);
  if (!path.startsWith(REFERENCE)) return false;
  const name = path.slice(REFERENCE.length);
  if (hasRest(name, `${subject}/`)) return true;
  return !name.includes("/") && (hasRest(name, `${subject}.`) || hasRest(name, `${subject}_`));
}

/** `text` begins with `head` and holds something after it. */
const hasRest = (text: string, head: string): boolean => text.length > head.length && text.startsWith(head);
