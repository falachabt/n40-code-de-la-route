#!/bin/bash
# tous.sh prise [filtre] : joue chaque situation d'un module dans chaque façon, 4 à la fois
export R=$$; cd ~/jeu/essais; node -e "
const w={};global.window=w;eval(require('fs').readFileSync('plans.js','utf8'));for(const k in w.PL) if(k.startsWith('$1')) w.PL[k][0].forEach((f,i)=>console.log(k,i));" > /tmp/liste_$$
export PUB=${PUB:-/tmp/pub}; rm -f /tmp/r${R}_*; xargs -P ${P:-6} -L 1 bash -c 'timeout 170 node jeu.mjs 844,390 "essai(\"$0\",$1)" - > /tmp/r${R}_$0_$1 2>&1' < /tmp/liste_$$
for f in /tmp/r${R}_*; do python3 - $f <<'P'
import sys,json
t=open(sys.argv[1]).read(); L=t.strip().split('\n')
try: r=json.loads(L[-1])
except Exception: print('??',sys.argv[1],t[-600:]); sys.exit()
if isinstance(r,str): print('KO',sys.argv[1],r[:500]); sys.exit()
bad=not r.get('OK') or any('FAUTE' in x for x in r['log']) or len(L)>1
print('OK ' if r.get('OK') else 'NON',r['id'],r['facon'],r['etape'],r['t']+'s','' if not bad else '\n   '+'\n   '.join(r['log'][-12:]+['> '+str(r.get('titre'))+' | '+str(r.get('txt')),str({k:r.get(k) for k in('v','seg','av','rap','m','etat')}),'dits '+' / '.join(r['dits'][-5:])]+L[:-1][:4]))
P
done
