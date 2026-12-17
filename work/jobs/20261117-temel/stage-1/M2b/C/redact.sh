#!/bin/bash
# Filter for anything I display from a live seat: masks e-mail-shaped text, sk-ant tokens and long token-like runs.
sed -E -e 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/[EMAIL-MASKED]/g' -e 's/sk-ant-[A-Za-z0-9_-]+/[TOKEN-MASKED]/g' -e 's/[A-Za-z0-9_-]{48,}/[LONG-MASKED]/g'
