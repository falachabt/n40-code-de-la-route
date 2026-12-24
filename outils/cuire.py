# Construit la ville et la campagne du jeu avec les modèles Blender de N40, calcule l'ombre ambiante, la lumière des lampadaires et ce qui se voit de chaque rue.
import sys, os, time, gzip; sys.path.insert(0, '/root/bl/src'); sys.path.insert(0, '/root/jeu/outils'); os.environ['PANNEAUX'] = '/root/n40b/data/panneaux.json'
import plan as Pl; from plan import *
import bpy, mathutils, embreex.rtcore_scene as es, mapbox_earcut as ec
from embreex.mesh_construction import TriangleMesh
import ville, mobilier as Mo, engins as En, campagne as Ca, signaux as Si, accessoires as Ac
from ville import immeuble, arbre, M, texte, mats
from impl import Lot; from mat import *
from shapely.geometry.polygon import orient
import shapely
S_ = sys.argv[1] if len(sys.argv) > 1 else '/root/jeu/site/public/monde'; os.makedirs(S_, exist_ok=True); t0 = time.time(); dit = lambda *a: print(round(time.time() - t0, 1), *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); mats(); Ca.mats_c(); En.vider(); R = random.Random(11); RN = np.random.default_rng(4)
COLS = {}
def coll(n):
    if n not in COLS: c = bpy.data.collections.new(n); bpy.context.scene.collection.children.link(c); COLS[n] = c
    return COLS[n]
MURS = ['ocre', 'creme', 'blanc', 'rose', 'jaune', 'pierre', 'creme', 'blanc']; VOL = ['bleu', 'vert', 'gris', 'bordeaux', 'brun', None, None]; TOI = ['ardoise', 'zinc', 'tuile', 'ardoise']
BOU = [('BOULANGERIE', 'moutarde', 'peinture_blanche', ('p1', 'bois_blanc')), ('LIBRAIRIE', 'vert', 'peinture_blanche', ('b_vert', 'bois_blanc')), ('FLEURS', 'nuit', 'dore', None), ('COIFFEUR', 'noir', 'peinture_blanche', None), ('ÉPICERIE', 'bordeaux', 'dore', ('b_bordeaux', 'bois_blanc')), ('PRIMEUR', 'sapin', 'peinture_blanche', ('b_vert', 'bois_blanc')), ('FROMAGERIE', 'gris', 'peinture_blanche', None), ('PHARMACIE', 'sapin', 'peinture_blanche', None), ('OPTIQUE', 'bleu', 'peinture_blanche', None), ('PRESSING', 'gris', 'peinture_blanche', None), ('CORDONNIER', 'brun', 'dore', None), ('TABAC', 'bordeaux', 'peinture_blanche', None)]
murs2D = []; BORDS = [0]; LIEUX = {}; nb = 0; COM = 0; derniers = [-1, -1]
def style(g):
    global derniers
    for _ in range(9):
        m, t = R.randrange(8), R.randrange(4)
        if m != derniers[0]: break
    derniers = [m, t]; return MURS[m], TOI[t], VOL[R.randrange(7)]
def batir(o, t, w, n, b=None, coins='', D=9., g=None, st=None):
    """o : pied gauche de la façade ; t : sens de la rue, bâtiment à gauche de t."""
    global nb; e = np.array([-t[1], t[0]]); mu, to, vo = st or style(nb); F = lambda p, o=o, t=t, e=e: (o[0] + t[0] * p[0] + e[0] * p[1], o[1] + t[1] * p[0] + e[1] * p[1], p[2] + .14); c = coll(f'b{nb:03d}')
    immeuble(f'im{nb}', w, n, mu, to, vo, b, c, g=(nb * 37 + 5) % 997 if g is None else g, fin=True, T=F, coins=coins, D=D, web=True, h0=3.6); q = [np.array(o) + t * a + e * d for a, d in ((0, 0), (w, 0), (w, D), (0, D))]; murs2D.append([x.tolist() for x in q]); nb += 1; return F
