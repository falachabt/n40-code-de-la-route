# Plan du monde du jeu : rues, voies, carrefours, bâtiments. Repère Blender (x est, y nord). Écrit plan.json, lu par la cuisson et par le jeu.
import numpy as np, json, sys, math, random
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
V = 3.5; PK = 2.2; TR = 4.0; R0 = 4.5
def arrondi(pts, r):
    """Ligne brisée : chaque angle devient un arc. r : rayon par point intérieur."""
    P = [np.array(pts[0], float)]; 
    for i in range(1, len(pts) - 1):
        a, b, c = [np.array(pts[k], float) for k in (i - 1, i, i + 1)]; u, w = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b); th = math.acos(np.clip(u @ w, -1, 1)); d = r / math.tan(th / 2); p, q = b + u * d, b + w * d; bis = (u + w) / np.linalg.norm(u + w); o = b + bis * (r / math.sin(th / 2)); a0, a1 = [math.atan2(*(k - o)[::-1]) for k in (p, q)]; da = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi; n = max(6, int(abs(da) * r / 1.5)); P += [o + r * np.array([math.cos(a0 + da * t), math.sin(a0 + da * t)]) for t in np.linspace(0, 1, n + 1)]
    P.append(np.array(pts[-1], float)); return np.array(P)
def cat(ps, n=14):
    p = np.array(ps, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); R = []
    for i in range(1, len(q) - 2):
        for t in np.arange(n) / n: a, b, c, d = q[i - 1:i + 3]; R.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    R.append(p[-1]); return np.array(R)
def bez(a, b, c, d, n=40): t = np.linspace(0, 1, n + 1)[:, None]; a, b, c, d = [np.array(k, float) for k in (a, b, c, d)]; return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
def normales(P):
    d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; return np.stack([d[:, 1], -d[:, 0]], 1)      # à droite du sens
def decale(P, l): return P + normales(P) * (np.asarray(l)[..., None] if np.ndim(l) else l)
def bande(P, l0, l1): return Polygon(np.vstack([decale(P, l0), decale(P, l1)[::-1]])).buffer(0)
def coupe(P, s0, s1):
    L = LineString(P); s1 = L.length + s1 if s1 < 0 else s1; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; k = (d > s0 + .01) & (d < s1 - .01); f = lambda s: np.array(L.interpolate(s).coords[0]); return np.vstack([f(s0), P[k], f(s1)])
def pas(P, e=2.):
    L = LineString(P); n = max(2, int(math.ceil(L.length / e)) + 1); return np.array([L.interpolate(s).coords[0] for s in np.linspace(0, L.length, n)])
def longueur(P): return float(np.linalg.norm(np.diff(P, axis=0), axis=1).sum())

N = dict(T01=(-165, 0), X11=(-55, 0), F0=(0, 0), X21=(55, 0), G1=(165, 0), T12=(-55, 115), F1=(0, 115), T22=(55, 115), T10=(-55, -115), T20=(55, -115), G2=(440, 0))
GIR = dict(G1=1, G2=1); RG = 14.; RI = 7.6; RA = 10.7
# a, b, points, sens, vitesse, stationnement (gauche, droite), nom
E_ = [('W1', 'T01', 'T12', arrondi([(-165, 0), (-165, 115), (-55, 115)], 35), 2, 50, (0, 0), 'rue du Château'), ('W0', 'T01', 'T10', arrondi([(-165, 0), (-165, -115), (-55, -115)], 30), 2, 50, (0, 0), 'rue des Tanneurs'),
  ('N1', 'T12', 'F1', [(-55, 115), (0, 115)], 2, 50, (0, 0), 'rue du Nord'), ('N2', 'F1', 'T22', [(0, 115), (55, 115)], 2, 50, (0, 0), 'rue du Nord'), ('N3', 'T22', 'G1', arrondi([(55, 115), (165, 115), (165, 0)], 25), 2, 50, (0, 0), 'rue des Jardins'),
  ('S1', 'T10', 'T20', [(-55, -115), (55, -115)], 2, 30, (0, 0), 'rue de l’École'), ('S2', 'T20', 'G1', arrondi([(55, -115), (165, -115), (165, 0)], 25), 2, 50, (0, 0), 'rue du Moulin'),
  ('C1N', 'X11', 'T12', [(-55, 0), (-55, 115)], 2, 50, (1, 0), 'rue du Pont'), ('C1S', 'T10', 'X11', [(-55, -115), (-55, 0)], 2, 50, (0, 0), 'rue du Parc'), ('C2N', 'X21', 'T22', [(55, 0), (55, 115)], 2, 50, (0, 0), 'rue des Halles'), ('C2S', 'T20', 'X21', [(55, -115), (55, 0)], 2, 30, (0, 0), 'rue de l’École'),
  ('A0', 'T01', 'X11', [(-165, 0), (-55, 0)], 2, 50, (1, 1), 'avenue de la Gare'), ('A1', 'X11', 'F0', [(-55, 0), (0, 0)], 2, 50, (0, 0), 'avenue de la Gare'), ('A2', 'F0', 'X21', [(0, 0), (55, 0)], 2, 50, (0, 0), 'avenue de la Gare'), ('A3', 'X21', 'G1', [(55, 0), (165, 0)], 2, 50, (1, 1), 'avenue de la Gare'),
  ('F', 'F1', 'F0', [(0, 115), (0, 0)], 1, 50, (0, 0), 'rue du Four'), ('K', 'G1', 'G2', cat([(165, 0), (225, 0), (290, 16), (350, 12), (400, 0), (440, 0)]), 2, 80, (0, 0), 'route de l’Autoroute')]
