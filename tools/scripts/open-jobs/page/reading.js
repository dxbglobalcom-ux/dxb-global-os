// A talk's text, set to be read: elements made of what the Markdown reader found, with text nodes only.
import { h } from "./dom.js";
import { parseMarkdown } from "./markdown.mjs";
import { TEXT } from "./strings.mjs";

/** `pictureAt(path)` gives the address of a picture the talk left on disk. */
export function reading(text, pictureAt) {
  const inline = (children) => children.map((c) => INLINE[c.type](c));
  const blocks = (list) => list.map((b) => BLOCKS[b.type](b));
  const oneLine = (item) => item.blocks.map((b) => (b.type === "paragraph" ? inline(b.children) : blocks([b])));

  const INLINE = {
    text: (c) => c.text,
    strong: (c) => h("strong", {}, inline(c.children)),
    em: (c) => h("em", {}, inline(c.children)),
    strike: (c) => h("s", {}, inline(c.children)),
    code: (c) => h("code", {}, c.text),
    break: () => h("br"),
    link: (c) => h("a", { href: c.href, target: "_blank", rel: "noopener noreferrer" }, inline(c.children)),
    picture: (c) => picture(pictureAt(c.path), c),
  };
  const cell = (tag, align) => (children, i) => h(tag, { class: align[i] && `to-${align[i]}` }, inline(children));
  const BLOCKS = {
    // The sheet has its own first and second headings; a talk's stand below them.
    heading: (b) => h(`h${Math.min(b.level + 3, 6)}`, {}, inline(b.children)),
    paragraph: (b) => h("p", {}, inline(b.children)),
    rule: () => h("hr"),
    code: (b) => h("pre", { tabindex: 0 }, h("code", {}, b.text)),
    quote: (b) => h("blockquote", {}, blocks(b.blocks)),
    list: (b) => h(b.ordered ? "ol" : "ul", { start: b.ordered && b.start !== 1 && b.start }, b.items.map((item) => h("li",
      { class: item.checked !== null && (item.checked ? "ticked" : "unticked") },
      item.blocks.length === 1 || item.blocks[0]?.type === "paragraph" && item.blocks.slice(1).every((x) => x.type === "list") ? oneLine(item) : blocks(item.blocks)))),
    table: (b) => h("div", { class: "table", tabindex: 0 }, h("table", {},
      h("thead", {}, h("tr", {}, b.head.map(cell("th", b.align)))),
      h("tbody", {}, b.rows.map((row) => h("tr", {}, row.map(cell("td", b.align))))))),
  };
  return blocks(parseMarkdown(text));
}

const come = new Set(); // the addresses of the pictures that were seen once

/** The path stands until the picture is there; if it is gone from the disk, the path stays. */
function picture(address, { path, alt }) {
  const image = h("img", { src: address, alt: alt || TEXT.talk.picture });
  const place = h("span", { class: come.has(address) ? "picture come" : "picture" }, image, h("code", {}, alt || path));
  image.addEventListener("load", () => {
    come.add(address);
    image.parentElement.classList.add("come");
  });
  return place;
}
