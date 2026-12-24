// Quelle notion explique quelle question. Léger : chargé avec la correction. Le contenu, lui, n'arrive qu'à l'ouverture.
const LOTS = {
  p: () => import('./notions/priorites.js'),
  f: () => import('./notions/feux.js'),
  g: () => import('./notions/giratoires.js'),
  d: () => import('./notions/dangers.js'),
  i: () => import('./notions/interdits.js'),
  l: () => import('./notions/lieux.js'),
  c: () => import('./notions/conduite.js'),
  r: () => import('./notions/routes.js'),
  a: () => import('./notions/autrui.js'),
  k: () => import('./notions/conducteur.js'),
  v: () => import('./notions/voiture.js'),
  s: () => import('./notions/secours.js'),
  e: () => import('./notions/papiers.js')
};
// « lot.notion/exemple à montrer en premier » : questions, par leçon et identifiant.
const RANGS = `
p.droite L3.2jxpzc L3.147w5e5 L3.12ukmr3 L3.mziig3 L3.drbc5k
p.droite/gauche L3.hyjylo U5.1x70lqt
p.droite/velo L3.ir0c2x
p.droite/trot L3.7caol0
p.stop L3.1j6e338 L2.1e0i2x D3.19o08xg L3.g1pw04
p.cede L3.hjb6m0
p.cede/vide L3.59wmpe L2.ntxivn
p.prioritaire L3.1lsa88r L3.1mw8n0n L3.g4jlg0
p.gauche L3.dblanq L3.130h9hp L4.9jijyq
p.gauche/moto U3.1t118cc
p.adroite L3.149of3r L4.1lwkars L4.1dok8fx
p.sortie L3.1rfh69r
p.sortie/chemin L3.1dginon
p.tram L3.17f5qvy
p.pente L3.4qvkj0 R4.lknhfk
p.degager L3.ldgpfw L4.pys5n3
f.tricolore L4.1ijl90 L4.1mmuw8v C4.1n8n6dq
f.tricolore/pres L4.iscse6
f.panne L4.1nklxsi L4.kypiub L4.o0077w
f.fleche L4.zcvfzd
f.m12 L4.1a8jdzp
f.agent L4.1tud85d L1.1acielk
f.agent/passe L4.82towc
f.vertPieton L4.7k4azo U1.dvfct5
f.sas L4.1y1l7di L2.1roqxqd L2.1m9obqi
g.entrer L5.eup5or L5.1vqqj85 L5.1yrcg94
g.entrer/velo L5.o1slkp
g.entrer/place L5.ighhk3
g.sortir/droite L5.1hghni1
g.sortir/face L5.mpcmx3
g.sortir/gauche L5.lw4hvb
g.sortir/tour L5.1454v44 L5.l0263p
d.danger/formes L1.1i3o61s
d.danger L1.1c2vzwi
d.danger/ville L1.11r0gat
i.interdit/formes L1.kplcbj
i.interdit/duree L1.1romjus
i.obligation/formes L1.x9qrbi
l.info/formes L1.1ry564s
l.chantier L1.fjwroz L9.1toop3q L9.1tlqjzi
l.chantier/priorite L9.1e290kw
l.chantier/lignes L9.1i1es28
l.chantier/=AK22 L9.6lfsj
l.chantier/=AK30 L9.kuzfh2
l.chantier/=AK17 L9.1txvxxk L9.1pspott L9.xrx2js
l.chantier/=K10 L9.qaeq96
l.chantier/=KD22D L9.18kn5bt
l.chantier/=K5c L9.1gjb4aj
l.chantier/=AK32 L9.1ynn4vq
i.fin/=B31 L1.5w2xg8
i.fin L1.1g9brc3
l.zone L1.u4e37a
l.zone/ville L1.rzwotf
l.zone/=EB20 L1.s5ve59
c.directions L1.111ip5a
c.directions/numeros L1.1h8rl7s
c.ligne L2.1d99gsz
c.ligne/velo L2.3zh2vo
c.ligne/mienne L2.39j0bs
c.ligne/autre L2.12qmqmd
c.ligne/fleches L2.10bhxu8
c.traits L2.1dxccy5
c.traits/deux L2.1caqqeu
c.jaune L2.zvvz1a
c.jaune/trous L2.8707r L8.k47vlt
i.obligation/=B27a L2.1li0m5n
l.info/=C27 L2.193xrll
c.limites L6.1q8b7bo
c.limites/route L6.aisogk
c.limites/separee L6.1tn8f23
c.limites/autoroute L6.1omp3sn
c.limites/pluie L6.txby4e
c.limites/brouillard L6.15272el L6.1xka01x
c.limites/probatoire L6.e1vmip
c.limites/lent L6.1jjhutv R3.ktlkwd
l.zone/=B52 L6.1q6vgi1
c.distance L6.hf1ovn
c.distance/centtrente L6.8s75r6
c.distance/cinquante L6.esn6mo
c.distance/pluie L6.1ayqzpp
c.distance/caravane L6.1v97jo9
c.exces L6.998mk7
c.adapter L6.1t120l1
c.depasser L7.1gt1sf1
c.depasser/face L7.9doyjk
c.depasser/velo L7.1rbuczk
c.depasser/veloVille L7.j4bapc
c.depasser/cote L7.1mqj83p L7.14ct6hs
c.depasser/droite L7.1l1ngck
c.depasser/retour L7.9i2f3r U4.4k9btm
c.depasser/autoroute L7.ehs0lt
c.depasser/trois L7.e2tt2g
c.depasser/pieton L7.ydwgfw
c.onMeDepasse L7.xziom1
i.interdit/=B3 L7.jt2zwv L7.1neeb8o
i.interdit/=B3a L7.14t9r4u
c.croiser L7.1x78917
c.croiser/obstacle L7.1gqndz8
l.etroit/=B15 L7.xpeqq1
l.etroit/=C18 L7.1xgsr6d
i.statPanneau/arret L8.1e9fza2
i.statPanneau/=B6a1 L8.1fp9rf
i.statPanneau/=B6d L8.6d0b9k
c.gener L8.18rdeoj
c.gener/passage L8.oqpku5
c.gener/piste L8.1proh2o
c.gener/cote L8.1y5i65f
c.gener/double L8.a0cwg2
c.garer L8.1cg933o
c.garer/route L8.1bq17l3
c.garer/pente L8.sd9y2b
c.garer/duree L8.14si25b
c.garer/recharge L8.1c7vnxt
l.plaque/=M6h L8.1qagn6i
l.zone/=B6b3 L8.1iy2evc
r.sortir L2.1jly3pf
r.clignotant L4.1u6ik6f
k.alcool/seuils C1.10h9zgv C1.ru2qyw
k.alcool/sanctions C1.173n32k C1.1nubc54 C1.17gzza9
k.alcool C1.1qau3rn
k.alcool/temps C1.rnthd6 C1.1gkvhcq C1.goqbyb
k.alcool/effets C1.1n3sakl
k.alcool/ami C1.171rjhd
k.alcool/accompagne C1.jvvq30
k.drogue C2.br332u C2.dt21we C2.1fm8nfq
k.drogue/melange C2.85rhtn C2.7l8pu1
k.drogue/test C2.1f1ddtp C2.1n5dym8
k.drogue/effets C2.x73i9g
k.medicament C2.1jnmhwc C2.1go4pml C2.17su0sn
k.medicament/sirop C2.122qlyn
k.fatigue C3.12bzdqh
k.fatigue/signes C3.1y1yhk5 C3.1vm1byd
k.fatigue/heures C3.189qdui
k.fatigue/alcool C3.b31350
k.fatigue/vigilance C3.4wgcxb
k.telephone C3.rix09i C3.nw46xi
k.telephone/oreilles C3.16x5o0a C3.lsvrpq
k.telephone/message C3.l5e35b
k.telephone/gps C3.pjg192
k.telephone/ecran C3.gatz84
k.telephone/manger C3.1bo2seh
k.telephone/emotion C3.q4kk9a
a.courtoisie/colere C3.idxnfb
k.arret C4.16lzd0m C4.jeh2yt C4.k2igb3
k.arret/vitesses C4.ltck1b C4.op2173
k.arret/double C4.17xp9i5
k.arret/quoi C4.1p6ftyq C4.1e1fygv
k.regard/champ C4.19rqttv
k.regard C4.ee77ca
k.regard/mort C4.17cqh2
k.regard/vue C4.1sbv2jz C4.1vlwfau
r.virage/regard C4.18spy5w
r.pluie/debut R1.1yshuj7
r.pluie/feux R1.ueu62r R1.w8ktd8
r.pluie/aqua R1.1lecmm0 R1.1jy5mcq
r.pluie/risque R1.139bzop
r.pluie/inonde R1.1vhf4wt
r.pluie/freins R1.b85mgk
r.feux/brouillard R1.1lxalaq R1.1s4y6pg M3.zahe5h
r.brouillard/feux R1.5kugwl
r.brouillard R1.1dg2j42
r.neige R1.1dgnlc1
r.neige/gestes R1.1to4gsi
r.neige/ou R1.njiuep R1.tj1cpp
r.neige/vent R1.1shxf3o
r.nuit/portees R2.1t18p0e R2.k4c8hw
r.nuit R2.x3olee
r.nuit/face R2.17bnvlh
r.nuit/suivre R2.dsmmjo
r.nuit/ville R2.n3zcez
r.nuit/pieton R2.28qi5e R2.1f5b0tn
r.nuit/ebloui R2.15ftiai
r.nuit/pourquoi R2.13fsgnb
r.nuit/derriere R2.1hl7ty2
r.nuit/eteint R2.161qsq4
r.feux/jour R2.1v5t6qt
r.feux/charge R2.1j7ra1s
r.inserer R3.1673w9s
r.inserer/autre R3.1e0nbrv
r.sortir/rate R3.l880t7
r.sortir/vitesse R3.x5k6wp
r.panne/bande R3.i4sk7c
r.panne R3.167miax R3.ekg780
r.panne/corridor R3.pokkxs
r.autoroute R3.2dqvun
r.autoroute/bouchon R3.jcm8ru
r.autoroute/contresens R3.espyyl
r.autoroute/flux R3.tzen30
r.autoroute/radio R3.iz65y6
l.info/=C207 R3.qodvjz
l.service/=C64d R3.1ey0z6m
r.niveau R4.1ttnddw
r.niveau/bouchon R4.19sdn6e
r.niveau/bloque R4.7s5vrq
r.niveau/apres R4.1y3ge5c
d.danger/=A7 R4.dsc5ec
d.danger/=A8 R4.bafq5l
r.tunnel R4.aj7k92
r.tunnel/feu R4.29s4oz
l.info/=C111 R4.1ykkk88
d.danger/=A16 R4.uok6vw
i.obligation/=B26 R4.1fr4yy9
l.zone/=B58 R4.4i7non
l.chantier R4.daa3z3
d.danger/=A2b R4.b3jbad
r.virage R4.g1gyez
r.animaux R4.131ycs4
r.animaux/vaches R4.85lurx
r.animaux/cheval U4.kozfja
a.pieton U1.1jnpmkq
a.pieton/attend U1.2vd3zo
a.pieton/hors U1.32g5x3
a.pieton/aveugle U1.a571yk
a.pieton/telephone U1.1hsbzm3
a.pieton/cote U1.fjv0xi U1.14bn7qi
a.enfant U1.1iupyqx
a.enfant/ecole U1.1hc4vzf
a.enfant/monde U1.ecligb U1.1v1q5pb
a.bus/descendre U1.1e1rcbt U4.16yg9gr
a.bus U4.17gk516
a.bus/route U4.1he2on3
l.zone/=B54 U1.1wbg1n6
l.zone/=B52 U1.f8tfeh
l.info/=C24a1 U2.t2bqik
a.velo U2.1txiqt9
a.velo/groupe U2.k7xbtb
a.velo/bras U2.16l522s
a.velo/milieu U2.1bw7ogk
a.velo/portiere U2.10c6tn0 P2.17gyq7n
a.velo/droite U2.1t2ujm
a.velo/bande U2.jhle4h
a.velo/casque U2.oc4cju
a.velo/gilet U2.1swgqto
c.depasser/veloVille U2.janmft
a.trottinette U2.107nkzz U2.1vrelb9 U2.qt4wvj
a.trottinette/ou U2.1i8bojt
a.moto U3.1uhh61 U3.1vlv00x
a.moto/pluie U3.1fk14sz U3.my0wre
a.moto/files U3.13l7aat U3.awqtlc U3.1b3jrvc
a.moto/nuit U3.13rwic8
a.moto/equipement U3.3at6eo
a.moto/zigzag U3.1dp9i84
c.depasser/velo U3.pnnoru
a.camion U4.1yu3vuv
a.camion/zones U4.ef22cz U4.o7kkgn
a.camion/tourne U4.1on7ehn
a.camion/tracteur U4.1a01c1a U4.1had9d7
a.camion/benne U4.jsk988
a.camion/probatoire U4.1n3prro
r.pluie/camion U4.q0bsws
a.secours U5.1q26kvq U5.3e1g4s
a.secours/derriere U5.1uxj9eo
a.secours/rouge U5.i4n7pu
a.secours/qui U5.d6rrar U5.1facsro
a.klaxon U5.17rkz02
r.feux/appel U5.1j1ka94
a.courtoisie U5.1iyihkx
a.courtoisie/colle U5.2cbs0m
e.probatoire D1.nnvt5k
e.probatoire/trois D1.ehvbr2
e.probatoire/deux D1.7thusi
e.probatoire/disque D1.17fv964
e.probatoire/stage D1.10d0505
e.points/stage D1.rd8w6g
e.points/zero D1.vglauv
e.points/probatoire D1.r0a1n1
e.points D1.1xgein
e.points/solde D1.13ectby
e.points/six D3.1gm09bs
e.points/huit D3.1pp3xfv
e.permis D1.13dzow3
e.permis/code D1.ra7ixu
e.permis/accompagnee D1.10sqgkv
e.permis/accompagnateur D1.19of4dh
e.permis/vehicules D4.1ik5gdm
e.papiers D2.14dncw2 D2.1i1jzax D2.56cso3
e.papiers/oubli D2.gz806a
e.papiers/achat D2.1uoglab
e.papiers/adresse D2.57fyrd
e.assurance D2.vcstky
e.assurance/sans D2.4ie73k
e.constat D2.1fypuby
e.constat/envoyer D2.1hdiahz
e.constat/refus D2.78xd26
e.constat/garee D2.1lsf38p
e.sanctions/ligne D3.19khoyh
e.sanctions/distance D3.16gg6cr
e.sanctions/clignotant D3.5ny3nm
e.sanctions/vitesse D3.1xaze3j
e.sanctions/petit D3.1oq4aj5
c.exces D3.d5lmvb
e.sanctions/radar D3.1yc1su6
e.controle D3.1eoqert
e.controle/fuir D3.lturrm
e.technique D4.vt3n6i
e.technique/defauts D4.1e3txax D4.kio8ml
e.charger D4.9lsmeb
e.charger/signaler D4.1njae0b
e.charger/coffre D4.14uwa42 P1.147ehtn
e.charger/toit D4.xueqtd
e.remorque D4.uqsa5v
e.remorque/ptac D4.nxoer0
e.remorque/plaque D4.qzz3hh
s.accident A1.17vqfer
s.accident/proteger A1.nphid6 A1.1jnwc4a
s.accident/triangle A1.1311fn9
s.accident/passe A1.w9r4fh
s.accident/feu A1.epfqes
s.alerter A1.1wrho0y A1.1mml3ii A1.1tt3ja8
s.alerter/dire A1.h4iqos
s.alerter/devoir A1.1o75qn8
s.saigner A2.bo1rq9
s.saigner/garrot A2.azsuj5 A2.znjcx4
s.inconscient/verifier A2.liwgzj A2.q42clc
s.inconscient/cote A2.1d9seiy
s.inconscient/masser A2.18lyuq4 A2.1oa6ac5 A2.154gdq4
s.inconscient/choc A2.eqq3kj A2.1r5jluz
s.victime A2.gmt6pp
s.victime/boire A2.16owtum
s.victime/deplacer A2.1uv3qyg
s.victime/choc A2.husgco
v.tour P1.bxzvs4
v.tour/verifier P1.zjm9u2
v.installer P1.1ozewug P1.1ytenad
v.installer/tete P1.h5gn17 P1.za0ynh
v.installer/ordre P1.11v0bef
v.installer/retros P1.ft0cvj P1.s9vrsg
v.installer/volant P1.18euw63
v.installer/chaussures P1.1ujatsl
v.installer/commandes M3.3g8cz2
r.neige/givre P1.zwfh6
v.manoeuvre/cote P1.wwmmpi P2.1y6yw5v
v.manoeuvre P2.bbb0yu
v.manoeuvre/reculer P2.13a09db P2.o5jpwb
v.manoeuvre/creneau P2.cmymjw
v.manoeuvre/demitour P2.1o9cy80
v.manoeuvre/radar P2.1kgybxj
v.quitter P2.1t2cchq
v.quitter/chaud P2.1arcfkd
v.quitter/auto P2.1iuu3ae
v.quitter/enfant P2.17jgwfd
r.feux/garer P2.1nvds8v
v.voyants M1.1wn4lvo
v.voyants/huile M1.135qvy2
v.voyants/temp M1.u4tnnj
v.voyants/batterie M1.1sj54c9
v.voyants/frein M1.d2pthx
v.voyants/abs M1.o0c89l
v.voyants/moteur M1.j22x4n
v.voyants/pneu M1.ktlt0t
v.voyants/brouAR M1.13irt2j R1.3qo3ec
v.voyants/route M1.or5avv
v.voyants/croisement M1.18mz798 M3.1900hg7
v.voyants/ceinture M1.1hzx8cs
v.voyants/prechauffage M1.1wunsh3
v.voyants/airbag M1.1wz9zfy
v.voyants/esp M1.6qdjtd
v.voyants/clignotant M3.aqaq2l
v.voyants/carburant M3.dzdumz
v.pneus M2.hy589e M2.8a1mk7 M2.16c7cgd
v.pneus/pression M2.968wxe M2.j6fey8 M2.1mj3hr6
v.pneus/sous M2.vuybd E1.vuybd
v.capot M2.e83ogq
v.capot/frein M2.1odja2r
v.capot/refroid M2.1syp0bz
v.capot/amortisseurs M2.gst067
v.capot/tire M2.1594pkk
v.capot/descente M2.s4ig55
v.capot/cable M2.beqca7
v.capot/vidange E2.1j3wm5a
r.pluie/essuie M2.20tv5z
r.pluie/buee M3.5nae7k
r.feux/verifier M2.cma5p1 M3.17p1bw1
r.feux/position M3.116zv9s
r.feux/detresse M3.j3xxkr
r.feux/stop M3.15nmspi
v.ceinture S1.mhvmzz
v.ceinture/amende S1.iwgmw0 S1.1apex7x
v.ceinture/mettre S1.1eo9gv6
v.ceinture/airbag S1.1iafrb5
v.ceinture/choc S1.6jgum5
v.enfants S1.1fcyznx
v.enfants/avant S1.1gcuh2m S1.zypjw3
v.enfants/bebe S1.n61xzm S1.1ovfzef
v.gilet S1.1592h3k
v.gilet/ou S1.d8kdap
v.aides S2.v1owo9 S2.1r3ksfy
v.aides/esp S2.gf5l2t
v.aides/limiteur S2.1hv7wde
v.aides/regulateur S2.w0xe5
v.aides/adaptatif S2.clcdwj S2.8508rp
v.aides/urgence S2.1h03d43
v.aides/ligne S2.oncuje
v.aides/ecall S2.56bhlb
v.aides/responsable S2.m3zmv5
v.aides/auto S2.1856y02
v.aides/angle S2.6ma6a1
v.eco/gestes E1.o2a7pk E1.kh4svn E1.j1neh E1.dtjal4
v.eco E1.1pr2023
v.eco/arret E1.1dd3ier
v.eco/vitesse E1.1f45yhd
v.eco/coffre E1.3jdzrh
v.eco/clim E1.1by6vm3 E1.yu9pzu
v.eco/electrique E1.1hc3dpt
v.eco/court E1.1vpaacd
v.air E2.1n0fxz3
v.air/coller E2.1u3nh16
l.zone/=B56 E2.1kfzjs
v.air/pic E2.sket0e E2.mpdoa1
v.air/covoiturage E2.7bb6zb E2.192xspr
v.air/megot E2.b3jvwc
v.air/silence E2.1r2lvym
l.info/=C1a E2.13ss7ic
c.gener/bus L2.780pqx
g.entrer/deux L5.2uoah2
k.alcool/poids C1.1hitvq
k.alcool/maison C1.10cw8ym
k.alcool/jeune C1.1e985gu
k.alcool/ethylotest C1.17obl33
k.alcool/antidemarrage C1.1azo9sg
k.alcool/energie C1.1rh2xz0
e.assurance/alcool C1.19ixwj8
k.drogue/gaz C2.1136qna
k.medicament/orange C2.drwguz
k.medicament/alcool C2.1gtloyw
k.medicament/rouge C2.1m4asdo
k.fatigue/causes C3.19x9m8w
k.fatigue/cafe C3.2q5y0c
k.telephone/retenu C3.16y4e6v
k.fatigue/trois C3.futgdx
k.telephone/enfant C3.1e3lpcj
k.telephone/montre C3.1ie31of
a.pieton/zone C4.1mkfvvt
k.regard/indices C4.i1261c
k.regard/soleilDos C4.1kyofmz
k.regard/soleil C4.vb45c7
k.regard/lunettes C4.ublljv
k.arret/fatigue C4.10zpk1k
k.arret/pluie C4.1jcacrt
r.neige/glisse R1.x52md
r.neige/chaines R1.1f19iwi
r.nuit/borgne R2.3jk44u
r.nuit/lueur R2.hmm66j
r.autoroute/croix R3.ak5pc
r.inserer/bout R3.hho4sx
r.autoroute/aire R3.ssmxva
r.tunnel/bouchon R4.1f7if2h
r.tunnel/panne R4.ghu5f5
p.pente/camion R4.sldiiw
r.niveau/train R4.18ye8jx
r.tunnel/sortie R4.1m7ac0k
a.pieton/tourner U1.1xbw7wm
a.pieton/rollers U1.16d33r8
a.pieton/fauteuil U1.1bbxw2q
a.bus/court U1.1oz3scq
a.pieton/travaux U1.1ik8ld0
a.velo/queue U2.1b8seir
a.velo/piste U2.1bj59il
a.trottinette/ecouteurs U2.1h9itgp
a.velo/electrique U2.15g3wf8
a.velo/remorque U2.hm7bya
a.velo/vent U2.eo09yr
l.info/=C24c U2.gj338d
a.moto/virage U3.l8by5v
a.moto/freine U3.1qhookh
a.moto/cinquante U3.11bwqxx
a.moto/bouchon U3.b8p5yd
a.camion/champ U4.13p3lxj
p.tram/derriere U4.1qkhwbn
a.camion/convoi U4.snfgun
r.neige/engin U4.1g2pp8q
a.camion/recule U4.svs0kq
p.gauche/phares U5.18que0b
a.courtoisie/laisse U5.i5djmk
a.secours/face U5.mzl6s4
a.secours/anneau U5.y04gl7
e.permis/suspendu D1.abv55d D3.qzdts4
e.sanctions/prete D2.n747tn
e.constat/appli D2.v0cduy
e.charger/velos D4.1qtd5wv
e.remorque/poids D4.g8r8ry
s.alerter/raccrocher A1.1djs5te
s.alerter/ou A1.1bmwulx
s.accident/glissiere A1.qr6ynz
s.saigner/objet A2.17sqxle
s.victime/brulure A2.k128nf
s.victime/cou A2.btb237
s.saigner/sansGants A2.vljff1
v.tour/complet P1.ercw70
v.tour/flaque P1.1b9k68d
v.tour/eau P1.n56qly
v.tour/boue P1.1xyvt7j
r.neige/toit P1.ylejqy
v.installer/dossier P1.rfw3b5
v.installer/airbag P1.15haggz
v.installer/nouvelle P1.1r93vip
v.tour/tapis P1.2cmk8m
v.tour/vitre P1.1looajv
e.charger/fixer P1.1pucli5
e.charger/lunette P1.nynw6x
v.ceinture/chien P2.1qzr261
v.manoeuvre/cachee P2.19mh7xo
v.manoeuvre/arriere P2.m1t0ma
v.manoeuvre/embrayage P2.1m3eey7
v.manoeuvre/automatique P2.waqjsl
v.quitter/pente P2.1bsktdg
a.velo/passager P2.9qhd3f
v.quitter/signal P2.yzdr6c
v.manoeuvre/troisfois P2.icawu9
v.voyants/contact M1.1t3s8e6
v.pneus/bosse M2.w01vby
v.pneus/etiquette M2.1u1b8xk
v.pneus/charge M2.1q9kft9
v.pneus/bords M2.1cu8cgl
v.pneus/galette M2.w2vtql
v.pneus/eclate M2.1k3pm2u
v.pneus/deux M2.18jrmg
v.capot/trop M2.11b6ik8
v.capot/laveglace M2.vq4j6c
v.capot/erreur M2.1cz9tbm
v.capot/carburants M2.1c3l0n4
r.tunnel/jour M3.1u2mz2s
r.feux/stopGrille M3.1sore8g
v.ceinture/manteau S1.nbzkrr
v.ceinture/enceinte S1.1igywt2
v.ceinture/car S1.1ao5x75
v.enfants/accident S1.ecysdd
v.aides/alerte S2.1803ojk
v.aides/seule S2.126gt0k
v.aides/regulPluie S2.1f7nw45
v.eco/froid E1.lzmeqb
v.eco/autonomie E1.1afcrpf
v.eco/filtre E1.18x23f6
v.air/bruit E2.13vc0vq
v.air/autopartage E2.1sbgoum
v.air/recycler E2.uee30n
v.air/seul E2.49qbr2
v.air/occasion E2.1gj696z`;
const PANNEAUX = `
i.interdit B0 B1 B2a B2b B2c B3 B3a B4 B5a B5b B5c B7a B7b B8 B9a B9b B9c B9d B9e B9f B9g B9h B9i B10a B11 B12 B13 B13a B14 B16 B17 B18a B18b B18c
i.statPanneau B6a1 B6a2 B6a3 B6d
i.obligation B21-1 B21-2 B21a1 B21a2 B21b B21c1 B21c2 B21d1 B21d2 B21e B22a B22b B22c B25 B26 B27a B27b
i.fin B31 B33 B34 B35 B40 B41 B42 B43 B44 B45 C108 C112 C114 C208
l.zone EB10 EB20 B30 B51 B52 B53 B54 B55 B56 B57 B58 B59 B6b1 B6b3 B6b4 B50a
l.info C1a C1b C1c C4a C4b C5 C6 C8 C12 C13a C13b C13c C13d C20a C20c C24a1 C24c C26a C27 C28 C107 C111 C113 C115 C207
l.service C62 C64a C64b C64d CE1 CE2a CE14 CE15e CE15h CE17 CE23 SR3a SR3d
l.etroit B15 C18
l.chantier AK5 AK3 AK4 AK2 AK14 AK17 AK22 AK30 AK31 AK32 KC1 KC1b KD42 KD22D KD62 KD69 KM1 KM2 KM9 K5a K5c K8 K2 K1 K10
l.plaque M1 M2 M3b M4d1 M4f M4g M5 M6a M6c M6h M7 M8a M8b M8c M9v M11b
d.danger A1a A1b A1c A1d A2a A2b A3 A3a A3b A4 A6 A7 A8 A9b A13a A13b A14 A15a1 A15b A15c A16 A17 A18 A19 A20 A21 A23 A24
p.droite AB1
p.stop AB4 AB5
p.cede AB3a AB3b
p.prioritaire AB2 AB6 AB7
g.entrer AB25
f.m12 M12a M12b`;
const lire = (t, avant = '') => Object.fromEntries(t.trim().split('\n').flatMap(l => { const [n, ...q] = l.split(' '); return q.map(x => [avant + x, n]); }));
const CARTE = { ...lire(RANGS), ...lire(PANNEAUX, 'P') };
const regime = q => q.v.fx ? (q.v.mvS === 'G' || q.v.v.some(v => v[2] === 'N' && v[3] === 'G') ? 'p.gauche' : 'f.tricolore') : ({ AB4: 'p.stop', AB3a: 'p.cede', AB2: 'p.prioritaire' })[q.v.sg?.find(s => s[1] === 'S')?.[0]] ?? 'p.droite';   // carrefours calculés
export function notionDe(q) {
  const c = CARTE[q.id] ?? (q.gen ? regime(q) : ''), [n, film] = c.split('/'); return n ? { n, film } : null;
}
export const charger = n => { const [l, k] = n.split('.'); return LOTS[l]().then(m => { const N = m.default[k]; if (!N) throw new Error(n); return N; }); };
export { CARTE };
