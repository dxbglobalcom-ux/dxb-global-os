// Making elements, and bringing the page to a newly made tree without losing the focus, a half-written word or a scroll.

/** An element. Children are elements or words; words become text nodes, never markup. Empty ones are left out. */
export function h(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === true) element.setAttribute(name, "");
    else if (value !== false && value !== null && value !== undefined) element.setAttribute(name, value);
  }
  element.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false && c !== ""));
  return element;
}

const keyOf = (node) => node.getAttribute?.("data-key") ?? null;
const isAlike = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && keyOf(a) === keyOf(b);

/** Makes `now` like `next`, keeping every node that is still the same thing. */
export function morph(now, next) {
  if (now.nodeType === Node.TEXT_NODE) {
    if (now.data !== next.data) now.data = next.data;
    return;
  }
  const same = next.getAttribute("data-same");
  if (same !== null && same === now.getAttribute("data-same")) return;
  for (const { name } of [...now.attributes]) {
    // Whether a fold is open is his doing, not the tree's.
    if (!next.hasAttribute(name) && !(name === "open" && ["DETAILS", "DIALOG"].includes(now.nodeName))) now.removeAttribute(name);
  }
  for (const { name, value } of next.attributes) if (now.getAttribute(name) !== value) now.setAttribute(name, value);
  morphChildren(now, [...next.childNodes]);
}

export function morphChildren(parent, children) {
  const old = [...parent.childNodes];
  const byKey = new Map(old.filter((n) => keyOf(n) !== null).map((n) => [keyOf(n), n]));
  let place = parent.firstChild;
  for (const child of children) {
    const key = keyOf(child);
    let match = key === null ? null : byKey.get(key);
    if (key === null) {
      for (let n = place; n; n = n.nextSibling) {
        if (isAlike(n, child)) {
          match = n;
          break;
        }
        if (keyOf(n) === null) break;
      }
    }
    if (match && isAlike(match, child)) {
      if (match !== place) parent.insertBefore(match, place);
      morph(match, child);
      place = match.nextSibling;
    } else {
      parent.insertBefore(child, place);
    }
  }
  while (place) {
    const next = place.nextSibling;
    place.remove();
    place = next;
  }
}
