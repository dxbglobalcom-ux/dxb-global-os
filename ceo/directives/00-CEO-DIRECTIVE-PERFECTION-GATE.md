# CEO directive — Quality for each job (RULE #0-B)

The brief sets the quality expectations for that job. The lead passes on the client's
requirements and the CEO's instructions, including any extra expectations for this work.
The CEO specified the Ferrari standard for the holding OS. Other jobs follow their own briefs.
<!-- CEO-OK: quality-by-job-2026-12-30 -->

## Verification

A later review does not excuse an incomplete first delivery.
Measure and verify every result against the request, even when no special quality level
was specified. Check the work as the recipient will use it. Keep the existing technical
tests, evidence requirements, visual checks where applicable, and independent review.
See [measurement](00-CEO-DIRECTIVE-MEASURE-NEVER-GUESS.md) and [verification](../../.claude/skills/dxb-verify/SKILL.md).

## Source of the original July 2026 review questions (historical)

> Source: CEO complaint document (Desktop `şikayet.odt`, 2026-07-17) —
> "HER YAPTIĞINIZ İŞE BAKIP BU MÜKEMMEL Mİ MANTIKLI MI DAHA İYİSİ OLUR MU
> DİYE SORACAKSINIZ. BUNU KANUNLAŞTIR."

## Examples of problems to catch

| Case | What shipped | What to check |
|---|---|---|
| Command palette | Intent lane hidden behind a 3-char typing rule; single-line input | "Where does the CEO write a full intent?" has no visible answer |
| /org/hr | Equipment dump of all employees as the "HR department" page | An HR module with zero categorization is not a digital HR |
| Voice line | UI locale forced into STT; TR speech transcribed as EN; EN text spoken by TR phoneme voice | One listen: the output language is unintelligible |
| Voice latency | opus-4.8 routed for 2-4 spoken sentences | "Is a frontier model logical for a voice ack?" — no |
