// The status line's part for a model's own week (Fable's): the figure read, and the start of its reading.
// Required by dxb-statusline.js; install-cost-gate.sh puts both into ~/.claude/hooks.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const quotaColour = used => (used < 50 ? '2' : used < 80 ? '33' : '31');

// 2026-12-14 (CEO: "Fable haftayı da koy"): beside the account's two windows a model has a week of its own, which the
// bar is not given; tools/scripts/ops/dxb-usage reads it. 2026-12-15 (CEO: "kotada ne yazıyorsa onu yaz"): the bar
// says the figure that was read and never an estimate. It starts the reading itself when the last request is ten
// minutes old (dxb-usage holds the same limit for the whole machine) and does not wait for it. A figure older than
// 30 minutes (dxb-usage's MAX_AGE_S) is said with its age; one whose week has reset since is not said.
const OWN_WEEK_FRESH_S = 30 * 60;
const OWN_WEEK_ASK_S = 10 * 60;

const age = s => (s < 3600 ? `${Math.floor(s / 60)} dk` : s < 86400 ? `${Math.floor(s / 3600)} sa` : `${Math.floor(s / 86400)} gün`);

function askOwnWeeks(dir, projectDir, nowS) {
  try {
    let asked = NaN;
    try { asked = parseFloat(fs.readFileSync(path.join(dir, 'usage-scoped.asked'), 'utf8')); } catch { /* never asked */ }
    if (Number.isFinite(asked) && asked <= nowS && nowS - asked < OWN_WEEK_ASK_S) return;
    if (typeof projectDir !== 'string' || !projectDir) return;
    const command = path.join(projectDir, 'tools', 'scripts', 'ops', 'dxb-usage'); // a session of another project starts none
    if (!fs.existsSync(command)) return;
    const child = spawn(command, ['--refresh'], { detached: true, stdio: 'ignore' });
    child.on('error', () => { /* a reading not started costs a later figure, never the bar */ });
    child.unref();
  } catch { /* the same */ }
}

function ownWeeksPart(projectDir, nowS = Date.now() / 1000) {
  const dir = path.join(process.env.XDG_RUNTIME_DIR || '/tmp', 'claude-ctx');
  askOwnWeeks(dir, projectDir, nowS);
  try {
    const rec = JSON.parse(fs.readFileSync(path.join(dir, 'usage-scoped.json'), 'utf8'));
    const since = nowS - rec.read_at;
    if (!(since >= 0)) return '';
    let out = '';
    for (const [name, m] of Object.entries(rec.models || {}).sort()) {
      if (!/^[a-z0-9 .-]{1,24}$/.test(name) || !m || typeof m.resets_at !== 'number' || m.resets_at <= nowS) continue;
      if (typeof m.used !== 'number' || !(m.used >= 0 && m.used <= 100)) continue;
      const label = name.charAt(0).toUpperCase() + name.slice(1);
      const old = since > OWN_WEEK_FRESH_S ? ` \x1b[2m(${age(since)} önce)\x1b[0m` : '';
      out += ` \x1b[2m· ${label}\x1b[0m \x1b[${quotaColour(m.used)}mhafta ${Math.round(m.used)}%\x1b[0m${old}`;
    }
    return out;
  } catch { return ''; } // no record, or one that cannot be read: nothing is said
}

module.exports = { ownWeeksPart, quotaColour };