ED = {e[0]: dict(id=e[0], a=e[1], b=e[2], P=np.array(e[3], float), sens=e[4], v=e[5], park=e[6], nom=e[7]) for e in E_}
REG = dict(X11='feu', X21='stop', T01='cede', F0='cede', T10='droite', T20='droite', T12='droite', T22='stop', F1='droite', G1='gir', G2='gir')
# bras qui cèdent (les autres sont prioritaires)
CEDE = dict(X21=('C2N', 'C2S'), T01=('A0',), F0=('F',), T22=('C2N',))
def bras(n):
    r = []
    for e in ED.values():
        for bout, k in (('a', e['a']), ('b', e['b'])):
            if k == n: P = e['P'] if bout == 'a' else e['P'][::-1]; r.append(dict(e=e['id'], bout=bout, P=P, ang=math.atan2(*(P[1] - P[0])[::-1])))
    return r
SANSPP = {('F0', 'A1'), ('F1', 'N1'), ('G2', 'K'), ('G1', 'K'), ('F1', 'F')}
def dstop(n, e): return (24. if n in GIR and e == 'K' else 21.5) if n in GIR else (13. if (n, e) not in SANSPP else 8.8)
# ---- voies : du trait d'arrivée au trait suivant
VOIES = []; LIENS = []; PP = []; LIGNES = []
def voie(e, sens):
    P = e['P'] if sens > 0 else e['P'][::-1]; a, b = (e['a'], e['b']) if sens > 0 else (e['b'], e['a']); s0 = dstop(a, e['id']); s1 = dstop(b, e['id']); 
    if a in GIR: s0 = max(s0 - 2, 19.5)
    Q = pas(decale(coupe(P, s0, -s1), 0 if e['sens'] == 1 else V / 2), 2.); return dict(id=e['id'] + ('+' if sens > 0 else '-'), e=e['id'], sens=sens, de=a, vers=b, v=e['v'], P=Q)
for e in ED.values():
    VOIES.append(voie(e, 1))
    if e['sens'] == 2: VOIES.append(voie(e, -1))
VI = {v['id']: v for v in VOIES}
def mouvement(a0, a1):
    d = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi; return 'T' if abs(d) < .8 else 'U' if abs(d) > 2.6 else 'G' if d > 0 else 'D'
for n, c in N.items():
    for i in [v for v in VOIES if v['vers'] == n]:
        for o in [v for v in VOIES if v['de'] == n]:
            if o['e'] == i['e'] and n != 'G2': continue
            p, q = i['P'][-1], o['P'][0]; di = i['P'][-1] - i['P'][-2]; do = o['P'][1] - o['P'][0]; di /= np.linalg.norm(di); do /= np.linalg.norm(do); mv = mouvement(math.atan2(*di[::-1]), math.atan2(*do[::-1])); s_e = None
            if n in GIR:
                c_ = np.array(c, float); ai, ao = math.atan2(*(p - c_)[::-1]), math.atan2(*(q - c_)[::-1]); ec = min(.72, ((ao - ai) % (2 * math.pi) or 2 * math.pi) * .45); a0 = ai + ec; a1 = ao - ec; 
                while a1 < a0 - 1e-6: a1 += 2 * math.pi
                an = np.linspace(a0, a1, max(2, int((a1 - a0) * RA / 1.2) + 1)); arc = c_ + RA * np.stack([np.cos(an), np.sin(an)], 1); t = lambda a: np.array([-math.sin(a), math.cos(a)])
                A = bez(p, p + di * 6, arc[0] - t(a0) * 5, arc[0], 12); B = bez(arc[-1], arc[-1] + t(a1) * 5, q - do * 6, q, 12); C = np.vstack([A[:-1], arc, B[1:]]); s_e = longueur(A) * .45
            elif mv == 'T': C = np.vstack([p, q])
            else:
                k = 8.0; c_ = np.array(c, float); A = p + di * max(0, (c_ - p) @ di - k); B = q - do * max(0, (q - c_) @ do - k); h = np.linalg.norm(B - A) * (.40 if mv == 'D' else .42); C = np.vstack([p, bez(A, A + di * h, B - do * h, B, 14), q])
            LIENS.append(dict(n=n, de=i['id'], vers=o['id'], mv=mv, P=pas(C, 1.), se=s_e))
