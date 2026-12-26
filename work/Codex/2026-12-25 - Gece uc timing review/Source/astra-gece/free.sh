#!/bin/bash
set -eu
cd /home/dxb/Videos/dxb-motion/astra-gece
while true; do
  read -r temp mem load < <(nvidia-smi --query-gpu=temperature.gpu,memory.free,utilization.gpu --format=csv,noheader,nounits|tr -d ',')
  if ! ps -C blender,audiocpp_server -o pid,etime,comm && (( temp < 67 && mem > 11300 && load < 43 )); then
      nvidia-smi --query-gpu=temperature.gpu,memory.free,utilization.gpu --format=csv
      break
  fi
  sleep 6
done
exec "$@"
