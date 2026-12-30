# The handover — the note's form and the steps that open the successor

Read before budgeting the next phase (`dxb-team3` §7). In both clients, write the note, launch instructions and
messages to other sessions in English. Identify the original messages and corrections by source and line
in the private handover. The successor reads those lines. Preserve his exact words at their source.
The attribution requirement still applies <!-- CEO-OK: handover-quotes-conversation-verbatim-2026-10-03 -->.
For new English notes, give his meaning and the source lines. Keep the original conversation private
<!-- CEO-OK: english-project-work-and-handover-source-2026-12-17 -->.

For a transfer between Fable and Astra or a sudden quota stop, use `continuity.md`. The same-model
terminal and clipboard steps below apply only to an ordinary Claude-to-Claude successor.

## Where the handover happens

Use the same VS Code editor group while the CEO is at the computer unless he directs otherwise.
When he leaves and authorizes continuing the work in the background, that permission includes
handovers for that work. Follow his specific instructions, including any later change. If he wants
the work kept in the background, leave the desktop alone. Under core §1 both leads verify his own
message, its scope and later corrections in the originating conversation. A work instruction to
a helper does not choose the lead's location. When evidence is missing, the default is VS Code.
Silence, inactivity, a dark monitor or a
failed screenshot give no permission. The engineer handles the transfer. Review and ownership checks
remain in force. <!-- CEO-OK: handover-vscode-or-authorized-background-2026-12-29 -->

## Astra to Astra on this workstation

Continue the conversation where he left it, without asking him to repeat himself.
The lead who spoke with him writes the note. Keep the checks below out of his way.

1. **Reread your conversation from the beginning.** Mark each request, decision, correction
   and open question by line, with its meaning. Put corrections beside what they change.
   Distinguish his words from relays and injected context. If another session holds the
   job, read its transcript and records yourself and mark those sources too.
