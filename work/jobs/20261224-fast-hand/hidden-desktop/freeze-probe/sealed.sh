#!/bin/bash
# Runs a program with a PipeWire of its own, cut off from the machine's desktop, sound, network and processes.
#   sealed.sh <program ...>
exec bwrap --ro-bind / / --dev /dev --proc /proc --tmpfs /run --tmpfs /tmp --bind /tmp/fh-freeze /tmp/fh-freeze \
  --tmpfs /home --unshare-all --die-with-parent --clearenv \
  --setenv PATH /usr/bin:/bin --setenv HOME /tmp/h --setenv XDG_RUNTIME_DIR /tmp/r --setenv LANG C.UTF-8 \
  --setenv XDG_CONFIG_HOME /tmp/fh-freeze/probe/cfg --setenv G_SLICE "" --setenv FH_FREEZE_EXTRA "${FH_FREEZE_EXTRA:-}" \
  --setenv GST_REGISTRY_FORK no --setenv GST_REGISTRY /tmp/fh-freeze/probe/registry.bin --setenv FH_WIDEN_US "${FH_WIDEN_US:-0}" --setenv GST_DEBUG "${FH_GST_DEBUG:-}" --setenv FH_CAP "${FH_CAP:-1800}" --setenv LD_PRELOAD "${FH_PRELOAD:-}" \
  bash -c 'mkdir -m 700 /tmp/h /tmp/r; LD_PRELOAD= pipewire >/tmp/pw.log 2>&1 & sleep 0.7; LD_PRELOAD= wireplumber >/tmp/wp.log 2>&1 & sleep 1.2; "$@"; code=$?; kill %1 %2 2>/dev/null; exit $code' x "$@"
