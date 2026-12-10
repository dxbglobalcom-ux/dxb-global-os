# Solvias (solvias.io) teardown: what it is built from and how we write the same

Read-only study, 2026-12-07. No sign-up, no purchase, no message sent. The earlier reading (`analysis/COMMERCE.md` Item 2, Part 4; `notes/A22.md`) is not repeated here. This report adds the code, the infrastructure, the data model, the routes and the gaps.

Evidence marks: **[code]** = seen in the shipped code or in a server response. **[page]** = stated on their own page. **[inf]** = my inference.
Working folder: `/tmp/claude-1000/s/150887168101/scratchpad/solvias/`, with these folders:
- `pages/`: 40 captured pages, each as HTML and as .txt.
- `js/app/`: 34 app chunks.
- `js/site/`: 22 marketing chunks.
- `js/pretty/`: the app chunks, beautified.
- `img/`: 6 app screenshots.
- `routes.json` and `routes.txt`: the full route list.
- `rea/app.json`: the REA evidence.

Short names used below: `P` = `js/pretty/_next__static__chunks__`, `PP` = `pages/privacy-policy.txt`.

---

## 0. The answer in one paragraph

Solvias is one Next.js app (Turbopack build) running on AWS Lambda through OpenNext, in eu-central-1.
- **Data and storage:** Aurora PostgreSQL, S3, CloudFront, Secrets Manager, and EventBridge schedules that poll the mailboxes. Upstash Redis holds poll cursors, rate limits and a 2-minute order cache. AWS AppSync Events carries the live inbox.
- **Accounts and billing:** Better Auth 1.7.25 with the organization, two-factor, email-OTP, Stripe and OAuth-provider plugins.
- **AI:** Anthropic's Claude API does every AI step: classify, generate, refine, translate, summarise.

The product itself has six parts:
- **An inbox** that turns e-mail into tickets.
- **A category classifier.**
- **Per-category "funnels".** A funnel is a node graph: trigger → locked "identify the order" → Check (yes/no on real Shopify facts) → Ask for… / Draft a reply / Hand to a human, plus a "Router" of reasons.
- **A knowledge base with a Gaps list.**
- **Macros.**
- **Per-funnel auto-send.**

Billing is per replied ticket, through Stripe metering.

Two things are new since the last reading:
- **A public MCP server** (`/api/mcp`) with an OAuth 2.1 authorization server. It lets a customer's Claude or ChatGPT read the inbox, and its scopes already include `tickets:write` and `content:write`.
- **A staff-only AI test harness** (`/admin/harness/{corpus,tests,failures,measure,chat,stores}`).

"Learns from your edits" appears only in the reel. In what they publish:
- Edits are **stored**: the draft and the final sent reply, kept 365 days, plus a prompt/response/confidence log kept 180 days.
- Tone is taken from imported past replies.
- No customer-facing learning loop is described or visible.

The likely truth [inf] is that the staff improve prompts centrally, with their harness, from failures.

---

## 1. The whole surface: what exists and what was captured

