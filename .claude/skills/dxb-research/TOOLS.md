# The research tools — grouped, with their equivalents

Hand this page to every researcher with the brief. Tools in one group do the same job: they run
**together**, and when one fails its neighbour carries the work. **lead** = only the session that leads
the research runs it. Read only, always: nothing is liked, posted, followed or messaged.

```bash
S="/home/dxb/DxB Global OS/.claude/skills/dxb-research"; R="$S/scripts"; export PATH="$S/bin:$PATH"
```
Reading and looking are one command, `read.py` (§3). Every script here answers `--help`; none needs its source opened.
Which answer today: `bash "$R/probe.sh"` — LIVE · STANDIN (Google walled, a stand-in engine answered) · SPENT (an allowance ran out; the tool is fine) · ASIDE · FAIL · AUTH.

## 1. Web search — equivalents, run together
| Tool | How | Good for · character |
|---|---|---|
| Claude WebSearch / WebFetch | the agent's own tools | freshest general search; a page read |
| Google | `python3 "$R/hidden.py" google "<q>"` | widest results; when Google asks a captcha (never solved) it reads Startpage, then Brave, and says so |
| DuckDuckGo | `opencli duckduckgo search "<q>" -f yaml` | Google's equivalent; site-scoped search: `"site:weibo.com <q>"` |
| Parallel | `bash "$R/mcpx.sh" parallel "<q>" 8` | AI search, keyless, answered all of 2026-11-30 |
| Tavily · Firecrawl · You.com | `bash "$R/mcpx.sh" tavily\|firecrawl\|youcom "<q>" 8` | AI search on the holding's own free accounts (keys wired 2026-12-01, each answered a real search); without a key file they fall back to the small keyless allowance |
| ChatGPT — **lead** | his ChatGPT in his Chrome: new tab, new chat, "Search the web for this." | researches on its own and summarises; writes long — the brief says *"çok uzatmadan, çok yüzeysel olmadan, CEO'nun anlayacağı netlikte"* |
| The sweep — **lead** | `bash "$R/sweep.sh" "<q>" <outdir> --set pazar\|teknik\|bilim\|hepsi` | the map holds 40 channels (Exa aside); the set fires what the question needs, in minutes, raw results in one folder |
| Set aside | Exa (credit ran out; `--with exa` / `DXB_EXA_ON=1` when credit is loaded) · Octen (paid spare, `mcpx.sh octen`, by name only) | |

## 2. Platforms — where people talk
| Platform | How |
|---|---|
| X | `opencli twitter search "<q>" -f yaml` · thread `opencli twitter thread <url> -f yaml` |
| Reddit | search `bash "$R/reddit-search.sh" "<words+joined+by+plus>"` · thread `opencli reddit read <url> --limit 100 -f yaml` |
| YouTube | `opencli youtube search "<q>" -f yaml` · comments `opencli youtube comments <url> --limit 100 -f yaml` |
| TikTok | `opencli tiktok search "<q>" --limit 20 -f yaml` |
| Instagram | `python3 "$R/hidden.py" read "https://www.instagram.com/explore/search/keyword/?q=<q>" --wait 4` · a post `hidden.py read <url> --text` |
| Facebook | `python3 "$R/hidden.py" read "https://www.facebook.com/search/posts/?q=<q>" --text --wait 6 --expand 'See more'` |
| LinkedIn | people `opencli linkedin people-search "<q>" --limit 10 -f yaml` (monthly limit — few calls) · a page `hidden.py read <url> --text` |
| Hacker News · Quora · Bluesky | `opencli hackernews search` · `hidden.py read <quora url> --text` · `opencli bluesky search` |
| Chinese | `opencli zhihu\|rednote\|bilibili search "<q>" -f yaml` (Xiaohongshu is `rednote`) · Weibo: `opencli duckduckgo search "site:weibo.com <q>"` (no sign-in) |
| GitHub | `gh search repos\|issues "<q>"` |

## 3. Reading a page — equivalents, one opens what another cannot
| Tool | Good for |
|---|---|
| **Several pages together** | `python3 "$R/read.py" <url> <url> … --find "word\|word"` — reads them all at the same time (a Reddit thread with its comments; with `--comments` a YouTube address as its comments), saves each page whole, and prints only the lines that carry the words · again in saved pages, without the network: `read.py --saved <folder or file> --find "…"` · a sweep's folder on one screen: `read.py --sweep <outdir>` |
| Claude WebFetch | a plain page |
| The reading chain | `python3 "$R/fetch.py" <url>` — tries fourteen doors in order until the page opens |
| Scrapling | a page that hides from scripts (MCP `scrapling`) |
| Obscura | many pages at once, fast: `obscura scrape --stealth <url> <url> …` (refuses Cloudflare pages) |
| The hidden Chrome | signed-in pages — Instagram, LinkedIn, Facebook: `python3 "$R/hidden.py" read <url> --text` |
| camofox | a walled site you must act in — type, click, scroll: `camofox open <url>` (`camofox help`) |
| Playwright · Jina | spare readers (Jina returns a cached copy — say so) |

`fetch.py <url>` alone shows which door opened the page and its first 1,500 characters; the whole page is saved with `--out FILE`. `read.py` calls it for you, for every address at once.

## 4. Special jobs
| Tool | How |
|---|---|
| Reddit head count | `bash "$R/crowd.sh" urls.txt <outdir> --workers 6` — the only real count of people |
| Google Maps | `python3 "$R/maps.py" "<q>"` — places, ratings, review counts |
| YouTube subtitles | `yt-dlp --write-auto-sub --skip-download <url>` (works; `opencli youtube transcript` fails since 2026-11-30) |
| A video watched | the Gemini API, through the lead — a generated description, marked as such, never a transcript |
| PDF | `pdftotext -layout f.pdf -` |

## 5. The long study — lead
DxB Academic Research: `Skill("dxb-academic-research")`.
