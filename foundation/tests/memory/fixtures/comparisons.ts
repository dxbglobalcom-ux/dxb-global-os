// The lexer has already separated comments, strings and quoted names.
// Read fields, parenthesized rows, ROW and COALESCE directly beside the sign.
type Pair = [string, string];
type Purpose = "scope" | "join";

function matching(sql: string[], at: number, step: 1 | -1) {
  let depth = 1;
  for (at += step; at >= 0 && at < sql.length; at += step) {
    if (sql[at] === "(") depth += step;
    if (sql[at] === ")") depth -= step;
    if (!depth) break;
  }
  return at;
}

export const close = (sql: string[], at: number) => matching(sql, at, 1);

function operand(sql: string[], at: number, step: 1 | -1) {
  if (step === -1 && sql[at] === ")") {
    const start = matching(sql, at, -1);
    return sql.slice(["row", "coalesce"].includes(sql[start - 1]) ? start - 1 : start, at + 1);
  }
  if (step === 1) {
    const start = ["row", "coalesce"].includes(sql[at]) ? at + 1 : at;
    if (sql[start] === "(") return sql.slice(at, close(sql, start) + 1);
  }
  let end = at;
  while (sql[end + step] === ".") end += 2 * step;
  return sql.slice(Math.min(at, end), Math.max(at, end) + 1);
}

function members(sql: string[], open: number) {
  const parts: string[][] = [];
  let start = open + 1;
  for (let i = start; i < sql.length; i++) {
    if (sql[i] === "(") i = close(sql, i);
    else if (sql[i] === "," || sql[i] === ")") {
      parts.push(sql.slice(start, i));
      if (sql[i] === ")") break;
      start = i + 1;
    }
  }
  return parts;
}

// Each position has its own alternatives. A fallback can repeat a scope
// comparison but cannot establish a direct join by the in-force id.
function positions(expr: string[], purpose: Purpose): string[][] {
  const first = expr[0];
  if (first === "coalesce" && expr[1] === "(") {
    return [purpose === "scope" ? members(expr, 1).flatMap(m => positions(m, purpose).flat()) : []];
  }
  if (first === "(" || (first === "row" && expr[1] === "(")) {
    return members(expr, first === "(" ? 0 : 1).flatMap(m => positions(m, purpose));
  }
  return [[expr.join("")]];
}

export function equalities(sql: string[], purpose: Purpose) {
  const pairs: Pair[] = [];
  for (const [i, token] of sql.entries()) {
    if (token === "using" && sql[i + 1] === "(" && purpose === "scope") {
      for (const [column] of members(sql, i + 1)) pairs.push([column, column]);
    }
    const width = token === "=" ? 1 : token === "is" && sql.slice(i, i + 4).join(" ") === "is not distinct from" ? 4 : 0;
    if (!width || ["!", ">", "<", ":"].includes(sql[i - 1])) continue;
    const left = positions(operand(sql, i - 1, -1), purpose);
    const right = positions(operand(sql, i + width, 1), purpose);
    if (left.length !== right.length) continue;
    for (const [index, fields] of left.entries()) {
      for (const a of fields) for (const b of right[index]) pairs.push([a, b], [b, a]);
    }
  }
  return pairs;
}
