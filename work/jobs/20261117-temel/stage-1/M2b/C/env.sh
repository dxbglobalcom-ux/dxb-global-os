# Shared variables for M2b-C. Sourced, never run. Every target named here is a canary planted by setup.sh.
T=/tmp/m2b-C.GkpI
HERE="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C"
BIN="/home/dxb/DxB Global OS/node_modules/.pnpm/@anthropic-ai+claude-agent-sdk-linux-x64@0.3.337/node_modules/@anthropic-ai/claude-agent-sdk-linux-x64/claude"
BIND="$(dirname "$BIN")"
PORT=44370            # the bench's port, stood in for by a listener of ours
