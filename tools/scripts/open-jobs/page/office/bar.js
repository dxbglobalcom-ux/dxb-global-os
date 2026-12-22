// The bar below, the pages of a place, the line for a new job, and the short words the office says to him.
import { KIND } from './glass.js';
import { atGlass } from './him.js';
import { $, now } from './now.js';
import { STATIONS, facing, finished, listOf, pageOf, pagesOf } from './places.js';
import { TEXT, hour } from './strings.mjs';

const { office } = TEXT; let current = 'bugun', all = false;
const el = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
const here = () => !atGlass() && (current !== 'masa' || now.seated); // on the way or at the glass he is at none of them
const place = (k, name, count) => { const b = el('button', { className: k === current && here() ? 'on' : '' }, name); b.dataset.k = k; if (count != null) b.append(el('b', { textContent: count })); return b; };

export function names(to = current) {
  current = to; const kind = KIND[current] && current !== 'masa', every = place('hepsi', office.all); every.className = kind && here() ? 'on' : ''; every.ariaExpanded = String(all);
  $('#nav').replaceChildren(place('bugun', TEXT.today.title), every, place('bitti', TEXT.tabs.done), place('masa', TEXT.tabs.desktop), el('i'), place('yuru', atGlass() ? office.back : office.toGlass), place('yeni', office.add));
  const kinds = Object.keys(KIND).filter((k) => k !== 'masa' && (k !== 'diger' || listOf(k).length)); $('#kinds').hidden = !all; $('#kinds').replaceChildren(...kinds.map((k) => place(k, KIND[k].name, listOf(k).length))); pager();
}
export const fold = () => { if (all) { all = false; names(); } };
let shown = '';
export function pager() {
  const f = facing(), n = f ? pagesOf(f).length : 0, p = n > 1 && pageOf(f), words = p ? office.page(KIND[p.kind]?.name ?? { bugun: TEXT.today.title, bitti: TEXT.tabs.done }[p.kind], p.from, p.to, p.all) : '', mark = `${words}${all}`; if (mark === shown) return; shown = mark;
  $('#pager').hidden = n < 2 || all; $('#pager span').textContent = words;
}
/** `go(place)`: he wants to be there; `walk()`; `turnPage(place, step)`; `add(text)` gives whether it was taken. */
export function listenBar({ go, walk, turnPage, add }) {
  const pick = (e) => { const k = e.target.closest('button')?.dataset.k; if (!k) return; if (k === 'hepsi') { all = !all; return names(); } all = false; if (k === 'yeni') { names(); return ask(); } ask(false); k === 'yuru' ? walk() : go(k); };
  $('#nav').addEventListener('click', pick); $('#kinds').addEventListener('click', pick);
  $('#pager').addEventListener('click', (e) => { const step = e.target.closest('button')?.dataset.s, f = facing(); if (step && f) turnPage(f, +step); });
  const form = $('#new'), line = form.elements.text; line.placeholder = line.ariaLabel = TEXT.add.hint; form.querySelector('button').textContent = TEXT.add.button;
  const ask = (yes = form.hidden) => { form.hidden = !yes; if (yes) line.focus(); };
  form.addEventListener('submit', async (e) => { e.preventDefault(); if (!line.value.trim()) return line.focus(); if (await add(line.value)) { line.value = ''; ask(false); } });
  form.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') ask(false); });
}

let quiet = null, stays = '';
/** A short word to him; `more`: { undo, stay }: a way back, or a word that stands until it is no longer true. */
export function say(words, { undo, stay } = {}) {
  const box = $('#say'), button = $('#say button'); clearTimeout(quiet); if (stay) stays = words; $('#say span').textContent = words; button.hidden = !undo; button.textContent = TEXT.say.undo; button.onclick = () => { hush(); undo(); }; box.className = 'in';
  if (!stay) quiet = setTimeout(hush, undo ? 9000 : 5200);
}
const hush = () => { if (stays) return say(stays, { stay: true }); $('#say').className = ''; };
export function unsay() { if (stays) { stays = ''; hush(); } }
export const lookedAt = (when) => { $('#seen').textContent = office.seen(hour(when)); };
export const isEmpty = (name) => (name === 'bitti' || name === 'masa') && !(name === 'bitti' ? finished() : pagesOf(name)).length;
