# The device farm — plan of the first build (B89)

A design; no code is written before the CEO's yes.

## 1. What it is for
The farm strengthens the holding's advertising and sales. Many accounts the holding owns — pages of its brands,
book brands, channels and product lines — present its offers every day, each with a tracked link, in each
country's language. It serves five revenue doors already on the board: commission sales of well-known products
(B83 H4: the product's link is the affiliate link), the holding's own books (each book brand a channel), the
YouTube channels (Shorts spread on the other platforms), the Trade Office's products (B88), and — later, as a
sold service — the distribution of agency clients' advertisements (B28).

The measure of the farm is sales, not posts: every account carries its own tracked link, and the ledger says
which account brought how many clicks and sales.

## 2. Scope of the first build
- Fifteen virtual Android phones on the holding's workstation, used as they are.
- Up to five accounts per phone (75 accounts at full size); the first trial starts far smaller (§8).
- Instagram first, TikTok second. Other apps join by the same recipe shape.
- A worker that posts without a person tapping, with proof of every post.
- A ledger, health watch and a status page.
- Beside the phones, the official publishing door for each brand's main account (§6).
Not in this build: machine likes, comments, follows or views; any work to make a virtual phone pass as a
physical one; iPhones (the earlier iPhone design in B89's row file stays as a later lane); a second job runtime.

## 3. The phones
- **Measured today on the workstation** (`sources/R-bench.md`): an Android 14 container phone boots in 7–18 s;
  Instagram 457 and TikTok 48.1.3 (ARM builds) reach their login screens after one fix — a derived image with
  the 2024 ARM translator (the stock image crashes Instagram at start); a 1080×1920 clip pushed with three
  commands is seen by the phone's gallery; taps and typing work without a window; about 1.05 GB RAM per phone at
  rest, three phones 3.2 GB together, under 1 % CPU at rest, 1.5 GB disk each.
- **Not measured:** memory and CPU while a phone records/uploads a post; fifteen at once. Step 1 measures it.
- **Capacity:** the workstation has 30 GB RAM, shared with the holding's other work. 6–8 phones is the safe
  number today. Fifteen need more memory — the CEO has said he will order RAM; the amount is fixed after step 1
  from the measured working memory per phone (the estimate before measurement is 2–3 GB per working phone,
  so 32 GB more carries fifteen with room).
- **How they live:** each phone is a named container (F-01 … F-15) from the one derived image, its data on the
  disk (never the temporary folder, which is memory), a memory cap, stopped gently (a hard kill made TikTok show
  its "crashed many times" screen). Phones need not all run at once: a phone is started for its posting window
  and stopped after; the number running together is bounded by measured memory.
- **Host facts to handle:** the kernel's binder module must be loaded after each reboot (done through Docker,
  no password needed); starting the phones registers ARM program handlers on the host until reboot — step 1
  checks that the holding's other work on the machine is not affected and, if it is, the phones move into a
  small virtual machine of their own.
- **Known fact, one line:** a virtual phone reports itself as virtual (no SIM, no battery, no Google services);
  whether Instagram and TikTok let accounts live and reach people on it is not measured by anyone
  (`sources/R-virtual-phones.md`, `sources/R-cloud-phones.md` — operator reports both ways). The trial (§8)
  measures it. If an app refuses the virtual phone, those accounts move to real Android phones on USB — the
  same worker and the same commands — a purchase that goes to the CEO then, not now.

## 4. The lines — how each account lives in its country
- A VPN is not used: platforms recognise VPN and data-centre addresses, and accounts sharing one address are
  tied together.
- **Germany (where the workstation is):** German accounts go out on German mobile lines of our own — a prepaid
  line per group of 3–5 accounts in a small USB modem on the workstation, each phone's traffic routed to its
  group's modem. Prices are fixed in step 3 from the operators' own pages (the research read from €4.99 per four
  weeks; modem prices are in `sources/R-digital-lines.md`).
- **The first trial needs no line bought:** up to three phones use the office's own German internet connection,
  as a household's phones would.
- **Other countries:** a real local operator's line keeps its home country's address while roaming, but roaming
  outside the EU costs more than renting; the working road is one rented real-carrier mobile connection per
  country per 3–5 accounts (read prices: US $85, UK $97, DE $119, FR $55 a month; Türkiye not found on a
  provider's own page). Travel eSIMs do not work — of 24 measured, 21 exit in another country. Each country is
  opened when a brand needs it, and each purchase goes to the CEO with its price.
- **Phone numbers:** Instagram, TikTok and Facebook accept e-mail sign-up; Google mostly asks a real mobile
  number. One real number per brand per country where asked.
- Rule of the ledger: an account never changes its phone, its line or its country.

## 5. The accounts
- Every account is the holding's own, opened for a named brand or page, with its own e-mail address at the
  holding's domain. Opening an account is an identity step: it is prepared up to the button and the CEO
  approves it (or names existing accounts).
- The account ledger: brand, platform, country, language, phone, line, tracked link, state (new · working ·
  challenged · resting · closed), opened date. Passwords live in the holding's vault, never in the repository or
  a prompt.
- Pace: a new account posts once a day in its first two weeks, then up to three times; posting falls inside a
  window in its country's evening, with random spacing; never the same file on two accounts — each account
  gets its own cut and first line of an advertisement.

## 6. The official door beside the phones
Each brand's main account on Instagram, Facebook and YouTube publishes through the platform's own publishing
door, without a phone: Meta asks no review of a system that serves only its owner's accounts (100 posts a day on
Instagram), and YouTube allows 100 uploads a day per project (`sources/R-no-phone-doors.md`, official pages
re-read 2026-12-07). A free self-hosted scheduler (Postiz) carries this. The main account is thus never put on
a virtual phone. The phones carry the many pages around it, and TikTok, whose official door refuses tools of
this kind.

## 7. The worker, the queue, the ledger, the health watch
- **One post, step by step:** the job names phone, account, file, caption, link, window → the phone is started
  if asleep → the clip is pushed into the gallery and scanned → the app is opened on the right account → the
  posting recipe runs (the app's labelled screen elements first; a vision model reads the screen when a screen
  differs) → the caption is pasted → shared → the worker waits for the post to appear, takes a screenshot and the
  post's address as proof → the clip is deleted from the phone → one ledger row.
- **Recipes** are short per-app scripts kept apart from the worker, so an app update changes one recipe. A new
  recipe is rehearsed on a phone with no account before it touches a real one.
- **Queue:** the farm adds no second job runtime. Until the foundation's runtime (B85) can carry it, the farm
  runs from its own ledger with one small runner; its jobs are shaped (`farm.post`: phone, account, file,
  caption, link, window) so that they become the foundation's job types unchanged.
- **Feed:** advertisements and their cuts come from the Media Studio's output folder; which account posts what
  is a publishing decision recorded in the ledger.
- **Health:** per phone — boots, memory, app crash; per account — login asked, challenge or checkpoint shown,
  post failed, views after 24 h and 72 h, clicks and sales on its link. An account that meets a challenge stops
  itself and is shown first; nothing retries blindly. Three failures in a row rest the phone.
- **What the CEO sees:** in this build a status page (every phone once, its state, posted today · next, last
  proof picture, problems first). The living wall inside the OS is built with the OS's surface, on that row's
  time.

## 8. The first trial — 14 days, no money
- Three virtual phones on the office connection; two accounts each (one Instagram, one TikTok per phone);
  beside them one Instagram account posting the same advertisements through the official door as the control.
- The same advertisements, each account its own cut, one post a day.
- Measured: is the account alive on day 14; challenges asked; views from non-followers per post against the
  control; clicks on each tracked link.
- The rule for growing: accounts alive without a standing restriction and median views at least half the
  control's → the farm grows to fifteen phones on virtual phones. Otherwise the failing platform's accounts move
  to real Android phones (brought to the CEO with the price), and the virtual phones keep the work they are
  good for: rehearsing recipes, testing the Web Studio's sites and apps, and looking at each country's feed.

## 9. Steps, in order, each with its proof
1. **Measure the working phone** — one phone doing a full post on an account-less rehearsal (gallery → editor
   as far as the app allows without an account), memory and CPU recorded; fifteen containers started together
   at rest; host side-effects checked. Proof: the numbers; the RAM amount to order.
2. **The phone layer** — the derived image built from its recipe, fifteen named phones, start/stop/health
   commands, data on disk. Proof: all fifteen boot and answer; a reboot of the machine brings the layer back.
3. **The lines' design fixed with prices** from the operators' and providers' own pages; the per-phone routing
   proved with the office connection and one test modem only if the CEO buys it.
4. **The ledger and the runner** — accounts, jobs, proofs. Proof: a rehearsal job runs end to end on a phone
   with no account and leaves its row.
5. **The Instagram recipe, then TikTok's** — written against a rehearsal phone, then run on the trial's
   accounts. Proof: a post's address and picture in the ledger.
6. **The official door** — the scheduler installed, one brand's main account connected. Proof: one post
   published through it.
7. **The trial** (§8) → its table → the decision to grow.
8. **The status page**, then the row's close on what stands.

## 10. What waits on the CEO
- The accounts of the trial: six farm accounts and one control — named from existing ones, or opened at the
  button.
- The RAM order, after step 1 gives the amount.
- Later, each with its price: German lines and modems; other countries' connections; real phones only if the
  trial says so.

## 11. Risks, one line each
- A platform may restrict accounts on virtual phones — the trial is sized so that this costs six small accounts
  and two weeks, and the main accounts are never on the phones.
- App updates break recipes — recipes are separate, rehearsed, and the vision reader is the fallback.
- The workstation is shared — phones are capped and bounded; step 1 decides whether they need their own
  virtual machine.
- Many accounts on one connection are tied together — hence the line rule in §4 before the farm grows past the
  trial.
- The foundation's runtime is not there yet — the farm's small runner is shaped to be absorbed, not kept.
