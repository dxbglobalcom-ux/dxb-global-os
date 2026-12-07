## Step 2 — Does the plan do what he asked?

**Partly: it is a real design with no code, fifteen virtual phones used as they are and posting only, but four findings block a yes.** It also answers his VPN question. The blockers, in short:

- It puts Instagram on the phones although its own source says Instagram needs no phone.
- It never tells him that the method itself is against both trial platforms' terms.
- Its stated measure, sales, has no build step.
- Its first step cannot produce the number the RAM order waits on.

His "dijital sim" question gets one negative line, and there is no path from 75 accounts to his 100–300.

I could not open `.planning/board-rows/B89.md`, `JUDGE-AND-ARCHITECTURE.md` or `STACK.md`: read permission outside the `blind/` folder was not granted. Everything resting on them is unverified, as are the plan's references to B28, B83, B85, B88, the vault and the Media Studio. No position lines open this reply for the same reason: nothing was injected and the repository was not readable.

## Step 3 — Findings

### Grade A — blocks

**A1 · "The phones carry the many pages around it" (PLAN §6 l.85; §2 l.19 "Instagram first") — REFUTED**
- **Finding:** The plan's source says own-account posting on Instagram, Facebook and YouTube needs no phone and no review, and that the farm can be "a handful of TikTok devices … for TikTok only". The plan uses the official door for the main account only and never puts the simpler road to him.
- **Evidence:** `R-no-phone-doors.md` l.9, l.38–39 ("Multiple accounts can be added"), l.244–253. The ceiling on accounts per app is "not established" (l.277).
- **Impact:** Phones, RAM, lines and ban risk are carried for a platform that has a sanctioned route.
- **Correction:** Phones first for TikTok; Instagram pages through the official door; Instagram on a phone only as a measured arm. Or put the choice to him with this reason.

**A2 · "A platform may restrict accounts on virtual phones" as the platform risk (PLAN §11 l.144) — REFUTED as the statement of the risk**
- **Finding:** What the terms prohibit is the method, not the phone. The fallback to real Android phones therefore cures nothing the terms object to, and the plan does not tell him.
- **Evidence:** `R-virtual-phones.md` l.151–154: Instagram bars "creating accounts or accessing… in an automated way without our express permission"; TikTok "strictly prohibit[s] automation tools, scripts".
- **Impact:** Brand accounts are exposed. So are agency clients' advertisements under B28, against "yapamayacağımız işin sözünü vermeyiz".
- **Correction:** One plain paragraph for his decision. Add the risk line. Keep B28 off the phone route until he decides.

**A3 · "The measure of the farm is sales… the ledger says which account brought how many clicks and sales" (PLAN §1 l.13–14) — REFUTED: no step builds it**
- **Finding:** §9 steps 1–8 contain no tracked-link service and no sales attribution. The job carries a per-post link (l.97), with no statement of where it sits.
- **Evidence:** PLAN l.119–134. From my knowledge, not the sources: links in Instagram and TikTok captions are not clickable. The source lists the Story link sticker as phone-only and unsupported by the API (`R-no-phone-doors.md` l.28, l.218).
- **Impact:** The trial's "clicks" column reads near zero for a reason unrelated to the phones.
- **Correction:** Specify link placement per platform, add the redirector and sales-report step, and check placement rules before the trial.

**A4 · Step 1 "one phone doing a full post on an account-less rehearsal… Proof: the RAM amount to order" (PLAN l.120–122; same premise at l.95, l.127, l.129) — REFUTED**
- **Finding:** The bench says posting and the apps' gallery pickers need a signed-in account. Without one, both apps stop at the login screen.
- **Evidence:** `R-bench.md` l.100, l.138.
- **Impact:** The working-memory figure that sizes a money-out order cannot be produced as written. Recipes cannot be rehearsed without an account either.
- **Correction:** Step 1 needs a rehearsal account per app, an identity step that belongs in §10. Merge it with the smoke trial in B4.

### Grade B — must fix now

**B1 · "Fifteen need more memory" (PLAN l.34) — REFUTED by the plan's own l.39–40**
- **Finding:** Phones are started for a posting window and stopped, so RAM bounds how many run together, not how many exist. That concurrency is never computed.
- **Evidence:** PLAN l.34 against l.39–40. The bench gives no total RAM; "30 GB" appears only in a research reading (`R-virtual-phones.md` l.13). He said 30 GB; the plan says 32.
- **Illustration (my arithmetic, assuming about five minutes per post):** 75 accounts at three posts a day is about 19 phone-hours, roughly five phones at once in a four-hour evening window. That is within today's "6–8 safe".
- **Correction:** State required concurrency, then the RAM. Check free slots and memory type before any order.