# conflits entre trajets d'un même carrefour : premier point commun de chacun
CONF = []
for x in range(len(LIENS)):
    for y in range(x + 1, len(LIENS)):
        a, b = LIENS[x], LIENS[y]
        if a['n'] != b['n'] or a['de'] == b['de']: continue
        D = np.linalg.norm(a['P'][:, None] - b['P'][None], axis=2); m = D < 2.1
        if m.any(): ia, ib = np.flatnonzero(m.any(1)), np.flatnonzero(m.any(0)); CONF.append([x, y, int(ia[0]), int(ia[-1]), int(ib[0]), int(ib[-1])])
# ---- autoroute : anneau, sens des aiguilles d'une montre côté intérieur
AR = dict(R=640., vd=632.25, vg=635.75, bau=629., acc=(-22., -44.), dec=(46., 24.), od=647.75, og=644.25)
pol = lambda r, a: np.array([r * math.cos(math.radians(a)), r * math.sin(math.radians(a))]); tg = lambda a: np.array([math.sin(math.radians(a)), -math.cos(math.radians(a))]); RV = 628.75
g2 = np.array(N['G2'], float); ob = lambda a, s: (lambda v: v / np.linalg.norm(v))(tg(a) + s * .13 * pol(1, a)); BR_E = bez(g2 + (1.8, -14.5), g2 + (1.8, -120), pol(RV, -22) - ob(-22, 1) * 130, pol(RV, -22), 80); BR_S = bez(pol(RV, 24), pol(RV, 24) + ob(24, -1) * 130, g2 + (-1.8, 120), g2 + (-1.8, 14.5), 80)
AR['entree'] = BR_E; AR['sortie'] = BR_S
# ---- surfaces
def ligne_e(e): return e['P']
ROUTE = [bande(e['P'], -V, V) if e['sens'] == 2 else bande(e['P'], -2.1, 2.1) for e in ED.values()] + [Point(N[g]).buffer(RG, 48) for g in GIR]
PARK = []
for e in ED.values():
    L = longueur(e['P'])
    for s, on in zip((-1, 1), e['park']):
        if on: Q = coupe(e['P'], 19 if e['a'] not in GIR else 27, -(19 if e['b'] not in GIR else 27)); PARK.append(bande(Q, s * V, s * (V + PK)))
