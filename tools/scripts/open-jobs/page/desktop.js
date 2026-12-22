// "Masaüstüm": what lies on his Desktop, by kind. A click opens a thing, a quieter one puts it in the trash.
import { h } from "./dom.js";
import { button, drawing, takenAway } from "./pieces.js";
import { data, view } from "./state.js";
import { TEXT, shortDate, size } from "./strings.mjs";

const LINES = {
  program: "M4 5h16v14H4zM4 9h16M10.5 11.5v5l4-2.5z",
  page: "M4 5h16v14H4zM4 9h16M7 12.5h6M7 15.5h10",
  film: "M3.5 6h17v12h-17zM10 9.2v5.6l4.8-2.8z",
  document: "M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6",
  picture: "M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5 5 5M15.5 9h.01",
  sound: "M9 17.5V6l9-2v11.5M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM18 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
  folder: "M3.5 6h6l2 2.5h9V19h-17z",
  other: "M6 3.5h8l4 4v13H6zM14 3.5v4h4",
};

/** A button whose deed takes a moment; `place` tells page.js which one it is. */
function thingButton(deed, { name, title }, words, more) {
  const place = JSON.stringify([deed, name]);
  return button(deed, { name, title, place }, words(view.asking === place), { ...more, "aria-busy": view.asking === place && "true" });
}

function thing(item) {
  const about = [item.size !== null && size(item.size), shortDate(item.at)].filter(Boolean).join(" · ");
  return h("li", { class: "thing", "data-key": item.name },
    thingButton("open-thing", item, (isAsked) => [
      drawing("thing-drawing", LINES[item.kind]),
      h("span", { class: "thing-words" }, h("b", {}, item.title), item.note && h("span", {}, item.note),
        h("span", { class: "small" }, isAsked ? TEXT.desktop.opening : about)),
    ], { class: "thing-open", "aria-label": `${TEXT.desktop.openOf(item.title)}, ${about}` }),
    thingButton("trash-thing", item, () => TEXT.desktop.trash, { class: "quiet", "aria-label": TEXT.desktop.trashOf(item.title) }));
}

export function desktopList() {
  const { items, trashed } = data.desktop;
  const groups = Object.entries(TEXT.desktop.kinds).map(([kind, heading]) => [kind, heading, items.filter((i) => i.kind === kind)]);
  return [
    ...groups.filter(([, , things]) => things.length).map(([kind, heading, things]) => h("section", { class: "area", "data-key": kind },
      h("h3", {}, heading), h("ul", { class: "things" }, things.map(thing)))),
    !items.length && h("p", { class: "none" }, TEXT.emptyTab.desktop),
    takenAway(TEXT.desktop.trashed, trashed.map(({ name, title }) => [name, title, "restore-thing", { name, title, place: JSON.stringify(["restore-thing", name]) }])),
  ];
}
