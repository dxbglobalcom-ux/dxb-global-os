#!/usr/bin/env bash
# Piece 20, the audit's fixes on the tree, before the code's commit: the law, the moved texts' own files, the chain's
# proof. Stops at the first red. One wake for the lead.
E="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-20/evidence"
"$E/law-run.sh" || exit 1
"$E/moved-run.sh" snapshot/without-the-bench upgrade/without-the-bench snapshot/on-a-fresh-instance upgrade/clean upgrade/upgraded || exit 1
"$E/proof-run.sh"
