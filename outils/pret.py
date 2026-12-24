# pret.py ids... : passe "pret" à true dans le programme partagé, puis le copie dans le jeu
import re,sys,json,shutil
p='/mnt/project-files/n40-conduite/programme.json'; s=open(p).read(); n=0
for i in sys.argv[1:]:
    m=re.search(r'"id"\s*:\s*"'+re.escape(i)+'"',s)
    if not m: print('absent',i); continue
    k=re.compile(r'("pret"\s*:\s*)false').search(s,m.end()); nx=re.compile(r'"id"\s*:\s*"[a-z-]+\.').search(s,m.end())
    if k and (not nx or k.start()<nx.start()): s=s[:k.start()]+k.group(1)+'true'+s[k.end():]; n+=1
json.loads(s); open(p,'w').write(s); shutil.copy(p,'/root/jeu/site/public/programme.json'); print(n,'prêtes de plus,',sum(q['pret'] for m in json.loads(s)['modules'] for q in m['situations']),'au total')
