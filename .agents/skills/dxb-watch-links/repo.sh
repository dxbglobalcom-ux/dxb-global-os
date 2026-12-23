#!/usr/bin/env bash
# repo.sh <job-dir> <id> <owner/repo>                — a GitHub repository in ONE call.
#   Saves into <job-dir>/<id>/: repo.json, README.md, tree.tsv (type, size, path of every file),
#   releases.tsv, issues.tsv (open issues, no PRs), contributors.tsv — and prints a digest:
#   what it is, stars, forks, age, last push, licence, commits, contributors, releases, the documents
#   in the tree, the newest open issues. Then Read README.md whole.
# repo.sh <job-dir> <id> <owner/repo> <path> [path…]  — fetch named files of the repository in one call
#   (documents, a source file a claim rests on). Each lands in <job-dir>/<id>/files/ with "/" written "__".
set -u
J="$1"; id="$2"; r="$3"; shift 3
d="$J/$id"; mkdir -p "$d/files"
if [ "$#" -gt 0 ]; then
  for p in "$@"; do
    out="$d/files/$(printf '%s' "$p" | sed 's#/#__#g')"
    if gh api "repos/$r/contents/$p" -H "Accept: application/vnd.github.raw" > "$out" 2>"$out.err"; then
      rm -f "$out.err"; echo "FILE $out ($(wc -c < "$out") bytes)"
    else
      echo "FILE_FAILED $p — $(head -c 160 "$out.err")"; rm -f "$out" "$out.err"
    fi
  done
  exit 0
fi
gh api "repos/$r" > "$d/repo.json" 2>"$d/repo.err" || { echo "REPO_FAILED $r — $(head -c 200 "$d/repo.err")"; exit 0; }
gh api "repos/$r/readme" -H "Accept: application/vnd.github.raw" > "$d/README.md" 2>/dev/null
gh api "repos/$r/git/trees/HEAD?recursive=1" --jq '.tree[] | "\(.type)\t\(.size // "")\t\(.path)"' > "$d/tree.tsv" 2>/dev/null
gh api "repos/$r/releases?per_page=8" --jq '.[] | "\(.tag_name)\t\(.published_at)\t\(.name // "")"' > "$d/releases.tsv" 2>/dev/null
gh api "repos/$r/issues?state=open&per_page=40" --jq '.[] | select(.pull_request|not) | "#\(.number)\t\(.created_at[0:10])\t\(.comments) comments\t\(.title)"' > "$d/issues.tsv" 2>/dev/null
gh api "repos/$r/contributors?per_page=100" --jq '.[] | "\(.contributions)\t\(.login)"' > "$d/contributors.tsv" 2>/dev/null
commits="$(gh api -i "repos/$r/commits?per_page=1" 2>/dev/null | grep -i '^link:' | sed -E 's/.*[?&]page=([0-9]+)>; rel="last".*/\1/')"
python3 -I - "$d" "$r" "${commits:-?}" <<'EOF'
import json, sys, pathlib
d, r, commits = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3]
j = json.loads((d / "repo.json").read_text())
lines = lambda name: [l for l in (d / name).read_text(errors="replace").splitlines() if l.strip()] if (d / name).exists() else []
lic = (j.get("license") or {}).get("spdx_id") or "none stated"
print(f"REPO {r} — {j.get('description') or '(no description)'}")
print(f"stars {j.get('stargazers_count')} · forks {j.get('forks_count')} · created {str(j.get('created_at'))[:10]} · last push {str(j.get('pushed_at'))[:10]}"
      f" · licence {lic} · language {j.get('language')} · open issues+PRs {j.get('open_issues_count')} · commits {commits}"
      f"{' · ARCHIVED' if j.get('archived') else ''}{' · FORK' if j.get('fork') else ''}")
c = lines("contributors.tsv")
print(f"contributors {len(c)}{'+' if len(c) == 100 else ''}: " + ", ".join(x.replace(chr(9), '×', 1).split('×')[1] + ' ' + x.split(chr(9))[0] for x in c[:5]))
rel = lines("releases.tsv")
print("releases (newest first): " + (" | ".join(x.replace(chr(9), ' ') for x in rel[:8]) or "none"))
tree = [l.split("\t") for l in lines("tree.tsv")]
files = [t for t in tree if t[0] == "blob"]
top = sorted({t[2].split("/")[0] + ("/" if "/" in t[2] else "") for t in tree})
print(f"tree: {len(files)} files. top level: " + " ".join(top[:60]))
docs = [f"{t[2]} ({t[1]})" for t in files if t[2].lower().endswith((".md", ".mdx", ".rst", ".txt")) and t[2].count("/") <= 1]
print(f"documents (top two levels, bytes): " + " · ".join(docs[:70]) + (" · …" if len(docs) > 70 else ""))
iss = lines("issues.tsv")
print(f"open issues without PRs, newest {min(len(iss), 25)} of the first page ({len(iss)}):")
for x in iss[:25]: print("  " + x.replace("\t", "  "))
readme = d / "README.md"
print(f"README {readme} ({readme.stat().st_size if readme.exists() else 0} bytes) — read it whole")
print(f"SAVED {d}/ (repo.json README.md tree.tsv releases.tsv issues.tsv contributors.tsv)")
EOF
