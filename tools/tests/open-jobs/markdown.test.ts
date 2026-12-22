import { beforeEach, expect, it } from "vitest";
import { load } from "./support/fixtures";

let parse: any, paths: any;
beforeEach(async () => {
  ({ parseMarkdown: parse, picturePaths: paths } = await load("markdown"));
});
const text = (text: string) => ({ type: "text", text });
function inline(source: string) {
  const blocks = parse(source);
  expect(blocks).toMatchObject([{ type: "paragraph" }]);
  return blocks[0].children;
}
function plain(source: string) {
  const parts = inline(source);
  for (const node of parts) expect(node.type).toBe("text");
  return parts.map((node: any) => node.text).join("");
}

it("32. literal HTML is only text, including attributes, quotes and entities", () => {
  const source = '<div title="a &amp; b"><b>plain</b> <script>sample</script></div>';
  expect(plain(source)).toBe(source);
});
it("33. permitted explicit schemes and bare web addresses give links", () => {
  for (const href of [
    "https://example.invalid/page",
    "http://example.invalid",
    "mailto:reader@example.invalid",
  ])
    expect(inline("[Open](" + href + ")")).toEqual([{ type: "link", href, children: [text("Open")] }]);
  for (const href of ["https://example.invalid/a", "http://example.invalid/a"])
    expect(inline(href)).toEqual([{ type: "link", href, children: [text(href)] }]);
});
it("33. unsupported schemes yield only the words, local file descriptions keep the path once", () => {
  expect(plain("[sample](javascript:sample)")).toBe("sample");
  expect(plain("[sample](data:text/plain,sample)")).toBe("sample");
  expect(plain("[notes](work/sample.md)")).toBe("notes (work/sample.md)");
  expect(plain("[work/sample.md](work/sample.md)")).toBe("work/sample.md");
});
it("34. local image syntax, path links and code words yield pictures, remote images are links", () => {
  expect(inline("![Chart](images/chart.png)")).toEqual([
    { type: "picture", path: "images/chart.png", alt: "Chart" },
  ]);
  for (const path of ["images/a.png", "b.jpg", "/tmp/c.jpeg", "d.webp", "e.gif"]) {
    for (const source of ["[Open](" + path + ")", "`" + path + "`"])
      expect(inline(source)).toMatchObject([{ type: "picture", path }]);
  }
  expect(inline("`see images/a.png now`")).toEqual([{ type: "code", text: "see images/a.png now" }]);
  expect(inline("![Far](https://example.invalid/x.png)")).toMatchObject([
    { type: "link", href: "https://example.invalid/x.png" },
  ]);
});
it("34. picture paths are unique in document order, including nested blocks and table cells", () => {
  const source =
    "![One](a.png)\n\n> `b.jpg`\n\n- [chart](a.png)\n- `c.gif`\n\n" +
    "| File | Other |\n| --- | --- |\n| `d.webp` | `b.jpg` |\n\n```\n`skip.png`\n```";
  expect(paths(parse(source))).toEqual(["a.png", "b.jpg", "c.gif", "d.webp"]);
});
it("35. unclosed fence runs through the final line, arithmetic and identifiers remain literal", () => {
  expect(parse("```ts\n# title\n*literal*")).toEqual([
    { type: "code", lang: "ts", text: "# title\n*literal*" },
  ]);
  expect(plain("snake_case_names")).toBe("snake_case_names");
  expect(plain("2 * 3 * 4")).toBe("2 * 3 * 4");
  expect(inline("First\nSecond")).toEqual([text("First"), { type: "break" }, text("Second")]);
});
it("35. aligned tables pad and truncate rows to the header width", () => {
  expect(parse("| A | B | C | D |\n| :--- | :---: | ---: | --- |\n| X | Y |\n| 1 | 2 | 3 | 4 | 5 |")).toEqual(
    [
      {
        type: "table",
        align: ["left", "center", "right", null],
        head: [[text("A")], [text("B")], [text("C")], [text("D")]],
        rows: [
          [[text("X")], [text("Y")], [], []],
          [[text("1")], [text("2")], [text("3")], [text("4")]],
        ],
      },
    ],
  );
});
it("35. headings, nested formatting, lists, quotes and rules retain their structure", () => {
  expect(parse("## **Strong**\n\n> *Note*\n\n---\n\n3. ~~Old~~")).toEqual([
    { type: "heading", level: 2, children: [{ type: "strong", children: [text("Strong")] }] },
    { type: "quote", blocks: [{ type: "paragraph", children: [{ type: "em", children: [text("Note")] }] }] },
    { type: "rule" },
    {
      type: "list",
      ordered: true,
      start: 3,
      items: [
        {
          checked: null,
          blocks: [{ type: "paragraph", children: [{ type: "strike", children: [text("Old")] }] }],
        },
      ],
    },
  ]);
  expect(parse("- [x] Done\n- [ ] Later")).toMatchObject([
    { type: "list", ordered: false, items: [{ checked: true }, { checked: false }] },
  ]);
});
it.each(["*", "[", "`", "|", ">"])("36. 200 KiB of %s is parsed within two seconds", (char) => {
  const source = char.repeat(200 * 1024);
  const started = performance.now();
  const result = parse(source);
  expect(performance.now() - started).toBeLessThan(2000);
  expect(Array.isArray(result)).toBe(true);
});
it("36. incomplete markup and unusual strings never throw", () => {
  for (const input of ["", "\0", "\ud800", "![a](", "[x](<", "**_`", "```\n\n", "|--\n|\n|", "> > ## ["]) {
    expect(Array.isArray(parse(input))).toBe(true);
  }
});