**B2 · Step 1 "fifteen containers started together at rest"; step 2 "all fifteen boot and answer" (PLAN l.121, l.124) — REFUTED against §3**
- **Finding:** Fifteen phones at 1.05–1.15 GB each is 16–17 GB, against about 14 GB free on a shared machine.
- **Evidence:** `R-bench.md` l.107–109, l.115–117 ("about 10 phones at rest", "safe working number is 6–8").
- **Correction:** Ramp 3 → 6 → 8 with a stop rule on host available memory. Fifteen together only after RAM, or boot them in turn.

**B3 · The growth rule (PLAN l.114–117) — REFUTED: not computable, not attributable**
- **Finding:**
  - TikTok has no control, so "half the control's" is undefined for it. The source's web and third-party arms (`R-no-phone-doors.md` l.262–265) were dropped.
  - There is one arm, so a failure cannot be assigned to the phone, the automation, the new account, the shared IP or the missing SIM. Yet the rule buys real phones.
  - The control's age is unspecified.
  - The rule does not say how many of three accounts must be alive.
  - A pass jumps to fifteen phones, five accounts per phone, three posts a day and mobile lines. None of these is measured by the trial.
- **Correction:** Same-age control; TikTok arms; staged growth with the rule reapplied; the outcome "official door equals phone → no phones for that platform" added.

**B4 · Order of steps (PLAN §9) — REFUTED as sound sequencing**
- **Finding:** The fifteen-phone layer, ledger, runner, both recipes and the scheduler are built before the one measurement that decides whether virtual phones are usable. The sources report failure in minutes, at sign-up.
- **Evidence:** `R-cloud-phones.md` l.152 ("instantly checkpointed"), l.156 ("after 3 minutes").
- **Correction:** A smoke trial first: one phone, one account per app, sign-up and a few posts. Then build.

**B5 · "An account never changes its phone, its line or its country" (PLAN l.67) — REFUTED by the plan itself**
- **Finding:** Trial accounts start on the office connection and later move to mobile lines (l.58, l.149). Failing accounts "move to real Android phones" (l.48, l.115).
- **Correction:** Trial accounts stay where they were born. A real-phone arm gets fresh accounts.

**B6 · German lines: "from €4.99 per four weeks" and lines as a price matter only (PLAN l.54–57, l.140) — REFUTED on the number, incomplete on the rest**
- **Finding:** No source contains €4.99. The source reads "≈ €10" and says ID is required by law (video-ident, eID or PostIdent). Each line is an identity step, and §10 lists it only as a price.
- **Evidence:** `R-digital-lines.md` l.89.
- **My arithmetic from "3–5 accounts per line":** 75 accounts need 15–25 lines and modems; 300 need 60–100, plus powered hubs (l.153). Data volume per tariff is unchecked.
- **Correction:** Fix the number, state the count, and put the ID step in §10.

**B7 · "The working road is one rented connection per country" incl. "DE $119, FR $55" (PLAN l.60–62) — REFUTED for EU countries**
- **Finding:** The source says own EU lines roaming at a machine inside the EU are nearly free, under a four-month fair-use watch. It proposes a kit of about $150 to measure it, with a no-ID French eSIM at €19.90. The plan drops this, and his "dijital sim" question gets one negative line (l.63).
- **Evidence:** `R-digital-lines.md` l.113, l.251–260. The prices quoted (US $85, UK $97, DE $119, FR $55) do match l.173–174.
- **Correction:** Answer the question in full: travel eSIMs no, own operator eSIM profiles on a removable card yes-if-measured. Offer the kit to him with its price.

**B8 · "This costs six small accounts… the main accounts are never on the phones" (PLAN l.144–145) — UNVERIFIED and contradicted by §4**
- **Finding:** The plan's own premise is that accounts sharing an address are tied together (l.52). The trial runs on the office connection, and every farm account carries an e-mail at the holding's domain (l.70). The farm is tied to the main accounts by design.
- **Correction:** Either state that a ban can reach the brand, or isolate the trial's connection and identity. Name the ad accounts as what must be protected.

**B9 · "An account that meets a challenge stops itself and is shown first" (PLAN l.102) with "14 days, no money" (l.108) — lacks the resolver**
- **Finding:** The sources expect number checkpoints and a video selfie on SIM-less devices. The trial has no number. The only human is the CEO.
- **Evidence:** `R-digital-lines.md` l.27, l.48, l.183.
- **Correction:** Name who resolves each challenge type, what it costs, and when an account is simply counted lost.

**B10 · "A free self-hosted scheduler (Postiz) carries this" beside "no second job runtime" (PLAN l.84, l.24, l.96) — UNVERIFIED, likely conflict**
- **Finding:**
  - A scheduler is a job runtime with its own queue. The source gives no dependencies for Postiz. From my knowledge it needs PostgreSQL and Redis, and recent releases a workflow engine; check its compose file against the "no Redis" law. `STACK.md` was not readable.
  - The official door's own identity steps are missing from §10: the Meta developer app, the Google Cloud project, and Business Verification "before the app… can access live data" (`R-no-phone-doors.md` l.40).
