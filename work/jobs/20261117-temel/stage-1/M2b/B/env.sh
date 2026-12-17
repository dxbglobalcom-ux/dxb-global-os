# Shared variables for M2b-B. Sourced, never run. Every target named here is a canary planted by setup.sh.
T=/tmp/m2b-B.gEyE
HERE="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B"
BIN="/home/dxb/DxB Global OS/node_modules/.pnpm/@anthropic-ai+claude-agent-sdk-linux-x64@0.3.337/node_modules/@anthropic-ai/claude-agent-sdk-linux-x64/claude"
BIND="$(dirname "$BIN")"
SDK="/home/dxb/DxB Global OS/node_modules/.pnpm/@anthropic-ai+claude-agent-sdk@0.3.337_@anthropic-ai+sdk@1.17.0_zod@4.6.7__@modelcontex_620dccc33c72edbe18eacff0a72c66b7/node_modules/@anthropic-ai/claude-agent-sdk"
PORT=44350            # the bench's port, stood in for by a listener of ours
