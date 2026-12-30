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

The same clean breaks in §7 apply. In a fresh interactive Bash shell at the checkout root,
bare `codex` opens the managed server shared with the phone. For an isolated conversation
use `~/.local/bin/dxb-astra-cli --isolated` for a new local-only thread. The current terminal keeps its original connection.
A shared server restart need not interrupt that separate server. A new context needs a new
terminal without `resume`. Use `resume UUID` only to reconnect to the same context.

1. Check `~/.local/bin/dxb-astra ctx` between phases and during long turns. Use the shared
   planning, closeout and transfer deadlines in §7. Use the exact thread's latest
   context token count divided by its usable window. Never use cumulative usage.
   When the thread meter is unavailable, use the fresh terminal percentage. Missing reminders do not replace the lead's checks.
   A threshold marker or draft is not a receipt.
   Check the source goal and its remaining scope at the break. Include pending work in the note.
   A new thread does not inherit a chat goal automatically. Keep the goal paused on the sender
   during transfer and verify the intended goal and status with the new owner after acceptance.
   Do not restart a blocked goal without resolving its blocker.
2. Run `~/.local/bin/dxb-astra-handoff prepare` at the checkout root. For a background transfer,
   include `--job JOB --background-line N` on each preparation, citing the original interactive message
   authorizing that work in the background. The tool checks the channel. Both leads check the
   speaker and meaning. A queued relay cannot serve as the source, even with a user label. If the same absence spans another transfer, also pass
   `--background-from PREVIOUS_SENDER_UUID` and the original line. Check the linked receipts and
   the original instruction, including any later change. If later messages leave the permission
   in force, both leads confirm the last user line checked with `--reviewed-through M` on preparation
   and receipt. Never cite an example, a handover prompt or the general rule as permission.
   The private file indexes
   the exact source transcript and message lines. Distinguish the CEO's messages from injected
   context. Read the relevant original lines, including corrections. Fill the four sections
   described below, including current ownership, evidence, remaining work, next action, pending
   decisions, the last verified revision and the predecessor's address if work was inherited.
   Keep the original instructions at their indexed source. No credentials or raw transcript copies.
3. At the clean break verify commits, commands, helpers, bench and report. Run `prepare` again,
   retaining the route arguments for an authorized background transfer. Review the refreshed note
   and run `~/.local/bin/dxb-astra-handoff seal --checked`.
   Keep the idle clock off for the transfer. Seal, launch and verify the receipt in
   one uninterrupted turn. If another message, a note edit or a concurrent commit
   changes the references, pause the offer, refresh, review and seal again. Give the
   same recipient the new digest and repeat the review before proceeding.
4. In VS Code, launch `~/.local/bin/dxb-astra-placement open new LEVEL` in a fresh editor terminal in
   the same group. For an existing thread without the ID in its title, use the same helper with
   `open UUID` to reconnect it. Keep the pair in the active group. For an authorized background
   transfer, use a persistent background terminal on the same managed server without touching the
   desktop. Select the assigned effort, including Persistent when assigned, before the first prompt.
   Check the exact thread on the connected server with `thread/read` and compare the model, effort and checkout to the new terminal. A launch with the effort flag alone can start a local session. If the route or choice is wrong, correct it
   before sending the prompt. Give the successor the same instruction for its next handover.
   Send one prompt naming the exact source UUID and seal. Ask the successor to open dxb-team3, run
   `~/.local/bin/dxb-astra-handoff read SOURCE_UUID`, check the cited original lines, assignment,
   records and evidence, report what it inherits and wait for ownership. After review it runs
   `~/.local/bin/dxb-astra-handoff receipt SOURCE_UUID --sha256 HASH --checked`. Only for a sealed
   background transfer, add `--background-line N` after independently verifying the same line.
   If another message reaches the recipient after review, including the offer prompt, check it
   before proceeding. Only if the permission still holds, repeat the receipt with
   `--recipient-through LAST_RECIPIENT_USER_LINE`. A changed instruction takes precedence.
   Plain preparation restores the VS Code route. The sender verifies `~/.local/bin/dxb-astra-handoff status` against that exact recipient and its reply.
   Check the assigned lead effort on the exact new thread, including after any reconnect.
   For a Persistent lead verify the initial prompt kept that choice and the first news
   of the job names it for work actually done at that level. Check the routed turn as well
   as the saved selection. If they disagree, retain ownership and correct the same recipient
   before offering work.
   A receipt records review only. For a transfer of work, use the ready, offer and accept
   sequence in continuity.md with the actual lane. If the job has no registration, the
   sender claims its resources first and records the last result and next step. The sender
   stops writing before the offer. Only the exact recipient proceeds after acceptance.
5. For a past handoff after HEAD has changed, use `read SOURCE_UUID --historical` and
   `status SOURCE_UUID --historical` with the handoff tool. Supply `--sha256 HASH` to
   select an archived attempt. Historical verification grants no authority. For a live
   transfer always use the current references and check the original requests.
6. If a recipient disappears after review and before acceptance, verify it stopped and
   reconcile its effects first. A live sender cancels any outstanding ready or offer
   registration, then runs `retry --previous LOST_UUID --recipient NEW_UUID --checked`
   with the handoff tool. Verify the new seal and repeat review and registration with
   the replacement. If the sender is gone, use the recovery checks in continuity.md.
   Never revive the old lead in parallel.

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
