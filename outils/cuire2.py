# Deuxième temps : ombre ambiante, lampadaires, visibilité, sols, panneaux, arbres. Écrit les fichiers lus par le jeu.
import sys, os, time, gzip, pickle, json, math; sys.path.insert(0, '/root/bl/src'); os.environ['PANNEAUX'] = '/root/n40b/data/panneaux.json'
from plan import *; import plan as Pl
import embreex.rtcore_scene as es, mapbox_earcut as ec, shapely
from embreex.mesh_construction import TriangleMesh
from shapely.ops import voronoi_diagram
from shapely.geometry import MultiPoint
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S_ = '/root/jeu/site/public/monde'; os.makedirs(S_, exist_ok=True); t0 = time.time(); dit = lambda *a: print(round(time.time() - t0, 1), *a, flush=True)
Z = np.load('/tmp/brut.npz'); P, UV, AL, CO, GR, BK = [Z[k] for k in ('P', 'UV', 'AL', 'CO', 'GR', 'BK')]; W = pickle.load(open('/tmp/monde.pkl', 'rb')); BL = W['BL']; ARB = W['ARB']; LAMP = W['LAMP']; R = np.random.default_rng(3)
nr = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ar = np.linalg.norm(nr, axis=1); ok = ar > 1e-7; P, UV, AL, CO, GR, BK, nr, ar = [x[ok] for x in (P, UV, AL, CO, GR, BK, nr, ar)]; nr /= ar[:, None]
class Fichier:
    def __init__(s): s.B, s.H, s.o = [], {}, 0
    def m(s, n, a): a = np.ascontiguousarray(a); b = a.tobytes(); s.H[n] = [s.o, a.size, a.dtype.str[1:]]; b += b'\0' * (-len(b) % 4); s.B.append(b); s.o += len(b)
    def ecrire(s, f, info): h = json.dumps(dict(info=info, t=s.H), separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); z = gzip.compress(b'N40J' + np.uint32(len(h)).tobytes() + h + b''.join(s.B), 9); open(f'{S_}/{f}', 'wb').write(z); dit(f, len(z) // 1000, 'Ko')
delta = lambda a: np.diff(a, axis=0, prepend=0).astype(a.dtype); zig = lambda d: ((d << 1) ^ (d >> 31)).astype(np.uint32)
# --- scène de lancer de rayons
def quads(c, r, n, h):       # feuillage d'un arbre, très simplifié
    d = R.normal(0, 1, (n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; q = np.array(c) + d * np.array(r) * R.uniform(.5, 1, (n, 1)); u = R.normal(0, .55, (n, 3)); v = R.normal(0, .55, (n, 3)); return np.stack([q, q + u, q + v], 1)
AR3 = [quads((x, y, z + 4.9 * s), (2.1 * s, 2.1 * s, 1.9 * s), 90, 0) for x, y, z, k, s, a, u in ARB]
sol = np.array([[[-900, -900, 0], [900, -900, 0], [900, 900, 0]], [[-900, -900, 0], [900, 900, 0], [-900, 900, 0]]], np.float32)
sc = es.EmbreeScene(); TriangleMesh(sc, P[GR == 0].astype(np.float32)); TriangleMesh(sc, np.concatenate(AR3).astype(np.float32)); TriangleMesh(sc, sol)
def rayons(o, d, q='DISTANCE'):
    n = len(o); r = [None] * (n // 400000 + 1)
    for i in range(len(r)): k = slice(i * 400000, (i + 1) * 400000); r[i] = sc.run(o[k].astype(np.float32), d[k].astype(np.float32), query=q) if n > k.start else np.zeros(0)
    return np.concatenate(r)
def hemi(n, k): d = R.normal(0, 1, (len(n), 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d = n + d * .98; return d / np.linalg.norm(d, axis=1)[:, None]
def ao(o, n, N): 
    s = np.zeros(len(o))
    for _ in range(N): s += np.minimum(rayons(o, hemi(n, 0)), 22.) / 22.
    return (s / N) ** .75
# --- faces cachées : aucun des deux côtés ne voit dehors
c = P.mean(1); vu = np.zeros((2, len(P))); mx = np.zeros((2, len(P)))
for s, sg in enumerate((1, -1)):
    for _ in range(9): q = np.minimum(rayons(c + nr * sg * .006, hemi(nr * sg, 0)), 30); vu[s] += q; mx[s] = np.maximum(mx[s], q)
cache = (mx.max(0) < .6) & (CO != 22); dit('faces cachées', cache.sum()); P, UV, AL, CO, GR, BK, nr, ar, vu = [x[~cache] for x in (P, UV, AL, CO, GR, BK, nr, ar)] + [vu[:, ~cache]]
cote = np.where(vu[1] > vu[0] * 1.3 + 4, -1., 1.)[:, None]; N1 = nr * cote
# faces jamais vues d'une route : arrière des bâtiments. On tire depuis les grandes faces vers des points de la chaussée proches.
pts = []; vue_pts = []
for v in VOIES: pts.append(pas(v['P'], 5.))
for l in LIENS: pts.append(pas(l['P'], 5.))
RT = np.concatenate(pts + [pas(AR['entree'], 25.), pas(AR['sortie'], 25.), np.array([pol(634, a) for a in np.arange(0, 360, 2.5)]), np.array([pol(646, a) for a in np.arange(0, 360, 5.)])]); _, i = np.unique(np.round(RT / 3.5), axis=0, return_index=True); RT = RT[np.sort(i)]; dit('points de route', len(RT))
g = (ar > .8) & (GR == 0); gi = np.flatnonzero(g); bon = np.zeros(len(gi), bool); T2 = RT[np.abs(RT).max(1) < 300]
for k in range(46):
    j = R.integers(0, len(T2), len(gi)); proche = np.argsort(R.random(len(gi))); q = gi[~bon]; w = R.dirichlet((1, 1, 1), len(q)); o = (P[q] * w[:, :, None]).sum(1)
    # moitié des essais vers les points les plus proches
    from scipy.spatial import cKDTree
    if k == 0: arbre_ = cKDTree(T2)
    if k % 4: _, nn = arbre_.query(o[:, :2], k=60); cible = T2[nn[np.arange(len(q)), R.integers(0, 60, len(q))]]
    else: cible = T2[R.integers(0, len(T2), len(q))]
    cb = np.c_[cible, R.uniform(1.2, 4.2, len(q))]; d = cb - o; L = np.linalg.norm(d, axis=1); d /= L[:, None]; o2 = o + nr[q] * np.sign((nr[q] * d).sum(1))[:, None] * .02; bon[np.flatnonzero(~bon)[rayons(o2, d) > L - .3]] = True
perdu = np.zeros(len(P), bool); perdu[gi[~bon]] = True; perdu &= np.abs(P[:, 0]).max(1) < 260; dit('grandes faces jamais vues', perdu.sum(), 'sur', len(gi)); P, UV, AL, CO, GR, BK, nr, ar, N1 = [x[~perdu] for x in (P, UV, AL, CO, GR, BK, nr, ar, N1)]; dit('triangles gardés', len(P))
# --- sommets soudés
PAS = .002; cb = np.array([(P[BK == b].reshape(-1, 3).min(0) + P[BK == b].reshape(-1, 3).max(0)) / 2 if (BK == b).any() else (0, 0, 0) for b in range(len(BL))]); cb = np.round(cb); ray = [float(np.linalg.norm(P[BK == b].reshape(-1, 3) - cb[b], axis=1).max()) if (BK == b).any() else 0 for b in range(len(BL))]
Pl_ = P - cb[BK][:, None]; print('étendue max', np.abs(Pl_).max()); pas_b = np.maximum(PAS, np.array([np.abs(Pl_[BK == b]).max() if (BK == b).any() else 1 for b in range(len(BL))]) / 32000)
ip = np.round(Pl_ / pas_b[BK][:, None, None]).astype(np.int32).reshape(-1, 3); uv = UV - np.floor(UV.min(1, keepdims=True)); iu = np.round(uv * 512).clip(0, 65535).astype(np.int32).reshape(-1, 2); co = np.repeat(CO, 3); iu[np.isin(co, (0, 22, 20))] = 0; cs = np.repeat(np.round(np.sqrt(np.clip(AL, 0, 1)) * 255).astype(np.int32), 3, 0); qn = np.repeat(np.round(N1 * 3).astype(np.int32), 3, 0); bk = np.repeat(BK, 3)
K = np.concatenate([bk[:, None], ip, iu, co[:, None], cs, qn], 1).astype(np.int32); _, f, iv = np.unique(np.ascontiguousarray(K).view(np.dtype((np.void, K.dtype.itemsize * K.shape[1]))).ravel(), return_index=True, return_inverse=True); iv = iv.ravel(); dit('sommets', len(f))
Vp = P.reshape(-1, 3)[f]; ctr = np.repeat(P.mean(1), 3, 0)[f]; Vn = np.repeat(N1, 3, 0)[f]; best = np.zeros(len(f))
for k in (.9, .6, .3):
    todo = np.flatnonzero(best < .35); o = ctr[todo] + (Vp[todo] - ctr[todo]) * k + Vn[todo] * .012; a = ao(o, Vn[todo], 14); best[todo] = np.maximum(best[todo], a)
dit('ombre ambiante', best.mean()); Lp = np.array([[l[0], l[1], 6.4] for l in LAMP]); lum = np.zeros(len(f)); 
def eclairer(p, n):
    s = np.zeros(len(p)); 
    for L in Lp: d = L - p; r2 = (d * d).sum(1); q = r2 < 900; dq = d[q]; r = np.sqrt(r2[q]); cl = (dq[:, 2] / r).clip(0, 1); s[q] += np.maximum((dq * n[q]).sum(1) / r, 0) * (.25 + .75 * cl) * 40 / (r2[q] + 6)
    return s
lum = eclairer(Vp, Vn); dit('lampes', np.percentile(lum, (50, 90, 99)))
F = Fichier(); T_ = iv.reshape(-1, 3); T_ = np.where((cote if False else np.ones((len(T_), 1))) > 0, T_, T_[:, ::-1])
fin = ((ar < .09) | (np.isin(np.round(AL * 100).sum(1), ()))) & (GR == 0) & (CO != 20); classe = np.where(GR == 1, 2, np.where(fin, 1, 0)); o = np.lexsort((classe, BK)); T_, Bt, Ct = T_[o], BK[o], classe[o]; g = (T_[:, 0] != T_[:, 1]) & (T_[:, 1] != T_[:, 2]) & (T_[:, 0] != T_[:, 2]); T_, Bt, Ct = T_[g], Bt[g], Ct[g]
s = T_.ravel(); _, i = np.unique(s, return_index=True); s = s[np.sort(i)]; od = np.empty(len(f), int); od[s] = np.arange(len(s)); T_ = od[T_]; blocs = []
for b in range(len(BL)):
    w = np.flatnonzero(Bt == b); 
    if not len(w): blocs.append([0, 0, 0, 0, 0, 0, 0, 0, 0]); continue
    n = [int((Ct[w] == k).sum()) for k in (0, 1, 2)]; blocs.append([int(w[0] * 3), n[0] * 3, n[1] * 3, n[2] * 3, *[float(x) for x in cb[b]], round(ray[b], 1), float(pas_b[b])])
for a in range(3): F.m(f'p{a}', delta(ip[f[s]][:, a].astype(np.int16)))
for a in range(2): F.m(f'u{a}', delta(iu[f[s]][:, a].astype(np.uint16)))
for a in range(3): F.m(f'c{a}', delta(cs[f[s]][:, a].astype(np.uint8)))
F.m('k', co[f[s]].astype(np.uint8)); F.m('a', delta(np.round(best[s].clip(0, 1) * 255).astype(np.uint8))); F.m('l', delta(np.round(np.sqrt((lum[s] / 2.2).clip(0, 1)) * 255).astype(np.uint8))); di = np.diff(T_.ravel(), prepend=0).astype(np.int32); F.m('i', zig(di).view(np.uint8).reshape(-1, 4).T[:3])
dit('blocs', len(blocs), 'sommets', len(s), 'triangles', len(T_), 'fins', int((Ct == 1).sum()))
# --- ce qui se voit de chaque point de route
bt = np.concatenate([BK[GR == 0]]); sv = es.EmbreeScene(); TriangleMesh(sv, P[GR == 0].astype(np.float32)); VU = []; nd = 60000
for x, y in RT:
    a = R.uniform(0, 2 * np.pi, nd); e = np.r_[R.uniform(-.04, .10, nd // 2), R.uniform(-.08, .8, nd - nd // 2)]; d = np.stack([np.cos(a) * np.cos(e), np.sin(a) * np.cos(e), np.sin(e)], 1).astype(np.float32); o = np.tile(np.array([x, y, 0], np.float32), (nd, 1)); o[:, 2] = np.where(np.arange(nd) % 2, 1.2, 3.8); h = sv.run(o, d); h = h[h >= 0]; VU.append(np.unique(bt[h]))
ch = np.linalg.norm(RT[:, None] - RT[None], axis=2) < 9.5; VU2 = [np.unique(np.concatenate([VU[j] for j in np.flatnonzero(ch[i])])) for i in range(len(RT))]; dit('blocs vus', np.mean([len(v) for v in VU2]), max(len(v) for v in VU2)); tri = np.array([b[1] / 3 + b[2] / 3 for b in blocs]); dit('triangles vus', np.mean([tri[v].sum() for v in VU2]), max(tri[v].sum() for v in VU2))
F.m('vp', np.round(RT * 10).astype(np.int16)); F.m('vn', np.array([len(v) for v in VU2], np.uint16)); F.m('vl', np.concatenate(VU2).astype(np.uint16)); F.ecrire('ville.bin', dict(blocs=blocs, noms=BL))
# --- sols
SOL = [[], [], []]; ns = 0
def poly_sol(g, k, z=0.):
    global ns
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < .02: continue
        r = [np.array(p.exterior.coords)[:-1]] + [np.array(h.coords)[:-1] for h in p.interiors]; v = np.concatenate(r); t = ec.triangulate_float64(v, np.cumsum([len(x) for x in r]).astype(np.uint32)).reshape(-1, 3); t = t.astype(np.int64)
        a = v[t]; sg = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); t[sg < 0] = t[sg < 0][:, ::-1]; SOL[0].append(np.c_[v, np.full(len(v), z)]); SOL[1].append(t + ns); SOL[2].append(np.full(len(v), k)); ns += len(v)
def bordure(g, z0, z1, k=2):
    global ns
    for p in getattr(g, 'geoms', [g]):
        for h in [p.exterior, *p.interiors]:
            c = np.array(h.coords); a, b = c[:-1], c[1:]; n = len(a); v = np.concatenate([np.c_[a, np.full(n, z0)], np.c_[b, np.full(n, z0)], np.c_[b, np.full(n, z1)], np.c_[a, np.full(n, z1)]]); i = np.arange(n); SOL[0].append(v); SOL[1].append(np.concatenate([np.stack([i, i + n, i + 2 * n], 1), np.stack([i, i + 2 * n, i + 3 * n], 1)]) + ns); SOL[2].append(np.full(len(v), k)); ns += len(v)
arr = lambda g, e=.004: shapely.set_precision(g, e)
Rv, TROT = arr(Rv), arr(TROT); ig = unary_union([ILOT_G['G1']]); poly_sol(Rv.difference(ig), 0); kerb = TROT.intersection(Rv.buffer(.16)); poly_sol(kerb, 2, .14); poly_sol(TROT.difference(Rv.buffer(.16)), 1, .14); bordure(Rv.difference(ig), 0, .14)
[poly_sol(Point(N[g]).buffer(RI, 40).difference(Point(N[g]).buffer(RI - .3, 40)), 2, .16) or poly_sol(Point(N[g]).buffer(RI - .3, 40), 3, .30) or bordure(Point(N[g]).buffer(RI, 40), 0, .16) or bordure(Point(N[g]).buffer(RI - .3, 40), .16, .30) for g in GIR]
PARC = W['PARC']; EGL = box(-139, 7.6, -91, 45); allee_j = unary_union([Polygon([(np.array(a) + np.array(e) * u + np.array([e[1], -e[0]]) * v).tolist() for u, v in ((-.1, -1.7), (-.1, 1.7), (11, 1.7), (11, -1.7))]) for a, e in W['jardins']])
for p in ILOTS:
    if p.equals(PARC) or p.symmetric_difference(PARC).area < 1: poly_sol(p.difference(W['ALLEES']), 3, .14); poly_sol(W['ALLEES'].difference(W['BASSIN']), 5, .14); poly_sol(W['BASSIN'], 10, .42); continue
    if p.area > 20000: p = p.difference(RCAMP).difference(Rv); 
    dalle = p.intersection(EGL); reste = p.difference(EGL); ecole = reste.intersection(box(62.6, -86, 85, -36)); reste = reste.difference(ecole); j = reste.intersection(allee_j); reste = reste.difference(allee_j); poly_sol(dalle, 1, .14); poly_sol(ecole, 11, .14); poly_sol(j, 5, .14); poly_sol(reste, 3, .12)
poly_sol(RCAMP.difference(Point(N['G2']).buffer(RI, 40)), 0); poly_sol(CH_I, 4); poly_sol(CH_E, 4); pris = unary_union([RCAMP, CH_I, CH_E, CADRE, Rv]); GRAND = box(-1750, -1750, 1750, 1750); FER = unary_union([Point(x + 6, y).buffer(26) for x, y, a, g in W['FERMES']]); verge = unary_union([pris.buffer(9), Point(N['G2']).buffer(40), FER]).buffer(1).difference(pris); poly_sol(verge, 3)
rs = np.random.default_rng(8); pp = []; 
while len(pp) < 230:
    p = rs.uniform(-1700, 1700, 2)
    if all(np.hypot(*(p - q)) > 130 for q in pp): pp.append(p)
CH = [q.intersection(GRAND) for q in voronoi_diagram(MultiPoint(pp), envelope=GRAND).geoms]; tout = unary_union([pris, verge]); champs = []
for q in CH: k = int(rs.choice([6, 6, 7, 7, 8, 9])); r = q.difference(tout); poly_sol(r, k); champs.append((q, k))
V_ = np.concatenate(SOL[0]); T_s = np.concatenate(SOL[1]); K_s = np.concatenate(SOL[2]); vil = (np.abs(V_[:, :2]) < 262).all(1)
F = Fichier(); F.m('p', np.stack([V_[:, 0], V_[:, 2], -V_[:, 1]], 1).astype(np.float32)); F.m('k', K_s.astype(np.uint8)); F.m('i', T_s.astype(np.uint32)); q = np.array([m[0] for m in MAR]).astype(np.float32); F.m('m', q); F.ecrire('sol.bin', dict(n=len(T_s))); dit('sol', len(V_), len(T_s))
# --- sol : ombre ambiante et lampes, vues de dessus
nx = 1024; Lx = 460.; x = (np.arange(nx) + .5) / nx * Lx - Lx / 2; X_, Y_ = np.meshgrid(x, -x); o = np.stack([X_, Y_, np.full(X_.shape, .2)], -1).reshape(-1, 3); up = np.tile([0, 0, 1.], (len(o), 1)); a = ao(o, up, 26).reshape(nx, nx); l = eclairer(o, up).reshape(nx, nx); from scipy.ndimage import gaussian_filter; a = gaussian_filter(a, .7)
Image.fromarray(np.dstack([(a.clip(0, 1) * 255), np.sqrt((l / 2.2).clip(0, 1)) * 255, a * 0]).astype(np.uint8)).save(f'{S_}/sol-ville.webp', quality=90, method=5); dit('sol-ville', a.mean(), l.max())
# --- arbres de campagne
TC = []; loin_ = unary_union([pris.buffer(11), FER.buffer(-8)]); lig_ = shapely.prepared.prep(loin_)
def planter(x, y, k, s):
    if not lig_.contains(Point(x, y)): TC.append([x, y, k, s])
for q, k in champs:
    if rs.random() < .62:
        C = np.array(q.exterior.coords)
        for a_, b_ in zip(C, C[1:]):
            if rs.random() < .45: L = np.linalg.norm(b_ - a_); [planter(*(a_ + (b_ - a_) * s / L + rs.normal(0, 1.2, 2)), int(rs.integers(0, 3)), rs.uniform(.9, 1.6)) for s in np.arange(rs.uniform(0, 9), L, rs.uniform(9, 17))]
for _ in range(34):
    c_ = rs.uniform(-1500, 1500, 2); r_ = rs.uniform(18, 60); sap = rs.random() < .45
    for _ in range(int(r_ * 1.5)): u = c_ + rs.normal(0, r_ / 2, 2); planter(*u, 3 if sap and rs.random() < .85 else int(rs.integers(0, 3)), rs.uniform(.9, 1.7))
for a_ in np.arange(0, 360, 1.9):
    for r_ in (612, 662, 672): 
        if rs.random() < .33: planter(*(pol(r_ + rs.uniform(-3, 3), a_)), 3 if rs.random() < .25 else int(rs.integers(0, 3)), rs.uniform(.8, 1.4))
for s in np.arange(30, longueur(ED['K']['P']) - 20, 14): [planter(*decale(coupe(ED['K']['P'], s, s + 1), c_ * rs.uniform(12, 15))[0], int(rs.integers(0, 3)), rs.uniform(1., 1.4)) for c_ in (-1, 1) if rs.random() < .75]
TC = [t for t in TC if not CADRE.buffer(8).contains(Point(t[0], t[1]))]; dit('arbres campagne', len(TC))
# --- panneaux : un seul dessin d'ensemble
import cairosvg, io; SVG = json.load(open(os.environ['PANNEAUX'])); codes = sorted({c for p in PAN for c in p['c']}); AT = Image.new('RGBA', (2048, 2048), (0, 0, 0, 0)); x = y = 0; UVP = {}; MAN = [c for c in codes if c not in SVG]; print('panneaux absents', MAN)
for c in sorted(codes, key=lambda c: -1 if c.startswith('D_') else 0):
    im = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=SVG[c].encode(), output_height=500 if c.startswith('D_') else 246))).convert('RGBA'); 
    if im.width > 1000: im = im.resize((1000, int(im.height * 1000 / im.width)))
    H_ = 510 if c.startswith('D_') else 256
    if x + im.width + 10 > 2048: x = 0; y += H_ if H_ == 256 else 510
    if H_ == 256 and y == 0: y = 510; x = 0
    AT.paste(im, (x + 5, y + 5)); UVP[c] = [(x + 5) / 2048, (y + 5) / 2048, (x + 5 + im.width) / 2048, (y + 5 + im.height) / 2048, im.width / im.height]; x += im.width + 10
AT = AT.crop((0, 0, 2048, y + 256)); h_ = AT.height; UVP = {c: [u[0], u[1] * 2048 / h_, u[2], u[3] * 2048 / h_, u[4]] for c, u in UVP.items()}; AT.save(f'{S_}/panneaux.webp', quality=88, method=6, exact=False); dit('panneaux', AT.size, len(codes))
j = lambda o: o.tolist() if hasattr(o, 'tolist') else o; r2 = lambda P: [[round(float(x), 3), round(float(-y), 3)] for x, y in P]
json.dump(dict(
    noeuds={n: dict(x=c[0], z=-c[1], reg=REG[n], cede=list(CEDE.get(n, ()))) for n, c in N.items()}, aretes=[dict(id=e['id'], a=e['a'], b=e['b'], P=r2(e['P']), sens=e['sens'], v=e['v'], park=list(e['park']), nom=e['nom']) for e in ED.values()], voies=[dict(id=v['id'], e=v['e'], sens=v['sens'], de=v['de'], vers=v['vers'], v=v['v'], P=r2(v['P'])) for v in VOIES], liens=[dict(n=l['n'], de=l['de'], vers=l['vers'], mv=l['mv'], P=r2(l['P']), se=l['se'] and round(l['se'], 2)) for l in LIENS], conf=CONF, axc=AXC,
    pp=[dict(n=p['n'], e=p['e'], c=r2([p['c']])[0], d=r2([p['d']])[0], r=r2([p['r']])[0], w=p['w']) for p in PP], feux=[dict(n=f['n'], e=f['e'], x=f['x'], z=-f['y'], a=f['a']) for f in FEUX], pan=[dict(c=p['c'], x=round(p['x'], 2), z=round(-p['y'], 2), a=round(p['a'], 4), h=p['h'], l=p['l']) for p in PAN], uvp=UVP,
    ar=dict(R=640, vd=AR['vd'], vg=AR['vg'], bau=AR['bau'], acc=AR['acc'], dec=AR['dec'], od=AR['od'], og=AR['og'], entree=r2(AR['entree']), sortie=r2(AR['sortie'])), lampes=[[round(l[0], 2), round(-l[1], 2), round(l[2], 3)] for l in LAMP], arbres=[[round(a[0], 2), round(-a[1], 2), a[2], a[3], round(a[4], 2), round(a[5], 2)] for a in ARB], arbresc=[[round(t[0], 1), round(-t[1], 1), t[2], round(t[3], 2)] for t in TC], obst=[[round(o[0], 2), round(-o[1], 2), o[2]] for o in W['OBST']], murs=[r2(m) for m in W['murs']], lieux={k: v for k, v in W['LIEUX'].items()}, parc=r2(PARC.exterior.coords), gir=dict(RG=RG, RI=RI, RA=RA)), open(f'{S_}/plan.json', 'w'), separators=(',', ':'), default=j); dit('plan', os.path.getsize(f'{S_}/plan.json') // 1000, 'Ko')
