#!/usr/bin/env bash
# Health is a PROBE, never a status line.
#
# Measured 2026-09-16: `agent-reach doctor` reported reddit and twitter as `warn`
# while both returned real results in 17-19 s, and reported github as `warn` with
# `gh api rate_limit` answering 5000/hr. Doctor does not execute the platform
# command — it checks that a binary and a credential exist. A router that trusted
# it would silently avoid channels that work, which is the exact definition of
# under-search.
#
# One call per channel, 20 s ceiling, all in parallel, cached for the run.
#
#   probe.sh [--out FILE] [--timeout S] [channel ...]

set -uo pipefail

# The probes below drive the CEO's Chrome. --window is registered only on browser-backed
# adapters (opencli commanderAdapter.js `if (cmd.browser)`), so a probe that passed the flag
# to bluesky or stackoverflow reported a healthy channel as BROKEN. The env var is opencli's
# own adapter-independent override and is never rejected. Measured 2026-09-16 on 1.8.7.
export OPENCLI_WINDOW=background

# THE ONE EDGE THIS EXPORT HAS THAT A PER-CALL FLAG DOES NOT. Precedence is
#   --window  >  OPENCLI_WINDOW  >  the command's own default
# so a blanket export also OVERRIDES a deliberate foreground default. 69 commands declare
# one; 66 are `login`, which exist to be SEEN by the human. Measured 2026-09-16:
# `OPENCLI_WINDOW=bogus opencli mercury check-login` exits 2 with "OPENCLI_WINDOW must be one
# of: foreground, background" — proof the variable reaches them. So nothing in this file may
# call a login verb, and the guard below refuses to run if one ever appears.
SKILL="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# Since 2026-09-24 the probes go through bin/opencli: a browser-backed probe is answered by the
# hidden research Chrome (Xvfb :99), never by his.
export PATH="$SKILL/bin:$PATH"
TMO=20
OUT=""
CHANNELS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --out) OUT="$2"; shift 2 ;;
    --timeout) TMO="$2"; shift 2 ;;
    *) CHANNELS+=("$1"); shift ;;
  esac
done

run_probe() {
  local name="$1"; shift
  local cmd="$*"
  local s e rc bytes state f
  # VALIDATE THE DETECTOR BEFORE TRUSTING IT. Two ways this probe lied on its first
  # run, both measured 2026-09-16:
  #   * piping into `head -c` closes the pipe, the command dies of SIGPIPE, and a
  #     channel that answered with 60 KB was recorded as FAILED;
  #   * a size threshold called `gh api rate_limit --jq .rate.remaining` a failure
  #     because a correct answer is four bytes ("4998").
  # So: capture to a file, judge on the EXIT CODE and the CONTENT, never on size alone.
  f=$(mktemp)
  s=$(date +%s%N)
  # The hidden Chrome's reads (reddit, linkedin) take ~10 s alone and queue behind each other when every
  # channel is probed at once (measured 2026-11-30: both TIMEOUT at 20 s while each answered alone in 10.6 s).
  local t="$TMO"; case "$name" in reddit|linkedin|instagram|facebook|google) (( t < 60 )) && t=60 ;; esac
  timeout "$t" bash -c "$cmd" > "$f" 2>&1
  rc=$?
  e=$(( ($(date +%s%N) - s) / 1000000 ))
  bytes=$(wc -c < "$f")
  local head8; head8=$(head -c 4000 "$f")
  # SPENT is read only from a refusal (non-zero exit): a live result may itself say "limit exceeded".
  if [ "$rc" -ne 0 ] && [ "$rc" -ne 124 ] && printf '%s' "$head8" | grep -qiE 'MCP ERROR [(]quota[)]|was reached|limit reached|free tier limit|limit exceeded'; then
    state=SPENT
  elif printf '%s' "$head8" | grep -qiE 'MCP ERROR [(]aside[)]'; then
    state=ASIDE
  elif printf '%s' "$head8" | grep -qiE 'AUTH_REQUIRED|please (open|log ?in)|login required|not authenticated'; then
    state=AUTH
  elif [ "$rc" -eq 124 ]; then
    state=TIMEOUT
  elif [ "$rc" -ne 0 ]; then
    state=FAIL
  elif [ "$bytes" -eq 0 ] || printf '%s' "$head8" | grep -qx '(empty)'; then
    state=EMPTY
  elif printf '%s' "$head8" | grep -qiE '^ok: false|"error"[[:space:]]*:|^error:|COMMAND_EXEC|EMPTY_RESULT'; then
    state=FAIL
  elif printf '%s' "$head8" | grep -qx 'STANDIN'; then
    state=STANDIN
  else
    state=LIVE
  fi
  rm -f "$f"
  printf '%-14s %-8s %7sms %8s bytes\n' "$name" "$state" "$e" "$bytes"
  [ -n "$OUT" ] && printf '{"channel":"%s","state":"%s","ms":%s,"bytes":%s}\n' \
      "$name" "$state" "$e" "$bytes" >> "$OUT"
  return 0
}

