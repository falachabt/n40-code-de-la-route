// Le pare-brise : gouttes ou flocons qui s'accumulent, balais qui passent, lave-glace.
import { T } from './fichiers.js';
import { mat } from './monde.js';
import { borne } from './reseau.js';
const PER = [0, 1.55, 1.35, .82], CYCLE = [0, 4.6, 1.35, .82], A0 = .10, A1 = 1.92;       // intermittent, normal, rapide
export class PareBrise {
  constructor(cab) {
    const g = new T.BufferGeometry(), q = [[-.80, .90, -1.06], [.80, .90, -1.06], [.66, 1.45, -.36], [-.66, 1.45, -.36]]; g.setAttribute('position', new T.BufferAttribute(new Float32Array(q.flat()), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1.6, 0, 1.46, .89, .14, .89]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.u = { uEau: { value: 0 }, uTc: { value: 9 }, uDep: { value: 0 }, uPer: { value: 1.35 }, uCyc: { value: 1.35 }, uAng: { value: A0 }, uJet: { value: 0 }, uVit: { value: 0 } };
    this.m = new T.Mesh(g, mat({ transparent: true, depthWrite: false, side: T.DoubleSide }, `out vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `
uniform float uEau,uTc,uDep,uPer,uCyc,uAng,uJet,uVit; in vec2 vU;
float ec(vec2 p,vec2 c,float R){ vec2 d=p-c; float r=length(d); if(r>R||r<.10) return 1e3; float a=atan(d.y,d.x); if(a<${A0.toFixed(2)}||a>${A1.toFixed(2)}) return 1e3; float f=(a-${A0.toFixed(2)})/${(A1 - A0).toFixed(2)}; float t1=acos(1.-2.*f)/6.28318*uPer,t2=uPer-t1; float e=uTc>t2?uTc-t2:uTc>t1?uTc-t1:uTc+uCyc-t2; return e+uDep; }
float bal(vec2 p,vec2 c,float R){ vec2 d=p-c,u=vec2(cos(uAng),sin(uAng)); float l=dot(d,u),n=abs(dot(d,vec2(-u.y,u.x))); float k=smoothstep(.0075,.0045,n)*step(.09,l)*step(l,R); return max(k,smoothstep(.0045,.0025,n)*step(0.,l)*step(l,.1)); }
void main(){ vec2 p=vU; float e=min(ec(p,vec2(.34,-.02),.72),ec(p,vec2(.92,-.02),.66)); float nei=uNeige, q=min(uEau,e>900.?uEau:clamp(e*(nei>.5?.22:.42)*uEau,0.,1.)); vec3 lum=ambiance(vec3(0.,1.,0.))*.62+uLampe*.10+vec3(1.,.96,.88)*uPhI*uNuit*.03; vec3 c=vec3(0.); float a=0.;
 for(int k=0;k<2;k++){ float n=k==0?30.:58.; vec2 s=p*n; s.y+=k==0?uTemps*.05*uVit:0.; vec2 i=floor(s),f=fract(s); vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i,vec2(39.3,11.1)),dot(i,vec2(73.1,52.2)),dot(i,vec2(9.7,31.4))))*43758.5); float on=step(h.x,q*(k==0?.62:.85)); vec2 o=f-.5-(h.yz-.5)*.5; o.y*=nei>.5?1.:.82; float r=(.12+.26*h.w)*(nei>.5?1.25:1.); float d=length(o)/r; if(on>.5&&d<1.){ float b=nei>.5?.95:mix(.45,1.5,smoothstep(-.7,.9,-o.y/r))+.9*smoothstep(.45,.15,length(o/r-vec2(-.3,.35))); float al=smoothstep(1.,.72,d)*(nei>.5?.86:.62); c=mix(c,lum*b,al); a=max(a,al); } }
 float film=q*(nei>.5?.20:.13); c=mix(lum*.8,c,a/max(a+film,1e-3)); a=max(a,film); a=max(a,uJet*.5*smoothstep(.0,.6,bruit(p*22.+uTemps*3.)));
 float bl=max(bal(p,vec2(.34,-.02),.72),bal(p,vec2(.92,-.02),.66)); c=mix(ton(c),vec3(.02),bl); a=max(a,bl); float bord=smoothstep(0.,.02,p.y); sortie=vec4(c,a*bord); }`, this.u)); this.m.renderOrder = 12; this.m.frustumCulled = false; cab.g.add(this.m); cab.devant(this.m); this.mode = 0; this.tc = 9; this.reste = 0;
  }
  lancer() { this.jet = 1; this.reste = 3; if (!this.actif) { this.tc = 0; } }
  maj(dt, meteo, mode, v) {
    const u = this.u, pluie = meteo === 'pluie' ? 1 : meteo === 'neige' ? 1 : 0; const m = this.reste > 0 && !mode ? 2 : mode; if (m && !this.actif) { this.tc = 0; this.actif = 1; u.uDep.value = 0; } if (m) this.enc = m;
    const e = this.enc ?? 2; if (this.actif) { this.tc += dt; if (this.tc > CYCLE[e]) { this.tc -= CYCLE[e]; if (this.reste > 0) this.reste--; if (!m) { this.actif = 0; this.tc = CYCLE[e]; } else this.coup = 1; } } else u.uDep.value += dt;
    u.uTc.value = this.tc; u.uPer.value = PER[e]; u.uCyc.value = CYCLE[e]; const ph = this.actif && this.tc < PER[e] ? .5 - .5 * Math.cos(this.tc / PER[e] * 6.28318) : 0; u.uAng.value = A0 + (A1 - A0) * ph; this.bouge = this.actif && this.tc < PER[e];
    this.jet = Math.max(0, (this.jet ?? 0) - dt * .9); u.uJet.value = this.jet; u.uEau.value = borne(u.uEau.value + dt * (pluie ? .16 + v * .004 : -.10), 0, 1); u.uVit.value = Math.min(1, v / 20); if (!this.actif && u.uDep.value > 30) u.uDep.value = 30; this.m.visible = u.uEau.value > .01 || this.actif || this.jet > 0 || true; this.gene = pluie && !this.actif ? u.uEau.value : 0;
  }
}
