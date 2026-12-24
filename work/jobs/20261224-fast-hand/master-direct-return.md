# The master's return, pass 1 of the direct-use piece (saved word for word by the old session dbc277dd, not checked by it)

Pass 1 is finished. The diagnosis is reproduced, the speech engines are measured, and the contract is written. I touched nothing in `tools/fast-hand/`, `CONTRACT.md` or his desktop, and committed nothing. The new guard was tried only as a prototype on a copy of the tool.

## 1. Diagnosis

**What the guard compares today:** the whole screen, as 172 x 72 grey cells. A cell counts as changed when it differs by 12 grey levels. A line is refused as `picture` when 1.5 % of the cells changed, or one patch of 5 x 10. Only cells that changed five times in the 2 s before the planned frame are left out. The model answers 2 to 10 s after that frame.

| Run | Refusals | Cause |
|---|---|---|
| `195240` | 13 `picture`, 1 `front` | 23 to 45 changed frames between plan and act. In 11 of the 13 the hand had done nothing in between, so something else moved. The other two are a key right after its own click in the same answer. The log does not say where on the screen, so "the editor beside it" is inferred. |
| `195530` | 5 `picture`, 1 `front` | Four came after the hand's own earlier key in the same answer: the tiles moved. Until 25.8 s nothing else on the screen moved. The fifth had his editor in front, with text streaming. |
| `200343` | 8 `picture` (your message said 7), 2 `front` | Own keys, the page moving by itself, and his editor in front. After he switched windows the brain wrote alt+tab four times to get the game back. |

**Reproduced with the tool as it is:**

| Case on the hidden desktop | Today's guard | Prototype |
|---|---|---|
| Form, streaming text in the window beside it | 0 of 6 lines | 9 of 10 (longer form) |
| 2048-like page, same neighbour | 0 of 4 first keys | 12 of 12 keys |
| Page with a changing advertisement | 0 of 5 clicks | 4 of 5 |
| 2048-like page with the real brain | not run | 132 keys, 0 refused, `done` in 138 s |

**The guard is also blind close to the target.** This is new. In four made-up cases today's guard let the line land on something the model had not seen:
- the same button on a page that had become "Hesabı kapat";
- the next page after a double step;
- a list moved by one row;
- a box opened inside the page.

The prototype refused all four.

**Stale frames:** no, the brain plans on the newest frame. The one loss is 0.8 to 2.1 s after a refusal on a still screen, because the fresh frame counts as unchanged. The fix is on our side (§2.3) and has not been tried with the real brain.

**The third defect (the message sent in his name):**
- **Was the brain told which window is in front? No.** The client never says it, and Freefall would not pass it to the model anyway.
- **What the brain does.** On a drawn editor with a chat box, ten first answers each: untold, 5 opened Files and 3 wrote ctrl+l, path, Return as on his screen. Told, 8 opened Files and none did that.
- **What the tool does.** A chat page got the message sent with no question under `--approve return`.
- **In the contract (§3).** The brain is told first. A line going into the wrong window is refused once and then asked. Return in his own window is asked whatever the flag, unless the place is known to be harmless.

## 2. The proposed guard

"A line is refused when what it would act on is no longer what the model saw, and is not refused because something else on the screen moved."

- **A click** is checked against the window on top at that point, the place itself, 600 x 300 pixels around it, and the front window. The last two use finer squares that see thin letters.
- **Text and Return** are checked against the front window.
- **Arrows, tab and scroll** need only the same front window, because they press nothing.
- **An area that moves by itself** costs one refusal, not one each time.
- **Still possible, and said in the contract:** a change of under 10 cells beside a place that itself looks the same, or a change wholly inside an area that had already moved by itself, away from the click.

## 3. Voice

| Engine | Seconds after speech ends (median) | Wrong words: Turkish /139, mixed /106, English /60 |
|---|---|---|
| **bitig large, card** | 0.25 (0.35 to 0.44 finding the language itself) | 2, 4, 2 |
| bitig large, processor | 2.9 (5.3 to 5.7 finding the language) | only 3 sentences tried |
| whisper large-v3, card | 0.23 | 7, 4, 3 |
| turbo, card / processor | 0.29 / 3.7 | 8, 7, 2 |
| small, card / processor | 0.08 / 0.8 | 34, 12 to 14, 2 |
| zipformer Turkish, processor | 0.09 | 13, 15, no English |

- **Choice:** bitig on the card, the same engine on the processor when the card is full. It is already installed. Loading takes 5 to 6 s, so it starts with the box.
- **Caveat:** its 2 of 139 may be flattered, since it may have been trained on that same collection.
- **Two traps:** from silence it writes "İzlediğiniz için teşekkür ederim.", so a speech check comes first. Told "Turkish", it translates English.

## 4. The contract

`/home/dxb/DxB Global OS/work/jobs/20261224-fast-hand/DIRECT.md`, 241 lines, 30 cases. Where measurement moved me from your design:
- **Box and sign are X11 windows.** A GNOME Wayland window took the front at once. As X11 the sign never did, and 7 of 7 lines ran with it showing.
- **Stop is the same key that opens the box.** A GNOME-bound key stopped the hand while it was typing in 0.13 s. From key to box took 0.4 to 0.85 s.
- **A yes goes out only after the question window is gone.** Sent 0.4 s earlier, it was wasted.
- **If he moves to another window,** the run ends instead of the brain fetching the old one back.
- **The brain's own reason is not shown to him.** It claimed "a message was already sent" about a form where nothing had been sent.

## 5. Not measured, or open

- **On his own machine:** his real mouse in GNOME's idle clock, the microphone, the key binding, and X11 windows started by his key. These need him once.
- **A terminal's role:** the terminal did not start behind the wall. Until it does, the program's name decides. Worth one try in the build.
- **§3 is not prototyped,** except for telling the brain.
- **Standing tests:** 29 of the 524 fail on the prototype. I put most down to its shortcuts, but did not check them one by one. The build has to show that none is left.

## 6. Cleanup and side effects

- The hidden desktop and everything started in it have ended, checked by its own folder and environment; that folder is deleted.
- The brain was already running and I left it on.
- My brain runs took the tool's lock for up to 2.5 minutes at a time and left logs in the real `logs/` folder. Four of my early runs were refused because another run was going on.
- One speech test ran out of card memory while the voice job was using it. That job's units were still running afterwards.
- **Added beyond the brief:** `/home/dxb/DxB Global OS/work/jobs/20261224-fast-hand/hidden-desktop/direct/`, with the probes, a README and `prototype.diff`, so you can repeat the numbers.
