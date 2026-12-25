// Lumière commune à tout le monde du jeu : soleil et ombres, ciel, lampadaires, phares, pluie, neige, brouillard, nuit.
import { T } from './fichiers.js';
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), V4 = (x = 0, y = 0, z = 0, w = 0) => new T.Vector4(x, y, z, w);
const SH = [[1.286, 1.3899, 1.6578], [-.0062, -.0656, -.146], [.0907, .2518, .5451], [-.0017, -.0325, -.067], [.0048, .0041, .0058], [-.0092, -.0307, -.06], [-.054, -.0284, .0195], [-.0099, -.0188, -.0292], [-.0072, -.0049, -.0031]];
export const U = {
  uExpo: { value: .889 }, tReflet: { value: null }, tCiel: { value: null }, tDetail: { value: null }, tLum: { value: null }, tOmbre: { value: null }, tRelief: { value: null }, mOmbre: { value: new T.Matrix4() }, uOmbre: { value: 1 },
  uSH: { value: SH.map(v => V3(...v)) }, uAmb: { value: V3(1, 1, 1) }, uSoleil: { value: V3(4.282, 3.651, 2.877) }, uDirS: { value: V3(-.32139, .76604, .55667) }, uTour: { value: 0 },
  uKR: { value: V3(1, 1, 1) }, uZen: { value: V3(.1, .2, .5) }, uHor: { value: V3(.6, .7, .8) }, uVoile: { value: 0 }, uNuit: { value: 0 }, uBrume: { value: V3(.62, .74, .88) }, uDens: { value: .0009 },
  uLampe: { value: V3() }, uFenetre: { value: 0 }, uMouille: { value: 0 }, uNeige: { value: 0 }, uTemps: { value: 0 }, uFin: { value: 1 },
  uPhP: { value: V3() }, uPhD: { value: V3(0, 0, -1) }, uPhI: { value: 0 }, uPhH: { value: 0 }, uGyro: { value: V4() }
};
export const COMMUN = `
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform float uFin,uExpo,uVoile,uNuit,uDens,uFenetre,uMouille,uNeige,uTemps,uPhI,uPhH,uOmbre,uTour; uniform vec3 uSH[9],uAmb,uSoleil,uDirS,uKR,uZen,uHor,uBrume,uLampe,uPhP,uPhD; uniform vec4 uGyro;
uniform sampler2D tReflet,tLum; uniform sampler2DArray tDetail; uniform sampler2DShadow tOmbre; uniform mat4 mOmbre;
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
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1,0),vec2(12.9,78.2)),dot(i+vec2(0,1),vec2(12.9,78.2)),dot(i+vec2(1,1),vec2(12.9,78.2))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
vec3 b3(vec3 v){return vec3(v.x,-v.z,v.y);}
vec2 polaire(vec3 d,float h){d=b3(d);return vec2(atan(d.x,d.y)/6.2831853+.5+uTour,acos(clamp(d.z,-1.,1.))/3.14159265*h);}
vec3 voute(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uZen,1.-pow(1.-h,4.));float s=max(dot(d,uDirS),0.);return c+uSoleil*.035*pow(s,14.)*(1.-uVoile);}
vec3 reflet(vec3 d,float lod){vec3 c=textureLod(tReflet,polaire(d,1.),lod).rgb;c=c*c*2.5*uKR;vec3 v=mix(uBrume*.35,voute(d),smoothstep(-.05,.15,d.y));return mix(c,v,uVoile*.75);}
vec3 ambiance(vec3 n){n=b3(n);vec3 a=max(uSH[0]*.282095+uSH[1]*.488603*n.y+uSH[2]*.488603*n.z+uSH[3]*.488603*n.x+uSH[4]*1.092548*n.x*n.y+uSH[5]*1.092548*n.y*n.z+uSH[6]*.315392*(3.*n.z*n.z-1.)+uSH[7]*1.092548*n.x*n.z+uSH[8]*.546274*(n.x*n.x-n.y*n.y),0.);return mix(a,vec3(.47)*(.62+.38*n.z),uVoile)*uAmb+uSoleil*vec3(.040,.040,.036)*(1.-uVoile)*(.8-.2*n.z);}
vec3 brume(vec3 c,float d){float k=exp(-d*uDens-d*d*uDens*uDens*.35);return mix(uBrume,c,k);}
float ombre(vec3 p,vec3 n){ if(uOmbre<.01) return 0.; vec4 q=mOmbre*vec4(p+n*.045,1.); vec3 s=q.xyz; if(any(lessThan(s.xy,vec2(.004)))||any(greaterThan(s.xy,vec2(.996)))) return uOmbre; float e=.00045,r=texture(tOmbre,vec3(s.xy+vec2(-e,-e*.4),s.z))+texture(tOmbre,vec3(s.xy+vec2(e*.4,-e),s.z))+texture(tOmbre,vec3(s.xy+vec2(e,e*.4),s.z))+texture(tOmbre,vec3(s.xy+vec2(-e*.4,e),s.z)); return r*.25*uOmbre; }
vec3 phares(vec3 p,vec3 n){ if(uPhI<.01) return vec3(0.); vec3 v=p-uPhP; float d=length(v); if(d>130.) return vec3(0.); v/=d; float a=dot(v,uPhD), y=v.y-uPhD.y; vec3 g=cross(uPhD,vec3(0.,1.,0.)); float l=dot(v,g); float larg=exp(-l*l*9.)*step(0.,a); float coup=mix(smoothstep(.004,-.018,y+.0-max(l,0.)*.03),smoothstep(.22,-.02,y),uPhH); float I=larg*coup*uPhI*(760.+uPhH*1900.)/(d*d+110.); return vec3(1.,.96,.88)*I*max(dot(n,-v)*.75+.25,0.)*exp(-d*uDens*.6); }
vec3 gyro(vec3 p,vec3 n){ if(uGyro.w<.01) return vec3(0.); vec3 v=uGyro.xyz-p; float d2=dot(v,v); return vec3(.05,.18,1.)*uGyro.w*60./(d2+20.)*max(dot(n,normalize(v))*.6+.4,0.); }
`;
const mel = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
/* Ambiances : heure (jour, soir, nuit) et météo (sec, pluie, brouillard, neige). */
export function regler({ heure = 'jour', meteo = 'sec' }) {
  const couvert = meteo !== 'sec', s = heure === 'soir', n = heure === 'nuit', S = (k, ...v) => U[k].value.set(...v);
  let el = s ? 9 : n ? 30 : 48, az = s ? -62 : -30; el *= Math.PI / 180; az *= Math.PI / 180; S('uDirS', Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); U.uTour.value = 0; { const d = U.uDirS.value, b = Math.atan2(d.x, -d.z) / 6.2831853, b0 = Math.atan2(-.32139, -.55667) / 6.2831853; U.uTour.value = b0 - b; }
  U.uVoile.value = couvert ? 1 : 0; U.uNuit.value = n ? 1 : s ? .25 : 0; U.uMouille.value = meteo === 'pluie' ? 1 : meteo === 'brouillard' ? .25 : 0; U.uNeige.value = meteo === 'neige' ? 1 : 0; U.uOmbre.value = couvert || n ? 0 : 1;
  let sol = s ? [4.6, 2.35, .95] : [4.282, 3.651, 2.877], amb = s ? [.62, .56, .66] : [1, 1, 1], kr = s ? [.75, .55, .5] : [1, 1, 1], zen = s ? [.12, .17, .36] : [.13, .27, .62], hor = s ? [1.15, .58, .28] : [.62, .78, .98], br = s ? [.78, .52, .40] : [.55, .69, .86], expo = s ? 1.02 : .889;
  if (couvert) { const g = meteo === 'neige' ? 1.25 : meteo === 'pluie' ? .72 : 1; amb = [1.15 * g, 1.2 * g, 1.28 * g]; zen = mel([.42, .46, .52], [.42, .46, .52], 0).map(x => x * g); hor = [.62 * g, .66 * g, .72 * g]; br = [.50 * g, .54 * g, .59 * g]; kr = [.7, .75, .85]; if (s) { amb = amb.map((x, i) => x * [.42, .40, .46][i]); zen = zen.map((x, i) => x * [.34, .36, .46][i]); hor = hor.map((x, i) => x * [.48, .42, .42][i]); br = br.map((x, i) => x * [.44, .40, .43][i]); kr = kr.map(x => x * .4); } }
  if (n) { amb = couvert ? [.040, .040, .048] : [.026, .031, .048]; zen = couvert ? [.010, .010, .012] : [.0022, .004, .011]; hor = couvert ? [.022, .020, .020] : [.010, .012, .022]; br = meteo === 'neige' ? [.035, .036, .042] : [.012, .013, .019]; kr = [.012, .014, .022]; expo = 1.35; if (meteo === 'neige') amb = amb.map(x => x * 1.7); }
  S('uSoleil', ...(U.uOmbre.value ? sol : [0, 0, 0])); S('uAmb', ...amb); S('uKR', ...kr); S('uZen', ...zen); S('uHor', ...hor); S('uBrume', ...br); U.uExpo.value = expo;
  U.uDens.value = { sec: .00085, pluie: .0035, brouillard: .030, neige: .0085 }[meteo]; const l = n ? 1 : s ? .35 : meteo === 'brouillard' ? .2 : 0; S('uLampe', 1.95 * l, 1.36 * l, .78 * l); U.uFenetre.value = n ? 1 : s ? .55 : couvert ? .18 : 0; return { nuit: n, sombre: n || s || couvert };
}
/* Carte d'ombre du décor fixe, refaite quand on s'éloigne. */
export class Ombre {
  constructor(R, taille = 2048, cote = 240) { this.R = R; this.cote = cote; const t = this.t = new T.WebGLRenderTarget(taille, taille, { depthBuffer: true, stencilBuffer: false }); t.depthTexture = new T.DepthTexture(taille, taille, T.UnsignedIntType); t.depthTexture.compareFunction = T.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = T.LinearFilter; U.tOmbre.value = t.depthTexture; this.cam = new T.OrthographicCamera(-cote / 2, cote / 2, cote / 2, -cote / 2, 1, 420); this.scene = new T.Scene(); this.scene.matrixWorldAutoUpdate = true; this.x = this.z = 1e9; }
  faire(x, z, force) {
    if (U.uOmbre.value < .01) { if (this.x === 1e9) { this.R.setRenderTarget(this.t); this.R.clear(); this.R.setRenderTarget(null); this.x = 1e8; } return false; }
    if (!force && Math.hypot(x - this.x, z - this.z) < 32) return false; this.x = x; this.z = z; const c = this.cam, d = U.uDirS.value; const y = this.sol?.(x, z) ?? 0; c.position.set(x, y, z).addScaledVector(d, 210); c.up.set(0, 1, 0); c.lookAt(x, y, z); c.updateMatrixWorld(); c.updateProjectionMatrix();
    this.avant?.(x, z); const R = this.R; R.setRenderTarget(this.t); R.clear(); R.render(this.scene, c); R.setRenderTarget(null); U.mOmbre.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .4985, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); return true;
  }
}
