---
name: dxb-surface
description: Use whenever a surface the CEO can see changes — pages, panels, cards, alerts, briefings, chat and voice UI. Carries RULE #0 (design verification), the living-holding design law, and the rulings the CEO has already given about how his screens must look.
---

# RULE #0 — mandatory design verification

CEO directive 2026-07-13: visual work is done when this pass has run on it. The CEO is not the
QA layer.

## The pass, once per changed surface, before the work is called done

1. Render the touched route in a real browser
2. **Both locales**, EN and TR
3. **At least two widths**, and one of them must be the CEO's real windowed class (~1280–1366),
   not only a full-screen baseline — a full-screen photo hides the truncation he actually sees
4. Check overlap, alignment, cut-off, scroll sanity,
   language purity, honest zero states, token discipline
5. Measure horizontal overflow: `scrollWidth === clientWidth` at every tested width
6. **Open every disclosure on a fixed-height surface** and re-measure — a panel that only
   overlaps when opened passed every earlier check

**Automatic failures:** a visible "…" truncation · a field that carries no information ·
horizontal overflow · a locale leak in either direction.

Kill overflow at the data source; render a field only when its value is informative.
Full text: `ceo/directives/00-CEO-DIRECTIVE-DESIGN-VERIFICATION.md`.

**The browser leg currently needs one thing from the CEO** — automated login is forbidden because
no second factor is enrolled and a form login would enrol one on his account. Until he mints a
session file by hand, the eye leg of an authenticated surface is `⚠ UNVERIFIED` and says so.
Board row **B03-bis**.

## The design law — his sentence, made binding

> **"HER PANELIN CANLI OLDUĞU YAŞAYAN BİR HOLDİNG."**

1. **Every panel reads from a query or shows an honest empty state.** No panel displays a number
   it cannot prove. A rival's goal panel sat frozen at one figure for a whole video while its
   owner spoke nine different numbers; that is the failure we refuse.
2. **Zero is a real answer.** A quiet board says nothing is running and means it. It never
   animates to look busy.
3. **The refusals are visible.** Every pipeline card names the rule it will not break. This
   system has the strongest refusals of anything we have studied and shows him none of them.
4. **Outward actions look different from reads** — the distinction the whole governance rests on
   must be visible at a glance.
5. **No "…" truncation** (CEO ruling 2026-07-18) — shorten at the source.
6. **Both locales, ≥2 widths, no horizontal overflow** — RULE #0, per surface, same turn.

## His standing rulings about his own screens

- **Brief the actual job.** Use its audience, purpose, content, interactions, accessibility and
  current instructions. Keep each project's visual decisions with that project. An earlier example,
  rejected draft or choice between two variants supplies no personal design profile. Give the
  designer the content and constraints without importing another project's visual treatment.
  <!-- CEO-OK: project-remarks-stay-in-their-project-never-generalised-2026-11-29 -->
- Make the detail behind a summary accessible on demand, including by keyboard.
- **Business and construction are two different companies.** No build-process file, label, card,
  metric or navigation item appears in the operating interface of the holding. Engineering
  telemetry belongs in a clearly separated machine/admin environment.
- **The business hierarchy is** Command · Finance · Operations · Organization · Intelligence ·
  Governance · System.
- **Every click leads somewhere.** A card that opens nothing is a defect, not a placeholder.
- **Every timestamp carries its date.**
- **Charts are required where they explain real business information** — and forbidden where they
  do not. Each chart reads a named view and shows an honest empty state.
- **The design comes first, in every job that is seen, the holding's own and a client's** <!-- CEO-OK: design-first-then-the-workings-in-all-the-holdings-work-2026-12-22 -->:
  a picture of the look, his choice, then the workings. The lead looks at it with his eyes first; a picture that is not
  beautiful is not shown to him.
- **Every design is classy and glass, three-dimensional and in motion, with emoji and icons of the first rank, and the
  best that can be made; a simple design is forbidden** <!-- CEO-OK: every-design-classy-glass-and-the-best-2026-12-24 -->
  — his rule for the holding and its construction, in every area, for everything that is designed: *"Her zaman glassy olacak. Her şey
  class ve glassy… Nerede emoji, nerede bu 3 boyutlu 3D ve motion?… 3D'li böyle görüntü, böyle manyak bir şey istiyorum
  ya. Animasyonlu… Basite kaçmak yok. Basit dizayn yasak… bütün her alandaki… kesinlikle basit bir şey yapılamaz. Asla. Yasak… Bu da bütün dizaynla ilgili şeyler için geçerli."* A flat,
  opaque, plain or merely tidy design is not brought to him. Every designer's brief carries this sentence.
- **He approves the design before it is built.** *"Önce bana örnek design sunulacak, gerçeğe
  geçmeden önce. Beğenmediğimi asla onaylamam."* A visual package — every major page, every state
  — comes before implementation. This is not bureaucracy: a working visual is the most precise
  specification a builder can be given.

## Who draws: two makers, and he sees both <!-- CEO-OK: designs-drawn-by-opus-and-astra-side-by-side-2026-12-21 -->

**25 December 2026, CEO instruction, thread 01a2a853-7973-7ef2-92e2-084d9712a610.** <!-- CEO-OK: visual-production-and-office-expertise-2026-12-25 -->
For construction and the operating holding, use the roster's `designer` for the primary visual design
and `second-designer` for the independent alternative, including 3D and animation. Both run at the
roster's level (High today). Whichever drawing he chooses, the piece's `maker` in construction or
the job's master in the holding implements that choice. Critical construction work uses the
`maker` seat's critical level. The roster owns the assignments as models change.

Include this English direction in each visual brief:

> Push your visual design capabilities to their absolute limit. Aim for an award-winning result.
>
> Render your work and inspect it yourself. Look at it as a demanding creative director would. Identify what feels ordinary, artificial, unfinished or visually weak.
>
> Challenge your first idea. Explore better compositions, lighting, typography, materials, depth, motion and interactions. If a stronger concept exists, pursue it.
>
> Compare the actual rendered result against the finest relevant references. Improve it, render it again and inspect it again. Keep the improvements that genuinely elevate the experience.
>
> Do not settle for something merely functional or presentable. Make something exceptional. Be honest about anything you could not verify.

A new look (a screen, a page, a family of cards, a site, a 3D scene) is drawn by the roster's `designer` and
`second-designer`, each alone: the same brief, the same content, and neither sees the other's drawing nor an old
favourite of his. Both are brought to him on one page, side by side, real pictures at the same size, each with its
maker's name, and he chooses; he may take a part of one and a part of the other. A small change inside a design he has
already chosen is not drawn twice. Which model draws is a line in `dxb-team3/seats.json`
(`node tools/scripts/governance/seats.mjs value designer`), changed there when a new model comes.

## Cleaning up after a design pass

Any demo mutation made to photograph a state is reverted through the same control function that
made it, and the residue is measured to zero. Background collectors and probe processes are swept.
