#!/usr/bin/env bash
# Brings the home Wi-Fi back when NetworkManager has given up on it.
# 2026-12-16: the router restarted for three minutes; NetworkManager tried a saved network without a
# password, waited for one, and did not try the home network again for four and a half hours.
# Acts only when the radio is on, the card is idle and no cable carries the line. Reads no password.
set -u
PROFILE="${WIFI_GUARD_PROFILE:-FRITZ!Box 7530 SH 1}"
DEV="${WIFI_GUARD_DEVICE:-wlp9s0}"
[ "$(nmcli radio wifi)" = enabled ] || exit 0
state="$(nmcli -g GENERAL.STATE device show "$DEV" 2>/dev/null)"
case "$state" in 30*|60*|120*) ;; *) exit 0 ;; esac   # disconnected, waiting for a password, failed
nmcli -t -f TYPE,STATE device | grep -q '^ethernet:connected$' && exit 0
echo "Wi-Fi is down ($state); joining $PROFILE"
nmcli device wifi rescan ifname "$DEV" 2>/dev/null; sleep 4
nmcli --wait 30 connection up "$PROFILE" ifname "$DEV"
exit 0   # the router may still be starting; the next round tries again