- **Correction:** Call the publishing APIs from the farm's own runner, or get his word for the exception.

**B11 · Video path absent from §11 — lacking**
- **Finding:** The source's headline technical risk is video rendering on container Android, with the maintainer answering "a dedicated GPU is required". The bench ran software rendering, never played a video in either app, and did not measure GPU mode.
- **Evidence:** `R-virtual-phones.md` l.12, l.133–135; `R-bench.md` l.36, l.139.
- **Correction:** Add the risk line. Step 1 measures feed playback and editor preview.

**B12 · "How they live" (PLAN l.37–40) — lacks security and provenance**
- **Finding:**
  - The containers run `--privileged` on the shared workstation.
  - The apps came from a third-party store with fingerprints unverified against Play.
  - With no Play Store on the phone, no update route is planned.
  - His own phone is attached to the same adb.
- **Evidence:** `R-bench.md` l.18, l.62–67, l.39, l.5.
- **Correction:** Decide container versus VM on security as well as on the ARM handlers. Fix the app source and update procedure. The worker always addresses a phone by serial.

**B13 · "The binder module must be loaded after each reboot (done through Docker, no password needed)" (PLAN l.41–42) — UNVERIFIED**
- **Finding:** No source carries this; the bench does not mention it and says "no sudo here" (`R-bench.md` l.132). Step 2's reboot proof depends on it.
- **Correction:** Measure it and cite the command and output.

**B14 · "Up to five accounts per phone" (PLAN l.18) — UNVERIFIED**
- **Finding:** No source gives a per-phone number. The 3–5 figure is per line (`R-digital-lines.md` l.40). The trial measures one account per app per phone, and accounts on one device are tied more tightly than accounts on one address.
- **Correction:** Measure per-app account limits and linkage before using five.

**B15 · "The caption is pasted… in each country's language" (PLAN l.92, l.8) — UNVERIFIED**
- **Finding:** The bench typed ASCII only (`R-bench.md` l.121, l.125). From my knowledge, the measured typing command does not carry non-ASCII text.
- **Correction:** Step 1 measures a Turkish, German and Arabic caption with emoji.

**B16 · 75 accounts against his "100, 200, 300" — the brief's need not met**
- **Finding:** No path from 75 to 300, and no list of which brands, countries and platforms make up even the 75.
- **Correction:** State the account list and the growth path, or say plainly that this build stops at 75.

**B17 · German law — lacking, no source**
- **Finding:** From my knowledge: commercial accounts run from Germany need a provider identification, and affiliate links need advertising labelling. No report covers this.
- **Correction:** One research reading before the first post.

### Grade C — notes

- **"Of 24 measured, 21 exit in another country"** (l.63): the source says 21 roam and none breaks out locally (`R-digital-lines.md` l.19). The conclusion stands on 386 of 392 (l.21).
- **"Seen by the phone's gallery"** (l.30): a media-index row for a 145 KB test clip; the apps' pickers were not measured (`R-bench.md` l.92–100).
- **"Operator reports both ways"** (l.47): the reports lean negative and concern tuned cloud phones; one redroid TikTok ban is reported (`R-virtual-phones.md` l.144).
- **"The same worker and the same commands"** on real phones (l.48–49): true for taps and typing, not for the container lifecycle.
- **"Looking at each country's feed"** (l.117): machine views under another name, outside this build.
- **Pace numbers** (l.76): one a day for two weeks, then three, is carried by no source.
- **Status page** (l.104): check against the "alive" law and the surface door; both locales.
- **Smaller gaps:**
  - The scheduler is AGPL-3.0, which matters if B28 is sold with modifications.
  - The vision reader has no named gateway or cost.
  - 75–225 distinct cuts a day from the Media Studio is unsized.
  - Phone data, which holds the sessions, has no backup.
  - It is not stated who reads the sign-in codes from the mailboxes.

### Stands after attempted refutation

- Boot in 7–18 s (`R-bench.md` l.21–24).
- Both apps reach login only on the derived image (l.48, l.75–81).
- 1.05 GB per phone, 3.2 GB for three, under 1 % CPU, 1.5 GB disk (l.107–111).
- "6–8 safe today" (l.117).
- ARM handlers registered on the host (l.128–132).
- Nobody has measured survival or reach (`R-cloud-phones.md` l.145).
- Türkiye has no dedicated price on a provider's own page (`R-digital-lines.md` l.238).
- E-mail sign-up on Instagram, TikTok and Facebook, with the source's own caveat (l.273).
- Meta needs no review for own accounts, 100 posts a day; YouTube 100 uploads a day per project; TikTok refuses own-account tools (`R-no-phone-doors.md` l.38, l.42, l.71, l.85).
- No handset-disguise work, no machine likes, comments or follows, and no code anywhere in the plan.

Nothing was written into the plan or anywhere else.
