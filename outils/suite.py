# suite.py essai | suite.py avancer id… : essaie, ou fait passer dans le programme, des situations de suite.json
import sys,json
D='/mnt/project-files/n40-conduite/'; P=json.load(open(D+'programme.json')); Q=json.load(open(D+'suite.json'))
def liste(q): return q['situations'] if 'situations' in q else None
RET={ # ce que la vraie carte change, ou un départ mal placé
 'pannes.voie-detresse':lambda s:s['depart'].update(lieu='detresse'),
 'autoroute.pause':lambda s:s['depart'].update(lieu='aire'),
 'manoeuvres.epi':lambda s:s['etapes'][0]['attendre'].update(cligno='G'),
 'route.train-bouchon':lambda s:(s['evenements'][0].update(faire={'voiture':{'voie':'M0+','s':272,'fait':'bouchon'}}),s.update(reussite={'pres':['M0+',251],'arret':5})),
 'manoeuvres.recul-pieton':lambda s:s['trafic'].update(voitures=0),
 'route.tunnel':lambda s:(s['evenements'][0].update(quand={'avance':130}),s.update(reussite={'avance':300})),
 'meteo.sous-virage':lambda s:s['ambiance'].update(meteo='sec'),
 'route.train-bloque':lambda s:s['depart'].update(lieu={'voie':'M0+','s':261}),
}
W=set('manoeuvres.recul-pieton manoeuvres.epi route.train route.train-bouchon route.train-bloque route.tunnel route.tunnel-feu route.lacets autoroute.pause autoroute.corridor meteo.inondee meteo.aquaplanage meteo.verglas meteo.sous-virage conducteur.ami-bu conducteur.medicament pannes.bau pannes.feu pannes.voie-detresse accident.accrochage accident.alerter accident.secourir accident.temoin-autoroute autonomie.long-trajet'.split())
src=[(m,s) for m in Q['modules'] for s in m['situations']] if 'modules' in Q else [(None,s) for s in Q['situations']]
def poser(s):
    s=json.loads(json.dumps(s)); s.pop('attend',None); RET.get(s['id'],lambda s:0)(s); return s
M={m['id']:m for m in P['modules']}
if sys.argv[1]=='essai':
    for _,s in src:
        if s['id'] in W: M[s['id'].split('.')[0]]['situations'].append(poser(s))
    for m in P['modules']:
        for s in m['situations']: s['pret']=True
    json.dump(P,open('/root/jeu/site/public/programme.json','w'),ensure_ascii=False); print(sum(len(m['situations']) for m in P['modules']))
else:
    ids=sys.argv[2:]; n=0
    for m,s in src:
        if s['id'] in ids:
            q=poser(s); q['pret']=True; M[q['id'].split('.')[0]]['situations'].append(q); n+=1
    if 'modules' in Q:
        for m in Q['modules']: m['situations']=[s for s in m['situations'] if s['id'] not in ids]
    else: Q['situations']=[s for s in Q['situations'] if s['id'] not in ids]
    json.dump(P,open(D+'programme.json','w'),ensure_ascii=False,indent=1); json.dump(Q,open(D+'suite.json','w'),ensure_ascii=False,indent=1); print(n,'avancées')