| Surface | Address | State | Captured |
|---|---|---|---|
| Marketing site | solvias.io (Next.js on Vercel, `dpl_` ids) [code: home.html; PP:128] | public | home, pricing, how-it-works, about, facts, compare + 5×3 compare/alternatives/pricing guides (2 read), contact, start, privacy, terms, DPA, affiliate terms, `llms.txt`, `sitemap.xml`, `robots.txt` |
| Changelog | solvias.io/changelog/* | public, 8 releases from 11 Aug to 23 Nov 2026 | all 8 read in full |
| App | app.solvias.io (OpenNext on AWS: response header `x-opennext: 1`, `x-amzn-requestid`, CloudFront FRA) [code: `curl -I`] | login wall | login/signup, forgot, reset, verify-email, login/verify (2FA), invites, customer-exports, cancel-deletion, shopify/finish; all 34 reachable chunks |
| Build manifests | `/_next/static/4NcFdPtYQmu7m8n-1cRIn/_buildManifest.js`, `_clientMiddlewareManifest.js` | public | yes |
| OAuth / MCP metadata | `/.well-known/oauth-protected-resource/api/mcp`, `/.well-known/oauth-authorization-server/api/auth` | public | yes (quoted in §2.6) |
| Docs / help / API docs | docs.*, help.*, api.* | **do not exist** (DNS does not resolve). Help is in-app at `/help/:category/:article`, behind the login | no |
| Onboarding videos | tella.tv embeds (CSP `frame-src https://www.tella.tv`) inside the app ("How it works" buttons) [code: CSP; page: Oct-5 changelog] | behind login | no |
| Reel | instagram.com/reel/Dgm8agpI3Ej | public; **no subtitle track** (yt-dlp: "There are no subtitles") | caption via yt-dlp; the spoken words already exist in `notes/A22.md` |
| YouTube | searched "Solvias…", "Arthur and Bryan Solvias" | no Solvias product video found | — |
| Shopify App Store | apps.shopify.com/solvias | **404: not listed** | — |
| Discord community | discord.gg/eKpaRxeDFD | needs a Discord account | not tried |
| App screenshots | solvias.io/images/app/*, /images/product/* | public | 6 images; 3 read (ticket, funnel builder, knowledge base + gaps) |

---

## 2. From the shipped code

### 2.1 Infrastructure and dependencies

| Part | What | Evidence |
|---|---|---|
| Framework | Next.js App Router, Turbopack chunks, React; zod forms (react-hook-form); lucide icons; Tailwind | [code] `js/app/*`, `P065xdb5nao8ql.js` |
| Hosting | OpenNext on AWS Lambda + CloudFront; Aurora PostgreSQL; S3 (+ transfer acceleration); Secrets Manager; EventBridge schedules | [code] response headers; CSP `connect-src *.s3.eu-central-1.amazonaws.com *.s3-accelerate…`; [page] PP:126 |
| Realtime | AWS AppSync Events websockets; token from `/api/realtime/token` | [code] CSP `wss://*.appsync-realtime-api.eu-central-1.amazonaws.com`; `P1-rn5do6tl9ah.js:1134` |
| Cache / rate limits | Upstash Redis: poll cursors (Gmail historyId, Graph deltaLink), rate-limit counters, encrypted order cache (~2 min) | [page] PP:130 |
| Auth | Better Auth 1.7.25: email+password (scrypt, ≥12 chars), Google sign-in, email OTP (6-digit code), TOTP 2FA + backup codes, organization plugin with custom access control, Stripe plugin, OAuth-provider plugin | [code] `P30_fmysf3b7kc.js:1706–1860` (plugin ids `organization`, `stripe-client` v1.7.25, `two-factor`, `email-otp`, `oauth-provider-client`); `P065xdb5nao8ql.js:~399` (signup schema min 12) |
| AI | Anthropic Claude API, server-side. Logged per call: model, tokens, action type (classify / generate / refine); generation audit: system prompt, customer email, AI response, **confidence score**, KB articles referenced | [page] PP:83–84, 110–113, 127. CSP also allows `https://api.anthropic.com` from the browser [code]; purpose not visible; [inf] used by staff pages such as `/admin/streaming-probe` or `/admin/harness/chat` |
| Billing | Stripe subscriptions + metered usage counters; billing portal; `/subscription/restore` | [code] `P30_fmysf3b7kc.js:1798`; [page] PP:129 |
| Email out (system mail) | Resend | [page] PP:131 |
| Tracking | ParcelPanel API (API key) | [page] PP:52, 132 |
| Observability | Sentry (DSN `…ingest.de.sentry.io`, tunnel `/monitoring`), Sentry Replay; PostHog (EU, proxied through `/ingest/*`) with session replay, surveys, flags | [code] `_buildManifest.js` rewrites; `P1-rn5do6tl9ah.js:1160`; [page] PP:93–94, 137 |
| Growth | FirstPromoter affiliates (`_fprom_tid`), campaign links `app.solvias.io/go/<slug>`, campaign schema (channel, landing signup/solvias_io/custom, discount code, YouTube video id) | [code] `P152m_flmccgwo.js:1098–1150`; CSP `cdn.firstpromoter.com` |
| Static images | Vercel Blob | [code] CSP `img-src *.blob.vercel-storage.com` |
| Security claims | Google CASA Tier 2 (needed for the restricted Gmail scope) [page] DPA:84,111; "SOC 2 Type II" printed on the login page [code] login HTML. Not verified | |

### 2.2 Every screen: the route list

Next.js routes are shipped inside Sentry's route manifest (`globalThis._sentryRouteManifest`, `P407fccq7oaius.js:13514`, full list in `routes.txt`). There are 99 routes [code].

**Store (per shop) screens:**
- `/stores/:storeSlug/tickets`
- `/stores/:storeSlug/tickets/:ticketId`
- `/stores/:storeSlug/spam`
- `/stores/:storeSlug/customers`
- `/stores/:storeSlug/customers/:customerId`
- `/stores/:storeSlug/funnels`
- `/stores/:storeSlug/funnels/:category`
- `/stores/:storeSlug/kb`
- `/stores/:storeSlug/kb/articles/new`
- `/stores/:storeSlug/kb/articles/:articleId/edit`
- `/stores/:storeSlug/categories`
- `/stores/:storeSlug/settings`
- `/stores/:storeSlug/settings/import`
- `/stores/:storeSlug/admin-logs`

**Store onboarding wizard:** `/stores/new/details`, then `/stores/new/:storeSlug/` + `details` → `inbox` → `import-history` → `shopify` → `ai-setup` → `review` (Launch).

**Organization screens:**
- `/dashboard`, `/analytics`, `/all-tickets`, `/billing`, `/account`
- `/organization` (people), `/organization/general`
- `/organization/funnels`, `/organization/funnels/:graphId`
- `/organization/knowledge`
- `/organization/macros`, `/organization/macros/new`, `/organization/macros/:templateId/edit`
- `/organization/facts`
- `/organization/tags`
- `/organization/migrate`, `/organization/migrate/:migrationId`

**Other:**
- Help: `/help`, `/help/:category/:article` (ISR).
- Auth: `/login`, `/login/verify`, `/verify-email`, `/forgot-password`, `/reset-password`, `/cancel-deletion`, `/invites/:id`.
- OAuth: `/oauth/consent`.
- Shopify: `/shopify/attach`, `/shopify/finish`.
- Exports: `/customer-exports/:token`, `/message-exports/:exportId`.
- Misc: `/setup`, `/start`, `/pricing`, `/disbanded`.

**Staff back office (`/admin/*`), 37 routes:**
- AI: `ai-costs`, `ai-usage`, `autosend`, and **`harness` with `chat`, `corpus`, `failures`, `measure`, `stores`, `tests`**.
- Operations: `feature-flags`, `organisations` and `organisations/:id/graphs`, `tickets` and `tickets/:id`, `issues` and `issues/new`, `users`.
- Business: `metrics`, `activity`, `conversion`, `profitability`, `reports`, `overview`, `notifications`, `streaming-probe`.
- Marketing: `campaigns`, `channels`, `growth-report`, `seo-report`, `youtube`, `settings`.

What the harness pages are for is [inf] from their names: a fixed corpus of tickets, tests run against prompt or funnel versions, a failure list, and quality measurement per store. This is the nearest thing to "learning" in the product.

What the screens show, from the screenshots and changelog [page + images in `img/`]:
- **Ticket view.**
  - Header: subject, translate, flag (escalate), copy link, Close ticket ▾.
  - Thread: "Times in store time · UTC".
  - AI draft card: "Solvias AI Agent", a source badge "Funnel", "AI draft, awaiting approval · To <address>", and the warning *"Auto-send not enabled for 'Where is my package' — agent must approve (turn on auto-send for this graph…)"*.
  - Draft buttons: **Regenerate · Edit · Refine · Attach · Dismiss · Approve & send**.
  - Composer: "Write a custom reply, or approve the AI draft above…".
  - Right rail: **AI summary** (text; *Handled*: "Drafted a reply"; *Next step*; "Written just now"; category chip); **Labels**; **Customer** (name, e-mail, ORDERS / TICKETS / LTV tiles); **Orders** (main order, "Found in the first email", status); **Internal notes**.
  - Since Nov 23: views, refund reason, payment-dispute section.
- **Inbox.** Filters: Needs reply, All, Unread, Escalated. Search by name, e-mail or order number. Sort. Category chips per ticket (Return & Refund, Order Change, Where is my package, Complaint, Shipping Inquiry, General Inquiry). An AI-handled icon, presence, bulk actions on up to 100 tickets with Undo.
- **Funnel builder** (`img/solvias-funnels-light.png`). Top bar: "Main flow", Live status, Save draft / **Save & activate**, undo/redo. Toolbox: **Ask for… · Draft a reply · Check · Hand to a human**. Node types seen: **Trigger** "Incoming message – every reply re-enters here"; **Prerequisite** "Identify the order" (System · locked); **Check** "Does the order have tracking yet? (Order has tracking)" with yes/no ports; **Draft a reply** nodes, each with a title and an instruction ("Not shipped yet — The order has no tracking yet: as far as the store's systems show, it has not…"); **Router** "Check the reason" with "+ Add a reason" and a "no matching reason" port. Left pane: "Main flow — runs while no reason has matched"; **Reasons** — *"Watched on every message. If one matches, even mid-conversation, Solvias switches to it. Each fires once; watching stops after a hand-off or closing message."*
- **Knowledge base.** Tabs: All articles, Written here, From the organization, Not used here. Columns: Article (title, first line, category chip), Written by (This store / Organization), Used by the AI here ("When relevant" + switch), Updated. **Knowledge base gaps**: question, category chip, "No article came close", Open ticket, Write article.

### 2.3 API endpoints seen in public code

[code] The app's own JSON endpoints that appear in shipped code are the six "hot" polled ones in Sentry's sampling list (`P1-rn5do6tl9ah.js:1134`):
- `/api/tickets/list`
- `/api/tickets/counts`
- `/api/tickets/inbox-counts`
- `/api/tickets/view-counts`
- `/api/notifications/unread-count`
- `/api/realtime/token`

The Better Auth endpoints under `/api/auth/*` are also visible:
- Sign-in and sign-up: `sign-in/email`, `sign-up/email`, `sign-in/email-otp`, `get-session`, `verify-email`.
- `two-factor/*` (8 endpoints).
- `email-otp/*`.
- `organization/*` (create, update, delete, list, set-active, get-full-organization, get-active-member(-role), update-member-role, remove-member, leave, accept-invitation, list-user-teams).
- `subscription/billing-portal`, `subscription/restore`.
- Sessions and account: `revoke-session(s)`, `revoke-other-sessions`, `change-password`, `update-user`, `delete-user`.
- `oauth2/authorize|token|introspect|revoke`, `jwks`.

Other endpoints:
- `/api/auth/ok` → `{"ok":true}` [code: live response].
- Marketing site: `/api/onboarding` (POST `{name,email,whatsapp,stores,campaign,quiz,plan,source,restarted}` — the /start lead quiz; stores ∈ 1 / 2–3 / 4–10 / >10), `/api/contact`, `/api/geo` [code: `js/site/_next__static__chunks__05k5.h~0wb66q.js`].

Request and response bodies of the ticket, funnel and knowledge APIs are **not visible**: that code ships only to signed-in users (§6).

### 2.4 Roles and permissions: the data model shown by its access control

[code] `P1k1c72193ydyv.js:851–990` (Better Auth `createAccessControl`).

Resources and actions:
- `organization`: update, delete · `member` · `invitation` · `team` · `ac`
- `store`: create, update, launch, manageIntegrations, uploadLogo · `storeMember`: link, remove
- `billing`: manage · `usage`: manage · `storeConfig`: manage · `aiConfig`: manage
- `tag`: manage · `auditLog`: view · `template`: manage (macros) · `analytics`: viewAll · `note`: moderate
- `ticket`: work · `messageExport`: request · `customer`: erase, export · `order`: act

Roles are a strict ladder:
- `agent` = ticket.work + template.manage.
- `team_lead` = agent + analytics.viewAll, note.moderate, tag.manage, auditLog.view.
- `ai_manager` = team_lead + aiConfig.manage.
- `admin` = all store, AI and usage rights; no billing.
- `owner` = everything, including billing.

Each organization page is gated by one permission:
- `funnels`, `knowledge` and `facts` need `aiConfig.manage`.
- `macros` needs `template.manage`.
- `migrate` needs store.create plus manageIntegrations.

Who can assign whom: owner → admin, ai_manager, team_lead, agent; admin → ai_manager, team_lead, agent.

### 2.5 Plan and metering logic in code

[code] `P065xdb5nao8ql.js`, module 337872:
```
free:   {included:50,  overageCents:null, translations:false, summaries:false, refinesPerTicket:3}
launch: {priceEur:29,  included:100,  overageCents:35, translations:true, summaries:true, refinesPerTicket:10}
growth: {priceEur:99,  included:400,  overageCents:35, …, refinesPerTicket:10}
scale:  {priceEur:299, included:1500, overageCents:25, …, refinesPerTicket:10}
trial days = 14; free tickets = 50; AI work cap = 2 × included (env AI_WORK_CAP_MULTIPLE)
```
How the rules fit together [page]:
- A ticket counts once a reply is **actually sent**, by a person or the AI (Oct-5 changelog).
- Spam, bounces and unanswered mail are free.
- The "work cap" (2× included) limits AI drafts on tickets that never get sent. On Free that is 100 drafts.
- **Refine** is rationed per ticket.
- On Free, the AI pauses at the cap. On paid plans, overage is metered to Stripe.
- Admins can set an AI ticket limit (`usage.manage`); owners are notified.

### 2.6 The MCP server: their newest and least advertised part

[code] Live responses:
- `GET /.well-known/oauth-protected-resource/api/mcp` →
  `{"resource":"https://app.solvias.io/api/mcp","authorization_servers":["https://app.solvias.io/api/auth"],"bearer_methods_supported":["header"],"dpop_signing_alg_values_supported":[…],"scopes_supported":["read","tickets:write","content:write","offline_access"]}`
- The authorization-server metadata lists authorization_code, client_credentials and refresh_token grants, PKCE S256, **`client_id_metadata_document_supported: true`** (MCP-style client ID metadata documents, no dynamic registration: `/oauth2/register` → 404), DPoP, introspection, revocation and back-channel logout.
- `POST /api/mcp` without a token → 401, `{"error":{"code":-32000,"message":"missing authorization header"}}`, with header `WWW-Authenticate: Bearer resource_metadata=…, scope="read"`.

What they state about it [page] (PP:209–227; DPA:92–93):
- It is off by default.
- An owner or admin turns on "Allow AI app connections" with a **recorded, versioned consent**. If what apps can read changes, connections pause until someone agrees again.
- Access tokens last 5 minutes. Refresh tokens last 30 days and rotate.
- Every read is logged: who, which app, which tool, which stores, result count and outcome. The log holds no content or search text, only its length.
- Stated as read-only today: customers, ticket messages, pending drafts, order numbers and tracking, analytics.

The scopes `tickets:write` and `content:write` are already published. [inf] Write tools (drafting or approving tickets, editing KB or funnels from Claude or ChatGPT) are built or coming.

### 2.7 What shipped code showed that pages do not

- **Analytics events** [code]: `signup_started` {method: google|email} (`P065xdb5nao8ql.js:399`) and `signup_completed` (`P2_rb9u1_gslpp.js:145`). Per PostHog [page], further events follow signup and setup steps.
- **Feature flags**: a staff page `/admin/feature-flags` [code: routes]; PostHog flags are also present [code: posthog-js in `P1_1so4yuv7dhf.js`]. Flag names not visible.
- **Middleware matcher** [code]: `_clientMiddlewareManifest.js` excludes requests that carry `next-router-prefetch`. [inf] Auth is enforced again inside the pages. **Not probed** — that would go beyond the public surface.
- **REA** (`npx rea-agents@6.7.0 analyze-javascript-application js/app`) ran in full. Its output is `rea/app.json`, 197 MB: 25 assets, 24 modules, 14 network-endpoint candidates, 18 storage uses, 1 worker. Everything it found is library-level (PostHog, Sentry, Better Auth client), because the signed-in code is not in these chunks. The route manifest, roles and plan table above came from reading the beautified chunks directly.

---

## 3. Shop and mailbox connections, and how money is metered

### Mailbox

[page] PP:48–63; Terms:37. All three are **polled**, not pushed [inf]: EventBridge schedules plus cursors in Redis, and no Google Pub/Sub sub-processor is listed.

| Provider | Access | How new mail is read |
|---|---|---|
| Gmail | OAuth scopes `gmail.readonly` + `gmail.send`, a restricted scope (hence CASA Tier 2) | Change polling on `historyId` |
| Outlook | Microsoft Graph `Mail.ReadWrite`, `Mail.Send`, `offline_access`, `User.Read`. ReadWrite is needed to start new threads, send large attachments and move rescued spam to the inbox | Change polling on `deltaLink` |
| IMAP / SMTP | Host, port, user, password (AES-256-GCM) | IMAP poll; SMTP sends, with a guard against sending twice |

What is read:
- New mail outside Spam and Trash.
- The Spam folder, headers first, to rescue real customers (rescued mail becomes draft-only tickets).
- An optional one-time import of the last 7–60 days, **including your own sent replies, used for tone**. Imported tickets are auto-closed and never billed.

Threading:
- The same customer within 14 days → one ticket.
- A reply naming an earlier message joins that ticket.
- A reply after 60 days of quiet → a new ticket.
- [page] changelogs of Aug-17, Oct-5 and Oct-11.

Sending: the reply goes out from the store's own address, into the customer's existing thread, with a per-store sender name and signature.

### Shop

Shopify only [page]. Each merchant creates **its own Shopify app** (custom app) and pastes its **client ID and secret** [page] PP:51. Supporting signs:
- Solvias is not in the App Store [checked: 404].
- The changelog tells merchants to add the `read_all_orders` permission "to your Shopify app" and to "update the app in Shopify after releasing the new version" (Nov-18, Nov-23).
- `/shopify/finish` says: "Open the store you want to connect in Solvias, then press Install the Solvias app in its Shopify settings" [code].

What is read: orders, customers and products [page] PP:160–166.
- Orders older than 60 days need `read_all_orders`.
- Order details are fetched live and cached about 2 minutes. The order context sent into a draft is kept with the draft for 180 days.
- Payment disputes and Shopify's address-risk flag are read.

Since 3 Nov, **people** (not the AI) can act on orders: edit address or note, swap or remove unshipped items, refund items, shipping or goodwill (percent or sum), cancel. This needs the `order.act` permission. [inf] So the app also holds `write_orders` / order-edit scopes.

Shopify webhooks: not visible. [inf] Lookups happen on demand per ticket.

### Other connections
- **ParcelPanel**: API key; carrier events.
- **Migration** from Gorgias or Commslayer: stores, tickets and macros. Imported tickets carry no AI and no billing, and reopen to Needs reply when a customer answers.

### Metering
See §2.5 for the logic. Pricing [page]:
- Free €0 for 50 tickets in total.
- €29 / €99 / €299 a month for 100 / 400 / 1,500 tickets.
- Overage €0.35, or €0.25 on Scale.
- Custom above 5,000 a month.
- Stores and seats unlimited.
- Promo codes; payment-retry grace.

---

## 4. "Learning from edits": what exists and what does not

| Claim | Source | Kind |
|---|---|---|
| "Our team reviews and edits them, and the AI learns from those changes" | Reel caption (yt-dlp `video/reel.info.json`) and spoken at 00:40 (notes/A22.md) | [page] reel only |
| "Solvias AI learns your tone from your past replies" (the history import) | home, how-it-works; Aug-11 changelog "import past emails for AI context only. Solvias learns your tone from them" | [page] |
| "Trained on millions of ecommerce customer service cases… tuned for six months on our own stores' tickets" | home FAQ, facts, login page | [page]/[code] |
| Stored per ticket: "AI-generated draft replies **and the final sent reply**; agent actions (draft approval, **edits**, manual replies)" | PP:72–73 | [page] |
| AI generation log: system prompt, email, response, confidence score, KB articles cited, kept 180 days "for quality monitoring" | PP:84, 180 | [page] |
| "Mailbox message content is never used to train, fine-tune, or improve any AI or machine learning model" | PP:115, 154 | [page] |
| Staff routes `/admin/harness/{corpus,tests,failures,measure,chat,stores}`, `/admin/autosend` | routes manifest | [code] |
| "Refine" = ask the AI to rewrite the current draft; 3 per ticket on Free, 10 on paid plans | screenshots; plan table | [code] |
| "Save a reply as a macro"; "send macro verbatim" when a funnel reaches it | Aug-11, Aug-17 changelogs | [page] |
| Gaps list: an unanswered question → "Write article" pre-filled | Sep-6 changelog; screenshot | [page]/[image] |
| None of the 8 changelogs (Aug–Nov 2026) mentions learning from edits, auto-updating funnels or KB from corrections, or per-store fine-tuning | changelog pages | [page] (absence) |

**Conclusion:**
- **Exists:**
  - Edits are kept as draft → sent pairs.
  - Tone comes from imported sent mail, as context [inf: few-shot or style summary].
  - Humans improve answers by hand: Gaps → article, reply → macro, funnel edits.
  - Staff have a test harness with a corpus and a failure list.
- **Does not exist** in any public evidence: an automatic loop where a merchant's edit changes the next draft, or a lesson per edit.
- [inf] The reel's "learns" most likely means the founders' team reads failures in the harness and changes the central prompts, together with the merchant's own manual funnel and knowledge-base upkeep.
- Pooling across shops is ruled out by their own terms.

---

## 5. The rebuild sheet

"Simplest way" assumes our own stack. Every row is a part Solvias has.

| # | Solvias part | What it does | How we write the same (simplest) | Evidence |
|---|---|---|---|---|
| 1 | Org → stores → members, 5 roles | Multi-tenant: one org, many stores; roles agent < team_lead < ai_manager < admin < owner | An org/store/member table with a permission map copied from §2.4; checked in one route wrapper (`withStoreAccess`, `withOrgMemberAccess`) and again in the query | [code] §2.4; [page] PP:239 |
| 2 | Mailbox connectors | Gmail (readonly+send), Graph (Mail.ReadWrite/Send), IMAP/SMTP; polling; spam rescue; 7–60-day import | Scheduled poller per mailbox with a cursor (historyId / deltaLink / IMAP UID); secrets AES-GCM with versioned keys; Gmail needs a CASA review | [page] §3 |
| 3 | Ticketing + threading | Message → ticket; 14-day same-customer merge; reply headers join; 60 days quiet → new ticket; statuses Needs reply / Answered / Closed / Waiting; markers escalated / spam / no-reply-expected | tickets, messages, customers (many addresses); threading rules as above; auto-close only "waiting on customer" | [page] changelogs |
| 4 | Classifier | Claude call: category + order number. Categories: Return and refund, Order change, Where is my package, Shipping / Product / General Inquiry, Complaint, legal/government (escalate), promotion (spam), automated/machine, no reply expected | One LLM call returning JSON `{category, orderRef, language, needsReply, spamReason}`; per-store category list (`/stores/:slug/categories`) | [page] PP:110–111, Sep-6 |
| 5 | Order identification (locked prerequisite) | Match sender e-mail (googlemail ↔ gmail) and order number (#1001 / 1001 / ASH1001, older prefixes) to Shopify orders; main order + linked orders; ask rather than guess | Deterministic matcher + Shopify Admin GraphQL; 2-min cache; "ask for order number" fallback | [page] Sep-6, Nov-3, Nov-18, Nov-23 |
| 6 | Funnels (graphs) | Per category: Trigger → Identify order → Check nodes (yes/no on order facts: has tracking, shipped, delivered, canceled, placed within N days, fulfilled, pre-order, open dispute, order tag/property, store facts) → Ask for… / Draft a reply (instruction or verbatim macro) / Hand to human (+tags); Router with "reasons" (recognition hints, fire once, switch mid-conversation); org-level authoring, each store links one; draft vs live; starters shipped as drafts | Store the graph as versioned JSON (nodes, edges); an interpreter walks it per message, writes a **trace** (each check + its reason) on the ticket, and stops at a hand-off or close; React Flow editor | [image] funnel builder; [page] Aug-11, Aug-17, Sep-6, Oct-5 |
| 7 | Draft generation | Claude prompt = date + elapsed times, thread in order, order card, tracking, cited KB articles, funnel node instruction, tone samples, sign-off, customer language; customer's claims treated as claims; KB check of the draft against articles; confidence score | One prompt builder + a second "grounding check" call; store the prompt, response, confidence and cited article IDs (their audit-log fields) | [page] Sep-6 Improvements; PP:84 |
| 8 | Review and send | Regenerate / Edit / Refine (rationed) / Attach / Dismiss / Approve & send; custom reply; collision check ("asks before you send" if new input arrived); held replies | Draft state machine: proposed → edited → approved → sent \| dismissed; keep draft text and sent text both | [image] ticket; [page] Oct-5 |
| 9 | Auto-send per funnel | Off by default; beta warning; never on attachments, complaints, legal or spam; closing a ticket cancels the scheduled send | A per-(store, category) flag + guard list; delayed send job, cancellable | [page] Oct-5, Oct-11, facts |
| 10 | Knowledge base + Gaps | Org articles read live by linked stores; per-store customize / reset / hide; "Applies to" stores; "When relevant" switch; "No knowledge" badge; Gaps list with source ticket → Write article | articles (org or store scope, override rows); retrieval (pgvector or BM25) → if nothing passes a threshold, a gap row (question, category, ticket) | [image] KB; [page] Sep-6, Oct-5 |
| 11 | Store facts | Managed list of store facts the AI checks before drafting | key → value table per org/store, given to Check nodes and the prompt | [page] Aug-17; route `/organization/facts` |
| 12 | Macros | Rich text, merge-field chips (customer name with Shopify fallback, tracking pages, return page, destination country, order currency, signature, agent name), per category, per language with AI translation held for review, bulk edit | Template table + a merge resolver; a per-language variant table | [page] Aug-11, Sep-6, Oct-5, Oct-11 |
| 13 | Order actions (human) | Edit address or note, swap or remove items, refund (items, shipping, goodwill %/sum, **required refund reason**), cancel; the AI's next draft mentions the change | Shopify orderEdit / refund / cancel mutations behind `order.act`; write an event for the draft builder to mention | [page] Nov-3, Nov-23 |
| 14 | Customers | Auto-created per sender; many addresses; note; suggested merge when an order e-mail differs; spent / orders / tickets / LTV; erase and export (7-day token link) | customers + customer_emails; a merge-suggestion job; GDPR export job | [page] Oct-11, Nov-18; [code] `/customer-exports/:token` |
| 15 | Spam + blocklist | Reasons: blocked sender, automated sender, auto-reply, junk folder, promotion, contact form without an address; deleted after 30 days; never billed | Rules before the classifier + a sender/domain allow/block table | [page] Nov-18 |
| 16 | Views | Saved filters (category, tags, escalation, waiting, opened; AND/OR), shared or private, one store or all, live counts | A saved_view JSON filter + a counts endpoint (their `/api/tickets/view-counts`) | [page] Nov-23; [code] |
| 17 | Analytics | Overview, Agents, **Refunds** (7 days / month / 30 days, 12-month chart, rate per store, top reasons, 10 most refunded products with main reason) | SQL over tickets, messages and the refund events we write | [page] Nov-23 |
| 18 | Live inbox | Real-time updates and presence (who is viewing or replying) | WebSocket/SSE channel per store; token endpoint | [code] AppSync + `/api/realtime/token` |
| 19 | Notifications | Bell, @mentions in notes, owner announcements, allowance e-mails | notifications table + Resend-type mailer | [page] Aug-17, Oct-11 |
| 20 | AI summary | Per-thread summary with Handled / Next step; refreshed only when the customer writes; not used for drafting | One cheap LLM call on inbound mail | [image]; [page] Nov-3, Nov-18 |
| 21 | Translation | Auto-translate for the team on paid plans; drafts in the customer's language | LLM call; plan-gated | [page] |
| 22 | Billing | Stripe subscription + metered "sent-reply tickets"; work cap 2×; refine ration; free plan with a 30-day sign-in keepalive | Usage counter on send → Stripe meter event; caps in a plan table (§2.5) | [code]/[page] |
| 23 | Migration | Gorgias / Commslayer import (stores, tickets, macros) | Import scripts per source API; imported = no AI, no billing | [page] Nov-3 |
| 24 | Exports | Branded PDF of a thread; all messages to a spreadsheet, one sheet per store | Async export job + a signed download | [page] Nov-3 |
| 25 | Audit + retention | Admin logs; security_events kept forever; nightly purge at 04:00 UTC (message PII nulled at 365 days; AI logs 180 days; token logs 90 days); a purge-audit table; 7-day account-deletion grace with revoke cascade | Same tables; one scheduled purge with its own audit row | [page] PP:176–205 |
| 26 | MCP connector | OAuth 2.1 + CIMD + DPoP; scopes read / tickets:write / content:write; consent versioning; per-read log | MCP server over our API; the same consent + read log | [code] §2.6 |
| 27 | Staff harness | Corpus, tests, failures, measure, chat; autosend monitor; AI cost and usage; profitability | Eval runner: a frozen ticket corpus × prompt/funnel version → scores; dashboards | [code] routes only |
| 28 | Onboarding | 6 steps (details, inbox, import history, Shopify, AI setup, review/launch); starter funnels and 5 starter articles; checklist; tella.tv walkthroughs | Wizard + seed data | [code] routes; [page] |
| 29 | Growth tooling | /start quiz lead capture (name, e-mail, WhatsApp, store count), /go/ campaign links with discount codes, FirstPromoter affiliates, 15 SEO comparison pages, `llms.txt` | A marketing site + a campaign table | [code]/[page] |

### What Solvias lacks that the holding wants

1. **A lesson from every edit.** Today they store draft → sent pairs and do nothing automatic with them. Ours:
   - Every edit row carries draft, sent, diff and a reason.
   - A lesson enters the path only after its cause is found and a test case is written from it.
   - A new path version must pass every earlier case. That is their staff harness, turned into a per-office product feature.
2. **A weekly reading of complaints, routed to the office that causes them.** Solvias has only refund reasons and most-refunded products (Nov-23). It has no themes over complaints and questions, and no routing to whoever makes the thing.
3. **Channels beyond e-mail:**
   - Site form: their spam reason "Contact form without an address" shows they receive forms only as e-mail.
   - WhatsApp and Instagram DMs: they state "No live chat, social or phone. Email only". "WhatsApp support" on Scale is *their* support to the merchant.
4. **Per-office and per-client separation as a design unit.**
   - Their unit is org → store, with org-level funnels and articles shared to stores.
   - Ours needs office → client → channel.
   - It needs a holding layer that sees themes only, never raw mail.
   - Sector-neutral: they are Shopify-only and ecommerce-only.
5. Smaller gaps:
   - The AI cannot open attachments; such tickets wait for a person.
   - No customer-facing measure of "unedited share per question type".
   - No per-funnel regression gate before "Save & activate".
   - The approval gate for money is enforced only by "AI never refunds"; there is no policy engine.

---

## 6. What could not be seen without an account (exact)

- **All signed-in screens and their code.** The chunks for `/dashboard`, `/stores/:slug/tickets[/:id]`, `/stores/:slug/funnels[/:category]`, `/organization/funnels/:graphId`, `/stores/:slug/kb*`, `/organization/{knowledge,facts,macros,tags,migrate}`, `/stores/:slug/{categories,settings,settings/import,customers,spam,admin-logs}`, `/analytics`, `/billing`, `/account`, and the onboarding wizard `/stores/new/:slug/{details,inbox,import-history,shopify,ai-setup,review}` are delivered only after sign-in (all answer 307 → /login). Because of that, the request/response shapes of `/api/tickets/*`, the funnel graph JSON, the article and gap API, and the draft/approve/refine calls are **not known**.
- **The in-app help centre** `/help` and `/help/:category/:article` (their only documentation: how funnels work, every funnel block, building from scratch, writing articles), and the **tella.tv walkthrough videos** behind the "How it works" buttons.
- **The Shopify app setup step** (`/stores/new/:slug/shopify`, `/shopify/attach`): the exact scope list the merchant is told to grant.
- **`/oauth/consent`** and the **MCP tool list** (`tools/list` needs a token): the tool names and what `tickets:write` / `content:write` do.
- **Whether drafts change after edits.** Only a trial store with repeated edits would show it.
- **Staff `/admin/*`.** Never reachable by a customer account either.

A free account (50 tickets, no card) would open everything in this list except `/admin/*`. It would need a dedicated test mailbox, a Shopify development store with a custom app, and a recorded walk-through of each screen with network capture.

---

used: curl captures (40 pages, 56 chunks, manifests, OAuth/MCP metadata) · js-beautify · REA 6.7.0 analyze-javascript-application (ran; library-level findings only) · yt-dlp (reel caption) · opencli YouTube/DuckDuckGo search · PIL + image read of 3 screenshots · failed: prettier (empty output on single-line Turbopack chunks; replaced by js-beautify), reel subtitles (no subtitle track; spoken words taken from notes/A22.md), source maps (403/404), docs/help/api sub-domains (do not exist), Shopify App Store listing (404, not listed), a combined crawl-and-grep command (blocked by the machine's cost gate; rerun split) · not tried: sign-up or any signed-in page, the MCP with a token, the middleware prefetch exclusion (beyond the public surface), Discord community, Calendly demo, Gemini watch of the reel (words already captured).
