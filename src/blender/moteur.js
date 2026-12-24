// Moteur léger : décor calculé dans Blender (lumière comprise), véhicules et passants éclairés en direct.
import * as T from '../moteur/vendor/three.module.min.js';
export { T };
const V3 = (x, y, z) => new T.Vector3(x, y, z);
export const COULEURS = { bleu: 0x1f56c8, rouge: 0xb3151a, jaune: 0xe8ad0c, vert: 0x157f45, gris: 0x858c95, noir: 0x1b1d21, blanc: 0xeceded, orange: 0xe2690f, violet: 0x6a35a8 };
export const poids = { octets: 0, fichiers: {} };
async function lire(u) { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.arrayBuffer(); poids.octets += b.byteLength; poids.fichiers[u.split('/').pop()] = b.byteLength; return b; }
async function dezip(u) { const b = await lire(u); if (new Uint8Array(b, 0, 1)[0] !== 31) return b; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const TY = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
function ouvrir(b) { const n = new Uint32Array(b, 4, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), o = 8 + n; return { h, vue: ([d, l, t]) => new TY[t](b, o + d, l) }; }
async function image(u) { const b = await lire(u); return createImageBitmap(new Blob([b]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
async function texture(u, { rep = false, mip = true, aniso = 8 } = {}) {
  const im = await image(u), t = new T.Texture(im); t.flipY = false; t.colorSpace = T.NoColorSpace; t.wrapS = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
/* Même rendu des couleurs que Blender (AgX, contraste moyen-haut) : courbe relevée sur un nuancier. */
const COMMUN = `
precision highp float; precision highp sampler2DArray;
uniform float uExpo;
vec3 courbe(vec3 x){vec3 a=x*x,b=a*a;return 15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232;}
vec3 ton(vec3 c){
  c*=1.1044*uExpo; c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c;
  c=mat3(.856627153315983,.137318972929847,.11189821299995,.0951212405381588,.761241990602591,.0767994186031903,.0482516061458583,.101439036467562,.811302368396859)*c;
  c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.); c=clamp((c-.65034)*1.25231+.65034,0.,1.); c=courbe(c);
  float l=dot(c,vec3(.2126,.7152,.0722)); c=l+(c-l)*1.0405;
  c=mat3(1.1271005818144368,-.1413297634984383,-.14132976349843826,-.11060664309660323,1.157823702216272,-.11060664309660294,-.016493938717834573,-.016493938717834257,1.2519364065950405)*c;
  c=pow(max(c,0.),vec3(2.2)); c=clamp(mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c,0.,1.);
  return mix(c*12.92,1.055*pow(max(c,1e-9),vec3(1./2.4))-.055,step(.0031308,c));
}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
uniform sampler2D tReflet; uniform vec3 uSH[9]; uniform vec3 uSoleil,uDirS;
vec3 b3(vec3 v){return vec3(v.x,-v.z,v.y);}                 // axes du site -> axes de Blender
vec3 reflet(vec3 d,float lod){d=b3(d);vec2 u=vec2(atan(d.x,d.y)/6.2831853+.5,acos(clamp(d.z,-1.,1.))/3.14159265);vec3 c=textureLod(tReflet,u,lod).rgb;return c*c*2.5;}
vec3 ambiance(vec3 n){n=b3(n);return max(uSH[0]*.282095+uSH[1]*.488603*n.y+uSH[2]*.488603*n.z+uSH[3]*.488603*n.x+uSH[4]*1.092548*n.x*n.y+uSH[5]*1.092548*n.y*n.z+uSH[6]*.315392*(3.*n.z*n.z-1.)+uSH[7]*1.092548*n.x*n.z+uSH[8]*.546274*(n.x*n.x-n.y*n.y),0.);}
uniform vec3 uBrume; uniform float uDens;
vec3 brume(vec3 c,float d){return mix(uBrume,c,exp(-d*uDens));}
`;
const ECHELLES = `const vec2 E[10]=vec2[10](vec2(1.),vec2(2.),vec2(2.4),vec2(2.),vec2(1.),vec2(1.),vec2(1.),vec2(1.),vec2(1.),vec2(1.));`;
export class Decor {
  static async charger(base, commun) {
    const D = new Decor(), [b, sol, large, masque, refl, ciel] = await Promise.all([dezip(base + 'decor.bin'), texture(base + 'sol.webp', { aniso: 16 }), texture(base + 'large.webp', { aniso: 16 }), texture(base + 'masque.png', { mip: false }), texture(base + 'reflet.webp', { rep: true }), texture(base + 'ciel.webp', { rep: true, mip: false })]);
    const { h: { info, t }, vue } = ouvrir(b); D.info = info; const G = D.groupe = new T.Group();
    const s = info.soleil; D.dirS = V3(s[0], s[2], -s[1]);
    const U = D.uniformes = { uExpo: { value: 1 }, tReflet: { value: refl }, uSH: { value: (info.sh ?? Array(9).fill([.1, .1, .1])).map(v => V3(...v)) }, uSoleil: { value: V3(...(info.sun ?? [2, 1.8, 1.5])) }, uDirS: { value: D.dirS }, uBrume: { value: V3(.62, .74, .88) }, uDens: { value: .0009 }, tDetail: { value: commun.detail }, tSol: { value: sol }, tLarge: { value: large }, tMasque: { value: masque }, uPas: { value: info.pas }, uEch: { value: info.ech } };
    const cumul = a => { for (let i = 1; i < a.length; i++) a[i] += a[i - 1]; return a; }, L = (n, k) => vue(t[`${n}.${k}`]);
    const lot = (n, norm) => { const kp = info.lots[n].k ?? 1;
      const p = [0, 1, 2].map(a => cumul(L(n, 'p' + a))), nv = p[0].length, P = new Int16Array(nv * 4); for (let i = 0; i < nv; i++) { P[i * 4] = p[0][i]; P[i * 4 + 1] = p[2][i]; P[i * 4 + 2] = -p[1][i]; }
      const z = L(n, 'i'), ni = z.length / 3, I = new Uint32Array(ni); let v = 0; for (let i = 0; i < ni; i++) { const q = z[i] | z[i + ni] << 8 | z[i + 2 * ni] << 16; v += (q >>> 1) ^ -(q & 1); I[i] = v; }
      const at = { position: new T.BufferAttribute(P, 4) };
      if (norm) { const n0 = [0, 1, 2].map(a => L(n, 'n' + a)), N = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { N[i * 4] = n0[0][i]; N[i * 4 + 1] = n0[2][i]; N[i * 4 + 2] = -n0[1][i]; } at.nrm = new T.BufferAttribute(N, 4, true); }
      else { const c = [0, 1, 2].map(a => cumul(L(n, 'c' + a))), u = [0, 1].map(a => cumul(L(n, 'u' + a))), k = L(n, 'k'), C = new Uint8Array(nv * 4), UV = new Uint16Array(nv * 2); for (let i = 0; i < nv; i++) { C[i * 4] = c[0][i]; C[i * 4 + 1] = c[1][i]; C[i * 4 + 2] = c[2][i]; C[i * 4 + 3] = k[i]; UV[i * 2] = u[0][i]; UV[i * 2 + 1] = u[1][i]; } at.coul = new T.BufferAttribute(C, 4); at.uvd = new T.BufferAttribute(UV, 2); }
      const ix = new T.BufferAttribute(I, 1);
      return mat => { for (const [d, c, x, y, zz, r] of info.lots[n].b) { const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(ix); g.setDrawRange(d, c); g.boundingSphere = new T.Sphere(V3(x, zz, -y).divideScalar(kp), r / kp); const m = new T.Mesh(g, mat); m.scale.setScalar(kp); m.updateMatrix(); m.matrixAutoUpdate = false; m.renderOrder = mat.userData.ordre ?? 1; G.add(m); } };
    };
    const vs = (deb, corps) => `uniform float uPas; in vec4 aP; ${deb} out vec3 vM; void main(){ vec3 q=mat3(modelMatrix)*position.xyz*uPas; vM=q; ${corps} gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`.replace('in vec4 aP;', '');
    const M = (o, vert, frag) => new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, vertexShader: vert, fragmentShader: COMMUN + 'out vec4 sortie;' + frag, ...o });
    const teinte = `uniform float uEch; uniform sampler2DArray tDetail; in vec3 vC; flat in int vK; in vec2 vU; in vec3 vM;`;
    const vPlein = vs('in vec4 coul; in vec2 uvd; out vec3 vC; flat out int vK; out vec2 vU;', 'vC=coul.rgb/255.; vK=int(coul.a+.5); vU=uvd/512.;');
    const plein = f => { return M({ side: T.DoubleSide }, vPlein, teinte + f); };
    D.dessus = () => {};
    for (const n of ['plein', 'loin']) if (t[n + '.i']) lot(n)(plein(`void main(){ vec3 c=vC*vC*uEch; if(vK>0){ float d=texture(tDetail,vec3(vU,float(vK))).r; c*=pow(d*2.,1.5);} if(!gl_FrontFacing){ vec3 v=vM-cameraPosition, n=normalize(cross(dFdx(vM),dFdy(vM))); if(dot(n,v)>0.) n=-n; float l=dot(c,vec3(.33)); c=mix(vec3(.50,.43,.34)*(ambiance(n)+uSoleil*max(dot(n,uDirS),0.)*.45),c,smoothstep(.004,.02,l)); } sortie=vec4(ton(brume(c,length(vM-cameraPosition))),1.); }`));   // mur mitoyen découvert : enduit clair au lieu d'un vide
    if (t['feuilles.i']) lot('feuilles')(M({ side: T.DoubleSide, alphaToCoverage: true }, vPlein, teinte + `void main(){ vec4 d=texture(tDetail,vec3(vU,7.)); float l=textureQueryLodSafe(vU); float a=d.a*(1.+max(l,0.)*.28); a=clamp((a-.45)/max(fwidth(a),1e-3)+.5,0.,1.); if(a<.05) discard; vec3 c=vC*vC*uEch*mix(vec3(1.),d.rgb*1.9,.6)*1.05; sortie=vec4(ton(brume(c,length(vM-cameraPosition))),a); }`.replace('textureQueryLodSafe(vU)', 'log2(max(max(length(dFdx(vU)),length(dFdy(vU)))*512.,1.))')));
    const vN = vs('in vec4 nrm; out vec3 vN;', 'vN=nrm.xyz;'), fN = 'in vec3 vN; in vec3 vM;';
    lot('vitres', 1)(M({}, vN, fN + `void main(){ vec3 n=normalize(vN),v=normalize(vM-cameraPosition); n=normalize(n+.012*vec3(sin(vM.y*3.1+vM.x*2.3),sin(vM.x*2.7+vM.z*1.9),sin(vM.z*3.3+vM.y*2.1))); vec3 r=reflect(v,n); float f=.05+.95*pow(1.-abs(dot(n,v)),5.); r.y=abs(r.y)*.6+r.y*.4; sortie=vec4(ton(brume(vec3(.010,.009,.008)*ambiance(n)*3.+reflet(r,1.)*(f+.05),length(vM-cameraPosition))),1.); }`));
    if (t['verre.i']) { const m = M({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }, vN, fN + `void main(){ vec3 n=normalize(vN),v=normalize(vM-cameraPosition); if(dot(n,v)>0.) n=-n; vec3 r=reflect(v,n); float f=.06+.94*pow(1.-abs(dot(n,v)),5.); vec3 c=reflet(r,1.); f=min(f*1.2+.04,1.); sortie=vec4(ton(c)*f,f*.85+.10); }`); m.userData.ordre = 8; lot('verre', 1)(m); }
    // Sol : photo du sol prise de dessus dans Blender, nette au centre, plus légère au loin
    { const p = vue(t['sol.p']), g = new T.BufferGeometry(), P = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { P[i] = p[i]; P[i + 1] = p[i + 2]; P[i + 2] = -p[i + 1]; } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(vue(t['sol.i']).slice(), 1));
      const m = new T.Mesh(g, M({ side: T.DoubleSide }, `out vec3 vM; void main(){ vM=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`, `uniform sampler2D tSol,tLarge; uniform sampler2DArray tDetail; in vec3 vM; void main(){ vec2 q=vM.xz; float e=max(abs(q.x),abs(q.y)), k=smoothstep(29.,31.8,e); vec3 a=texture(tSol,clamp(q/64.+.5,0.,1.)).rgb, b=texture(tLarge,clamp(q/256.+.5,.002,.998)).rgb; vec3 c=mix(a,b,k); c=c*c*1.2; float d=length(vM-cameraPosition), g=texture(tDetail,vec3(q/2.1,1.)).r-.5; c*=1.+g*1.5*(1.-smoothstep(6.,30.,d)); sortie=vec4(ton(brume(c,d)),1.); }`)); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 2; G.add(m); }
    { const m = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.BackSide, depthWrite: false, depthTest: true, uniforms: { ...U, tCiel: { value: ciel } }, vertexShader: `out vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`, fragmentShader: COMMUN + `uniform sampler2D tCiel; in vec3 vD; out vec4 sortie; void main(){ vec3 d=normalize(vD); d.y=max(d.y,.006); vec3 e=b3(d); vec2 u=vec2(atan(e.x,e.y)/6.2831853+.5,acos(e.z)/3.14159265*1024./560.); vec3 c=textureLod(tCiel,u,0.).rgb; c=c*c*2.5; float s=dot(d,uDirS); c+=vec3(9.)*smoothstep(.99995,.99999,s); sortie=vec4(ton(c),1.); }` })); m.frustumCulled = false; m.renderOrder = 6; G.add(m); }
    return D;
  }
}
// Images de détail répétées, rangées en couches
export async function detail(u) {
  const im = await image(u), n = 512, k = im.height / n, c = new OffscreenCanvas(n, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, n, im.height).data;
  const t = new T.DataArrayTexture(new Uint8Array(d.buffer), n, n, k); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const VDYN = `in vec4 coul; in vec2 rug; out vec3 vM,vN,vO,vOn; out vec4 vC; out vec2 vR; void main(){ vec4 q=modelMatrix*vec4(position,1.); vM=q.xyz; vN=mat3(modelMatrix)*normal; vO=position; vOn=normal; vC=coul; vR=rug; gl_Position=projectionMatrix*viewMatrix*q; }`;
const FDYN = `uniform sampler2D tMasque; uniform vec3 uTeinte; uniform float uFond; in vec3 vM,vN,vO,vOn; in vec4 vC; in vec2 vR; out vec4 sortie;
float ombre(vec3 p){ vec2 q=p.xz-uDirS.xz*(p.y/uDirS.y); return texture(tMasque,q/128.+.5).r; }
#ifdef CARROSSERIE
uniform sampler2D tCoul,tEtat; uniform vec4 uG; uniform vec2 uE; uniform float uRo; const float W0=5.2,HH=4.2,H0=2.1,LV=2.6;
#endif
void main(){ vec3 n=normalize(vN),v=normalize(vM-cameraPosition),o=vOn; if(dot(n,v)>.25) n=-n; float ao=vC.a; vec3 base=lin(vC.rgb); float ru=vR.x,me=vR.y,verni=0.; vec3 em=vec3(0.); if(ru>.995&&me>.995){ em=base*1.6; base*=.25; ru=.3; me=0.; }
#ifdef CARROSSERIE
  vec3 p=vec3(vO.x,-vO.z,vO.y); vec3 m=normalize(vec3(o.x,-o.z,o.y)); float arche=min(length(p.yz-vec2(uE.x,uRo)),length(p.yz-vec2(uE.y,uRo))); vec2 u;
  if(arche<uRo+.055&&(abs(m.x)<.8||arche<uRo+.02)) u=vec2((uE.x-uG.x+.1)/W0,(uRo+H0)/HH); else if(abs(m.x)>.62) u=vec2((p.y-uG.x+.1)/W0,(p.z+H0)/HH); else if(p.y>uG.w) u=vec2((-p.x+LV*.5)/W0,p.z/HH); else u=vec2((p.x+LV*1.5)/W0,p.z/HH);
  u.y=1.-u.y; vec2 dx=dFdx(vO.xy)/W0, dy=dFdy(vO.xy)/W0; float ld=log2(max(length(fwidth(p))/W0*1196.,1.))-.5; vec4 a=textureLod(tCoul,u,ld); vec3 e=textureLod(tEtat,u,ld).rgb; base=mix(uTeinte,lin(a.rgb),a.a); ru=e.r; em=lin(a.rgb)*e.g*6.; verni=1.-a.a; me=.35*verni;
#endif
  float s=ombre(vM); vec3 r=reflect(v,n); float nv=clamp(-dot(n,v),0.,1.),fr=pow(1.-nv,5.),oc=clamp(ao*1.25-.05,0.,1.); float ns=max(dot(n,uDirS),0.);
  vec3 lum=ambiance(n)*ao+uSoleil*ns*s*smoothstep(.05,.3,ao);
  vec3 f0=mix(vec3(.04),base,me); float lod=ru*6.5; vec3 c=base*(1.-me)*lum+reflet(r,lod)*(f0+(1.-ru)*(1.-f0)*fr)*oc+em;
  vec3 h=normalize(uDirS-v); float nh=max(dot(n,h),0.),al=max(ru*ru,.02),dd=nh*nh*(al*al-1.)+1.; c+=uSoleil*s*ns*min(al*al/(dd*dd)*.25,12.)*f0;
  if(verni>0.){ float f=.04+.96*fr; c=c*(1.-f)+reflet(r,0.)*f*oc*verni; float d2=nh*nh*(.0009-1.)+1.; c+=uSoleil*s*ns*verni*min(.0009/(d2*d2)*.25*.05,6.); }
  sortie=vec4(ton(brume(c,length(vM-cameraPosition))),1.); }`;
const cacheM = {};
async function modeles(u) { return cacheM[u] ??= dezip(u).then(b => { const { h, vue } = ouvrir(b), r = {}; for (const n in h) { const m = h[n], p = vue(m.p), k = p.length / 3, P = new Float32Array(k * 3), N = vue(m.n), Q = new Int8Array(k * 3); for (let i = 0; i < k * 3; i += 3) { P[i] = p[i] / 1000; P[i + 1] = p[i + 2] / 1000; P[i + 2] = -p[i + 1] / 1000; Q[i] = N[i]; Q[i + 1] = N[i + 2]; Q[i + 2] = -N[i + 1]; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3, true)); g.setAttribute('coul', new T.BufferAttribute(vue(m.c).slice(), 4, true)); g.setAttribute('rug', new T.BufferAttribute(vue(m.r).slice(), 2, true)); g.setIndex(new T.BufferAttribute(vue(m.i).slice(), 1)); g.computeBoundingSphere(); r[n] = { g, meta: m.meta }; } return r; }); }
/* Ombre portée d'un objet mobile : sa silhouette aplatie au sol le long du soleil, là où le sol est au soleil. */
function ombrer(objet, D, haut = .021) {
  const O = D.matOmbre ??= new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: D.uniformes, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp,
    vertexShader: `uniform vec3 uDirS; out vec3 vM; void main(){ vec4 q=modelMatrix*vec4(position,1.); float h=modelMatrix[3].y>.08?.155:${haut}; q.xz-=uDirS.xz*((q.y-h)/uDirS.y); q.y=h; vM=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`,
    fragmentShader: `precision highp float; uniform sampler2D tMasque; in vec3 vM; out vec4 sortie; void main(){ float s=texture(tMasque,vM.xz/128.+.5).r; sortie=vec4(mix(vec3(1.),vec3(.52,.565,.64),s),1.); }` });
  const l = []; objet.traverse(o => { if (o.isMesh && !o.userData.ombre) l.push(o); }); for (const o of l) { const m = new T.Mesh(o.geometry, O); m.userData.ombre = 1; m.renderOrder = 4; m.frustumCulled = false; o.add(m); } return l;
}
function contact(D, L, l) {
  const M = D.matContact ??= new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, vertexShader: `out vec2 vU; out vec2 vT; void main(){ vU=position.xz*2.; vT=vec2(length(modelMatrix[0]),length(modelMatrix[2])); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; in vec2 vU,vT; out vec4 sortie; void main(){ vec2 q=(1.-abs(vU))*vT*.5; float k=smoothstep(0.,.75,q.x)*smoothstep(0.,.75,q.y); sortie=vec4(vec3(1.-.72*k),1.); }` });
  const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, M); m.scale.set(l + .7, 1, L + .7); m.position.y = .02; m.userData.ombre = 1; m.renderOrder = 3; return m;
}
export async function voiture(base, D, forme, couleur) {
  const [M, tc, te] = await Promise.all([modeles(`${base}${forme}.bin`), cacheM[forme + 'c'] ??= texture(`${base}${forme}_couleur.webp`), cacheM[forme + 'e'] ??= texture(`${base}${forme}_etat.webp`)]), me = M[forme + '_corps'].meta, U = D.uniformes, G = new T.Group();
  const gen = dynamique(D);
  const peinte = new T.ShaderMaterial({ glslVersion: T.GLSL3, defines: { CARROSSERIE: 1 }, uniforms: { ...U, uTeinte: { value: new T.Color(COULEURS[couleur] ?? couleur) }, tCoul: { value: tc }, tEtat: { value: te }, uG: { value: new T.Vector4(me.L0, me.L1, me.W, me.mid) }, uE: { value: new T.Vector2(...me.ess) }, uRo: { value: me.ro } }, vertexShader: VDYN, fragmentShader: COMMUN + FDYN });
  G.add(new T.Mesh(M[forme + '_corps'].g, peinte), new T.Mesh(M[forme + '_reste'].g, gen)); G.userData.roues = [];
  me.roues.forEach(([x, y, z], i) => { const r = new T.Mesh(M[forme + '_roue'].g, gen), p = new T.Group(); p.position.set(x, z, -y); if (me.retourne[i]) p.rotation.y = Math.PI; p.add(r); G.add(p); G.userData.roues.push([r, me.retourne[i] ? -1 : 1]); });
  for (const o of G.children) if (o.isMesh) o.renderOrder = 0; ombrer(G, D); G.add(contact(D, me.L1 - me.L0, me.W * 2)); G.userData.ro = me.ro; G.userData.L = me.L1 - me.L0; Object.assign(G.userData, { W: me.W, L0: me.L0, L1: me.L1 });
  G.userData.roule = d => { for (const [r, s] of G.userData.roues) r.rotation.x -= s * d / me.ro; }; return G;
}
export async function passant(base, D, n) {
  const M = await modeles(`${base}passant${n}.bin`), im = Object.keys(M).sort((a, b) => +a.split('_')[1] - b.split('_')[1]).map(k => M[k].g), gen = dynamique(D);
  const G = new T.Group(), m = new T.Mesh(im[0], gen); G.add(m); ombrer(G, D); const o = m.children[0], c = contact(D, .25, .25); c.position.y = .16 - .13; G.add(c);
  G.userData.marche = t => { const g = im[Math.floor(((t % 1) + 1) % 1 * im.length)]; m.geometry = o.geometry = g; }; G.userData.pas = 1.5; return G;
}
export const cap = (dx, dz) => Math.atan2(-dx, -dz);

