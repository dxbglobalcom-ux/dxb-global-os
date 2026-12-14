#!/usr/bin/env node
// DXB status line — model · effort · context meter · directory · git branch · minutes until the cache goes cold.
//
// Replaces gsd-statusline.js, removed with the rest of GSD on the CEO's order
// of 2026-08-01. The only part of it he used was the context meter, and that
// part depends on nothing but the JSON Claude Code puts on stdin.
//
// Context percentage matches what the meter showed before: Claude Code reserves
// a slice of the window for auto-compaction (16.5% by default, or whatever
// CLAUDE_CODE_AUTO_COMPACT_WINDOW sets), so the bar reports usage of the
// USABLE window, not of the raw one — 100% means "compaction starts now".
//
// 2026-09-21 (CEO: "operatör kullansın baksın alttaki çubuğa %40 olunca … devretsin"):
// the same number the bar shows is also written to
//   $XDG_RUNTIME_DIR/claude-ctx/<session_id>.json
// so a session can read its OWN percentage with `dxb-ctx` instead of guessing it
// (a writer session guessed 16% while the bar said 44%). A screenshot of the bar
// stays the fallback when the file is missing or stale.

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const AUTO_COMPACT_DEFAULT_PCT = 16.5;

function formatTokens(t) {
  if (t >= 1_000_000 || Math.round(t / 1000) >= 1000) return (t / 1_000_000).toFixed(1) + 'M';
  if (t >= 1000) return Math.round(t / 1000) + 'k';
  return String(t);
}

function usedTokens(usage) {
  if (!usage || typeof usage !== 'object') return 0;
  return (Number(usage.input_tokens) || 0)
    + (Number(usage.cache_creation_input_tokens) || 0)
    + (Number(usage.cache_read_input_tokens) || 0)
    + (Number(usage.output_tokens) || 0);
}

// The one number the CEO reads on the bar. Returns null when Claude Code sent no meter.
function usedPercent(cw) {
  const remaining = cw?.remaining_percentage;
  if (remaining == null) return null;
  const total = cw.total_tokens || 1_000_000;
  const acw = parseInt(process.env.CLAUDE_CODE_AUTO_COMPACT_WINDOW || '0', 10);
  const bufferPct = acw > 0
    ? Math.min(100, Math.max(0, (1 - acw / total) * 100))
    : AUTO_COMPACT_DEFAULT_PCT;
  const usableRemaining = Math.max(0, ((remaining - bufferPct) / (100 - bufferPct)) * 100);
  return Math.max(0, Math.min(100, Math.round(100 - usableRemaining)));
}

function contextMeter(cw) {
  const used = usedPercent(cw);
  if (used == null) return '';
  const bar = '█'.repeat(Math.floor(used / 10)) + '░'.repeat(10 - Math.floor(used / 10));
  const tokens = usedTokens(cw.current_usage);
  const suffix = tokens > 0 ? ` (${formatTokens(tokens)})` : '';

  const colour = used < 50 ? '32' : used < 65 ? '33' : used < 80 ? '38;5;208' : '5;31';
  const skull = used >= 80 ? '💀 ' : '';
  return ` \x1b[${colour}m${skull}${bar} ${used}%${suffix}\x1b[0m`;
}

