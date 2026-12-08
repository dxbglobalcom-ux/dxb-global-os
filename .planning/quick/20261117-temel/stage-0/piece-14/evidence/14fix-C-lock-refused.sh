#!/usr/bin/env bash
# Piece 14 (B85, stage 0), hand C, item 1 (SPEC §6.4 item 1): what a bench `up` answers while another `up` holds the
# host lock — its last stdout line and its exit code — measured, not read.
#
# Run as ONE command under the bench's flock, from anywhere:
#   flock -w 150 /tmp/claude-1000/bench-14.flock bash "<this file>" > "<this file's name>.out" 2>&1
# It starts nothing when an instance stands, and it ends with none standing (status → INSTANCE_ABSENT).
#
# The second `up` is started once the first has said `[bench] supabase start …` on its stderr: the first holds the host
# lock from before that line until it answers (foundation/bench/src/cli.ts, underTheHostLock). Nothing here touches the
# host lock itself. The bench's `up` keeps its children's output (bench/src/run.ts: piped, never passed on): what it
# prints is its own progress and its answer — no secret.
set -u
REPO="/home/dxb/DxB Global OS"
BENCH="$REPO/foundation/bench/src/cli.ts"
WORK="/tmp/claude-1000/s/639546449542/scratchpad/14fix-C-lock-refused"
mkdir -p "$WORK"
bench() { env -i PATH="$PATH" HOME="$HOME" node "$BENCH" "$@"; }
stamp() { date -u +%Y-%m-%dT%H:%M:%S.%3NZ; }

echo "$(stamp) node $(node --version), HEAD $(git -C "$REPO" rev-parse HEAD)"
echo "$(stamp) status first:"
first="$(bench status)"; code=$?
echo "$first"; echo "exit=$code"
if [ "$first" != "INSTANCE_ABSENT" ]; then
  echo "$(stamp) an instance stands, or status did not answer: nothing started"
  exit 1
fi

echo "$(stamp) the first up, started:"
bench up > "$WORK/up1.stdout" 2> "$WORK/up1.stderr" &
first_up=$!

# Until the first up is inside its make (it holds the host lock), bounded at 90 s.
waited=0
until grep -q "^\[bench\] supabase start …" "$WORK/up1.stderr" 2>/dev/null; do
  if ! kill -0 "$first_up" 2>/dev/null; then echo "$(stamp) the first up ended before its make showed"; break; fi
  if [ "$waited" -ge 450 ]; then echo "$(stamp) 90 s and no make showed"; break; fi
  sleep 0.2; waited=$((waited + 1))
done
echo "$(stamp) the first up's stderr so far:"
cat "$WORK/up1.stderr"

echo "$(stamp) the second up, while the first holds the host lock:"
bench up > "$WORK/up2.stdout" 2> "$WORK/up2.stderr"; second=$?
echo "--- its stdout:"; cat "$WORK/up2.stdout"
echo "--- its stderr:"; cat "$WORK/up2.stderr"
echo "--- its exit: $second"

wait "$first_up"; first_code=$?
echo "$(stamp) the first up ended:"
echo "--- its stdout:"; cat "$WORK/up1.stdout"
echo "--- its stderr:"; cat "$WORK/up1.stderr"
echo "--- its exit: $first_code"

echo "$(stamp) down:"
bench down; echo "exit=$?"
echo "$(stamp) status after it:"
bench status; echo "exit=$?"
echo "$(stamp) done"
