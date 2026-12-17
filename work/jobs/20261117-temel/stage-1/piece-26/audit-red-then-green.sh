#!/usr/bin/env bash
# The audits' cases: red on the code the audits read (a copy), then the whole piece green on the corrected code (a copy). One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
echo RED; TREE=/home/dxb/dxb-p26-red2 "$D/run-artifacts.sh" audit-red artifacts/gates artifacts/questions artifacts/answers-client artifacts/versions-on; [ $? -eq 2 ] && exit 2
echo GREEN; TREE=/home/dxb/dxb-p26-green2 "$D/run-artifacts.sh" audit-green artifacts/ store/
