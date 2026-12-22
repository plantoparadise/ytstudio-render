#!/bin/bash
# Install system packages on GitHub with a time limit and retries: its mirror sometimes stalls.  bash tools/apt.sh ffmpeg [more]
# A retry continues the partial downloads of the one before. 3 x 5 min at most.
O="-o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 -o Acquire::Retries=3"
for i in 1 2 3; do
  sudo timeout -k 10 90 apt-get $O update -qq || true
  sudo timeout -k 10 210 apt-get $O install -y -qq "$@" > /dev/null && exit 0
  echo "apt try $i failed or took too long"
  sudo timeout -k 10 60 dpkg --configure -a || true
done
command -v ffmpeg && command -v ffprobe  # still missing = stop here with a clear error
