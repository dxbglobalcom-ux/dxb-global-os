Open the door first: `Skill("dxb-team3")` — you carry this job on as its lead, the orchestrator, not as a fresh session.

# Hand-over — DxB Media Studio, the evening of 2026-12-04 (from session c9cf7581, Opus 5.5 at high)

**Your one job now, he is waiting for it:** a 10-second product ad made by the method of @traqscales' free UGC kit, on
our own machine, then the take check, shown to him as a phone page. First reply to him in Turkish, opening "Muhittin
Bey", one line: you took the job over and what you start with.

**The place in the whole:** the DxB Media Studio (B43, B28). Fable 5.2 writes the studio's design on Saturday 2026-12-05
(STATE Next 000h). Today's records: `.planning/quick/20261203-medya-studyo/runs/1204/RESULTS.md` (every run measured),
`runs/1204/RECIPE-UGC-AD-H3-SINGULARITY-V2.md` (THE recipe — read it whole first; it is the method he passed),
`watch/traqscales/NOTES.md` + `watch/traqscales/kit-12-prompts.txt` (the kit, full text, on disk).

## His words of this job (verbatim, this conversation)
- 21:40: "Peki deneyebilir miyiz şu senin bahsettiğin benim gönül track scales'da deneyebilir miyiz? Yani bir deneme
  yapalım mı bir tane ürün? Yani bundaki şeyi bir deneyelim mi? On saniyelik bir video."
- Earlier today, still standing: "Flux'ı kullanmayacaksınız … ChatGPT'ye yaptırın … Karakter kartını" (17:40) ·
  "mükemmelleştirmek için bir şeyler koymak istiyorsan onları da ekleyebilirsin" · on the burger "kabul edilebilir
  seviyede … Mükemmel değil" · on the coffee ad: many logic faults he found ("Kahveyi dolduracak bardak dolu zaten",
  "Kahveli suyun içine su koyuyor", "3. bir kol hızlıca çıkıyor … son sahnelerde", "çok hızlı geçiyor … ürünün hani
  kullanış şeklini") and "karşılaştırma olmasa bile … kendiniz görsel olarak izlemeniz lazım" · on the blind check page:
  "bu şekilde bulmak, kırmızıya alma falan beğendim. Gerçekten önemli." — "kaş çatması falan, onlar önemli değil. Eli
  bulamadı".
- He also asked (unanswered by a test): make the sound more natural. His standing rule: H3's own voice, never TTS.

## Done (a command's output or a file shows it)
- Morning: two Singularity v2 runs (Q4) — MakeUGC jump-rope prompt + our tumbler ad. ComfyUI updated 0.34 → v0.47.2
  (rollback in `/home/dxb/tools/h3/rollback-2026-12-04/`). Commits e64fd3e9, 65c5a3aa.
- Evening on the 21 GB int8: Burger Night (≈ 32 min, passed his phone eye, ledger
  `ugc-burger-h3-int8-passed-on-phone-2026-12-04`) and the 30 s coffee-maker ad (two 15 s parts, 62 min each, joined).
  Commits ebb7af6f, f9d7229f.
- Blind check of the coffee ad by an Opus · high helper: 12 faults with red-boxed frames, published on the page; the
  third arm missed. The recipe's §5 now holds the logic check, the watch-as-a-viewer rule (4 fps + Gemini fps 10) and the
  marked-frame page. Commits 86841193, d2f7e01b. The traqscales review: commit 05fe4ab0.
- His phone page (one artifact, sections 1–4 + the blind check): slug `257090bc-e660-469e-a47a-211b39a81d57`, url
  https://claude.ai/artifact/5d9Vh3oQCMzoFhsFjBmNEr, live version `1796416120-6e1a`, read `owner`. Its working copy:
  `/tmp/claude-1000/s/530806397851/scratchpad/phone/` (index.html + media). Republish with `publish_files`, slug +
  base_version, patch mode; add the new section ABOVE "Kahve reklamı — kör kontrol".

## Said (told to him, not done)
- The kit's five rules go into the recipe when the next take is made: approve the still before motion; one simple action
  per clip; a propped still camera; the product at real size with shape and label named as fixed; real product footage
  or a composite where the shape will not hold.
- Every take: the logic check, hands and arms counted on every second, findings as red-boxed frames on the phone page.

## Unsure (my readings — decide yourself)
- **Which product:** a neutral, halal, everyday product with a simple shape (the kit's own worked example is a phone desk
  stand — a good choice: rigid, no liquids, one action: set the phone in, tilt it). No invented personal testimonial (the
  kit itself forbids it; his principle: no deception).
- **Which engine road:** the kit is "build the still, then make it move" (image-to-video). On disk: Singularity v2 ref2va
  int8 (today's road, ≈ 32 min / 15 s, 10 s ≈ 20 min) and the first-last-frame model `minimax_h3_fl2va_pruned_fp8_scaled`
  + `minimax_h3_fl2va_pruned-Q4_K.gguf` with the fl2v turbo LoRAs (never run). The still(s) from ChatGPT (his Chrome;
  method in the recipe §2 and memory `chatgpt-web-image-batch-method-2026-11-20`). Measure, don't guess.
- 10 s = 243 frames (17n+5). 9:16 is the kit's format; today's runs were 16:9 1248×704 — your call, say it.

## Do not
- Do not use Flux for any image (his order). Do not use TTS.
- One job per ComfyUI process: `systemctl --user restart dxb-comfyui.service` before each job (two aborts today). Long
  prompts: `--attn 'pytorch attention'` (sage crashed). RAM + free swap ≥ 30 GB before a run; never stop a process.
- Do not run The AI Brief's board or anything else he did not ask for tonight.
- Do not call a take done before the logic check; never show him a take with a fault you did not name first.
- `rm` only with a written path; no `cd` in compound commands.

If anything here is unclear, read the part you need in this session's conversation:
`~/.claude/projects/-home-dxb-DxB-Global-OS/c9cf7581-1489-4a33-8e32-efb206bc0c06.jsonl`