// Persist the meter for `dxb-ctx`. Best effort: the bar must never fail because of it.
function persist(data) {
  try {
    const sid = data.session_id;
    if (!sid || !/^[0-9a-f-]{8,}$/i.test(sid)) return;
    const used = usedPercent(data.context_window);
    // the live /effort level, read by .claude/hooks/dxb-effort-warn.py (CEO 2026-10-06)
    const effort = data.effort?.level;
    const hasEffort = ['low', 'medium', 'high', 'xhigh', 'max'].includes(effort);
    if (used == null && !hasEffort) return;
    const dir = path.join(process.env.XDG_RUNTIME_DIR || '/tmp', 'claude-ctx');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${sid}.json`);
    const cw = data.context_window || {};
    let rec = {
      session_id: sid,
      used_pct: used,
      tokens: usedTokens(cw.current_usage),
      total_tokens: cw.total_tokens || 1_000_000,
      model: data.model?.display_name || null,
      cwd: data.workspace?.current_dir || null,
      ts: new Date().toISOString(),
    };
    if (used == null) {
      // A payload with no meter still carries /effort. The meter's last reading is kept, so
      // dxb-context-gate.py and dxb-ctx go on seeing it; with none yet nothing is written --
      // dxb-ctx --pct must never print a null (the hook then reads the transcript).
      let prev = null;
      try { prev = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* none yet */ }
      if (!prev || prev.session_id !== sid || typeof prev.used_pct !== 'number') return;
      rec = { ...rec, used_pct: prev.used_pct, tokens: prev.tokens, total_tokens: prev.total_tokens };
    }
    if (hasEffort) rec.effort = effort;
    const tmp = path.join(dir, `${sid}.json.tmp`);
    fs.writeFileSync(tmp, JSON.stringify(rec));
    fs.renameSync(tmp, file);
  } catch { /* the bar is the product; the file is a convenience */ }
}

// 2026-09-24 (CEO: "rate limit daralmışsa haftalıkta o zaman medium'da yazar kodu"):
// Claude Code hands the quota to no hook, only to this bar, so it is also written to
//   $XDG_RUNTIME_DIR/claude-ctx/rate-limits.json
// where ~/.local/bin/dxb-quota reads it, and since 2026-11-12 the effort hook
// (.claude/hooks/dxb-effort-warn.py), which says it to the lead on every turn (the code
// gate that read it first was thrown away 2026-09-28). One file for the whole machine: the quota belongs to the account,
// not to a session. Best effort, like persist().
function persistRateLimits(data) {
  try {
    const rl = data.rate_limits;
    if (!rl || typeof rl !== 'object') return;
    const win = w => (w && typeof w === 'object'
      ? { used_percentage: w.used_percentage ?? null, resets_at: w.resets_at ?? null }
      : null);
    const dir = path.join(process.env.XDG_RUNTIME_DIR || '/tmp', 'claude-ctx');
    fs.mkdirSync(dir, { recursive: true });
    // Every session writes this one file, and each carries the quota of its OWN last request: an idle
    // session redrawn on a clock (statusLine.refreshInterval) would put an hours-old reading over a
    // fresh one (measured 2026-11-13: 80 % became "not known" and back, every 30 s). Within one window
    // the percentage only rises, so per window the fuller reading of the same window is kept, a later
    // window replaces an earlier one, and a missing or earlier one never replaces a window still open.
    let prev = null;
    try { prev = JSON.parse(fs.readFileSync(path.join(dir, 'rate-limits.json'), 'utf8')); } catch { /* none yet */ }
    const nowS = Date.now() / 1000;
    const newest = (old, cur) => {
      const open = w => w && typeof w.resets_at === 'number' && w.resets_at > nowS && typeof w.used_percentage === 'number';
      if (!open(old)) return cur;
      if (!cur || typeof cur.resets_at !== 'number' || cur.resets_at < old.resets_at) return old;
      if (cur.resets_at > old.resets_at) return cur;
      return (cur.used_percentage ?? -1) >= old.used_percentage ? cur : old;
    };
    const rec = {
      session_id: typeof data.session_id === 'string' ? data.session_id : null,
      seven_day: newest(prev?.seven_day, win(rl.seven_day)),
      five_hour: newest(prev?.five_hour, win(rl.five_hour)),
      written_at: new Date().toISOString(),
    };
    // Sessions share this file, so each writes through its own tmp name.
    const tmp = path.join(dir, `rate-limits.json.${process.pid}.tmp`);
    fs.writeFileSync(tmp, JSON.stringify(rec));
    fs.renameSync(tmp, path.join(dir, 'rate-limits.json'));
    persistRateHistory(dir, rec);
  } catch { /* the bar is the product; the file is a convenience */ }
}

// 2026-09-26 (his word on the pace rule: "yani ok"): the gate also asks how FAST the quota
// rises, which one record cannot say, so a short history is kept beside it:
//   $XDG_RUNTIME_DIR/claude-ctx/rate-limits-history.jsonl
// one line {ts, seven_day, five_hour} per render -- none when the last line is under
// HISTORY_MIN_GAP_S old and both percentages are unchanged -- pruned to its last
// HISTORY_KEEP_HOURS once it passes HISTORY_MAX_LINES lines. Best effort, like the record.
const HISTORY_MIN_GAP_S = 60;
const HISTORY_MAX_LINES = 2000;
const HISTORY_KEEP_HOURS = 24;

function persistRateHistory(dir, rec) {
  try {
    const file = path.join(dir, 'rate-limits-history.jsonl');
    const ts = Date.parse(rec.written_at) / 1000;
    const line = JSON.stringify({ ts, seven_day: rec.seven_day, five_hour: rec.five_hour });
    let lines = [];
    try { lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean); } catch { /* none yet */ }
    const parse = l => { try { return JSON.parse(l); } catch { return null; } };
    const used = w => (w && typeof w === 'object' ? w.used_percentage : undefined);
    const last = lines.length ? parse(lines[lines.length - 1]) : null;
    const unchanged = Boolean(last) && typeof last.ts === 'number' && ts - last.ts < HISTORY_MIN_GAP_S
      && used(last.seven_day) === used(rec.seven_day) && used(last.five_hour) === used(rec.five_hour);
    if (!unchanged) lines.push(line);
    if (lines.length > HISTORY_MAX_LINES) {
      const cutoff = ts - HISTORY_KEEP_HOURS * 3600;
      const kept = lines.filter(l => { const e = parse(l); return e && typeof e.ts === 'number' && e.ts >= cutoff; });
      const tmp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, kept.map(l => l + '\n').join(''));
      fs.renameSync(tmp, file);
    } else if (!unchanged) {
      fs.appendFileSync(file, line + '\n');
    }
  } catch { /* the bar is the product; the history is a convenience */ }
}

function branch(dir) {
  try {
    const b = execSync('git rev-parse --abbrev-ref HEAD', {
      cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 800,
    }).trim();
    return b ? ` \x1b[36m${b}\x1b[0m` : '';
  } catch { return ''; }
}

// 2026-11-12 (CEO: "ön belleğin soğumasına kaç dakika kaldı … son mesajdan sonra 1 saat bitince
// soğuyor … 59 dk yazacak, 5 dakika geçince 54"): the session's prompt cache lives CACHE_MINUTES after
// its last request, and a turn after that pays for the whole context again. The bar counts the
// minutes left down, so he can write before it reaches zero. A countdown needs the bar drawn on a
// clock as well as on activity: `statusLine.refreshInterval` in ~/.claude/settings.json re-runs this
// command every that many seconds (Claude Code 2.1.323's own setting). The last request is the
// transcript's last assistant row (its tail is read; a subagent's requests are in its own file and do
// not warm this cache) that is an answer of the API: for a request that failed Claude Code writes an
// assistant row of its own (isApiErrorMessage, model "<synthetic>"), and that read and warmed nothing.
// Nothing readable: nothing is said. last_turn in dxb-warm-wait must agree with this.
const CACHE_MINUTES = 60;
const TRANSCRIPT_TAIL_BYTES = 256 * 1024;

function lastRequestAt(transcriptPath) {
  if (typeof transcriptPath !== 'string' || !transcriptPath) return null;
  let fd;
  try {
    fd = fs.openSync(transcriptPath, 'r');
    const size = fs.fstatSync(fd).size;
    const length = Math.min(size, TRANSCRIPT_TAIL_BYTES);
    const tail = Buffer.alloc(length);
    fs.readSync(fd, tail, 0, length, size - length);
    const rows = tail.toString('utf8').split('\n');
    for (let i = rows.length - 1; i >= 0; i--) {
      if (!rows[i].includes('"assistant"')) continue;
      let row;
      try { row = JSON.parse(rows[i]); } catch { continue; } // the tail's cut first line, a torn last one
      if (row?.type !== 'assistant' || row.isSidechain === true) continue;
      if (row.isApiErrorMessage === true || row.message?.model === '<synthetic>') continue;
      const at = Date.parse(row.timestamp);
      if (Number.isFinite(at)) return at;
    }
    return null;
  } catch { return null; } finally {
    if (fd !== undefined) try { fs.closeSync(fd); } catch { /* nothing to close */ }
  }
}

function cacheTag(transcriptPath, now = Date.now()) {
  const last = lastRequestAt(transcriptPath);
  if (last == null || last > now) return '';
  const cold = last + CACHE_MINUTES * 60_000;
  if (cold <= now) return ' \x1b[31m· önbellek soğudu\x1b[0m';
  const minutes = Math.ceil((cold - now) / 60_000);
  const colour = minutes <= 10 ? '33' : '2'; // the last ten minutes in yellow
  return ` \x1b[${colour}m· önbellek ${minutes} dk\x1b[0m`;
}

// 2026-12-14 (CEO: "Astra'nın da kotasını görmek istiyorum … Haftalık ve gündelik. İkisini de … VS
// Code'un o satırında. Altta."): both makers' quota on the bar. Claude's comes in this bar's own payload
// (data.rate_limits). Codex hands its quota to nobody; it writes it into every turn of its own session
// records (~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl, "rate_limits": primary and secondary, each with
// used_percent, window_minutes, resets_at) -- the command line's runs and the VS Code panel's alike. The
// newest record that carries one is read, so the figure is as old as Codex's last turn. Which windows
// exist is the plan's: measured 2026-12-14 the account has the weekly one alone (secondary null); the
// 5-hour one is drawn whenever Codex gives it. A window whose reset has passed is drawn as 0 %.
const CODEX_TAIL_BYTES = 128 * 1024;
const CODEX_FILES_TRIED = 6;

function newestCodexRollouts() {
  const root = path.join(process.env.CODEX_HOME || path.join(require('os').homedir(), '.codex'), 'sessions');
  const desc = d => fs.readdirSync(d).filter(n => /^\d+$/.test(n)).sort().reverse();
  const files = [];
  for (const y of desc(root)) {
    for (const m of desc(path.join(root, y))) {
      for (const d of desc(path.join(root, y, m))) {
        const dir = path.join(root, y, m, d);
        for (const n of fs.readdirSync(dir)) {
          if (n.endsWith('.jsonl')) files.push({ f: path.join(dir, n), t: fs.statSync(path.join(dir, n)).mtimeMs });
        }
        // a session may be written to on a later day than its folder's: two days are looked at
        if (files.length >= CODEX_FILES_TRIED) return files.sort((a, b) => b.t - a.t).slice(0, CODEX_FILES_TRIED);
      }
    }
  }
  return files.sort((a, b) => b.t - a.t).slice(0, CODEX_FILES_TRIED);
}

function codexRateLimits() {
  try {
    for (const { f } of newestCodexRollouts()) {
      let fd;
      try {
        fd = fs.openSync(f, 'r');
        const size = fs.fstatSync(fd).size;
        const length = Math.min(size, CODEX_TAIL_BYTES);
        const tail = Buffer.alloc(length);
        fs.readSync(fd, tail, 0, length, size - length);
        const rows = tail.toString('utf8').split('\n');
        for (let i = rows.length - 1; i >= 0; i--) {
          if (!rows[i].includes('"rate_limits"')) continue;
          let row;
          try { row = JSON.parse(rows[i]); } catch { continue; }
          const rl = row?.payload?.rate_limits ?? row?.payload?.info?.rate_limits ?? row?.rate_limits;
          if (rl && typeof rl === 'object' && (rl.primary || rl.secondary)) return rl;
        }
      } catch { /* the next file */ } finally {
        if (fd !== undefined) try { fs.closeSync(fd); } catch { /* nothing to close */ }
      }
    }
  } catch { /* no Codex on this machine, or nothing readable: nothing is said */ }
  return null;
}

const quotaColour = used => (used < 50 ? '2' : used < 80 ? '33' : '31');
const windowName = minutes => (minutes === 10080 ? 'hafta' : minutes === 300 ? '5sa' : minutes === 1440 ? 'gün'
  : minutes % 1440 === 0 ? `${minutes / 1440}g` : `${Math.round(minutes / 60)}sa`);

function quotaPart(label, windows, nowS = Date.now() / 1000) {
  const parts = [];
  for (const w of windows) {
    if (!w || typeof w.used !== 'number' || !Number.isFinite(w.used)) continue;
    const used = typeof w.resets_at === 'number' && w.resets_at <= nowS ? 0 : Math.round(w.used);
    parts.push(`\x1b[${quotaColour(used)}m${w.name} ${used}%\x1b[0m`);
  }
  return parts.length ? ` \x1b[2m· ${label}\x1b[0m ${parts.join(' ')}` : '';
}

// 2026-12-14, the same afternoon (CEO: "Fable haftayı da koy"): beside the account's two windows a model has a week of
// its own (Fable 5.2's ran out on 2026-11-13 while the account's stood at 59 %). The bar is not given it;
// tools/scripts/ops/dxb-usage reads it, and by his word of 2026-11-13 asks only from 80 %. So the bar says the
// reading itself while it is fresh (30 minutes, dxb-usage's MAX_AGE_S), and otherwise the most that week can stand
// at -- dxb-usage's own bound(): it rises at most 100 / share times what the account's week rises -- written "≤".
const OWN_WEEK_FRESH_S = 30 * 60;

function ownWeeksPart(accountWeek, nowS = Date.now() / 1000) {
  try {
    const dir = path.join(process.env.XDG_RUNTIME_DIR || '/tmp', 'claude-ctx');
    const rec = JSON.parse(fs.readFileSync(path.join(dir, 'usage-scoped.json'), 'utf8'));
    const pct = v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100 ? v : null);
    let out = '';
    for (const [name, m] of Object.entries(rec.models || {}).sort()) {
      if (!/^[a-z0-9 .-]{1,24}$/.test(name) || !m || typeof m.resets_at !== 'number') continue;
      const label = name.charAt(0).toUpperCase() + name.slice(1);
      const used = pct(m.used);
      const fresh = typeof rec.read_at === 'number' && nowS - rec.read_at >= 0 && nowS - rec.read_at <= OWN_WEEK_FRESH_S;
      if (fresh && m.resets_at > nowS && used != null) {
        out += ` \x1b[2m· ${label}\x1b[0m \x1b[${quotaColour(used)}mhafta ${Math.round(used)}%\x1b[0m`;
        continue;
      }
      const share = pct(m.share);
      const week = pct(accountWeek);
      if (!share || week == null) continue;
      let most;
      if (m.resets_at <= nowS) most = (100 / share) * week;
      else if (pct(rec.week) != null && week >= rec.week && used != null) most = used + (100 / share) * (week - rec.week);
      else continue;
      most = Math.min(100, Math.ceil(most));
      out += ` \x1b[2m· ${label}\x1b[0m \x1b[${quotaColour(most)}mhafta ≤${most}%\x1b[0m`;
    }
    return out;
  } catch { return ''; } // no record, or one that cannot be read: nothing is said
}

function quotaTag(data) {
  const c = data.rate_limits && typeof data.rate_limits === 'object' ? data.rate_limits : {};
  const claude = quotaPart('Claude', [
    { name: '5sa', used: c.five_hour?.used_percentage, resets_at: c.five_hour?.resets_at },
    { name: 'hafta', used: c.seven_day?.used_percentage, resets_at: c.seven_day?.resets_at },
  ]);
  const x = codexRateLimits();
  const astra = x ? quotaPart('Astra', [x.primary, x.secondary]
    .filter(w => w && typeof w === 'object')
    .sort((a, b) => (a.window_minutes ?? 0) - (b.window_minutes ?? 0))
    .map(w => ({ name: windowName(w.window_minutes), used: w.used_percent, resets_at: w.resets_at }))) : '';
  return claude + ownWeeksPart(c.seven_day?.used_percentage) + astra;
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', c => { input += c; });
process.stdin.on('end', () => {
  let data = {};
  try {
    const parsed = JSON.parse(input);
    // only an object is a payload: `null`, a number or an array would throw on `data.model` below and
    // leave the bar empty (Sol's C1 of 2026-10-06, older than that job)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed;
  } catch { /* fall through to a bare line */ }

  persist(data);
  persistRateLimits(data);

  const model = (data.model?.display_name || 'Claude').replace(/\s*\((\d+M|\d+K) context\)/i, ' ($1)');
  const dir = data.workspace?.current_dir || process.cwd();
  const name = dir.split('/').filter(Boolean).pop() || dir;

  // the live /effort level, always on the bar (CEO 2026-10-12)
  const effortLevel = data.effort?.level;
  const effortColor = { low: '2', medium: '36', high: '32', xhigh: '33', max: '35;1' }[effortLevel];
  const effortTag = effortColor ? ` \x1b[${effortColor}m· ${effortLevel}\x1b[0m` : '';

  process.stdout.write(`\x1b[2m${model}\x1b[0m${effortTag}${contextMeter(data.context_window)} \x1b[2m${name}\x1b[0m${branch(dir)}${quotaTag(data)}${cacheTag(data.transcript_path)}`);
});