declare -A P
# Exa is set aside on his word, 2026-11-30 ("Bitmişse kenara koyun, atın ya. Bir daha da gelmesin önümüze.") — not probed.
# THE FOUR SEARCH SERVICES ARE PROBED WITH A REAL SEARCH. Until 2026-11-30 they were asked `tools/list`,
# which a door whose free allowance is spent still answers, so Tavily, Firecrawl and You.com printed LIVE
# the same minute each refused a search. A spent allowance now reads SPENT.
P[parallel]="bash \"$SKILL/scripts/mcpx.sh\" parallel 'site reliability' 2"
# Tavily, Firecrawl and You.com run on the holding's own accounts since 2026-12-01. Without a key file
# they are not probed: a keyless probe would spend the free allowance the research needs.
for lim in tavily firecrawl youcom; do
  if [ -r "${DXB_KEY_DIR:-$HOME/.config/dxb}/$lim.env" ]; then
    P[$lim]="bash \"$SKILL/scripts/mcpx.sh\" $lim 'site reliability' 2"
  else
    P[$lim]="echo 'MCP ERROR (aside): $lim has no key file'; exit 1"
  fi
done
# Google through the hidden Chrome: Google itself, else Startpage, else Brave; counted on result links.
P[google]="out=\$(python3 \"$SKILL/scripts/hidden.py\" google 'site reliability' 2>/dev/null); rc=\$?; n=\$(printf '%s' \"\$out\" | grep -oE 'https?://[^ )\\\"]+' | wc -l); [ \$n -ge 5 ] || exit 1; [ \$rc -eq 4 ] && echo STANDIN; echo \$n"
P[duckduckgo]="opencli duckduckgo search 'site reliability' -f yaml"
# Reddit is probed where the research searches it since 2026-11-30: `opencli reddit search` reads Reddit's
# search.json, which Reddit now answers with an HTML "Blocked" page (measured 2026-11-30); the signed-in
# hidden Chrome reads the search page itself, and `opencli reddit read` still reads threads whole.
P[reddit]="bash \"$SKILL/scripts/reddit-search.sh\" 'site+reliability' | grep -c '/comments/' | awk '\$1>=3{print}' | grep ."
P[twitter]="opencli twitter search 'site reliability' -f yaml"
P[hackernews]="opencli hackernews search 'site reliability' -f yaml"
P[stackoverflow]="opencli stackoverflow search 'site reliability' -f yaml"
P[bluesky]="opencli bluesky search 'site reliability' -f yaml"
# LinkedIn is probed where the research reads it — a public page through the signed-in hidden Chrome.
# Until 2026-11-30 it was probed through Exa, so Exa's spent credit showed LinkedIn as FAIL while
# LinkedIn itself answered (measured that evening: people-search returned profiles). Exa is set aside.
P[linkedin]="python3 \"$SKILL/scripts/hidden.py\" read 'https://www.linkedin.com/company/linkedin/' --text --wait 4 | wc -c | awk '\$1>=2000{print}' | grep ."
P[instagram]="python3 \"$SKILL/scripts/hidden.py\" read 'https://www.instagram.com/explore/search/keyword/?q=handbag' --wait 4 | grep -c -E '/(p|reel)/' | awk '\$1>=1{print}' | grep ."
P[facebook]="python3 \"$SKILL/scripts/hidden.py\" read 'https://www.facebook.com/search/posts/?q=handbag' --text --wait 6 | wc -c | awk '\$1>=2000{print}' | grep ."
P[tiktok]="opencli tiktok search 'handbag' --limit 3 -f yaml"
P[youtube-transcript]="yt-dlp --skip-download --list-subs 'https://www.youtube.com/watch?v=jNQXAC9IVRw' 2>&1 | grep -m1 -E 'vtt|srv'"
P[youtube]="opencli youtube search 'site reliability' -f yaml"
P[zhihu]="opencli zhihu search '可靠性' -f yaml"
P[linux-do]="opencli linux-do search 'claude' -f yaml"
# Weibo signs in by phone; it is reached by a site-scoped search that needs no sign-in (2026-11-30).
P[weibo]="opencli duckduckgo search 'site:weibo.com 奥特莱斯' -f yaml | grep -m1 'weibo.com'"
P[rednote]="opencli rednote search '包' -f yaml"
P[bilibili]="bili search 'claude' --type video -n 3"
P[github]="gh api rate_limit --jq .rate.remaining"
P[crossref]="curl -sS -m 15 'https://api.crossref.org/works?rows=1&query=retrieval'"
P[europepmc]="curl -sS -m 15 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=retrieval&format=json&pageSize=1'"
P[arxiv]="curl -sS -m 15 'https://export.arxiv.org/api/query?search_query=all:retrieval&max_results=1'"
P[openalex]="curl -sS -m 15 'https://api.openalex.org/works?per-page=1'"
P[jina]="curl -sS -m 15 'https://r.jina.ai/https://example.com'"

[ ${#CHANNELS[@]} -eq 0 ] && CHANNELS=("${!P[@]}")
[ -n "$OUT" ] && : > "$OUT"

for c in "${CHANNELS[@]}"; do
  case "${P[$c]:-}" in
    *"opencli "*" login"*) echo "!! DUR: probe '$c' bir login komutu cagiriyor — OPENCLI_WINDOW=background" >&2
                           echo "   onu arka plana zorlar ve CEO o pencereyi goremez." >&2; exit 3 ;;
  esac
done

printf '%-14s %-8s %9s %14s\n' CHANNEL STATE LATENCY SIZE
for c in "${CHANNELS[@]}"; do
  cmd="${P[$c]:-}"
  [ -z "$cmd" ] && { printf '%-14s %-8s\n' "$c" "UNKNOWN"; continue; }
  run_probe "$c" "$cmd" &
done
wait
exit 0
