import { expect } from "vitest";
import { asOwner, type Step } from "../../birth/fixtures/scene.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { before, after } from "../fixtures/vanishing.ts";

const forms: [string | null, string][] = [
  [null, ""], ["", ""], ["\n! \ufe00\u20dd😶", ""], ["   ---z\t!  a.\nr  ", " z a r "],
  ["i İ I ı", " i i I ı "], ["I\u0307", " i "], ["ＩＩｉ", " IIi "],
  ["xŞx", " xşx "], ["xSx", " xsx "], ["xs\u0327x", " xşx "],
  ["J\u030c j\u030c ǰ J", " ǰ ǰ ǰ j "],
  ["H\u0331 h\u0331 ẖ H", " ẖ ẖ ẖ h "],
  ["T\u0308 t\u0308 ẗ T", " ẗ ẗ ẗ t "],
  ["xs\u200b\u0327x", " xşx "], ["xs\u00ad\u0327x", " xşx "],
  ["z\ufe0fr\u{E0100}k", " zrk "], ["zo\u2800r\u3164v", " zorv "],
  ["z\u0301x\u20ddv", " źxv "], ["q\u0301x", " qx "],
  ["ｚＯＲ Ⅵ ﬁ ²", " zor vI fi 2 "],
  ["zor'ün zor’ün zorʼün zor‘ün zor＇ün", " zor ün zor ün zor ün zor ün zor ün "],
  ["كِفْزٌ كـفز كفز", " كفز كفز كفز "], ["זֹר ז֑ר זר", " זר זר זר "],
  ["ז\u05beר ז\u05c0ר ז\u05c3ר ז\u05c6ר", " ז ר ז ר ז ר ז ר "],
  ["नमस्ते", " नमसते "], ["กิ่ข", " กิข "],
  ["ΣΣ σς ς", " σσ σσ σ "], ["ЗОВУК", " зовук "], ["星林", " 星林 "],
  ["1２3 ١٢٣ ۱۲۳ १२३", " 123 "], ["z١v", " z v "], ["٤٥", ""],
];

function points(text: string) {
  return text.trim().split(/\s+/).flatMap(range => {
    const [first, last = first] = range.split("-").map(Number);
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });
}

export function form(test: Step) {
  test("F1 Form, composition, marks, scripts and boundaries", 30_000, () => asOwner(async owner => {
    for (const [words, form] of forms) {
      expect(await one(owner, "select os.fn_screen_form($1) as form", [words]), String(words)).toEqual({ form });
    }
  }));

  test("F2 Every scalar PostgreSQL text can hold between digits", 330_000, () => asOwner(owner =>
    transaction(owner, async () => {
      // U+0000 and surrogate code points have no PostgreSQL text value.
      // Perl's oracle is Unicode 15.0, pg_c_utf8 is 15.1. The new
      // ideographs U+2EBF0–U+2EE5D become letters instead of separators.
      // U+2FFC–U+2FFF and U+31EF become description symbols (separators).
      // None normalizes to a mark or vanishes, so this adjacency test
      // includes all 627. F1 checks separators separately from removal.
      // Compare the entire set, including unexpected losses. For each
      // ignorable require composition through it, both before lowering
      // (s + cedilla) and where only the small letter composes (J + caron).
      await owner.query("set local statement_timeout='300s'");
      const pre = points(before);
      const lost = [...pre, ...points(after)].sort((a, b) => a - b);
      expect(lost).toHaveLength(5091);
      const result = await one(owner, `select count(*)::int as tested,
        array_agg(cp order by cp) filter(where os.fn_screen_form('0'||chr(cp)||'1')=' 01 ') as lost,
        (select count(*)::int from unnest($1::int[]) i
          where os.fn_screen_form('s'||chr(i)||chr(807))=' ş ') as composed,
        (select count(*)::int from unnest($1::int[]) i
          where os.fn_screen_form('J'||chr(i)||chr(780))=' ǰ ') as recomposed
        from generate_series(1,1114111) cp where cp not between 55296 and 57343`, [pre]);
      expect(result).toEqual({ tested: 1112063, lost, composed: 4175, recomposed: 4175 });
    })));
}
