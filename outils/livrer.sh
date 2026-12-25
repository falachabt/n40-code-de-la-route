#!/bin/bash
# livrer.sh "message" : recopie dans le dépôt, vérifie, envoie sur la branche jeu
set -e; cp /mnt/project-files/n40-conduite/programme.json ~/jeu/site/public/programme.json; D=~/depot/jeu; cd $D; git checkout -q jeu; git pull -q origin jeu
cp ~/jeu/site/src/*.js src/; cp ~/jeu/site/public/jeu.js ~/jeu/site/public/programme.json public/; cp ~/jeu/site/public/m/* public/m/; cp ~/jeu/site/public/monde/* public/monde/ 2>/dev/null || true; cp ~/jeu/essais/*.{js,mjs,sh} essais/ 2>/dev/null || true; mkdir -p outils; cp ~/jeu/outils/{pret.py,livrer.sh} outils/ 2>/dev/null || true
if grep -rniE "api[_-]?key|secret|token|password|@gmail|elearnprepa" src essais outils --include=*.{js,mjs,sh,py} | grep -v livrer.sh | head -3 | grep .; then echo "À VÉRIFIER"; exit 1; fi
git add -A; git status --short | head -40; git commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; git push -q -u origin jeu; git rev-parse HEAD
