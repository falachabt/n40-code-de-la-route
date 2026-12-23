import svgpath from 'svgpath'; import fs from 'fs';
const m=await import('./pk/rs/package/dist/esm/index.js');const S=m.signs.filter(s=>s.svg);
const subs=(svg,re)=>{const ds=[...svg.matchAll(/ d="([^"]+)"/g)].map(x=>x[1]);return ds};
const split=d=>{const a=svgpath(d).abs().unshort().unarc().toString();return a.split(/(?=M)/)};
const bb=s=>{let X=[1e9,-1e9],Y=[1e9,-1e9];svgpath(s).unshort().iterate((g,i,x,y)=>{const n=g.slice(1);if(g[0]==='H'){X=[Math.min(X[0],n[0]),Math.max(X[1],n[0])]}else if(g[0]==='V'){Y=[Math.min(Y[0],n[0]),Math.max(Y[1],n[0])]}else for(let k=0;k<n.length;k+=2){X=[Math.min(X[0],n[k]),Math.max(X[1],n[k])];Y=[Math.min(Y[0],n[k+1]),Math.max(Y[1],n[k+1])]}});return [...X,...Y].map(v=>+v.toFixed(1))};
for(const [n,i] of [['C25a',153],['SR3e',299],['B17',44]]){for(const d of subs(S[i].svg)){const p=split(d);if(p.length>1&&p.length<40)console.log(n,d.slice(0,20),p.map(q=>JSON.stringify(bb(q))).join(' '))}}
const find=(i,start)=>split(subs(S[i].svg).find(d=>d.startsWith(start)));
const c1=find(153,'M76.665 346.41'),c8=find(153,'M85.281 233.583'),c5=find(153,'m91.11 118.394'),c9=find(299,'M255.737 208.44'),c7=find(44,'M212.477 179.496');
const D={1:[c1[0]],3:[c1[1]],0:[c1[2],c1[3]],8:[c8[0],c8[1],c8[2]],5:[c5[0]],9:[c9[0],c9[1]],7:[c7[0]]};
const glyph={};for(const k in D){const bs=D[k].map(bb),x0=Math.min(...bs.map(b=>b[0])),x1=Math.max(...bs.map(b=>b[1])),y0=Math.min(...bs.map(b=>b[2])),y1=Math.max(...bs.map(b=>b[3]));glyph[k]={d:D[k].join(''),x0,y0,w:x1-x0,h:y1-y0}}
const nombre=(n,cx,cy,H,fill='#000')=>{const g=[...String(n)].map(c=>glyph[c]);let h=H;const esp=.09;const larg=()=>g.reduce((a,q)=>a+q.w*h/q.h,0)+esp*h*(g.length-1);const max=H*1.62;if(larg()>max)h*=max/larg();let x=cx-larg()/2,o='';for(const q of g){const s=h/q.h;o+=`<path fill="${fill}" fill-rule="evenodd" d="${svgpath(q.d).translate(-q.x0,-q.y0).scale(s).translate(x,cy-h/2).round(1)}"/>`;x+=q.w*s+esp*h}return o};
import {optimize} from 'svgo';
const P='pk/x_osm-traffic-signs-converter-0.9.0.tgz/package/dist/data-svgs/FR/svgs/';
const o=JSON.parse(fs.readFileSync('/home/user/n40/data/panneaux.json'));
for(const v of [20,30,70,80,90,110,130]) if(v!==20){o['B14_'+v]=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 580"><circle cx="290" cy="290" r="285" fill="#fff" stroke="#000"/><circle cx="290" cy="290" r="272" fill="red"/><circle cx="290" cy="290" r="191" fill="#fff"/>${nombre(v,290,290,205)}</svg>`;
 o['B33_'+v]=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 580"><circle cx="290" cy="290" r="285" fill="#fff" stroke="#000" stroke-width="14"/>${nombre(v,290,290,215)}<path d="M92 440 440 92l48 48L140 488z"/></svg>`;}
for(const f of ['AB25','A6','B14__50__','B56']){const p=P+'FR_'+f+'.svg';if(fs.existsSync(p)&&!f.startsWith('B14'))o[f]=fs.readFileSync(p,'utf8')}
// J : fléchages, balises et marques utiles non fournis
for(const k in o){o[k]=optimize(o[k],{multipass:true,floatPrecision:1,plugins:['preset-default']}).data.replace(/ (role|aria-\w+|xml:space)="[^"]*"/g,'')}
fs.writeFileSync('/home/user/n40/data/panneaux.json',JSON.stringify(o));
console.log(Object.keys(o).length,JSON.stringify(o).length);for(const k in o)if(o[k].length>9000)console.log(k,o[k].length);
import sharp from 'sharp';const L=['B14_30','B14_70','B14_80','B14_90','B14_110','B14_130','B33_70','B33_90','AB25','A6','B58','M11d','C109','G1','B34','C27','C1b','C64a','M4k','ID16d','B26','SR3a'];const cs=[];for(let i=0;i<L.length;i++){cs.push({input:await sharp(Buffer.from(o[L[i]]),{density:72,limitInputPixels:false}).resize(120,120,{fit:'contain',background:'#fff'}).png().toBuffer(),left:i%11*125,top:(i/11|0)*125})}await sharp({create:{width:1375,height:250,channels:3,background:'#fff'}}).composite(cs).png().toFile('out/v.png');
