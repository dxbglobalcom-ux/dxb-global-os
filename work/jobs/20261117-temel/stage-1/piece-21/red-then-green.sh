#!/usr/bin/env bash
# The audit's new cases against the code as it was audited, then against the corrected. One wake for the lead.
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21"; W=/home/dxb/dxb-p21-b
rsync -a --delete "$J/build-audit/blind/code-B/db/" "$W/db/"; "$J/run-copy.sh" "$W" audited-B-new-cases
rsync -a --delete /tmp/p21-fixed-db/ "$W/db/"; "$J/run-copy.sh" "$W" fixed-B
