#!/bin/bash
# Runs a command in a room of its own: a private PipeWire whose only microphone is made up ("room": what is played there is
# what is recorded). The machine's sound devices and his own PipeWire cannot be reached from inside.
#   own-sound.sh <command> ...
D=$(dirname "$(realpath "$0")")
if [ -z "$FH_OWN_SOUND" ]; then
  exec bwrap --dev-bind / / --tmpfs /dev/snd --tmpfs /run/user --dir "/run/user/$(id -u)" --unshare-pid --proc /proc --die-with-parent \
      --setenv FH_OWN_SOUND 1 --setenv XDG_RUNTIME_DIR "/run/user/$(id -u)" --setenv DBUS_SESSION_BUS_ADDRESS disabled: \
      --unsetenv PIPEWIRE_REMOTE --setenv PIPEWIRE_RUNTIME_DIR "/run/user/$(id -u)" "$D/own-sound.sh" "$@"
fi
pipewire -c "$D/own-sound.conf" > "$XDG_RUNTIME_DIR/pipewire.log" 2>&1 &
sleep 0.4
mkdir -p "$XDG_RUNTIME_DIR/state"
XDG_STATE_HOME="$XDG_RUNTIME_DIR/state" WIREPLUMBER_CONFIG_DIR="$D/wireplumber:/usr/share/wireplumber" \
    wireplumber -c wireplumber.conf > "$XDG_RUNTIME_DIR/wireplumber.log" 2>&1 &
sleep 1.2
"$@"
