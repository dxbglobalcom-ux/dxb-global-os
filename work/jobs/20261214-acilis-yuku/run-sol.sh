#!/usr/bin/env bash
cd "/home/dxb/DxB Global OS"
tools/scripts/governance/refuter.sh --effort high "$(cat work/jobs/20261214-acilis-yuku/sol-brief.txt)" > work/jobs/20261214-acilis-yuku/sol.raw 2>&1
echo "EXIT $?" >> work/jobs/20261214-acilis-yuku/sol.raw
