#!/bin/sh
# jobs.txt의 작업을 아직 안 받은 것만 받는다(41장)
while read k j rest; do
  [ -z "$k" ] && continue
  n=$(ls c_$k 2>/dev/null | grep -c png)
  if [ "$n" != "41" ]; then
    rm -rf c_$k
    sh /d/work/ohmulgeori-sangdan/tools/saved/anim73/fetch.sh $j c_$k 41 &
  fi
done < jobs.txt
wait
