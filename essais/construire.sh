#!/bin/bash
cd /root/jeu/essais; npx esbuild ../site/src/page.js --bundle --format=esm --minify --target=es2022 --outfile=../site/public/jeu.js --log-level=warning && ls -la ../site/public/jeu.js | awk '{print $5}'