/* Habitacle : planche de bord éclairée par Blender, compteur vivant, rétroviseur qui montre vraiment l'arrière. */
export async function habitacle(base, D) {
  const M = await modeles(base + 'habitacle.bin'), G = new T.Group(), U = D.uniformes, B = (x, y, z) => V3(x, z, -y);
  const m = new T.Mesh(M.habitacle.g, new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, vertexShader: `in vec4 coul; out vec3 vC; void main(){ vC=coul.rgb; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: COMMUN + `in vec3 vC; out vec4 sortie; void main(){ sortie=vec4(ton(vC*vC*1.6),1.); }` })); m.renderOrder = -2; G.add(m); const glaces = [];
  { const g0 = M.habitacle.g, I = g0.index.array, P = g0.attributes.position, A = [], Z = []; for (let i = 0; i < I.length; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += P.getX(I[i + k]) / 3; y += P.getY(I[i + k]) / 3; z += P.getZ(I[i + k]) / 3; } (x > -.22 && x < .10 && y > 1.24 && z > -.70 && z < -.38 ? Z : A).push(I[i], I[i + 1], I[i + 2]); }
    const f = L => { const g = new T.BufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(L); g.boundingSphere = new T.Sphere(V3(), 5); return g; }; m.geometry = f(A); const n = new T.Mesh(f(Z), m.material); n.renderOrder = -2; G.add(n); glaces.push(n); }
  const quad = (P, mat) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P.flatMap(p => p.toArray())), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(P.length === 4 ? [0, 0, 1, 0, 1, 1, 0, 1] : P.uv), 2)); const I = []; for (let i = 1; i < P.length - 1; i++) I.push(0, i, i + 1); g.setIndex(I); const q = new T.Mesh(g, mat); q.renderOrder = -1; G.add(q); return q; };
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 210; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.NoColorSpace; tx.anisotropy = 4; let avant = -1;
  const vv = `out vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, g = (u, v) => B(-.36 + u, .859 + v * .22, .905 + v);
  quad([g(-.118, -.048), g(.118, -.048), g(.118, .048), g(-.118, .048)], new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, uniforms: { t: { value: tx } }, vertexShader: vv, fragmentShader: `precision highp float; uniform sampler2D t; in vec2 vU; out vec4 s; void main(){ s=vec4(texture(t,vU).rgb,1.); }` }));
  G.userData.vitesse = (k, cg, phase) => { k = Math.round(k); const etat = k + (cg && phase ? cg : ''); if (etat === avant) return; avant = etat; const x = cv.getContext('2d'); x.fillStyle = '#07090c'; x.fillRect(0, 0, 512, 210); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 112px system-ui,sans-serif'; x.fillText(k, 256, 92); x.fillStyle = '#9fb0bd'; x.font = '500 28px system-ui,sans-serif'; x.fillText('km/h', 256, 170); x.lineWidth = 9; for (const [cx, c, v, l] of [[86, '#e8b400', Math.min(1, .16 + k / 90), 'moteur'], [426, '#3f9be0', .62, '62 %']]) { x.strokeStyle = '#2b3a46'; x.beginPath(); x.arc(cx, 105, 56, 2.44, 6.98); x.stroke(); x.strokeStyle = c; x.beginPath(); x.arc(cx, 105, 56, 2.44, 2.44 + 4.54 * v); x.stroke(); x.fillStyle = '#dfe7ec'; x.font = '600 21px system-ui,sans-serif'; x.fillText(l, cx, 106); } if (cg === 'D' || cg === 'G') { const q = cg === 'D' ? 1 : -1; x.fillStyle = phase ? '#35d05a' : '#17351f'; x.beginPath(); [[-24, -11], [2, -11], [2, -26], [30, 0], [2, 26], [2, 11], [-24, 11]].forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](256 + q * 78 + q * u * .8, 34 + v * .8)); x.fill(); } tx.needsUpdate = true; };
  const o = V3(-.36, 0, 1.22), r = V3(-.075, .56, 1.352), nn = o.clone().sub(r).normalize().add(V3(-.02, -1.85, 1.235).sub(r).normalize()).normalize(), ex = nn.clone().cross(V3(0, 0, 1)).normalize(), ez = ex.clone().cross(nn).normalize(); ex.negate();
  const cible = new T.WebGLRenderTarget(384, 120, { samples: 4 }), pts = []; pts.uv = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i < 6; i++) { const a = (a0 + i * 18) * Math.PI / 180, u = sx * .069 + .025 * Math.cos(a), w = sz * .004 + .025 * Math.sin(a), p = r.clone().addScaledVector(ex, u).addScaledVector(ez, w).addScaledVector(nn, .0012); pts.push(B(p.x, p.y, p.z)); pts.uv.push(.5 - u / .188 * 1, .5 + w / .058); }
  const glace = quad(pts, new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, uniforms: { t: { value: cible.texture } }, vertexShader: vv, fragmentShader: `precision highp float; uniform sampler2D t; in vec2 vU; out vec4 s; void main(){ s=vec4(texture(t,vU).rgb*.93,1.); }` }));
  glaces.push(glace); G.userData.montrer = v => { for (const q of glaces) q.visible = v; };
  const cr = new T.PerspectiveCamera(6.4, 188 / 58, .5, 400), d = r.clone().sub(o).normalize(), e = d.clone().addScaledVector(nn, -2 * d.dot(nn)); 
  G.userData.retro = (R, S, p, a = 0) => { const Y = V3(0, 1, 0); cr.fov = 2 * Math.atan(.029 / .64) * 57.3 * 1.25; cr.position.copy(p).add(B(r.x, r.y, r.z).applyAxisAngle(Y, a)); cr.lookAt(cr.position.clone().add(B(e.x, e.y, e.z).applyAxisAngle(Y, a))); cr.updateProjectionMatrix(); G.visible = false; R.setRenderTarget(cible); R.clear(); R.render(S, cr); R.setRenderTarget(null); G.visible = true; };
  return G;
}

