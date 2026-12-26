# Vaibhav Sisinty on Search Console · source review · 26 December 2026

## What the author proposes

[Shared URL](https://share.google/owdZNZKZQT16No93R) resolves to [the Threads post](https://www.threads.com/@vaibhavsisinty/post/DhXTGmKGySz/). I inspected the initial post and public embed, the matching [full author text on LinkedIn](https://in.linkedin.com/in/vaibhavsisinty) indexed in web search, and the [outbound confirmation page](https://lnkd.in/g43bUAud) identifying https://searchconsole.googleapis.com/mcp. The lead independently inspected all seven Threads entries in Chrome and confirmed the matching method, final WhatsApp promotion and absence of an author video. Static Threads HTML exposed only the opener. The LinkedIn profile is a changing feed. The local files astra-embed and astra-shortened preserve the opener and endpoint evidence.

Sisinty describes connecting a compatible assistant to Search Console with Google authentication and an authorized site. Six months of effort, 10,000 AI appearances and 11, 100 or 1,000 clicks illustrate a question. He suggests five analyses he would like to try.

1. Compare two consecutive 28-day periods for pages losing organic clicks at similar rankings.
2. Find top-five pages below the site's CTR for comparable positions.
3. Compare the 20 leading URLs by Google AI clicks month over month.
4. Identify URLs with more than 500 AI impressions and zero clicks in 28 days.
5. Find multiple pages ranking for one query as candidates for overlap.

He imagines adding Google Analytics to prioritize pages each Monday. No measured implementation, customer outcome, conversion lift or earnings are shown.

## Evidence and limits

- [Christian Amling's first-hand test and John Mueller's reply](https://de.linkedin.com/posts/christianamling_breaking-google-hat-einen-eigenen-mcp-server-activity-7541107358312136704-Rpq8) confirm a Google-hosted experiment. Mueller advised the regular API for permanent integrations. On [24 December 2026 Mueller confirmed planned removal](https://bsky.app/profile/johnmu.com/post/3n5h2iv7pk22u). [Conversation context](https://www.seroundtable.com/google-search-console-mcp-going-away-42854.html). No shutdown date or present availability established. No account or site data was accessed in this review.
- [Google's official announcement](https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms) and [Search Analytics API](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) establish a supported route. Use read-only authorization, finalized periods, type web and separate overall and generativeAi requests. AI data begins 18 May 2026. Overall already includes AI. AI reports expose clicks, impressions and CTR without query or average position. Use overall data for 1, 2 and 5. Use AI data for 3 and 4. [Search reporting](https://support.google.com/webmasters/answer/16984139?hl=en) covers AI Overviews and AI Mode together, excluding Gemini app. Clicks do not count unique people.
- Results favor top rows, ordered by clicks. Even pagination cannot guarantee every zero-click URL. Check candidate URLs individually, preserve missing data as unknown, and match property versus page aggregation when comparing totals. Compare country, device, intent and demand before attributing a fall. Multiple ranking URLs alone do not prove harm.
- [Google Analytics documentation](https://support.google.com/analytics/answer/19061024?hl=en) keeps AI Search metrics separate from sessions and key events. Business results by landing page can inform priority. The data cannot prove that a particular sale originated from an AI answer.

## Feasible DXB implementation and trial

The office handling search performance could use the supported API and deterministic calculations. An assistant could explain the evidence in Turkish, attach source dates and URL, propose one page change and track its outcome. Rank by both opportunity and independently measured qualified inquiries or sales by landing page. Keep AI-specific attribution unknown. This could support a recurring client service.

For one authorized site, compare the last two complete 28-day windows and two full months for item 3. Reconcile a sample of ten URLs against the same filters and dates in Search Console. Include any zero-click candidate. Flag incomplete coverage and mismatches before reporting. If enough comparable pages exist, test one concrete content improvement against unchanged peers for 28 finalized days. Track relative AI click and CTR change alongside separate inquiry and sale trends. With insufficient observations, report uncertainty. No trial, account setup, deployment or revenue measurement was performed.
