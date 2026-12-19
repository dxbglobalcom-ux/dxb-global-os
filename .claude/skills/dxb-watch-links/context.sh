#!/usr/bin/env bash
# context.sh <job-dir> — writes <job-dir>/context.md: background for evidence and analysis —
# the holding in brief, what we already have, and the open board rows (id | title).
set -u
J="$1"; R="/home/dxb/DxB Global OS"; mkdir -p "$J/rows" "$J/notes"
{
cat <<'EOF'
# Background for the link review

THE PURPOSE — read it first; it is the yardstick. The holding's founding purposes are technological
advancement and revenue generation (CEO, 2026-10-08), and its target is a digital holding that earns
continuously, Ferrari-level, a candidate for first place. It is a company and a factory: it earns halal
money continuously, in every halal way — its own companies and brands, services, products, content,
partners and sponsors, the OS itself — and every real advance of the machine raises all of it.

THE HOLDING — DXB Global OS: an AI-native operating system for one holding company with one human, the CEO.
It runs the company end to end: companies, departments, AI employees (agents in seats), projects, tasks, models,
costs, decisions, approvals, workflows, skills, knowledge, memory, risks, audit. Built with Claude Code and Codex
(the "construction" sessions, subagents, a GPT Sol auditor) on Supabase/Postgres, a TypeScript monorepo,
a scheduler, a runtime orchestrator (Hamza) routing tasks to models. A media studio makes video/images on a
local GPU. Islamic boundaries are constitutional: no gambling, betting, interest-based finance, haram
content.

Gather facts relevant to technology, revenue and how both teams build the holding.
The assigned lead assesses their value independently. This inventory is a starting point only.
EOF
echo; echo "## What we already have"; echo "### Project skills"; ls "$R/.claude/skills"
echo "### Global skills"; ls ~/.claude/skills 2>/dev/null
echo "### Plugins (enabled and disabled)"; claude plugin list 2>/dev/null | grep -E '❯|Status'
echo "### MCP servers"; claude mcp list 2>/dev/null | sed -E 's/^([^:]+):.*(✔|✘).*/\1 \2/'
echo; echo "## Open board rows (id | title) — full rows in board/00-BOARD-OPEN-WORK.md"
grep -E '^\| B[0-9]' "$R/board/00-BOARD-OPEN-WORK.md" | grep -v 'CLOSED' | awk -F'|' '{print $2 "|" substr($4,1,160)}'
} > "$J/context.md"
echo "CONTEXT $J/context.md ($(wc -l < "$J/context.md") lines)"
