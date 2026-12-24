# The interruptible voice conversation — B12's adaptation

His order, 2026-12-23: find Fish Audio's natural, interruptible conversation, have it examined with REA, and
say how the holding builds the same at the highest quality. His yes to the plan below and to a free Fish Audio
trial account, 2026-12-24 <!-- CEO-OK: interruptible-voice-plan-and-fish-trial-account-2026-12-24 -->.
This is not a second plan for voice: it is the way B12's open work is built. B12's target (1.0–1.3 s), his
order of 2026-11-01 on the two voice tools and the foundation's place for the voice line (a process of its own,
on the model door and the one conversation store) stand unchanged.

## What was studied

Three readers, 2026-12-23/24. Their reports and raw evidence are outside the tree, in
`~/.local/share/dxb/fish-audio-20261223/`: `notes/a/REPORT.md` (the product), `rea/REPORT.md` (the reverse
engineering), `notes/c/REPORT.md` (the building blocks), `sweep/` (the 40-channel sweep), `nate/` (the video he
saw). R = verified in code or a captured trace; S = a source says it; U = unverified.

- The thing he saw is Fish Audio **Live 3** (launched 2026-11-10) inside the Fish Agent platform: Nate Herk's
  short of 2026-12-21, sponsored by Fish Audio (its speech transcribed on this machine; the picture not watched).