Rv = unary_union(ROUTE).buffer(R0, 12).buffer(-R0, 12); PKU = unary_union(PARK); Rv = unary_union([Rv, PKU.buffer(.01)]).buffer(.3).buffer(-.3); RAMPES = unary_union([bande(BR_E, -2.6, 2.6), bande(BR_S, -2.6, 2.6)]); 
ILOT_G = {g: Point(N[g]).buffer(RI, 40) for g in GIR}; SEP = []
def fac(e, s): return V + (PK if e['park'][s] else 0) + TR if e['sens'] == 2 else 2.1 + 2.6
URB = unary_union([bande(e['P'], -fac(e, 0), fac(e, 1)) for e in ED.values() if e['id'] != 'K'] + [Point(N['G1']).buffer(RG + TR, 48), bande(coupe(ED['K']['P'], 0, 40), -V - 2.6, V + 2.6)]).buffer(1.2).buffer(-1.2)
TROT = URB.difference(Rv); TROT = unary_union([p for p in getattr(TROT, 'geoms', [TROT]) if p.area > 2])
CADRE = box(-260, -210, 200, 210); ILOTS = [p for p in CADRE.difference(unary_union([URB, Rv])).geoms if p.area > 200]
K_ = ED['K']['P']; RCAMP = unary_union([bande(coupe(K_, 30, -10), -V - .3, V + .3), Point(N['G2']).buffer(RG, 48), RAMPES]).buffer(4).buffer(-4)
Rv = Rv.difference(box(196, -60, 700, 60)); RCAMP = RCAMP.difference(Rv.buffer(0))
anneau = lambda r0, r1, a0=0, a1=360, n=None: Polygon(np.vstack([np.array([pol(r1, a) for a in np.linspace(a0, a1, n or max(8, int(abs(a1 - a0) * 2)))]), np.array([pol(r0, a) for a in np.linspace(a1, a0, n or max(8, int(abs(a1 - a0) * 2)))])])).buffer(0)
CH_I = anneau(627.5, 638.0); CH_E = anneau(642.0, 652.5)
ACC = unary_union([anneau(627.0, 630.5, -44, -20), Polygon([*[pol(630.6, a) for a in np.linspace(-44, -49, 12)], *[pol(630.6 - 3.5 * (a + 49) / 5, a) for a in np.linspace(-49, -44, 12)]]).buffer(0), anneau(627.0, 630.5, 23, 46), Polygon([*[pol(630.6, a) for a in np.linspace(46, 51, 12)], *[pol(630.6 - 3.5 * (51 - a) / 5, a) for a in np.linspace(51, 46, 12)]]).buffer(0)])
CH_I = unary_union([CH_I, ACC.buffer(.02), anneau(624.6, 627.6, -46, -24), anneau(624.6, 627.6, 26, 48)]); CH_I = unary_union([CH_I, RAMPES]).buffer(3).buffer(-3)
RCAMP = RCAMP.difference(CH_I)
# ---- marquage : quadrilatères [4 points], sorte 0 blanc, 1 jaune
MAR = []; q4 = lambda a, b, l, k=0: (lambda d, n: MAR.append(([(a + n * l / 2).tolist(), (b + n * l / 2).tolist(), (b - n * l / 2).tolist(), (a - n * l / 2).tolist()], k)))(None, np.array([-(b - a)[1], (b - a)[0]]) / (np.linalg.norm(b - a) + 1e-9))
def trait(P, l=.12, plein=None, vide=0, k=0, seg=2.):
    L = LineString(P); T_ = L.length; s = 0
    while s < T_ - .05:
        e = min(T_, s + (plein or T_)); n = max(1, int(math.ceil((e - s) / seg))); X = [np.array(L.interpolate(x).coords[0]) for x in np.linspace(s, e, n + 1)]; [q4(a, b, l, k) for a, b in zip(X, X[1:])]; s = e + vide
        if not plein: break
def travers(e_, n, d, l0, l1, larg, **k):
    """Trait en travers de la route à d mètres du carrefour, du bord l0 au bord l1 (à droite en arrivant : positif)."""
    P = next(b['P'] for b in bras(n) if b['e'] == e_)[::-1]; Q = coupe(P, 0, -d + 1e-6 if d else longueur(P)); a, b = decale(Q, l0)[-1], decale(Q, l1)[-1]; return np.array([a, b])
AXC = []       # portions à axe continu [arête, s0, s1]
for n in N:
    for b in bras(n):
        e = ED[b['e']]; d = dstop(n, e['id']); P = b['P']; w = V if e['sens'] == 2 else 2.1; entrant = e['sens'] == 2 or b['bout'] == 'b'
        if (n, e['id']) not in SANSPP:
            d0 = d - 4.4 if n not in GIR else d - 3.9; Q = coupe(P, d0 + 1.5, d0 + 2.); o = Q[0]; f = Q[1] - Q[0]; f = f / np.linalg.norm(f); r = np.array([f[1], -f[0]]); u = -w + .35
            while u < w - .3: a = o + r * (u + .25) - f * 1.5; q4(a, a + f * 3, .5); u += 1.0
            PP.append(dict(n=n, e=e['id'], c=o.tolist(), d=f.tolist(), r=r.tolist(), w=w, dn=float(d0 + 1.5)))
        reg = REG[n]; ce = entrant and (reg == 'gir' or e['id'] in CEDE.get(n, ()));
        if entrant:
            Q = coupe(P, d - .25, d + 3); o = Q[0]; f = Q[1] - Q[0]; f /= np.linalg.norm(f); r = np.array([-f[1], f[0]])       # à droite en arrivant
            l0, l1 = (.1, V - .15) if e['sens'] == 2 else (-1.95, 1.95)
            if reg == 'stop' and ce: q4(o + r * l0, o + r * l1, .5); LIGNES.append((n, e['id'], 'stop'))
            elif ce: [q4(o + r * u, o + r * (u + .5), .5) for u in np.arange(l0 + .05, l1 - .4, 1.)]
            elif reg == 'feu': [q4(o + r * u, o + r * (u + .5), .15) for u in np.arange(l0 + .05, l1 - .4, 1.)]
