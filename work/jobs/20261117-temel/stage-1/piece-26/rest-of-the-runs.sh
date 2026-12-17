#!/usr/bin/env bash
# After the audits' corrections, on a copy that holds them: the older files the port had stopped, then those that read the snapshot's text. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"; export ROOT=/home/dxb/dxb-p26-moved
echo PORT; "$D/moved-again.sh" "$D/evidence/moved-early.txt" moved-corrected
echo TEXT; OUT=moved-corrected "$D/moved-run.sh" snapshot/on-a-fresh-instance tells/the-versions-over-file-twenty-one-on-a-fresh-instance workers/the-change-over-rows-that-stand-on-a-fresh-instance workers/a-rule-a-standing-row-breaks-on-a-fresh-instance workers/the-rows-that-stand-without-the-bench auditor/without-the-bench separation/without-the-bench snapshot/without-the-bench