def centre(s0, s1): m = (s0 + s1) / 2; return max(0, 1 - np.hypot(m[0] + 20, m[1]) / 190)
PARC = min(ILOTS, key=lambda p: np.hypot(p.centroid.x, p.centroid.y + 57)); jardins = []; HAIES = []
def maisonner(a, t, L):
    global nb; e = np.array([-t[1], t[0]]); n = max(1, int(L // 15)); w = L / n
    for i in range(n):
        o = a + t * (i + .5) * w + e * R.uniform(4.5, 6.5); wm = R.uniform(8.6, 11.); h = R.choice([3., 5.6, 5.6]); F = lambda p, o=o, t=t, e=e: (o[0] + t[0] * p[0] + e[0] * p[1], o[1] + t[1] * p[0] + e[1] * p[1], p[2] + .10); Ca.maison(f'maison{nb}', F, wm, h, nb * 7 + 3, coll(f'b{nb:03d}')); q = [o + t * u * wm / 2 + e * d for u, d in ((-1, 0), (1, 0), (1, 7.5), (-1, 7.5))]; murs2D.append([x.tolist() for x in q]); k = nb; nb += 1
        a0, a1 = a + t * i * w, a + t * (i + 1) * w; g0, g1 = a + t * ((i + .5) * w + 1.6), a + t * ((i + .5) * w + 4.8); HAIES.append((a0 + e * .3, g0 + e * .3)); HAIES.append((g1 + e * .3, a1 + e * .3)); HAIES.append((a1 + e * .3, a1 + e * 11)); jardins.append(((a + t * ((i + .5) * w + 3.2)).tolist(), e.tolist())); LIEUX.setdefault('maisons', []).append(dict(x=float((g0 + g1)[0] / 2), y=float((g0 + g1)[1] / 2), e=e.tolist()))
bord = CADRE.boundary
for p in ILOTS:
    if p is PARC or p.equals(PARC): continue
    p = orient(p.simplify(.35), 1); dehors = p.area > 20000
    for ring in [p.exterior, *p.interiors]:
        C = np.array(ring.coords)[:-1]; n = len(C); seg = [(C[i], C[(i + 1) % n]) for i in range(n)]
        # morceaux droits
        for i, (a, b) in enumerate(seg):
            L = np.linalg.norm(b - a)
            if L < 5 or (bord.distance(Point(a)) < .1 and bord.distance(Point(b)) < .1): continue
            t = (b - a) / L; e = np.array([-t[1], t[0]]); ang = lambda u, v: math.degrees(math.atan2(u[0] * v[1] - u[1] * v[0], u @ v)); pa, pb = seg[i - 1], seg[(i + 1) % n]; tp, ts = pa[1] - pa[0], pb[1] - pb[0]; gd = 60 < ang(tp, t) < 120 and np.linalg.norm(tp) > 12; dd = 60 < ang(t, ts) < 120 and np.linalg.norm(ts) > 12
            m = (a + b) / 2; s0 = 9. if gd else 0.
            if m[0] > 62 and m[1] > 25: maisonner(a + t * (3 if gd else 0), t, L - (3 if gd else 0) - (3 if dd else 0)); continue
            parts = [(s0, L)]
            if abs(m[0] + 110) < 40 and 5 < m[1] < 14 and not dehors: x = lambda X: (X - a[0]) / t[0]; u0, u1 = sorted((x(-138.), x(-92.))); parts = [(s0, u0), (u1, L)]; LIEUX['eglise'] = [-115., 34.]
            if m[0] < 66 and m[0] > 60 and m[1] < -20 and not dehors: y = lambda Y: (Y - a[1]) / t[1]; u0, u1 = sorted((y(-84.), y(-38.))); parts = [(s0, u0), (u1, L)]; LIEUX['ecole'] = [float(m[0]), -61.]; ot = a + t * (u0 + 5); Fe = batir(ot, t, 36., 2, None, '', 11., g=6, st=('pierre', 'tuile', 'bleu')); X = mathutils.Matrix(((t[0], 0, -e[0], 0), (t[1], 0, -e[1], 0), (0, 1, 0, 0), (0, 0, 0, 1))); X.translation = Fe((18., -.13, 3.6)); texte('ÉCOLE PRIMAIRE', .62, 'noir', coll(f'b{nb - 1:03d}'), X); HAIES.append((a + t * u0 + e * .2, ot)); 
            bar = abs(m[0] + 62.7) < 3 and m[1] > 20 and not dehors
            for k, (u0, u1) in enumerate(parts):
                l = u1 - u0
                if l < 5: continue
                nn = max(1, round(l / 10.8)); W = np.array([R.uniform(.82, 1.2) for _ in range(nn)]); W = W / W.sum() * l; u = u0
                for j, w in enumerate(W):
                    ce = centre(a + t * u, a + t * (u + w)); et = int(np.clip(round(2.2 + 2.2 * ce + R.uniform(-.8, .9)), 2, 5)); co = ('g' if j == 0 and ((k == 0 and gd and s0 == 0) or k > 0) else '') + ('d' if j == nn - 1 and ((k == len(parts) - 1 and dd) or k < len(parts) - 1) else '')
                    com = R.random() < .15 + .55 * ce; bq = None; pt = a + t * (u + w / 2)
                    if com: bq = BOU[COM % len(BOU)]; COM += 1
                    if bar and abs(pt[1] - 58) < w / 2 + .01: bq = ('LE COMPTOIR', 'nuit', 'dore', ('b_nuit', 'bois_blanc')); LIEUX['bar'] = [float(pt[0]), float(pt[1])]; LIEUX['bar_e'] = e.tolist()
                    batir(a + t * u, t, float(w), et, bq, co); u += w
                    if bq and bq[3]: LIEUX.setdefault('terrasses', []).append([*(pt - e * 1.5).tolist(), math.atan2(t[1], t[0])])
dit('bâtiments', nb, LIEUX.get('bar'), 'commerces', COM)
# --- mobilier, arbres
ARB = []; LAMP = []; OBST = []; mob = {}
def lot_mob(x, y): k = f'm{int((x + 300) // 45):02d}{int((y + 300) // 45):02d}'; return mob.setdefault(k, Lot())
FEU = LineString([(p['x'], p['y']) for p in FEUX]); libre = lambda x, y, d=1.6: all((p['x'] - x) ** 2 + (p['y'] - y) ** 2 > d * d for p in PAN + FEUX) and all(abs((x - q['c'][0]) * q['d'][0] + (y - q['c'][1]) * q['d'][1]) > 2.6 or abs((x - q['c'][0]) * q['r'][0] + (y - q['c'][1]) * q['r'][1]) > 7 for q in PP)
for e in ED.values():
    P = e['P']; L = longueur(P); l0 = 20.
    if e['id'] == 'K': LS = LineString(P); [LAMP.append((*decale(coupe(P, s, s + 1), 4.6)[0], s, 'K')) for s in (26., 52.)]; continue
    s = l0; k = 0
    while s < L - 14:
        cote = 1 if k % 2 else -1; w = (V if e['sens'] == 2 else 2.1) + (PK if e['park'][(cote + 1) // 2] and 19 < s < L - 19 else 0) + .55; q = decale(coupe(P, s, s + 1), cote * w)[0]
        if e['sens'] == 1 and cote < 0: k += 1; continue
        if libre(*q, .8) and math.hypot(q[0] - 150, q[1] + 4.05) > 1: f = coupe(P, s, s + 1); d = f[1] - f[0]; n_ = np.array([d[1], -d[0]]) * -cote; Mo.lampadaire(lot_mob(*q), *q, .14, math.atan2(n_[1], n_[0]) + math.pi / 2, n=6); LAMP.append((*(q + n_ * 1.3), math.atan2(n_[1], n_[0]), e['id'])); OBST.append([*q.tolist(), .12])
        s += 25; k += 1
    if any(e['park']):      # arbres entre les places
        for cote, on in zip((-1, 1), e['park']):
            if on:
                for s in np.arange(24, L - 22, 13.):
                    q = decale(coupe(P, s, s + 1), cote * (V + PK + .75))[0]
                    if libre(*q, 2.2) and all(np.hypot(q[0] - l[0], q[1] - l[1]) > 2.4 for l in LAMP) and (e['id'] != 'C1N' or abs(q[1] - 58) > 9): ARB.append([*q.tolist(), .14, R.randrange(3), R.uniform(.85, 1.1), R.uniform(0, 6.28), 1]); OBST.append([*q.tolist(), .16])
    for s in np.arange(17, L - 15, 31):
        cote = R.choice((-1, 1)); w = V + (PK if e['park'][(cote + 1) // 2] else 0) + 1.0
        if e['sens'] == 1: continue
        q = decale(coupe(P, s, s + 1), cote * w)[0]
        if libre(*q, 1.4) and all(np.hypot(q[0] - l[0], q[1] - l[1]) > 2 for l in ARB + LAMP): (Mo.poubelle(lot_mob(*q), *q, .14, n=9) if R.random() < .5 else [Mo.potelet(lot_mob(*q), *(decale(coupe(P, s + k * 1.4, s + k * 1.4 + 1), cote * (w - .55))[0]), .14, n=6) for k in range(4)])
for x, y, a in LIEUX.get('terrasses', []): Mo.terrasse(lot_mob(x, y), x, y, .14, a)
# parc
pc = PARC.centroid; x0, y0, x1, y1 = PARC.bounds; ALLEES = unary_union([LineString([(x0 - 1, y0 - 1), (pc.x, pc.y), (x1 + 1, y1 + 1)]).buffer(1.5), LineString([(x0 - 1, y1 + 1), (pc.x, pc.y), (x1 + 1, y0 - 1)]).buffer(1.5), Point(pc).buffer(9)]).intersection(PARC); BASSIN = Point(pc).buffer(4.2)
for _ in range(900):
    x, y = R.uniform(x0 + 2, x1 - 2), R.uniform(y0 + 2, y1 - 2)
    if PARC.buffer(-1.8).contains(Point(x, y)) and ALLEES.distance(Point(x, y)) > 1.6 and all(np.hypot(a[0] - x, a[1] - y) > 6.5 for a in ARB) and len(ARB) < 150: ARB.append([x, y, .1, R.randrange(3), R.uniform(.95, 1.45), R.uniform(0, 6.28), 1]); OBST.append([x, y, .2])
for a in np.arange(8) * math.pi / 4 + .39: Mo.banc(lot_mob(pc.x, pc.y), pc.x + 7.6 * math.cos(a), pc.y + 7.6 * math.sin(a), .12, a - math.pi / 2)
Lb = lot_mob(pc.x, pc.y); Lb.tube([(pc.x, pc.y, .1), (pc.x, pc.y, .55)], 4.4, M['pierre'], 26); Lb.tube([(pc.x, pc.y, .1), (pc.x, pc.y, 1.5)], [.6, .25], M['pierre'], 10); Lb.tube([(pc.x, pc.y, 1.5), (pc.x, pc.y, 1.62)], 1.2, M['pierre'], 14)
C = np.array(PARC.buffer(-.35).exterior.coords)
for a, b in zip(C, C[1:]):     # grille basse du parc
    L = np.linalg.norm(b - a); t = (b - a) / max(L, 1e-6)
    for s in np.arange(0, L, 2.4):
        p, q = a + t * s, a + t * min(s + 2.4, L)
        if ALLEES.distance(Point((p + q) / 2)) < 1.4: continue
        l_ = lot_mob(*p); [l_.tube([(*p, z), (*q, z)], .018, M['noir'], 4) for z in (.35, .95)]; l_.tube([(*p, .1), (*p, 1.05)], .03, M['noir'], 5); [l_.tube([(*(p + (q - p) * f), .35), (*(p + (q - p) * f), .95)], .010, M['noir'], 3) for f in (.2, .4, .6, .8)]
# place de l'église
Fg = lambda p: (-115 + p[0], 40 + p[1], p[2] + .1); Q = Lot(); mu = M['mur_pierre']; b_ = Q.boite; b_((-5, -9, 0), (5, 14, 9), mu); [Q.poly(q, M['ardoise'], [(0, 0), (23, 0), (23, 7), (0, 7)]) for q in ([(-5.5, -9.3, 8.6), (-5.5, 14.3, 8.6), (0, 14.3, 14), (0, -9.3, 14)], [(5.5, 14.3, 8.6), (5.5, -9.3, 8.6), (0, -9.3, 14), (0, 14.3, 14)])]; [Q.poly(q, mu) for q in ([(-5, -9, 9), (5, -9, 9), (0, -9, 13.7)], [(5, 14, 9), (-5, 14, 9), (0, 14, 13.7)])]; b_((-3, -15, 0), (3, -9, 19), mu); [b_((-3.15, -15.15, z), (3.15, -8.85, z + .25), M['pierre']) for z in (6.5, 13, 18.8)]; c4 = [(-3.2, -15.2, 19), (3.2, -15.2, 19), (3.2, -8.8, 19), (-3.2, -8.8, 19)]; [Q.poly([c4[i], c4[(i + 1) % 4], (0, -12, 32)], M['ardoise']) for i in range(4)]
arc = lambda x, z, l, h, y: [(x - l, y, z), (x + l, y, z)] + [(x + l * math.cos(k), y, z + h + l * math.sin(k)) for k in np.linspace(0, math.pi, 9)]; Q.poly(arc(0, 0, 1.2, 2.6, -15.03), M['b_brun']); [Q.poly(arc(x, 14.6, .55, 2.2, -15.03), M['fond']) for x in (-1.3, 1.3)]; Q.poly([(math.cos(k) * 1., -15.04, 10 + math.sin(k) * 1.) for k in np.linspace(0, 6.28, 25)[:-1]], M['peinture_blanche']); [Q.poly([(s * 5.02, y, z) for y, z in ((u - .7, 3), (u + .7, 3), (u + .7, 6.2), (u, 7), (u - .7, 6.2))][::s], M['verre_noir']) for s in (-1, 1) for u in (-5, -.5, 4, 8.5)]; Q.fini('eglise', coll('eglise'), T=Fg); murs2D.append([[-120, 31], [-110, 31], [-110, 54], [-120, 54]]); murs2D.append([[-118, 25], [-112, 25], [-112, 31], [-118, 31]])
for x in (-133, -126, -104, -97):
    for y in (18, 27): ARB.append([x, y, .14, R.randrange(3), R.uniform(.9, 1.1), R.uniform(0, 6.28), 1]); OBST.append([x, y, .16])
[Mo.banc(lot_mob(x, 20), x, 20, .14, r) for x, r in ((-129.5, 0), (-100.5, 0))]
for f in FEUX: o = Si.feu('eteint', dict(repete=1), coll('feux')); o.matrix_world = mathutils.Matrix.Translation((f['x'], f['y'], .14)) @ mathutils.Matrix.Rotation(f['a'] + math.pi / 2, 4, 'Z')
# haies : murets et feuillage taillé
for a, b in HAIES:
    a, b = np.array(a), np.array(b); L = np.linalg.norm(b - a)
    if L < .6: continue
    t = (b - a) / L; n_ = np.array([-t[1], t[0]]); l_ = lot_mob(*((a + b) / 2)); T_ = lambda u, v, z: (*(a + t * u + n_ * v), z); f = lambda u0, u1, v0, v1, z0, z1, m: [l_.poly([T_(*q) for q in F_], m, [(q[0] / 1.3, (q[2] + q[1]) / 1.3) for q in F_]) for F_ in ([(u0, v0, z0), (u1, v0, z0), (u1, v0, z1), (u0, v0, z1)], [(u1, v1, z0), (u0, v1, z0), (u0, v1, z1), (u1, v1, z1)], [(u0, v0, z1), (u1, v0, z1), (u1, v1, z1), (u0, v1, z1)], [(u0, v1, z0), (u0, v0, z0), (u0, v0, z1), (u0, v1, z1)], [(u1, v0, z0), (u1, v1, z0), (u1, v1, z1), (u1, v0, z1)])]; f(0, L, -.13, .13, 0, .65, M['mur_pierre'])
    for u in np.arange(0, L, 1.1): f(u, min(u + 1.1, L), -.30 - R.uniform(0, .05), .30 + R.uniform(0, .05), .5, 1.55 + R.uniform(-.05, .05), M['b_vert'] if 0 else HA)  if 'HA' in globals() else globals().__setitem__('HA', uni('haie_', '#4a6b2c', .9))
# campagne : fermes, glissières, ponts
def ferme(x, y, a, g):
    ca, sa = math.cos(a), math.sin(a); Tt = lambda dx, dy: (lambda p: (x + (p[0] + dx) * ca - (p[1] + dy) * sa, y + (p[0] + dx) * sa + (p[1] + dy) * ca, p[2])); c = coll(f'f{g}'); Ca.maison(f'f{g}a', Tt(0, 0), 11, 5.6, g, c); Ca.maison(f'f{g}b', Tt(17, 3), 14, 3.2, g + 5, c); [murs2D.append([list(Tt(dx, dy)(q))[:2] for q in ((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 7.5, 0), (-w / 2, 7.5, 0))]) for dx, dy, w in ((0, 0, 11), (17, 3, 14))]
FERMES = [(250, 45, .2, 3), (330, -48, 2.9, 8), (505, 60, 1.2, 14), (520, -260, .4, 21), (-430, 330, -.4, 27), (-300, -470, 2.2, 32), (90, 480, .1, 40), (150, -470, 3., 41)]; [ferme(*f) for f in FERMES]
tole = uni('tole', '#9aa1a6', .45, .3); beton = uni('beton', '#b5b1a8', .9)
def glissiere(r, a0, a1, s):
    n = int(abs(math.radians(a1 - a0)) * r / 4) + 1; A = np.linspace(a0, a1, n + 1); PR = [(.0, .46), (.05, .53), (.0, .60), (.05, .67), (.0, .75)]
    for i, (a, b) in enumerate(zip(A, A[1:])):
        k = f'g{int(((a + 720) % 360) // 7.5):02d}'; l_ = mob.setdefault(k, Lot()); q = lambda an, d, z: (*pol(r + s * d, an), z); [l_.poly([q(a, d0 + .02, z0), q(b, d0 + .02, z0), q(b, d1 + .02, z1), q(a, d1 + .02, z1)], tole) for (d0, z0), (d1, z1) in zip(PR, PR[1:])]
        if i % 1 == 0: c = pol(r - s * .10, a); l_.boite((c[0] - .05, c[1] - .05, 0), (c[0] + .05, c[1] + .05, .7), tole)
glissiere(639.0, 0, 360, -1); glissiere(641.0, 0, 360, 1); glissiere(653.6, 0, 360, -1); glissiere(626.3, -52, -308, 1); glissiere(623.6, -24, -46, 1); glissiere(623.6, 26, 48, 1); glissiere(626.3, -17, 20, 1)
for a in (-105, -200, -285):      # ponts au-dessus de l'autoroute
    l_ = mob.setdefault(f'pont{a}', Lot()); u, t = pol(1, a), tg(a); q = lambda r, v, z: (*(u * r + t * v), z); bx = lambda r0, r1, v0, v1, z0, z1, m: [l_.poly([q(*p) for p in F_], m) for F_ in ([(r0, v0, z0), (r1, v0, z0), (r1, v0, z1), (r0, v0, z1)], [(r1, v1, z0), (r0, v1, z0), (r0, v1, z1), (r1, v1, z1)], [(r0, v0, z1), (r1, v0, z1), (r1, v1, z1), (r0, v1, z1)], [(r0, v1, z0), (r1, v1, z0), (r1, v0, z0), (r0, v0, z0)], [(r0, v1, z0), (r0, v0, z0), (r0, v0, z1), (r0, v1, z1)], [(r1, v0, z0), (r1, v1, z0), (r1, v1, z1), (r1, v0, z1)])]
    bx(612, 668, -4.5, 4.5, 5.6, 6.7, beton); [bx(612, 668, s * 4.5 - .1, s * 4.5 + .1, 6.7, 7.7, tole) for s in (-1, 1)]; [bx(639.6, 640.4, v - .45, v + .45, 0, 5.6, beton) for v in (-2.6, 2.6)]
    for s, r in ((1, 668), (-1, 612)): [l_.poly([q(*p) for p in F_], HB) for F_ in ([(r, -4.5, 6.6), (r, 4.5, 6.6), (r + s * 60, 4.5, 0), (r + s * 60, -4.5, 0)], [(r, 4.5, 6.6), (r - s * 9, 4.5, 0), (r - s * 9, 13, 0), (r + s * 60, 13, 0), (r + s * 60, 4.5, 0)], [(r, -4.5, 6.6), (r - s * 9, -4.5, 0), (r - s * 9, -13, 0), (r + s * 60, -13, 0), (r + s * 60, -4.5, 0)], [(r, -4.5, 6.6), (r, 4.5, 6.6), (r - s * 9, 4.5, 0), (r - s * 9, -4.5, 0)])] if 'HB' in globals() else globals().__setitem__('HB', uni('talus', '#7d8f4a', .95))
for k, l_ in mob.items():
    if l_.f: l_.fini('mob_' + k, coll('mob_' + k))
dit('mobilier', len(mob), 'arbres ville', len(ARB), 'lampes', len(LAMP))
# --- relevé des triangles
SOLS = {'terre', 'fond'}; COUCHE = lambda n: 3 if n.startswith('mur_') else 6 if n.startswith('volet_') else {'ardoise': 4, 'tuile': 5, 'haie_': 7, 'pierre': 9, 'talus': 1}.get(n, 0); ECH = {3: (2., 2.), 4: (1.76, 1.68), 5: (2., 2.08), 6: (.6, .6), 9: (1.2, 1.2)}
dg = bpy.context.evaluated_depsgraph_get(); X = []; bpy.context.view_layer.update()
for cn, c in COLS.items():
    for ob in c.objects:
        if ob.type == 'FONT': ob.data.resolution_u = 2; ob.data.extrude = 0
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); noms = sorted(COLS); BR = []
# deux bâtiments voisins par bloc
def bloc(cn): return f'b{int(cn[1:]) // 2:03d}' if cn[0] == 'b' else cn
BL = sorted({bloc(c) for c in noms}); IB = {b: i for i, b in enumerate(BL)}
P, UV, AL, CO, GR, BK = [], [], [], [], [], []
for cn in noms:
    for ob in COLS[cn].objects:
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        if not me.polygons: continue
        me.calc_loop_triangles(); n = len(me.loop_triangles); M4 = np.array(ob.matrix_world); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ M4[:3, :3].T + M4[:3, 3]; tv = np.empty(n * 3, int); me.loop_triangles.foreach_get('vertices', tv); tl = np.empty(n * 3, int); me.loop_triangles.foreach_get('loops', tl); mi = np.empty(n, int); me.loop_triangles.foreach_get('material_index', mi); p = v[tv].reshape(n, 3, 3); uv = np.zeros((n, 3, 2))
        if me.uv_layers: u = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', u); uv = u.reshape(-1, 2)[tl].reshape(n, 3, 2)
        for k, m in enumerate(me.materials):
            q = mi == k
            if not q.any(): continue
            nm = m.name.split('.')[0]; b = m.node_tree.nodes.get('Principled BSDF'); g = 1 if nm == 'vitrage' else 0; f = 20 if nm == 'verre_noir' else 22 if nm in ('lampe', 'croix') else COUCHE(nm); a = np.array((b.inputs['Emission Color'] if f == 22 else b.inputs['Base Color']).default_value[:3]) if b else np.array([.6] * 3)
            P.append(p[q]); UV.append(uv[q] / ECH[f] if f in ECH else uv[q]); AL.append(np.broadcast_to(a, (q.sum(), 3)).copy()); CO.append(np.full(q.sum(), f)); GR.append(np.full(q.sum(), g)); BK.append(np.full(q.sum(), IB[bloc(cn)]))
        bpy.data.meshes.remove(me)
P, UV, AL, CO, GR, BK = [np.concatenate(x) for x in (P, UV, AL, CO, GR, BK)]; dit('triangles', len(P), 'blocs', len(BL))
for tour in range(4):
    e = np.stack([np.linalg.norm(P[:, (i + 1) % 3] - P[:, i], axis=1) for i in range(3)], 1); k = e.argmax(1); ar = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1); al = ar / e.max(1); cut = (e.max(1) > 5.) & (al > .5) & np.isin(CO, (3, 9, 0)) & (GR == 0) & (np.abs(P[:, 0, 0]) < 190)
    i = np.flatnonzero(cut); a, b, c = k[i], (k[i] + 1) % 3, (k[i] + 2) % 3
    def coupe_(Z): A, B_, C_ = Z[i, a], Z[i, b], Z[i, c]; m = (A + B_) / 2; return np.concatenate([Z[~cut], np.stack([A, m, C_], 1), np.stack([m, B_, C_], 1)])
    P, UV = coupe_(P), coupe_(UV); AL, CO, GR, BK = [np.concatenate([x[~cut], x[i], x[i]]) for x in (AL, CO, GR, BK)]
dit('après découpe', len(P)); np.savez('/tmp/brut.npz', P=P, UV=UV, AL=AL, CO=CO, GR=GR, BK=BK)
import pickle; pickle.dump(dict(BL=BL, ARB=ARB, LAMP=[list(map(lambda z: z if isinstance(z, str) else float(z), l)) for l in LAMP], OBST=OBST, murs=murs2D, LIEUX=LIEUX, PARC=PARC, ALLEES=ALLEES, BASSIN=BASSIN, jardins=jardins, FERMES=FERMES), open('/tmp/monde.pkl', 'wb'))
