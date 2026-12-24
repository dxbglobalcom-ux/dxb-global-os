#!/usr/bin/env bash
# Prints the request header for Rime's hosted MCP server (.mcp.json, "rime", headersHelper).
# The key stays in ~/.config/dxb/rime.env (mode 600); it is never written into the repository.
set -euo pipefail
. "$HOME/.config/dxb/rime.env"
printf '{"Authorization": "Bearer %s"}\n' "$RIME_API_KEY"
