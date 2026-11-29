#!/bin/bash
# usage: tapxy.sh xmlfile label [count]  -- taps centre of exact content-desc label
f=$1; l=$2; n=${3:-1}
b=$(grep -o "content-desc=\"$l\"[^>]*bounds=\"[^\"]*\"" "$f" | head -1 | sed 's/.*bounds="//;s/"//' | tr '][,' '   ')
set -- $b
x=$((($1+$3)/2)); y=$((($2+$4)/2))
cmd=""; for i in $(seq 1 $n); do cmd="$cmd input tap $x $y;"; done
"$ADB_PATH" shell "$cmd"
