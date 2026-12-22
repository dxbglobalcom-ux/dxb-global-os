// The office's line to its server: what is true now comes in by itself, and his clicks go out.
import { TEXT } from './strings.mjs';

const KEY = document.querySelector('meta[name=open-jobs-key]').content;

/** Sends one wish; gives { ok, … } and, when it did not work, `why`: the sentence he is told. */
export async function ask(path, body) {
  const no = (reason) => ({ ok: false, reason, why: TEXT.whyNot[reason] ?? TEXT.whyNot.failed });
  try {
    const r = await fetch(`/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Open-Jobs-Key': KEY }, body: JSON.stringify(body) });
    const told = await r.json(); if (!r.ok) return no(told.reason ?? told.error);
    return told.ok === false ? no(told.reason) : { ok: true, ...told };
  } catch { return no('unreachable'); }
}
export const change = (body) => ask('change', body);

/** Calls `take(state)` with every new state, and `lost(since)` once when nothing is heard any more, or not yet (null). Gives the way to hang up. */
export function listen(take, lost) {
  const line = new EventSource(`/api/stream?key=${KEY}`); let heard = null, isLost = false;
  line.onmessage = (e) => { const state = JSON.parse(e.data); heard = state.lookedAt; isLost = false; take(state); };
  line.onerror = () => { if (!isLost) { isLost = true; lost(heard); } };
  return () => line.close();
}
