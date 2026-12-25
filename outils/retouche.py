# retouche.py id 'texte trouvé dans la situation' 'remplacement' 'raison' : corrige le programme partagé et le note
import sys,re,json
i,a,b,why=sys.argv[1:]; p='/mnt/project-files/n40-conduite/programme.json'; P=json.load(open(p))
for m in P['modules']:
    for k,s in enumerate(m['situations']):
        if s['id']==i:
            t=json.dumps(s,ensure_ascii=False)
            if a not in t: sys.exit('ABSENT dans '+i)
            m['situations'][k]=json.loads(t.replace(a,b,1))
json.dump(P,open(p,'w'),ensure_ascii=False,indent=1)
open('/mnt/project-files/n40-conduite/A-DEMANDER.md','a').write(f'- `{i}` : `{a}` → `{b}`. {why}\n')
d='/root/jeu/site/public/programme.json'
for m in P['modules']:
    for q in m['situations']: q['pret']=True
json.dump(P,open(d,'w'),ensure_ascii=False); print('ok')
