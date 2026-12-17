import { source } from "./seat.ts";
import { limit } from "./limits.ts";

export const hidden = (hold: boolean) => `python3 - <<'PY'
bound = ${limit.case / 1000}
poll = ${limit.poll / 1000}
hold = ${hold ? "True" : "False"}
${source("hidden.py")}
PY`;

export function gate(i: number) {
  return `touch entered${i}
    until test -f release${i}; do
      test "$SECONDS" -lt ${limit.case / 1000} || exit 75
      sleep ${limit.poll / 1000}
    done
    echo ${i}`;
}