for e in ED.values():
    if e['sens'] == 1: continue
    P = e['P']; L = longueur(P); da, db = dstop(e['a'], e['id']), dstop(e['b'], e['id'])
    if e['id'] == 'K':
        trait(coupe(P, da + 1, 75), .12); AXC.append((e['id'], da, 75)); trait(coupe(P, 75 + 1, L - 60), .12, 3, 6.); trait(coupe(P, L - 60, -(db + 1)), .12); AXC.append((e['id'], L - 60, L - db)); [trait(coupe(decale(P, s * (V - .12)), 34, -30), .15, 3, 3.5) for s in (-1, 1)]; continue
    c = 12.; trait(coupe(P, da + .6, da + c), .12); trait(coupe(P, L - db - c, L - db - .6), .12); AXC += [(e['id'], da, da + c), (e['id'], L - db - c, L - db)]; trait(coupe(P, da + c + 1.5, -(db + c + 1.5)), .12, 3, 5.5)
    for s, on in zip((-1, 1), e['park']):
        if on:
            a0, b0 = (27 if e['a'] in GIR else 19), (27 if e['b'] in GIR else 19); Q = coupe(P, a0, -b0); l = longueur(Q); n_ = int(l // 5.6); 
            for i in range(n_ + 1): S = (l - n_ * 5.6) / 2 + i * 5.6; A = coupe(Q, min(S, l - .6), min(S + .5, l)); a, b = decale(A, s * (V + .05))[0], decale(A, s * (V + PK - .1))[0]; q4(a, b, .1)
def cercle(r, l, a0, a1, plein=None, vide=0): n = max(4, int(abs(math.radians(a1 - a0)) * r / 4)); trait(np.array([pol(r, a) for a in np.linspace(a0, a1, n)]), l, plein, vide, seg=5.)
cercle(637.6, .225, 0, 360); cercle(634., .15, 0, 359.4, 3, 10); cercle(642.4, .225, 0, 360); cercle(646., .15, 0, 359.4, 3, 10); cercle(649.5, .225, 0, 359, 39, 13); cercle(630.5, .225, -51, -308, 39, 13); cercle(630.5, .225, -20, 21); cercle(630.45, .4, -24, -49, 3, 3.5); cercle(630.45, .4, 51, 26, 3, 3.5)
cercle(627.2, .2, -24, -45); cercle(627.2, .2, 25, 46); trait(decale(BR_E, 2.2)[:-2], .15); trait(decale(BR_E, -2.2)[:-6], .15); trait(decale(BR_S, 2.2)[2:], .15); trait(decale(BR_S, -2.2)[6:], .15)
for k in range(5): p = pol(628.8, 44 - k * 4); f = tg(44 - k * 4); 
# ---- panneaux : [codes, x, y, cap de la face (vers où regarde le panneau), hauteur, largeur]
PAN = []; FEUX = []
def poser(n, e, codes, d, cote=1, lat=None, y=2.3, l=None, avance=0):
    b = next(b for b in bras(n) if b['e'] == e); Q = coupe(b['P'], d, d + 2); f = Q[1] - Q[0]; f /= np.linalg.norm(f); r = np.array([-f[1], f[0]]); ED_ = ED[e]; w = (V if ED_['sens'] == 2 else 2.1) + (lat if lat is not None else .75); p = Q[0] + r * w * cote; PAN.append(dict(c=codes if isinstance(codes, list) else [codes], x=float(p[0]), y=float(p[1]), a=float(math.atan2(f[1], f[0])), h=y, l=l))
for n in N:
    for b in bras(n):
        e = ED[b['e']]; d = dstop(n, e['id'])
        if not (e['sens'] == 2 or b['bout'] == 'b'): poser(n, e['id'], 'B1', 6.6); poser(n, e['id'], 'B1', 6.6, -1); continue
        r = REG[n]; ce = e['id'] in CEDE.get(n, ())
        if r == 'gir': poser(n, e['id'], 'AB3a', d - .2)
        elif r == 'stop' and ce: poser(n, e['id'], 'AB4', d - .2)
        elif ce: poser(n, e['id'], 'AB3a', d - .2)
        elif r in ('stop', 'cede') and longueur(e['P']) > 60: poser(n, e['id'], 'AB2', d + 22, lat=.75 + PK * 0 if not any(e['park']) else PK + .7)
        if r == 'feu':
            Q = coupe(b['P'], d - .9 + .0, d + 2); f = Q[1] - Q[0]; f /= np.linalg.norm(f); rr = np.array([-f[1], f[0]]); p = Q[0] + rr * (V + .55); FEUX.append(dict(n=n, e=e['id'], x=float(p[0]), y=float(p[1]), a=float(math.atan2(f[1], f[0]))))
for g, L_ in dict(G1=('A3', 'N3', 'S2'), G2=('K',)).items(): [poser(g, e, 'AB25', 48, lat=.75 if not any(ED[e]['park']) else PK + .7) for e in L_]
poser('G1', 'K', 'AB25', 95); poser('G1', 'K', 'B14_70', 118); poser('G1', 'K', 'EB10', 33, lat=1.6, y=2.1)
def poser_a(e, s, codes, cote, face, lat=.75, y=2.3, l=None):
    Q = coupe(ED[e]['P'], s, s + 2); f = (Q[1] - Q[0]); f /= np.linalg.norm(f); r = np.array([f[1], -f[0]]); p = Q[0] + r * cote * (V + lat); ff = f * face; PAN.append(dict(c=codes if isinstance(codes, list) else [codes], x=float(p[0]), y=float(p[1]), a=float(math.atan2(ff[1], ff[0])), h=y, l=l))
poser_a('K', 32, 'EB20', 1, -1, 1.6, 2.1); poser_a('K', 60, 'B14_80', 1, -1); poser_a('K', 130, 'D_AUTO', 1, -1, 2.6, 2.6, 3.4)
poser_a('S1', 16, 'B30', 1, -1); poser_a('S1', 94, 'B51', -1, 1 * -1 * -1); poser_a('S1', 94.5, 'B30', -1, 1); poser_a('S1', 16.5, 'B51', -1, -1 * -1); poser_a('C2S', 97, 'B30', -1, 1); poser_a('C2S', 97, 'B51', 1, -1); poser_a('C2S', 84, 'A13a', -1, 1); poser_a('C2S', 18, 'A13a', 1, -1); poser_a('S2', 20, 'B51', 1, -1); poser_a('S2', 20, 'B30', -1, 1)
def pan_ar(a, r, codes, sens=1, y=2.6, l=None): p = pol(r, a); f = tg(a) * sens * -1; PAN.append(dict(c=[codes], x=float(p[0]), y=float(p[1]), a=float(math.atan2(f[1], f[0])), h=y, l=l, au=1))
for a in (-56, -130, -230): pan_ar(a, 625.6, 'B14_130')
pan_ar(72, 625.2, 'D_SORTIE', 1, 3.0, 4.2); pan_ar(52, 623.6, 'D_SORTIE', 1, 3.0, 4.2); PAN.append(dict(c=['C207'], x=float(BR_E[8][0] + 3.4), y=float(BR_E[8][1]), a=math.pi / 2, h=2.4, l=None)); PAN.append(dict(c=['C208'], x=float(BR_S[22][0] - 3.6), y=float(BR_S[22][1]), a=float(math.atan2(*(BR_S[20] - BR_S[22])[::-1])), h=2.4, l=None)); PAN.append(dict(c=['B14_70'], x=float(BR_S[12][0] - 3.4), y=float(BR_S[12][1]), a=float(math.atan2(*(BR_S[10] - BR_S[12])[::-1])), h=2.4, l=None))
# passage de l'école, au milieu de la rue
def pp_milieu(e, s):
    Q = coupe(ED[e]['P'], s, s + 2); f = Q[1] - Q[0]; f /= np.linalg.norm(f); r = np.array([f[1], -f[0]]); u = -V + .35
    while u < V - .3: a = Q[0] + r * (u + .25) - f * 1.5; q4(a, a + f * 3, .5); u += 1.
    PP.append(dict(n=None, e=e, c=Q[0].tolist(), d=f.tolist(), r=r.tolist(), w=V, s=s))
pp_milieu('C2S', 55); pp_milieu('A0', 55); pp_milieu('A3', 50)
for e, s, c, fa in (('C2S', 53.2, 1, -1), ('C2S', 56.8, -1, 1)): poser_a(e, s, 'C20a', c, fa)
json_ok = lambda o: o.tolist() if hasattr(o, 'tolist') else o
