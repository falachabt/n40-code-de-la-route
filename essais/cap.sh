#!/bin/bash
# cap.sh sortie "vue" ... : une image par vue, en parallèle par deux
cd /root/jeu/essais; npx esbuild /root/jeu/site/src/essai.js --bundle --format=esm --outfile=/root/jeu/site/public/essai.js --log-level=warning || exit 1
node vue.mjs essai.html ${DIM:-900,506} "$@"