const dynamique = D => D.matDyn ??= new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, uniforms: { ...D.uniformes, uTeinte: { value: V3(1, 1, 1) } }, vertexShader: VDYN, fragmentShader: COMMUN + FDYN });
/* Camion, bus, moto, feu : un seul maillage, peint d'avance. */
export async function engin(base, D, n) {
  const M = await modeles(`${base}${n}.bin`), { g, meta } = M[n], G = new T.Group(); G.add(new T.Mesh(g, dynamique(D))); ombrer(G, D); const feu = n.startsWith('feu'), L = feu ? .3 : meta.L1 - meta.L0, c = contact(D, L, feu ? .3 : Math.min(meta.W * 2, 2.5)); c.position.z = feu ? 0 : -(meta.L0 + meta.L1) / 2; if (feu) { G.children[0].position.y = .13; c.position.y = .15; } G.add(c); G.userData = { L, W: meta.W, L0: meta.L0, L1: meta.L1 }; return G;
}
/* Clignotants : quatre petites lampes au plus, allumées et éteintes par l'appelant. s = 1 à droite, -1 à gauche. */
const PLACES = { voiture: [.80, .80, .72, .10, .045], utilitaire: [.88, 1.0, .86, .07, .10], camion: [1.02, .92, .95, .08, .07], bus: [1.10, 1.12, .95, .07, .10], moto: [.20, .86, .88, .035, .03] };
let gCube, mCl;
export function clignotant(G, k, s) {
  const [x, za, zv, l, h] = PLACES[k], u = G.userData, r = []; gCube ??= new T.BoxGeometry(2, 2, 2); mCl ??= new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: `void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; out vec4 c; void main(){ c=vec4(1.,.60,.05,1.); }` });
  const bord = k === 'moto' ? .32 : k === 'voiture' ? .07 : .02; for (const [z, y] of [[-u.L1 + bord, zv], [-u.L0 - bord, za]]) { const m = new T.Mesh(gCube, mCl); m.scale.set(l, h, .045); m.position.set(s * (k === 'moto' ? x : (u.W ?? x) - l - .06), y, z); m.userData.ombre = 1; G.add(m); r.push(m); } return r;
}
/* Marquage blanc posé sur la photo du sol, éclairé et usé comme elle. */
export function marques(D, Q) {
  const P = [], I = []; for (const q of Q) { const k = P.length / 3; for (const [x, z] of q) P.push(x, .012, z); I.push(k, k + 1, k + 2, k, k + 2, k + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
  const m = new T.Mesh(g, D.matMarque ??= new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, uniforms: D.uniformes, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, vertexShader: `out vec3 vM; void main(){ vec4 q=modelMatrix*vec4(position,1.); vM=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`, fragmentShader: COMMUN + `uniform sampler2D tMasque; uniform sampler2DArray tDetail; in vec3 vM; out vec4 sortie; void main(){ vec3 n=vec3(0.,1.,0.); float s=texture(tMasque,vM.xz/128.+.5).r, d=length(vM-cameraPosition), g=texture(tDetail,vec3(vM.xz/2.1,1.)).r, w=texture(tDetail,vec3(vM.xz/.7,1.)).r; float u=smoothstep(.20,.42,w)*.10+.90; vec3 c=vec3(.70,.70,.68)*u*(.85+.3*g)*(ambiance(n)*.92+uSoleil*uDirS.y*s); sortie=vec4(ton(brume(c,d)),1.); }` })); m.renderOrder = 2.5; m.frustumCulled = false; m.userData.propre = 1; return m;
}
/* Panneau : la plaque officielle, son dos en tôle et son mât. */
export async function panneau(base, D, n) {
  const t = await (cacheM.panneaux ??= texture(base + 'panneaux.webp', { aniso: 8 })), G = new T.Group(), dy = dynamique(D), h = 1.0925, y = 2.43;
  const { mat, dos, plaque } = D.panneaux ??= (() => {
    const uni = (g, c, r, m) => { const k = g.attributes.position.count, C = new Uint8Array(k * 4), Q = new Uint8Array(k * 2); for (let i = 0; i < k; i++) { C.set(c, i * 4); Q.set([r, m], i * 2); } g.setAttribute('coul', new T.BufferAttribute(C, 4, true)); g.setAttribute('rug', new T.BufferAttribute(Q, 2, true)); return g; };
    const f = `uniform sampler2D tMasque,t; in vec3 vM,vN,vO,vOn; in vec2 vU; out vec4 sortie; float ombre(vec3 p){ vec2 q=p.xz-uDirS.xz*(p.y/uDirS.y); return texture(tMasque,q/128.+.5).r; }`;
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, alphaToCoverage: true, uniforms: { ...D.uniformes, t: { value: t } }, vertexShader: `out vec3 vM,vN; out vec2 vU; void main(){ vec4 q=modelMatrix*vec4(position,1.); vM=q.xyz; vN=mat3(modelMatrix)*normal; vU=uv; gl_Position=projectionMatrix*viewMatrix*q; }`, fragmentShader: COMMUN + `uniform sampler2D t,tMasque; in vec3 vM,vN; in vec2 vU; out vec4 sortie; void main(){ vec4 a=texture(t,vU); float k=clamp((a.a-.5)/max(fwidth(a.a),1e-3)+.5,0.,1.); if(k<.05) discard; vec3 n=normalize(vN), v=normalize(vM-cameraPosition); bool dos=!gl_FrontFacing; if(dos) n=-n; vec2 q=vM.xz-uDirS.xz*(vM.y/uDirS.y); float s=texture(tMasque,q/128.+.5).r; vec3 b=dos?vec3(.27,.30,.33):lin(a.rgb); vec3 c=b*(ambiance(n)+uSoleil*max(dot(n,uDirS),0.)*s+(dos?0.:.50*uSoleil.g*(1.-min(1.,2.*max(dot(n,uDirS),0.)*s))))+reflet(reflect(v,n),4.)*.035; sortie=vec4(ton(brume(c,length(vM-cameraPosition))),k); }` });
    return { mat: uni(new T.CylinderGeometry(.038, .038, 2.9, 14), [150, 155, 160, 235], 110, 200), plaque: m };
  })();
  const p = new T.PlaneGeometry(h, h), u = p.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (n + u.getX(i)) / 4, 1 - u.getY(i)); const q = new T.Mesh(p, plaque); q.position.set(0, y, .06); q.userData.propre = 1; const m = new T.Mesh(mat, dy); m.position.y = 1.45 + .13; G.add(q, m); ombrer(m, D); return G;
}
export function liberer(G) { G.traverse(o => { if (o.userData.propre) o.geometry.dispose(); }); }
