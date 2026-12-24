#!/bin/bash
# lot.sh "js1" "js2" ... : plusieurs essais en parallèle, sans image
i=0; for a in "$@"; do i=$((i+1)); (timeout 58 node jeu.mjs 844,390 "$a" - > /tmp/l$i 2>&1) & done; wait; for k in $(seq 1 $i); do cat /tmp/l$k; done
