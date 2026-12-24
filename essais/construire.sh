#!/bin/bash
cd /root/jeu/essais; npx esbuild ../src/page.js --bundle --format=esm --minify --target=es2022 --outfile=../public/jeu.js --log-level=warning && ls -la ../public/jeu.js | awk '{print $5}'