- How it works (R, three anonymous calls to the public demo and Fish's open code): the microphone streams the
  whole time; the server alone decides start, end and cut-in, hearing the caller's audio plus one bit, "the agent
  is talking"; a reply is drafted at the first pause and dropped if the caller goes on; a short spoken
  acknowledgement comes before the answer; on a cut-in the voice stops and only the words actually heard enter the
  conversation, the rest kept as a note; a false interruption speaks the remainder again.
- Measured on that demo (R, English, n small): turn committed a median 0.99 s after silence; first answer word
  1.45–1.97 s; "mm-hmm" did not stop it (3 of 3); a real cut-in stopped the voice in 0.70–1.13 s; a 1.1 s pause in
  mid-sentence was taken as a finished turn (3 of 3).
- Live 3 speaks eight languages; Turkish and Arabic are not among them (S). Its design takes an outside thinking
  model (S).
- No ready full-duplex model joins Turkish, an outside brain and one 16 GB card (S, reader C).

## His ear on the second set (2026-12-24, evening)

The set: the Live 3 recording as the measure, and Drama 3 from its open weights on our card, one man, in talk, in
Turkish, English, German and Arabic. His words, none of them an acceptance:
- the Live 3 woman "çok aşırı doğal", "normal bir insanmış gibi";
- our Turkish answer "biraz daha doğal geldi, iyi, fena değil"; the German one's way of answering "iyiydi, fena
  değil"; the Arabic "çok güzel olmuş"; the English "filmde iki kişinin konuşması gibi", like an AI dubbing a film;
- the stand-in callers who speak first "resmen robot", in every file — "yapay zekâ kokuyor", "plastik yüz";
- "daha iyisi oluyorsa daha iyisi olması daha güzel."
The Arabic that comes first he left to us ("adını sen söyle", the lead's reading): Modern Standard. A third round on
our own engines follows: precision, the English manner, more free-talking reference voices
(`bench/listening2/results/round3/`). The callers are left as they are, his word: "O ilklerle uğraşmayın… cevap veren
önemli."

**Refused, the same night**, after the one-minute Turkish talk (`round3/one-minute/`, round two's recipe): "Özellikle
bütün Türkçelerde karşı tarafın verdiği cevaplar hiç benim seviyemde değil. O Live seviyesinde de değil. Çıta o…
Almanca ve Arapçada neredeyse tutturulmuş… Türkçe'de tutturulmamış", the English "aynı, yapaylık"; "Bu ses motorundan
ötürü mü? Mutlaka vardır bunun bir çaresi. Bulun şunu. Opus'a söyle bulsun… Kesinlikle kabul etmiyorum bunları." On
that word Opus 5.6 diagnoses the cause and the remedy on the processor, with round three stopped:
`~/.local/share/dxb/fish-audio-20261223/notes/opus-diagnosis-20261224/REPORT.md` (causes ranked, the experiments for
the card in order, the remedy in four shelves). No Turkish or English clip goes to him again before that diagnosis
has been weighed and its first experiments run.

**Evening handover, 24 December.** On the CEO's instruction Astra took over B12 from Fable
(c930c360). For this listening step focus on English and Turkish. File 5 is a rejected baseline.
The target is the way the woman answering in Live 3 reacts in conversation. The male preference
stands. The callers stay as recorded. Opus 5.6 is the maker. Local experiments and evidence
are in `~/.local/share/dxb/voice-bench-20261224/round4/`. The heavy GPU queue was stopped
because of fan noise. The first runs use a CPU limit.

## What is built

The holding's own conversation line, with the holding's model as the brain. Its languages, his order of
2026-12-24: English first, the known European languages, Turkish and Arabic
<!-- CEO-OK: voice-first-listening-set-refused-languages-and-natural-male-voice-2026-12-24 -->.

**His ear, 2026-12-24: the first listening set is refused whole.** Four voices on six read sentences (A Trendyol,
B the base weights with a woman's clip, C Kızagan, D EMA Lightning; key in `listening-key.json` of the bench). His
verdict: none is natural; the two men's voices (A, C) "aşırı robotik", the two women's (B, D) "fena değil" and still
not enough; no voice made the small sounds of a conversation ("hı hı", "hmm", "peki", "şimdi", "anladım"). What he
wants: a male voice, natural; his bar, the same day: "wow dedirtecek, işte bu tam insan sesi", the other side
feeling full naturalness, as in the Live 3 recording he heard — nothing clearly below Fish Live 3 goes to him. So a voice is first judged natural by his ear, in talk and not in read sentences, and
only then measured for speed; the speed figures of step 1 choose nothing until then. The licence is no filter for
the listening trial, his word the same day ("Ticari kullanım olmayan. Biz bir deniyoruz, bir bakalım hangileri
mükemmel"): the most natural candidates are heard whatever their licence or size; what the winner's commercial use
takes is told with it. **The order, his word the same afternoon:** our own engine on our own machine comes first,
free and used to its very best ("önce kendi imkanlarımızı tamamıyla en mükemmel şekilde kullanalım da daha sonra
onlara bakarız"); the paid services (ElevenLabs, Rime, Fish's paid products) are the second line and are tried
after it. Their accounts are open and connected on his word and wait unused. On his word Opus 5.6 is asked
how this is done: `~/.local/share/dxb/fish-audio-20261223/notes/opus-voice-20261224/REPORT.md`. A change of
engine, a paid service, a card or a recorded person's voice goes to him before it is taken.

1. **The pieces measured on the card first** (the bench, through B33's order): Turkish hearing and speaking with
   English words in the same sentence; speed and memory with hearing and speaking resident together; the fast
   model's first word through the model door. The candidates are reader C's (§2 and §4 of its report) and the two
   voice tools of his order of 2026-11-01. A piece is taken or refused on what the trial shows; what is taken is
   named in `library/STACK.md` by B12.
2. **The conversation core**, from Fish's design as read above, with its measured weakness repaired: an open
   microphone; one place that decides whose turn it is, told when the agent is talking; the reply drafted at the
   first pause; a short true acknowledgement; a real cut-in stops the voice within 400 ms; "hı hı" does not; a
   pause in mid-thought is not a finished turn; only heard words enter the conversation; a false stop resumes.
   One AI voice at a time (wishes, the meeting room). A ready carrier is tried on the bench against these demands
   before a contract has us write our own (`plan.md`, "Ready before ours"); taking an agent framework would change
   the stack and goes to him.
3. **Two speeds:** a fast model speaks, the heavy one thinks behind it. Which models, by the model register.
4. **Side by side with Fish** on the same recorded clips, through the trial account; and whether Live 3 can stand
   as the paid twin for English and German calls.
5. **His ear** closes it (LAW B): he talks, cuts in, and says so.

## How it is verified

Times are read from recorded audio, not from logs. The pass lines are set with the first trial; the proposal is
reader C's §4. His target stands: the first sound of the answer at or under 1.3 s. What the tail of slow answers
looks like is measured and told, not promised.

## Risks, said to him once (2026-12-24)

- Nobody shows every answer under 1.3 s today; our stage budget (1.1–1.2 s with a fast model) is an estimate.
- The piece that tells a Turkish backchannel from a real cut-in is days old and unconfirmed; a second candidate
  stands beside it.
- The card's memory is near its edge; a second card or a rented one is money out and his decision, raised only if
  the trial shows it.

## Not done in the study

The demo videos were read by their subtitles only. ChatGPT was not asked. Turkish was not tested against Fish
itself (needs the account).
