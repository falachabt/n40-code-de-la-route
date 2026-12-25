#!/bin/bash
# lots.sh dossier module… : joue des modules l'un après l'autre sur une version figée ; résultats dans /tmp/f_*
cd ~/jeu/essais; export PUB=$1; shift; for m in "$@"; do P=5 ./tous.sh $m > /tmp/f_$m 2>&1; done; echo fini > /tmp/f_fini
