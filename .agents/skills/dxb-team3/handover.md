# The handover — the note's form and the steps that open the successor

Read at the clean break (`dxb-team3` §7), not before. The text below stood in the door until 2026-12-09, word for word.

For a transfer between Fable and Astra or a sudden quota stop, use `continuity.md`. The same-model
terminal and clipboard steps below apply only to an ordinary Claude-to-Claude successor.

- **The handover** is done by the engineer, never the CEO
  <!-- CEO-OK: handover-at-50-without-asking-2026-10-01 -->. A note in the scratchpad, in the author's
  own voice, whose first line tells the successor to open this door — `Skill("dxb-team3")` — before
  anything else: it carries the job on as its lead, the orchestrator, not as a fresh session
  <!-- CEO-OK: successor-opens-dxb-team2-2026-10-09 -->; then the job's place in the whole, then his words of this job verbatim, every phase with
  status and commit, under four headings <!-- CEO-OK: team3-one-answer-steps-are-code-handover-done-apart-from-said-2026-11-17 --> <!-- CEO-OK: careful-build-rhythm-and-handover-every-session-2026-11-22 --> —
  **Done**: what a command's decisive output shows (a commit shows that a file changed, never that it works);
  **Said**: what was planned, promised or told to him and not measured; **Unsure**: the author's own readings and judgements, and where it may have misread
  his words — an example or analogy of his is marked as an example, with the one point it illustrates; **Do not**: what the successor must not
  redo or undo — the traps met, the first message the successor sends; session-only orders marked
  as such; last, the path of this session's own conversation —
  `~/.claude/projects/-home-dxb-DxB-Global-OS/$CLAUDE_CODE_SESSION_ID.jsonl` — with the line *if
  anything here is unclear, read the part you need there*
  <!-- CEO-OK: handover-carries-transcript-2026-10-03 -->, `wl-copy`'d. He is quoted verbatim — from
  the ledger, or from this conversation marked so
  <!-- CEO-OK: handover-quotes-conversation-verbatim-2026-10-03 --> — never composed in his first
  person. The successor opens with the same model at his saved default effort, in a VS Code
  editor-area terminal, through `operator` (look first; if the CEO is typing, wait):
  `operator key ctrl+shift+p` → `operator type "Terminal: Create New Terminal in Editor Area"` →
  `operator key Return` → `operator shot` → paste with `operator key ctrl+shift+v` (`ctrl+v` does not
  reach the terminal; `operator type` inverts case here, so a command line is pasted, never typed) the
  line
  `systemd-run --user --scope --quiet --collect -p MemoryMax=16G -p MemorySwapMax=4G -- /home/dxb/.local/bin/claude --model <same> "$(cat <note>)"`
  (`claude` is not on that terminal's PATH) → `operator shot`, read it → `operator key Return`. With his
  dictation on (status bar "Dikte açık"), the Return does not reach the terminal: `operator key ctrl+space`
  (dictation off) → `operator key Return` → `operator key ctrl+space` (on again), each checked on a shot
  <!-- CEO-OK: handover-dictation-off-enter-on-2026-11-09 -->.
  Proof it is alive: `ListAgents` shows it and it answers.
  **He is away at the handover** → the note's first lines tell the successor to open `dxb-warm-wait`, and once it is
  seen alive with its own clock armed, the session that handed over closes its own away mode (`dxb-warm-wait`, step 4)
  <!-- CEO-OK: away-closed-by-the-session-that-handed-over-2026-11-23 -->.