2. **Write the note yourself** in the [Claude to Claude](#claude-to-claude) form.
   Explain where the job fits, what he wanted and why. Use the four headings below.
   Include the owner, last verified revision, evidence, remaining work, pending decisions,
   proposed next step and any predecessor's address. Say where to pick up the conversation.
   End with your transcript path. Leave his exact words there. No credentials or raw transcripts.
3. **Open one fresh terminal** in the same VS Code editor group. Use
   `~/.local/bin/dxb-astra-placement open new LEVEL` once. Check only the new terminal.
   Send the whole note as its first prompt, with the source UUID and seal. Follow
   [Astra exceptions](continuity.md#astra-exceptions) for a Persistent lead, a lost successor,
   a past handover or authorized background work. For background work, follow them from preparation onward.
4. **Before your first reply as successor**, read the marked lines in the originals and
   check the records, evidence and assignment. In up to five lines, show what you inherited,
   flag gaps and pick up the open question. Wait for ownership before doing the work.
5. **As sender**, verify the exact successor's reply and acceptance. Tell him in one line
   which tab continues the conversation. Stop working on the job.

**Checks during these steps** — run from the checkout root. Commands below use
`~/.local/bin/dxb-astra-handoff` unless named otherwise.

- Follow §7's clean breaks and Codex Astra trial thresholds (80% preparation, 90% deadline). Check `~/.local/bin/dxb-astra ctx` between
  phases and during long turns. Use the latest thread context divided by its usable window,
  never cumulative usage. If unavailable, check the fresh terminal percentage. Check even
  without reminders. Pause any goal and carry its remaining scope in the note.
- Run `prepare` for the private note. At the break check commits, commands, helpers, bench
  and report. Repeat `prepare`, review and run `seal --checked`. Keep the idle clock off
  through sealing, launch and receipt in one turn. Before the prompt, verify the exact
  managed thread, checkout, model and assigned effort with `thread/read` and the terminal.
  Recheck after reconnect. Compare the saved selection with the routed turn. Resolve any
  mismatch on that recipient before offering.
- Successor compares `read SOURCE_UUID` with the prompt and runs
  `receipt SOURCE_UUID --sha256 HASH --checked` after review. Sender checks `status` against
  that recipient and reply. Both check later messages, including the offer. If instructions
  or references change through a message, edit or commit, pause the offer, refresh, review,
  reseal and repeat review with the same recipient and new digest.
- A draft, threshold marker or receipt grants no ownership. Follow the [job record](continuity.md#the-local-job-record)
  with the actual lane. Register unclaimed resources and record progress first. Use
  `ready`, stop all writers before `offer`, then only the named successor may `accept`.
  Verify the new owner and goal status. A chat goal does not transfer automatically.
  Keep blocked goals paused until their blockers are resolved.

## Claude to Claude

- **The handover** is done by the engineer, never the CEO
  <!-- CEO-OK: handover-at-50-without-asking-2026-10-01 -->. A note in the scratchpad, in the author's
  own voice, whose first line tells the successor to open this door — `Skill("dxb-team3")` — before
  anything else: it carries the job on as its lead, the orchestrator, not as a fresh session
  <!-- CEO-OK: successor-opens-dxb-team2-2026-10-09 -->; then the job's place in the whole, then his request and source lines, every phase with
  status and commit, under four headings <!-- CEO-OK: team3-one-answer-steps-are-code-handover-done-apart-from-said-2026-11-17 --> <!-- CEO-OK: careful-build-rhythm-and-handover-every-session-2026-11-22 --> —
  **Done**: what a command's decisive output shows (a commit shows that a file changed, never that it works);
  **Said**: what was planned, promised or told to him and not measured; **Unsure**: the author's own readings and judgements, and where it may have misread
  his words — an example or analogy of his is marked as an example, with the one point it illustrates; **Do not**: what the successor must not
  redo or undo — the traps met, the first message the successor sends; session-only orders marked
  as such; last, the path of this session's own conversation —
  `~/.claude/projects/-home-dxb-DxB-Global-OS/$CLAUDE_CODE_SESSION_ID.jsonl` — with the line *if
  anything here is unclear, read the part you need there*
  <!-- CEO-OK: handover-carries-transcript-2026-10-03 -->. Never compose his words in the first person.
  Use the same model at his saved default effort. On the VS Code route only, copy the launch
  command with `wl-copy` and open the successor in the same VS Code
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
  Before the palette keys: close any window you opened yourself, `operator click` your own VS Code pane, and
  confirm on `operator shot` that VS Code is **focused** — visible is not focused (a Chrome window holding focus
  took `ctrl+shift+p` as its Print dialog). A shot goes stale across turns: click inside the new terminal and
  paste in the **same** command, then shot, read, Return. When the palette keys do not reach VS Code: click the
  `+` in the editor-area terminal's own toolbar (top right), or `operator move` to "Terminal" in the menu bar,
  `operator click`, then "New Terminal". Dim gray text at column 0 of a prompt box is Claude Code's own
  suggestion, not the CEO typing.
  **Authorized background route** — start the successor
  in `screen -dmS <name> <script>` whose script runs `exec env -i HOME=… USER=… PATH=… TERM=xterm-256color LANG=…
  XDG_RUNTIME_DIR=… DBUS_SESSION_BUS_ADDRESS=… systemd-run --user --scope … -- /home/dxb/.local/bin/claude --model
  <same> "$(cat <note>)"` — without `env -i` it inherits `CLAUDE_CODE_CHILD_SESSION`/`CLAUDE_CODE_SESSION_ID` and
  does not save its transcript; read it with `screen -S <name> -X hardcopy <file>`. When his instructions call for VS Code again,
  the engineer attaches it in the same editor group with `screen -r <name>`.
  Proof it is alive: `ListAgents` shows it and it answers.
  **He is away at the handover** → the note's first lines tell the successor to open `dxb-warm-wait`, and once it is
  seen alive with its own clock armed, the session that handed over closes its own away mode (`dxb-warm-wait`, step 4)
  <!-- CEO-OK: away-closed-by-the-session-that-handed-over-2026-11-23 -->.
