#!/bin/bash
for p in \
  /dashboard/overview \
  /dashboard/detail \
  /dashboard/console/channel \
  /dashboard/console/user \
  /dashboard/console/setting \
  /dashboard/user; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "https://www.spartdata.com${p}")
  echo "$code $p"
done
