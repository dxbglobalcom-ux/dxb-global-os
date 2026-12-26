#!/bin/bash
set -eu
cd /home/dxb/Videos/dxb-motion/astra-c2-en/phone
while true; do
  read -r temp mem load < <(nvidia-smi --query-gpu=temperature.gpu,memory.free,utilization.gpu --format=csv,noheader,nounits|tr -d ',')
  if ! ps -C blender,audiocpp_server -o pid,etime,comm && (( temp < 67 && mem > 8400 && load < 32 )); then
      nvidia-smi --query-gpu=temperature.gpu,memory.free,utilization.gpu --format=csv
      break
  fi
  sleep 6
done
exec "$@"
