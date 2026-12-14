# Brief — the comparison screen (identical for both builders)

THE HOLDING: This holding produces high technology, aims at large revenue and will found large companies; its
goals are very large. Its business lines' clients are small, medium and large, reaching up to the biggest clients
in the world. It is DxB Global Tech Holding: an AI-native holding with one human, the CEO; the standard is "the
Ferrari" — first place in an international competition, never amateur. What the holding shows on a screen is its
shop window.

## The job
Build ONE file, `ekran.html`, in the current directory: the screen on which the CEO follows a one-month trial
(2026-12-14 to 2027-01-13) in which two production teams — Opus 5.5 and Astra 6.3 — are given the same work from
the same brief, round after round, in five areas. The chief engineer measures each round; the CEO's own eye
decides which result is more beautiful. This very screen is round 1: two builders get this same brief, and he
chooses between the two pages by eye. You do not know and must not guess who the other builder is.

His words (Turkish, verbatim): "bana güzel bir ekran… DxB HTML ekranından takip edeyim… bu sadece o karşılaştırmayı
takip edeceğim bir şey istiyorum. Çünkü bu ay test edeceğiz Astra'yı." — and of an earlier dashboard he rejected:
"İğrençti… resim gibiydi." / "dashboard değil, gazete sayfası gibi."

## The data — the one source
`veri.json` (in this directory) is the data. Copy it verbatim into the page inside
`<script id="veri" type="application/json"> … </script>` and render EVERYTHING from that block with JavaScript —
no number, name, date or status is typed into the HTML itself. The chief engineer will later replace only that
block; the page must then show the new state with no other edit: more rounds, filled results, a winner, his
verdict. `null` is a real answer: show it as "henüz ölçülmedi" (or "henüz seçilmedi" / "karar bekliyor" where that
is what the field means) — never a zero, never an invented figure, never a placeholder that looks like data.
Field meanings: `durum` is one of `planlandi`, `suruyor`, `gozunuzu_bekliyor`, `bitti`; `sure_dk` minutes worked;
`harcama` a free text of what it cost (quota or tokens); `hata` number of defects the chief engineer found;
`muhendis_notu` his one-line judgement; `ceo_karari` the CEO's own words; `kazanan` a contestant's name or
"berabere".

## What he must be able to do on it
- See at a glance: how far the month is (days passed / left, computed from the dates and today's date), how many
  rounds are done, the score between the two contestants, and what is waiting for HIS eye right now.
- Open any round — "a cupboard, not a spread": the overview stays calm; a click really goes in and shows that
  round's detail for both contestants side by side, then closes again.
- See the team and the one rule ("Yazan ile denetleyen ayrı üreticiden olur.").

## His taste — design to it, and go far above the examples
- Frosted glass with depth; one focus per view; few elements, large figures, air.
- The selected thing is shown by LIGHT (a glow, a lamp from above), not by a filled block.
- Motion that tells something: a figure counting up to its value, content resolving out of blur, the highlight
  flowing between items. NOTHING moves for decoration; a thing that is waiting may breathe, a finished thing rests.
- One or two accent colours on a neutral warm, dark base. Each contestant keeps one colour everywhere.
- A short (1–2 s) entrance of the page's own, advertisement-grade, then the screen.
- It must not look like an admin panel, a project dashboard, a newspaper page or a picture of a dashboard.
- His monitor is 34" ultrawide (3440×1440): the screen fills it with no sideways scrolling; it must also read well
  on a phone (390 px wide).

## Hard rules
- Every visible word is Turkish, correct with all its letters (ç ğ ı İ ö ş ü). The reader is a CEO, not an
  engineer: no engineer's words (no "token", "commit", "benchmark", "deploy", "API", "JSON", file names).
- One self-contained file: inline CSS and JavaScript, no network request of any kind (no CDN, no web font, no
  remote image) — it is opened from disk, offline. System fonts only. No framework is required.
- Do not change `veri.json`. Write nothing outside the current directory.
- No window may open on the user's screen and nothing may play sound: if you check your page in a browser, do it
  headless, and say in your report whether you did.
- Work by the brief; if something in it blocks you, finish the rest and say exactly what you could not do and why.

## Report (short, English)
What you built in five lines; how you checked it (commands and what you saw); what you could not do; the minutes
you worked.
