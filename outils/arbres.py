# Trois arbres de ville et un sapin, allégés, avec ombre propre. -> monde/arbres.bin
import sys, os, gzip, json; sys.path.insert(0, '/root/bl/src'); from ville import *; S_ = '/root/jeu/site/public/monde'
bpy.ops.wm.read_factory_settings(use_empty=True); mats(); B, H, o_ = [], {}, 0; info = {}
def m(n, a):
    global o_; b = np.ascontiguousarray(a).tobytes(); H[n] = [o_, a.size, a.dtype.str[1:]]; b += b'\0' * (-len(b) % 4); B.append(b); o_ += len(b)
def tri(ob):
    me = ob.data; me.calc_loop_triangles(); return np.array([[me.vertices[i].co[:] for i in t.vertices] for t in me.loop_triangles]), np.array([[me.uv_layers[0].data[l].uv[:] for l in t.loops] for t in me.loop_triangles])
def ecrire(n, T, TU, L, LU, coul):
    k = np.r_[np.zeros(len(T)), np.full(len(L), 7)]; P = np.concatenate([T, L]); U = np.concatenate([TU * 0, LU]); c = L.reshape(-1, 3).mean(0); r = np.percentile(np.linalg.norm(L.reshape(-1, 3) - c, axis=1), 95); nt = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); nt /= np.linalg.norm(nt, axis=1)[:, None] + 1e-9; cq = L.reshape(-1, 6, 3).mean(1) if len(L) % 2 == 0 else None; cq = np.repeat(cq, 6, 0).reshape(-1, 3, 3)
    d = (L * .35 + cq * .65) - (c - (0, 0, r * .35)); nl = d / (np.linalg.norm(d, axis=2)[..., None] + 1e-9); nl = nl + (0, 0, .25); nl /= np.linalg.norm(nl, axis=2)[..., None]; N = np.concatenate([np.repeat(nt[:, None], 3, 1), nl]); e = np.linalg.norm(cq - c, axis=2) / r; al = np.clip(.18 + .85 * e ** 1.6, .15, 1) * np.clip(.72 + .28 * (cq[..., 2] - c[2]) / r, .45, 1); zt = T[..., 2]; at = np.clip(1 - (zt - c[2] + r) / r, .25, .9); A = np.concatenate([at, al])
    v = np.concatenate([P, N, U, k[:, None, None].repeat(3, 1), A[..., None]], 2).reshape(-1, 10); q = np.round(v * (500, 500, 500, 60, 60, 60, 500, 500, 1, 120)).astype(np.int32); u, i, iv = np.unique(q, axis=0, return_index=True, return_inverse=True); v = v[i]; m(n + 'p', v[:, :3].astype(np.float32)); m(n + 'n', np.round(v[:, 3:6] * 127).astype(np.int8)); m(n + 'u', np.round(v[:, 6:8] * 512).clip(0, 65535).astype(np.uint16)); m(n + 'k', v[:, 8].astype(np.uint8)); m(n + 'a', np.round(v[:, 9] * 255).astype(np.uint8)); m(n + 'i', iv.ravel().astype(np.uint16)); hi = v[:, :3]; info[n] = dict(h=float(hi[:, 2].max()), r=float(np.abs(hi[:, :2]).max()), c=coul); print(n, len(v), len(P))
for g, H_ in ((1, 7.2), (2, 6.6), (3, 7.0)): a, f = arbre(f'a{g}', g, H_, web=True); ecrire(f'a{g - 1}', *tri(a), *tri(f), [[.052, .115, .022], [.064, .125, .026], [.080, .125, .024]][g - 1])
R = np.random.default_rng(5); L, U = [], []; H_ = 9.5; q = Lot(); q.tube([(0, 0, 0), (0, 0, H_ * .9)], [.17, .04], M['ecorce'], 5)
for z in np.arange(1.0, H_ - .2, .42):
    r = (1 - z / H_) ** .9 * H_ * .25 + .12; n = max(4, int(5 + r * 4))
    for a in R.uniform(0, 6.28) + np.arange(n) * 6.283 / n + R.normal(0, .15, n):
        d = np.array([np.cos(a), np.sin(a), 0]); t = np.array([-d[1], d[0], 0]); w = .30 + .24 * r; b0, b1 = d * r * .1 + (0, 0, z + .32), d * r * 1.12 + (0, 0, z - .28 * r - .05); p = [b0 - t * w * .6, b1 - t * w, b1 + t * w, b0 + t * w * .6]; L += [[p[0], p[1], p[2]], [p[0], p[2], p[3]]]; U += [[(0, 0), (0, 1), (1, 1)], [(0, 0), (1, 1), (1, 0)]]
o = q.fini('ts'); ecrire('a3', *tri(o), np.array(L), np.array(U, float), [.035, .075, .035])
h = json.dumps(dict(info=info, t=H), separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 8) % 4); z = gzip.compress(b'N40J' + np.uint32(len(h)).tobytes() + h + b''.join(B), 9); open(S_ + '/arbres.bin', 'wb').write(z); print(len(z) // 1000, 'Ko')
