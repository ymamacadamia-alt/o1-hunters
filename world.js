// The city: a 6 × 7 grid of blocks on water, one bridge going east.
const V3=THREE.Vector3,TAU=Math.PI*2,rand=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a),pickOf=a=>a[Math.random()*a.length|0];
let seed=7;const rs=()=>(seed=(seed*16807)%2147483647)/2147483647,rsp=a=>a[rs()*a.length|0];
const CELL=60,NX=13,NZ=7,MX=360,BX=480,SX=NX*CELL,SZ=NZ*CELL;
const G3={box:new THREE.BoxGeometry(1,1,1).toNonIndexed(),cyl:new THREE.CylinderGeometry(1,1,1,10).toNonIndexed(),cone:new THREE.ConeGeometry(1,1,10).toNonIndexed(),ball:new THREE.IcosahedronGeometry(1,1),lump:new THREE.IcosahedronGeometry(1,2),dome:new THREE.SphereGeometry(1,14,8,0,TAU,0,Math.PI*.5).toNonIndexed(),tor:new THREE.TorusGeometry(1,.12,6,18).toNonIndexed()};
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new V3(),_n=new THREE.Matrix3(),_c=new THREE.Color();
// Collects many small shapes into one coloured mesh
class Kit{
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
 put(g,col,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  _m.compose(new V3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new V3(sx,sy,sz));_n.getNormalMatrix(_m);_c.set(col);
  const P=G3[g].attributes.position,N=G3[g].attributes.normal;
  for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);_v.fromBufferAttribute(N,i).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(_c.r,_c.g,_c.b)}return this}
 box(col,x,y,z,w,h,d,ry=0){return this.put('box',col,x,y+h/2,z,w,h,d,0,ry)} // y is the bottom
 quad(a,b,c,d,n,col,uv){_c.set(col);for(const[k,i]of[[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]]){this.p.push(...k);this.n.push(...n);this.c.push(_c.r,_c.g,_c.b);this.u.push(...uv[i])}}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(this.u.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));return g}
 mesh(mat=MAT){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=true;return m}}
const MAT=new THREE.MeshLambertMaterial({vertexColors:true});
const GLOW=new THREE.MeshBasicMaterial({vertexColors:true});

// ---------- collision ----------
const cols=new Map(),solid=(x0,x1,z0,z1,h)=>{const b={x0,x1,z0,z1,h};for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=i+','+j;(cols.get(k)||cols.set(k,[]).get(k)).push(b)}return b};
const near=(x,z)=>cols.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))||[];
function clampLand(p,r=0){
 const A=(x0,x1,z0,z1)=>[Math.max(x0+r,Math.min(x1-r,p.x)),Math.max(z0+r,Math.min(z1-r,p.z))];
 const o=[A(-12,MX+12,-12,SZ+12),A(MX,BX,169,191),A(BX-12,SX+12,-12,SZ+12)];let b=null,bd=1e9;for(const q of o){const d=(q[0]-p.x)**2+(q[1]-p.z)**2;if(d<bd){bd=d;b=q}}
 if(bd>1e-6){p.x=b[0];p.z=b[1];return true}return false}
function pushOut(p,r,y){let hit=y>2.5?false:clampLand(p,r);
 for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])for(const q of near(p.x+a,p.z+b)){if(y!=null&&q.h<=y+.35)continue;
  const nx=Math.max(q.x0,Math.min(q.x1,p.x)),nz=Math.max(q.z0,Math.min(q.z1,p.z)),dx=p.x-nx,dz=p.z-nz,d=dx*dx+dz*dz;if(d>=r*r)continue;hit=true;
  if(d>1e-8){const l=Math.sqrt(d);p.x=nx+dx/l*r;p.z=nz+dz/l*r}
  else{const e=[p.x-q.x0,q.x1-p.x,p.z-q.z0,q.z1-p.z],m=Math.min(...e),i=e.indexOf(m);if(i==0)p.x=q.x0-r;else if(i==1)p.x=q.x1+r;else if(i==2)p.z=q.z0-r;else p.z=q.z1+r}}
 return hit}
const floorAt=(x,z,y)=>{let f=0;for(const q of near(x,z))if(q.h<=y+.4&&q.h>f&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)f=q.h;return f};
const inSolid=(x,z,y=1)=>near(x,z).some(q=>x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&y<q.h);
function clear(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/3);for(let i=1;i<n;i++)if(inSolid(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true}

// ---------- textures ----------
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
function windows(lit){return cv(256,256,(g)=>{g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,256,256);let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+17,y=j*64+12,on=r()<.45,k=r();
  if(lit){if(on){g.fillStyle=k<.5?'#ffcf7a':k<.8?'#ffe6b8':'#9fd8ff';g.fillRect(x,y,30,40)}}
  else{g.fillStyle='#e9e4dc';g.fillRect(x-4,y-3,38,47);g.fillStyle='#4d6472';g.fillRect(x,y,30,40);g.fillStyle='#6f8b99';g.beginPath();g.moveTo(x,y+26);g.lineTo(x+22,y);g.lineTo(x+30,y);g.lineTo(x+30,y+6);g.lineTo(x,y+38);g.fill();if(k<.4){g.fillStyle='#d9cdb8';g.fillRect(x,y,30,10+k*30)}g.fillStyle='#e9e4dc';g.fillRect(x,y+18,30,3);g.fillStyle='#b9b2a8';g.fillRect(x-6,y+42,42,5)}}})}
const wT=windows(0),wL=windows(1);for(const t of[wT,wL])t.wrapS=t.wrapT=THREE.RepeatWrapping;
const BLD=new THREE.MeshLambertMaterial({vertexColors:true,map:wT,emissiveMap:wL,emissive:0xffffff,emissiveIntensity:0});
const SIGNS=[];// [text, bg, fg]
const signTex=()=>cv(1024,2048,g=>{g.textAlign='center';g.textBaseline='middle';SIGNS.forEach(([t,b,f],i)=>{const x=(i%2)*512,y=(i>>1)*64;g.fillStyle=b;g.fillRect(x,y,512,64);let z=44;do g.font=`800 ${z--}px Archivo,"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`;while(g.measureText(t).width>480);g.fillStyle=f;g.fillText(t,x+256,y+35)})});

// ---------- build ----------
const scene=new THREE.Scene(),city=new THREE.Group();scene.add(city);
const PROPS=[],LAMPS=[],LIFE={};let signKit,bk,pk,gk;
function wallBox(x,y,z,w,h,d,col,roof='#6d6a68'){
 const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h,U=l=>Math.max(1,Math.round(l/3.1))/4,vh=Math.max(1,Math.round(h/3.6))/4,uw=U(w),ud=U(d),o=(rs()*4|0)/4;
 bk.quad([x0,y,z1],[x1,y,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col,[[o,0],[o+uw,0],[o+uw,vh],[o,vh]]);
 bk.quad([x1,y,z0],[x0,y,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],col,[[o,0],[o+uw,0],[o+uw,vh],[o,vh]]);
 bk.quad([x1,y,z1],[x1,y,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],col,[[o,0],[o+ud,0],[o+ud,vh],[o,vh]]);
 bk.quad([x0,y,z0],[x0,y,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],col,[[o,0],[o+ud,0],[o+ud,vh],[o,vh]]);
 const e=.01;bk.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],roof,[[e,e],[e,e],[e,e],[e,e]])}
function sign(t,b,f,x,y,z,w,h,ry=0){let i=SIGNS.findIndex(s=>s[0]==t&&s[1]==b);if(i<0){i=SIGNS.length;SIGNS.push([t,b,f])}
 const u0=(i%2)/2,u1=u0+.5,v1=1-(i>>1)/32,v0=v1-1/32,c=Math.cos(ry),s=Math.sin(ry),q=(a,b)=>[x+a*c,y+b,z-a*s];
 pk.put('box','#2a2730',x-s*.12,y,z-c*.12,w+.3,h+.3,.2,0,ry);signKit.quad(q(-w/2,-h/2),q(w/2,-h/2),q(w/2,h/2),q(-w/2,h/2),[s,0,c],'#fff',[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])}
const tree=(x,z,s=1)=>{const g=rsp(['#6f9a4e','#89a94f','#c98d3e','#d9a441','#5d8a55']);pk.put('cyl','#6b4b38',x,1.5*s,z,.22*s,3*s,.22*s).put('ball',g,x,4.1*s,z,1.9*s,1.7*s,1.9*s,0,rs()*6).put('ball',g,x+.9*s,3.5*s,z+.5*s,1.2*s,1.1*s,1.2*s,1).put('ball',g,x-.8*s,3.7*s,z-.6*s,1.3*s,1.1*s,1.3*s,2);solid(x-.3,x+.3,z-.3,z+.3,3)};
const lamp=(x,z,a)=>{pk.put('cyl','#2f4a45',x,2.6,z,.1,5.2,.1).box('#2f4a45',x+Math.cos(a)*.7,5.1,z+Math.sin(a)*.7,Math.abs(Math.cos(a))*1.5+.12,.12,Math.abs(Math.sin(a))*1.5+.12);gk.put('ball','#fff0c2',x+Math.cos(a)*1.4,4.95,z+Math.sin(a)*1.4,.3,.22,.3);solid(x-.15,x+.15,z-.15,z+.15,5)};
const BRICK=['#b5533c','#c96f4a','#a8483a','#d8a06a','#8f4a3f','#c9866b','#e0b98a','#9c5a48'],TOWER=['#c9bfae','#a9b7bb','#d9c7a4','#8fa3ab','#b8a598','#e2d8c6'],CHINA=['#d9583f','#e8b86a','#7fae9d','#e6cfa4','#c94b46','#93b7c4'];
function shopfront(x,z,w,s,text,col,fg='#fff'){// s=+1 faces +z
 pk.box('#2d2a33',x,0,z+s*.1,w-.8,3.3,.5);pk.put('box','#9fc6cc',x-w*.14,1.6,z+s*.4,w*.5,2.2,.1);pk.put('box',col,x+w*.32,1.35,z+s*.4,1.5,2.7,.12);
 for(let i=0;i<8;i++)pk.put('box',i%2?'#fff7ea':col,x-(w-1)/2+(i+.5)*(w-1)/8,3.25,z+s*.95,(w-1)/8,.12,1.5,s*.42);
 if(text)sign(text,col,fg,x,4.3,z+s*.42,Math.min(w-1.4,9),1.15,s>0?0:Math.PI)}
function escape(x,z,s,h){for(let y=4.6;y<h-2;y+=3.6){pk.box('#2b2d33',x,y,z+s*.65,3.6,.1,1.2);pk.box('#2b2d33',x,y+.85,z+s*1.22,3.6,.07,.07);for(let k=-1.7;k<2;k+=.85)pk.box('#2b2d33',x+k,y,z+s*1.22,.06,.9,.06);if(y+3.6<h-2)pk.put('box','#2b2d33',x,y+1.8,z+s*.75,.5,4.4,.1,0,0,.72)}}
function tank(x,y,z){for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])pk.box('#4a3b33',x+a,y,z+b,.2,2,.2);pk.put('cyl','#8a6246',x,y+3.4,z,1.6,2.8,1.6).put('cone','#5c4335',x,y+5.4,z,1.8,1.3,1.8)}
const KIND=['ttttttrrubbib','ttlwptrrbqbbb','bggbabrrbobbb','bebbbbrrbbbbm','bsbcccrrbhkkb','bbbzcnrrjjkkb','tbbcccrrjyjbb'];
const isPark=(i,j)=>KIND[j]?.[i]=='k';
// a street exists between two corners unless it is water or runs through the big park
const DIR=[[0,1],[1,0],[0,-1],[-1,0]];
const node=(i,j)=>i>=0&&i<=NX&&j>=0&&j<=NZ&&(i!=7||j==3)&&!(i==11&&j==5);
const edge=(i,j,d)=>{const[a,b]=DIR[d],x=i+a,y=j+b;if(!node(i,j)||!node(x,y))return false;if(a){const m=Math.min(i,x);return m!=6&&m!=7||j==3}return i!=7};
const LAND=[];KIND.forEach((r,j)=>[...r].forEach((k,i)=>k!='r'&&LAND.push([i,j,k])));
function gridPath(s,goals_){const K=q=>q[0]*20+q[1],from={[K(s)]:null},Q=[s];while(Q.length){const c=Q.shift();if(goals_.some(g=>g[0]==c[0]&&g[1]==c[1])){const o=[];let q=c;while(q){o.unshift(q);q=from[K(q)]}return o}for(let d=0;d<4;d++)if(edge(...c,d)){const n=[c[0]+DIR[d][0],c[1]+DIR[d][1]];if(!(K(n)in from)){from[K(n)]=c;Q.push(n)}}}return[s]}
const FRONT={e:[1,'The New School','#1c1a22'],a:[1,'Gallery','#d9476a'],o:[1,'','#3f7f86'],u:[1,'Piano · 琴房','#26262e'],q:[1,'The Low Ceiling · Jazz','#7a2f2b'],y:[-1,'מאפייה Feldman’s Bakery','#2c4a86'],l:[1,'Strings & Reeds','#3f7f86'],w:[1,'The Wrong Note','#7a3f73'],p:[1,'Tonality Police','#2c4a86'],m:[1,'Hardware & Moonlight','#d08a2e'],z:[-1,'周记饺子 Zhou’s Dumplings','#c5342b'],h:[-1,'Glass & Shadow 玻璃皮影','#b8559a'],n:[-1,'林记杂货 Lin’s Everything','#2f8f6b']};
const RANDS=[['Bagels','#e8b32a','#2a2730'],['Laundromat','#5fa8c4','#fff'],['Pizza by the slice','#d9402e','#fff'],['24h Deli','#2f8f6b','#fff'],['Vinyl & Coffee','#2a2730','#ffd84a'],['Used Metronomes','#ef4b33','#fff'],['Diner','#c9354a','#fff'],['Fa Cleaners','#7fae9d','#2a2730']],RANDJ=[['ספרים Books','#7a5a2f','#fff'],['Kosher Deli','#2f8f6b','#fff'],['Hats & Coats','#26262e','#fff'],['Judaica','#2c4a86','#fff'],['Bagels & Lox','#e8b32a','#2a2730']],RANDC=[['药房 Pharmacy','#2f8f6b','#fff'],['茶 Tea','#7c5a2f','#fff'],['面包店 Bakery','#f0c24b','#2a2730'],['福来超市 Market','#c5342b','#ffe27a'],['理发 Hair','#5fa8c4','#fff'],['书店 Books','#3f4f7a','#fff']];
function block(i,j,k){
 if(k=='k'){if(i==10&&j==4)prospect();return}
 const cx=i*CELL+30,cz=j*CELL+30;
 pk.box('#bdb7ad',cx,0,cz,46,.14,46);pk.box('#a8a298',cx,0,cz,46.4,.1,46.4);
 for(const s of[-1,1])for(const x of[-14,14])if(rs()<.75)lamp(cx+x,cz+s*22,s>0?Math.PI/2:-Math.PI/2);
 if(k=='g'){pk.box('#7da65c',cx,.14,cz,38,.06,38);pk.box('#d9c9a4',cx,.16,cz,38,.08,4);pk.box('#d9c9a4',cx,.16,cz,4,.09,38);
  for(let n=0;n<13;n++){const x=cx+(rs()-.5)*34,z=cz+(rs()-.5)*34;if(Math.abs(x-cx)>4&&Math.abs(z-cz)>4&&!(i==2&&Math.abs(x-cx)<11&&z<cz+13&&z>cz-13))tree(x,z,.9+rs()*.5)}
  if(i==1){pk.put('cyl','#cfc7b8',cx,.45,cz,4.4,.6,4.4).put('cyl','#6fb9c6',cx,.72,cz,3.9,.1,3.9).put('cyl','#cfc7b8',cx,1.2,cz,.5,1.8,.5);LIFE.fount=[cx,cz];solid(cx-3.6,cx+3.6,cz-3.6,cz+3.6,1);
   pk.box('#8a6246',cx-7,.9,cz-6,1.6,.1,1.6);pk.box('#8a6246',cx-7,0,cz-6,.3,.9,.3);
   for(const x of[-5,5])pk.box('#e9e1d2',cx+x,0,cz-20,3,9,3);pk.box('#e9e1d2',cx,8,cz-20,14,3.4,3.4);pk.box('#d3c9b6',cx,11.4,cz-20,15,.7,4);solid(cx-6.5,cx-3.5,cz-21.5,cz-18.5,9);solid(cx+3.5,cx+6.5,cz-21.5,cz-18.5,9)}
  else{pk.box('#8a6246',cx,.1,cz-9,16,1,7);pk.box('#6b4b38',cx,1.1,cz-12,16,7,.4);for(let n=0;n<7;n++)pk.put('cyl',n%2?'#ef4b33':'#fff1d8',cx-7+n*2.33,8,cz-8.6,.9,16,.9,0,0,Math.PI/2);solid(cx-8,cx+8,cz-12.5,cz-5.5,8);LIFE.stage=[cx,cz-9]}
  return}
 if(k=='s'){wallBox(cx,0,cz-10,38,13,17,'#c46a4c');pk.box('#efe3cc',cx,12.6,cz-10,39,.9,18);pk.box('#efe3cc',cx,0,cz-1.3,7,5,.8);pk.box('#3f7f86',cx,0,cz-.8,4,3.6,.4);sign('P.S. 88½  School of Music','#efe3cc','#7a2f2b',cx,6.6,cz-.85,15,1.8);solid(cx-19,cx+19,cz-18.5,cz-1.5,13);
  pk.box('#7f9fa8',cx,.14,cz+9,38,.05,19);for(let n=0;n<8;n++)pk.box(['#ef4b33','#ffd84a','#8fe3d4','#fff'][n%4],cx-14+(n%2)*2,.17,cz+4+n*1.6,1.6,.04,1.4);
  pk.put('tor','#ffd84a',cx+13,.4,cz+13,1.6,1.6,1.6,Math.PI/2);return}
 if(k=='t'){const n=rs()<.4?1:2;for(let q=0;q<n;q++){const w=n==1?34:16.5,x=cx+(n==1?0:(q?9.5:-9.5)),d=30+rs()*8,h=30+rs()*48,c=rsp(TOWER);wallBox(x,0,cz,w,h*.6,d,c);wallBox(x,h*.6,cz,w*.76,h*.28,d*.74,c);wallBox(x,h*.88,cz,w*.45,h*.12,d*.45,c);if(rs()<.5)pk.put('cone','#6b7b80',x,h+4,cz,.6,8,.6);else tank(x,h,cz);solid(x-w/2,x+w/2,cz-d/2,cz+d/2,h);for(const s of[-1,1]){const r=rsp(RANDS);shopfront(x,cz+s*d/2,w*.7,s,...r)}}return}
 const china='cnz'.includes(k),jew='jy'.includes(k),F=FRONT[k];
 for(const s of[-1,1])for(let q=0;q<3;q++){const w=12.6,x=cx-12.7+q*12.7,d=15+rs()*2,h0=china?9+rs()*7:11+rs()*10,h=k=='u'&&s>0?(q==1?13:8):h0,z=cz+s*(19-d/2),main=F&&F[0]==s&&q==1,c=rsp(china?CHINA:BRICK);
  wallBox(x,0,z,w,h,d,c);pk.box(china?'#f0d9a8':'#6d3a30',x,h,cz+s*18.8,w,.7,.9);solid(x-w/2,x+w/2,z-d/2,z+d/2,h);
  const zf=cz+s*19;if(main)shopfront(x,zf,w,s,F[1],F[2]);else if(china||rs()<(jew?.75:.4))shopfront(x,zf,w,s,...rsp(china?RANDC:jew?RANDJ:RANDS));else{pk.box('#d8cbb8',x+3,0,zf+s*.7,2.6,1,1.6);pk.box('#3b2d2a',x+3,1,zf,1.9,2.6,.3)}
  if(main&&k=='h'){pk.put('cyl','#a8483a',x+4,h+4,z,1,9,1).put('cyl','#6d3a30',x+4,h+8.6,z,1.25,.6,1.25);gk.put('ball','#ff9a3c',x+4,h+9.2,z,.7,.5,.7);gk.box('#ffb35c',x-1.6,.5,zf-.62,4,2.2,.05)}
  if(main&&k=='u')for(let q=0;q<14;q++)pk.box(q%7%3==1?'#1c1a22':'#fff',x-4+q*.6,.2,zf+1.2,.5,.12,1.5);
  if(rs()<.65)escape(x-2.5,zf,s,h);if(!china&&rs()<.4&&k!='u')tank(x+2,h,z)}}
// Prospect Park: meadow, lake, arch, bandshell
function prospect(){const cx=660,cz=300,R_=53;pk.box('#bdb7ad',cx,0,cz,106,.14,106);pk.box('#7da65c',cx,.14,cz,98,.07,98);pk.put('cyl','#93b86a',cx-20,.2,cz-12,24,.05,26);
 for(const[x,z,w,d]of[[cx,cz-34,5,30],[cx-28,cz+2,40,4],[cx+28,cz+2,40,4],[cx,cz+16,60,4]])pk.box('#d9c9a4',x,.2,z,w,.06,d);
 pk.put('cyl','#cfc0a0',cx,.2,cz+35,35,.08,14).put('cyl','#5fa9b8',cx,.24,cz+35,33,.08,12.5);solid(cx-30,cx+30,cz+27,cz+43,.4);solid(cx-22,cx+22,cz+24,cz+46,.4);for(let q=0;q<6;q++){pk.put('ball','#fff',cx-16+q*6,.6,cz+33+Math.sin(q*2)*5,.7,.4,.4).put('ball','#fff',cx-15.4+q*6,1.1,cz+33+Math.sin(q*2)*5,.18,.4,.18)}
 pk.box('#efe3cc',cx+34,.2,cz+20,11,5,6);pk.box('#8fae9d',cx+34,5.2,cz+20,12,.7,7);solid(cx+28.5,cx+39.5,cz+17,cz+23,5);
 for(const x of[-6,6]){pk.box('#e6dcc8',cx+x,0,cz-46,4.6,11,4);solid(cx+x-2.3,cx+x+2.3,cz-48,cz-44,11)}pk.box('#e6dcc8',cx,10.4,cz-46,17,4.4,4.6);pk.box('#cfc3ab',cx,14.8,cz-46,18,.7,5.4);for(const x of[-3,0,3])pk.put('cone','#5f8f78',cx+x,16.6,cz-46,.8,2.6,.8);
 pk.box('#8a6246',cx,.2,cz-8,18,.9,8);solid(cx-9,cx+9,cz-13,cz-4.2,9);for(let q=0;q<7;q++){const a=q/6*Math.PI;pk.put('box','#fff1d8',cx-Math.cos(a)*8.6,1+Math.sin(a)*8,cz-10,.7,4.6,5,0,0,a)}pk.box('#c9604f',cx,1.1,cz-12.4,15,6.4,.4);
 pk.box('#1c1a22',cx-4.5,1.1,cz-8.5,3.4,1.3,2);pk.box('#fff',cx-4.5,2,cz-7.4,2.6,.12,.5);
 for(const[x,z]of[[-12,4],[12,4],[-20,-2],[20,-2]])for(let q=0;q<2;q++)gk.put('ball',['#8fe3d4','#ff8fb0','#ffd84a','#b9a2ff'][(x+z+q+40)%4],cx+x+q,3+q,cz+z,.28,.4,.28);
 for(let n=0,t=0;n<58&&t<400;t++){const x=(rs()-.5)*96,z=(rs()-.5)*96;if(Math.abs(x)<6&&z<5||Math.abs(x)<24&&z>-16&&z<18||Math.abs(z-2)<4||Math.abs(z-16)<4||Math.hypot(x/36,(z-35)/15)<1||Math.abs(x-34)<9&&Math.abs(z-20)<7||Math.hypot(x+20,z+12)<17||Math.abs(x)<11&&z<-40)continue;tree(cx+x,cz+z,1+rs()*.7);n++}
 for(const x of[-10,10])for(const z of[-30,8])lamp(cx+x,cz+z,x<0?0:Math.PI)}
function build(){
 bk=new Kit();pk=new Kit();gk=new Kit();signKit=new Kit();const gd=new Kit();
 for(const[x0,x1]of[[0,MX],[BX,SX]]){gd.box('#54525a',(x0+x1)/2,-1,SZ/2,x1-x0+24,1,SZ+24);gd.box('#8f887c',(x0+x1)/2,-2.2,SZ/2,x1-x0+27,1.9,SZ+27)}
 for(let i=0;i<=NX;i++)for(let j=0;j<=NZ;j++)for(let d=0;d<4;d++)if(edge(i,j,d)&&i!=7&&!(i==6&&d==1)&&!(i==8&&d==3)){const[a,b]=DIR[d];for(let s=-5;s<=5;s+=2)gd.box('#e7e2d8',i*CELL+(b?s:a*9),0,j*CELL+(a?s:b*9),b?1:2.6,.03,a?1:2.6);if(d<2)for(let q=0;q<7;q++){const o=13+q*5.7;gd.box('#e8b32a',i*CELL+a*o,0,j*CELL+b*o,a?3:.18,.025,b?3:.18)}}
 for(const[i,j,k]of LAND)block(i,j,k);
 pk.box('#2f6f68',330,4.7,107.4,11.5,1.5,3.4).box('#8fe3d4',330,4.5,107.6,11.7,.2,3.5);sign('Ada’s · Games & Repairs 桌游店','#8fe3d4','#1a171d',330,5.45,109.2,10.6,1.1);
 gd.box('#5c5a62',420,-1,180,98,1,14);gd.box('#c2a27a',420,-1,188.6,98,1.05,3.6);gd.box('#c2a27a',420,-1,171.4,98,1.05,3.6);for(let x=376;x<468;x+=6)gd.box('#e8b32a',x,0,180,3,.03,.2);
 for(const x of[394,446]){for(const z of[169.4,190.6]){pk.box('#c9604f',x,-3,z,2.6,38,2.2);solid(x-1.3,x+1.3,z-1.1,z+1.1,38)}for(const y of[12,24,33])pk.box('#c9604f',x,y,180,1.8,1.6,22)}
 for(const z of[169.4,190.6]){pk.box('#c9604f',420,1.1,z,98,.16,.16);for(let x=373;x<468;x+=2.6)pk.box('#c9604f',x,0,z,.1,1.2,.1);
  const cy=x=>{const a=[[371,4],[394,35],[420,9],[446,35],[469,4]];for(let i=0;i<4;i++)if(x<=a[i+1][0]){const t=(x-a[i][0])/(a[i+1][0]-a[i][0]),up=a[i+1][1]>a[i][1];return a[i][1]+(a[i+1][1]-a[i][1])*(up?t*t:1-(1-t)**2)}return 4};
  for(let x=371;x<469;x+=4.9){const y0=cy(x),y1=cy(x+4.9);pk.put('box','#a84c40',x+2.45,(y0+y1)/2,z,Math.hypot(4.9,y1-y0),.3,.3,0,0,Math.atan2(y1-y0,4.9));pk.box('#d98a7a',x,0,z,.08,y0,.08)}}
 // Chinatown gate and lanterns
 for(const x of[172,188]){pk.box('#c5342b',x,0,248,1,8.5,1);solid(x-.5,x+.5,247.5,248.5,8)}pk.box('#c5342b',180,7.6,248,19,1.2,1);pk.box('#2f8f6b',180,9.4,248,21,.5,3.4);pk.box('#2f8f6b',180,10,248,15,.5,2.4);pk.put('box','#2f8f6b',169.5,9.9,248,2.2,.4,3,0,0,-.6).put('box','#2f8f6b',190.5,9.9,248,2.2,.4,3,0,0,.6);sign('中国城 Chinatown','#1f4d6e','#ffd84a',180,8.2,248.65,9,1.2);sign('中国城 Chinatown','#1f4d6e','#ffd84a',180,8.2,247.35,9,1.2,Math.PI);
 for(const z of[240,300,360])for(let x=192;x<352;x+=12){if(Math.abs((x%60)-0)<8)continue;pk.put('box','#3a2a2a',x,6.4,z,.05,.05,18);for(const d of[-5,-1.7,1.7,5])gk.put('ball','#ff5a3c',x,5.9,z+d,.55,.45,.55)}
 // skyline over the water
 for(let q=0;q<46;q++){const a=q/46*TAU,h=14+rs()*50;pk.box(q%2?'#a9a7b4':'#b9b3bb',SX/2+Math.cos(a)*(690+rs()*50),-4,SZ/2+Math.sin(a)*(440+rs()*50),16+rs()*18,h,18)}
 const add=(k,m)=>{const o=k.mesh(m);o.matrixAutoUpdate=false;city.add(o);return o};
 add(gd).castShadow=false;add(bk,BLD);add(pk);add(gk,GLOW).castShadow=false;
 LIFE.signMat=new THREE.MeshLambertMaterial({map:signTex(),emissive:0xffffff,emissiveIntensity:.25});LIFE.signMat.emissiveMap=LIFE.signMat.map;add(signKit,LIFE.signMat).castShadow=false;
 document.fonts?.ready.then(()=>{LIFE.signMat.map=LIFE.signMat.emissiveMap=signTex();LIFE.signMat.needsUpdate=true});
 LIFE.water=new THREE.Mesh(new THREE.PlaneGeometry(2600,2200),new THREE.MeshLambertMaterial({color:'#4e93a3'}));LIFE.water.rotation.x=-Math.PI/2;LIFE.water.position.set(SX/2,-1.6,SZ/2);scene.add(LIFE.water);
 // loose street furniture that flies when hit
 const mk={can:new Kit().put('cyl','#5d6b66',0,.55,0,.4,1.1,.4).put('cyl','#3a4541',0,1.12,0,.44,.1,.44).geo(),cone:new Kit().put('cone','#ff6b35',0,.45,0,.32,.9,.32).put('cyl','#fff',0,.45,0,.2,.16,.2).box('#ff6b35',0,0,0,.7,.08,.7).geo(),news:new Kit().box('#e8b32a',0,.3,0,.7,.9,.55).box('#3b3b45',0,0,0,.12,.3,.12).box('#cfe3e6',0,.75,.28,.5,.35,.04).geo(),hyd:new Kit().put('cyl','#d9402e',0,.4,0,.22,.8,.22).put('dome','#d9402e',0,.8,0,.24,.22,.24).box('#d9402e',0,.45,0,.7,.2,.2).geo(),metro:new Kit().put('cone','#8a5a38',0,.6,0,.35,1.2,.35).box('#ffd84a',0,.3,.22,.05,.8,.05).geo()};
 for(let q=0;q<150;q++){const[i,j]=rsp(LAND),s=rs()<.5?-1:1,t=(rs()-.5)*34,ew=rs()<.5,x=i*CELL+30+(ew?t:s*22),z=j*CELL+30+(ew?s*22:t),ty=rsp(['can','can','cone','news','hyd','metro']);const m=new THREE.Mesh(mk[ty],MAT);m.castShadow=true;m.position.set(x,.14,z);m.rotation.y=rs()*6;scene.add(m);PROPS.push({m,ty,x,z,v:null,home:[x,z]})}
}
// ---------- people ----------
const lookCache=new Map();
const WINGM=new THREE.MeshLambertMaterial({color:'#d9f7ff',emissive:'#8f7fd0',emissiveIntensity:.45,transparent:true,opacity:.72,side:THREE.DoubleSide,depthWrite:false});
const WINGG=(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.2,.7,.8,1.15,1.15,1.05);s.bezierCurveTo(1.3,.6,.95,.1,.45,-.02);s.bezierCurveTo(.95,-.1,.95,-.62,.62,-.8);s.bezierCurveTo(.3,-.75,.08,-.3,0,0);return new THREE.ShapeGeometry(s,8)})();
function person3(o){
 if(o.doll)return doll3(o);if(o.bird)return bird3('#8f97a8');
 const key=JSON.stringify(o);let g=lookCache.get(key);
 if(!g){const b=new Kit(),h=o.hair,sk=o.skin;
  b.put('cyl',o.top,0,1.02,0,.27,.62,.2);b.put('ball',o.top,0,1.28,0,.29,.16,.21);if(o.skirt)b.put('cone',o.leg,0,.78,0,.42,.62,.36);else b.box(o.leg,0,.66,0,.46,.16,.34);
  b.put('cyl',sk,0,1.4,0,.09,.14,.09).put('lump',sk,0,1.68,0,.29,.31,.28);b.put('ball',sk,-.29,1.66,0,.06,.08,.06).put('ball',sk,.29,1.66,0,.06,.08,.06);
  for(const x of[-.11,.11])b.put('ball','#1d1820',x,1.69,.262,.035,.05,.02);b.put('ball','#f2937c',-.18,1.6,.225,.05,.03,.02).put('ball','#f2937c',.18,1.6,.225,.05,.03,.02);if(!o.fairy)b.box('#9a4436',0,1.565,.262,.11,.022,.02);b.put('ball',sk,0,1.63,.285,...(o.fairy?[.022,.022,.022]:[.04,.04,.04]));
  if(o.cut!='bald')b.put('dome',h,0,1.7,-.015,.325,.33,.32,-.18);
  if(o.cut=='bob')b.put('lump',h,0,1.62,-.1,.35,.33,.26).box(h,0,1.82,.2,.42,.1,.12);
  if(o.cut=='long'){b.put('lump',h,0,1.68,-.09,.345,.36,.27).put('lump',h,0,1.3,-.21,.3,.5,.13).put('lump',h,0,.92,-.24,.25,.42,.1).put('lump',h,.03,.62,-.25,.16,.26,.07);for(const x of[-1,1])b.put('lump',h,x*.27,1.42,.02,.085,.4,.1,0,0,x*.06);b.put('ball',h,-.12,1.88,.17,.2,.1,.1,0,0,.3)}
  if(o.fairy){for(let i=0;i<9;i++){const a=i/9*TAU;b.put('ball',['#ff8fb0','#ffffff','#ffd84a','#b9a2ff'][i%4],Math.cos(a)*.31,1.9+Math.sin(a)*.03,Math.sin(a)*.29-.02,.07,.06,.07)}b.put('cone',o.leg,0,.52,0,.56,.86,.5).put('cone','#ffffff',0,.62,0,.45,.7,.4).put('cone',o.top,0,.84,0,.36,.5,.31).put('ball','#ffd84a',0,1.2,.21,.05,.05,.03);for(const x of[-.12,.12])b.put('ball','#5b3a7a',x,1.69,.262,.05,.066,.03).put('ball','#1d1820',x,1.69,.284,.03,.044,.012).put('ball','#ffffff',x+.016,1.712,.296,.015,.017,.008).put('box','#1d1820',x*1.12,1.755,.27,.1,.016,.03,0,0,x>0?.18:-.18).put('box','#1d1820',x+Math.sign(x)*.058,1.738,.262,.045,.014,.02,0,0,x>0?.6:-.6);b.put('ball','#d9476a',0,1.558,.262,.036,.015,.016)}
  if(o.cut=='mop')for(const[x,z]of[[-.2,.12],[.02,.2],[.2,.1],[-.24,-.1],[.24,-.12],[0,-.24]])b.put('ball',h,x,1.86,z,.17,.14,.16);
  if(o.felt)b.put('cone','#b9b2a6',0,2.08,-.02,.36,.5,.36).put('cyl','#a59d90',0,1.87,-.02,.4,.07,.4);
  if(o.cut=='tail'){b.put('ball',h,0,1.86,-.26,.13,.13,.13).put('lump',h,0,1.5,-.36,.13,.42,.11).box(h,0,1.84,.2,.44,.1,.12)}
  if(o.cut=='wrap')b.put('lump',h,0,1.76,-.05,.35,.3,.32);
  if(o.goggle)b.put('tor','#3b3b45',-.12,1.93,.2,.1,.1,.1,-.5).put('tor','#3b3b45',.12,1.93,.2,.1,.1,.1,-.5);
  if(o.bow)b.box('#fff',0,.95,.19,.2,.36,.05).put('box','#d9476a',0,1.32,.23,.2,.08,.05);
  if(o.brim)b.put('cyl','#17161c',0,1.86,0,.5,.04,.5).put('cyl','#17161c',0,2,0,.27,.28,.27);
  if(o.clar)b.put('cyl','#1c1a22',.02,1.12,.34,.035,.72,.035,-.5).put('cone','#1c1a22',.02,.82,.52,.1,.18,.1,2.6);
  if(o.cut=='bun')b.put('ball',h,0,2.08,-.05,.15,.15,.15);
  if(o.cut=='afro')b.put('lump',h,0,1.88,-.06,.43,.36,.4);
  if(o.cut=='curl')for(let i=0;i<9;i++)b.put('ball',h,Math.cos(i*.7)*.29,1.78+Math.sin(i*2)*.09,Math.sin(i*.7)*.27-.1,.15,.15,.15);
  if(o.cut=='wild')for(let i=0;i<8;i++)b.put('cone',h,Math.cos(i*.8)*.3,1.9,Math.sin(i*.8)*.24-.08,.13,.34,.13,Math.sin(i*.8)*.8,0,-Math.cos(i*.8)*.8);
  if(o.cut=='slick')b.box(h,0,1.92,-.03,.5,.12,.5);
  if(o.beard)b.put('ball',h,0,1.5,.12,.22,.16,.19);
  if(o.glasses)for(const x of[-.11,.11])b.put('tor','#22202a',x,1.69,.29,.085,.085,.085);
  if(o.cap)b.put('dome',o.cap,0,1.79,0,.34,.27,.34).box(o.cap,0,1.8,.32,.4,.05,.26);
  if(o.chef)b.put('cyl','#fff',0,2.06,0,.26,.3,.26).put('ball','#fff',0,2.24,0,.33,.18,.33);
  if(o.apron)b.box(o.apron,0,.62,.2,.36,.66,.06);if(o.tie)b.box('#1c1a22',0,.98,.205,.09,.36,.04);
  if(o.guitar){b.put('box','#e2622f',.02,1.02,-.3,.34,.5,.1,0,0,.5).put('box','#2a1f1c',-.33,1.5,-.3,.08,.95,.06,0,0,.5).put('box','#1c1a22',.02,1.1,.21,.09,.86,.03,0,0,.75)}
  if(o.sax){b.put('cyl','#e8b32a',.1,.95,.3,.06,.7,.06,0,0,.2).put('cone','#e8b32a',.26,.78,.36,.15,.36,.15,Math.PI).put('cyl','#e8b32a',0,1.36,.3,.035,.28,.035,.7)}
  if(o.bowl)b.put('ball','#bfe6ee',0,1.05,.42,.24,.22,.24).put('ball','#ff8a3c',.03,1.05,.6,.1,.06,.09).put('cone','#ff8a3c',-.1,1.05,.58,.05,.1,.03,0,0,-1.57);
  if(o.badge)b.box('#ffd84a',.13,1.12,.2,.1,.12,.04);
  const leg=new Kit().box(o.skirt?sk:o.leg,0,-.66,0,.17,.68,.19).box('#26222b',0,-.72,.04,.19,.13,.32),arm=new Kit().put('cyl',o.top,0,-.22,0,.075,.46,.075).put('ball',sk,0,-.5,0,.085,.09,.085);
  g={b:b.geo(),l:leg.geo(),a:arm.geo()};lookCache.set(key,g)}
 const r=new THREE.Group(),M=(q,x,y)=>{const m=new THREE.Mesh(q,MAT);m.castShadow=true;m.position.set(x,y,0);r.add(m);return m};
 r.userData={b:M(g.b,0,0),l1:M(g.l,-.13,.76),l2:M(g.l,.13,.76),a1:M(g.a,-.34,1.27),a2:M(g.a,.34,1.27)};r.userData.a1.rotation.z=-.16;r.userData.a2.rotation.z=.16;
 if(o.fairy||o.wing){r.userData.w=[-1,1].map(x=>{const q=new THREE.Group(),m=new THREE.Mesh(WINGG,WINGM);m.scale.set(x*(o.wing?.5:1),o.wing?.5:1,1);q.add(m);q.position.set(x*.06,1.2,-.2);r.add(q);return q});r.userData.l1.visible=r.userData.l2.visible=true}
 if(o.kid){r.scale.set(.72,.66,.72);r.userData.b.scale.set(1,1,1)}return r}
function bird3(c){const k=new Kit().put('lump',c,0,.32,0,.2,.2,.32).put('ball','#5f7f78',0,.58,.22,.13,.14,.13).put('cone','#e8a33a',0,.57,.38,.04,.13,.04,1.57).put('cone',c,0,.34,-.4,.13,.36,.06,-1.5).box('#e2622f',-.06,0,.02,.03,.16,.03).box('#e2622f',.06,0,.02,.03,.16,.03).put('ball','#fff',-.1,.61,.29,.035,.035,.035).put('ball','#fff',.1,.61,.29,.035,.035,.035);const r=new THREE.Group();r.add(k.mesh());r.scale.setScalar(1.7);r.userData={};return r}
function pose(r,t,sp,play){const u=r.userData;if(!u.l1)return;u.sp=sp;u.play=play;if(u.w){const f=Math.sin(t*(6+sp))*.32;u.w[0].rotation.y=.35+f;u.w[1].rotation.y=-.35-f}const a=Math.min(1,sp/4)*.85,s=Math.sin(t*(5+sp*1.1));u.l1.rotation.x=s*a;u.l2.rotation.x=-s*a;u.b.position.y=Math.abs(s)*a*.06;
 if(play){u.a1.rotation.x=-1.15;u.a2.rotation.x=-.95+Math.sin(t*22)*.18}else{u.a1.rotation.x=-s*a;u.a2.rotation.x=s*a+Math.sin(t*1.7)*.03}}
// ---------- vehicles. Front is +z ----------
const CARS={taxi:{c:'#f2b81f',acc:15,max:25,turn:2.3,r:1.05,L:1.15,n:['Taxi','出租车']},sedan:{acc:14,max:24,turn:2.2,r:1.05,L:1.15,n:['Sedan','轿车']},sport:{c:'#ef4b33',acc:21,max:33,turn:2.5,r:1.0,L:1.1,n:['Coupe','跑车']},van:{acc:11,max:20,turn:1.9,r:1.15,L:1.35,n:['Van','面包车']},turtle:{acc:46,max:56,turn:3.1,r:1,L:.95,fly:1,n:['Turtle','乌龟']},bus:{c:'#f2a81f',acc:10,max:19,turn:1.55,r:1.35,L:2.7,n:['School bus','校车']},ice:{c:'#ffd9e2',acc:10,max:18,turn:1.8,r:1.2,L:1.5,n:['Ice cream truck','冰淇淋车']},duck:{acc:34,max:38,turn:2.7,r:.9,L:.4,fly:1,n:['Fluffy baby duck','毛茸茸的小鸭子']},wings:{acc:36,max:36,turn:2.9,r:.5,L:.2,fly:1,n:['Wings','翅膀']},dino:{acc:38,max:46,turn:2.4,r:1.05,L:1.2,hop:13,n:['Long-necked dinosaur','长脖子恐龙']},hat:{acc:36,max:42,turn:3,r:1.1,L:.1,fly:1,n:['Cowboy hat','牛仔帽']},bike:{c:'#8fe3d4',acc:13,max:18,turn:3,r:.5,L:.45,n:['E-bike','电动车']},cop:{c:'#f3f1ea',acc:17,max:27,turn:2.6,r:1.05,L:1.15,n:['Police car','警车']}};
const carGeo={};
// the turtle: shell, saddle, scarf, four quick legs
let turG=null;function turtle3(){if(!turG){const k=new Kit(),l=new Kit(),h=new Kit();k.put('ball','#3f8f5a',0,.72,0,1.12,.78,1.4).put('cyl','#e6c778',0,.52,0,1.2,.2,1.48).put('ball','#cfe39a',0,.45,0,1.02,.3,1.3);
  for(const[x,z,r]of[[0,0,.42],[0,.78,.34],[0,-.78,.34],[.62,.4,.32],[-.62,.4,.32],[.62,-.4,.32],[-.62,-.4,.32]]){const y=.72+.78*Math.sqrt(Math.max(0,1-(x/1.12)**2-(z/1.4)**2));k.put('ball','#8fd36a',x*1.01,y-.03,z*1.01,r,.09,r,z*.55,0,-x*.75)}
  k.box('#ef4b33',0,1.44,-.05,.8,.1,.85).box('#ffd84a',0,1.42,-.05,.86,.05,.92).put('cone','#8fc46a',0,.55,-1.55,.14,.5,.14,-1.9);
  h.put('cyl','#a9dc7c',0,-.05,.05,.24,.5,.24,.7).put('ball','#a9dc7c',0,.24,.36,.42,.38,.46);for(const x of[-.22,.22])h.put('ball','#fff',x,.4,.62,.14,.16,.12).put('ball','#1a171d',x*1.05,.4,.73,.075,.1,.05).put('ball','#ff9f8a',x*1.45,.2,.66,.08,.05,.05);h.box('#3b5a34',0,.13,.8,.22,.03,.03).put('tor','#ef4b33',0,-.02,.1,.29,.29,.36,1.1).put('box','#ef4b33',.26,-.02,-.25,.12,.05,.6,.3,.4);
  l.put('ball','#a9dc7c',0,-.22,.04,.25,.34,.28).put('ball','#fff4d0',0,-.46,.24,.16,.06,.07);turG=[k.geo(),h.geo(),l.geo()]}
 const m=new THREE.Mesh(turG[0],MAT),hd=new THREE.Mesh(turG[1],MAT);m.castShadow=true;m.rotation.order='YXZ';hd.position.set(0,.8,1.35);m.add(hd);m.userData.hd=hd;m.userData.legs=[[-.85,.75],[.85,.75],[-.85,-.8],[.85,-.8]].map(([x,z])=>{const q=new THREE.Mesh(turG[2],MAT);q.position.set(x,.52,z);q.castShadow=true;m.add(q);return q});m.userData.w=[-1,1].map(s=>{const w=new THREE.Group(),q=new THREE.Mesh(WINGG,WINGM),q2=new THREE.Mesh(WINGG,WINGM);q.scale.set(s*1.35,1.35,1);q2.scale.set(s*.8,.8,1);q2.position.z=-.25;w.add(q,q2);w.position.set(s*.5,1.32,-.55);w.scale.setScalar(.45);w.rotation.set(-.35,s*.75,0);m.add(w);return w});return m}
function car3(ty,col){if(ty=='turtle')return turtle3();if(MOUNT[ty])return MOUNT[ty]();const id=ty+col;if(!carGeo[id]){const k=new Kit(),c=col||CARS[ty].c,W=(x,z,r=.38)=>k.put('cyl','#1e1c22',x,r,z,r,.28,r,0,0,1.5708).put('cyl','#c9c5bd',x+Math.sign(x)*.02,r,z,r*.5,.28,r*.5,0,0,1.5708),gl='#33454f';
  const lights=(w,y,z0,z1)=>{for(const x of[-w,w]){k.box('#fff6cf',x,y,z1,.36,.2,.08);k.box('#e0352b',x,y,z0,.36,.2,.08)}};
  if(ty=='bike'){k.put('tor','#1e1c22',0,.4,.6,.36,.36,.36,0,1.57).put('tor','#1e1c22',0,.4,-.6,.36,.36,.36,0,1.57).put('box',c,0,.62,0,.12,.12,1.1,-.1).put('box',c,0,.72,.52,.1,.8,.1,-.25).box('#26222b',0,.92,-.35,.26,.1,.42).box('#26222b',0,1.1,.42,.7,.07,.07).box('#ef4b33',0,.75,-.85,.6,.55,.5)}
  else if(ty=='bus'){k.box(c,0,.5,-.3,2.4,2.3,7);k.box(c,0,.5,3.7,2.1,1.1,1.4);k.box('#1e1c22',0,1.25,-.3,2.44,.12,7);for(let i=0;i<6;i++)k.box(gl,0,1.75,-3.1+i*1.08,2.46,.7,.82);k.box(gl,0,1.7,3.22,2,.8,.06);k.box('#fff7ea',0,2.8,-.3,2.2,.12,6.7);lights(.85,.95,-3.82,4.42);for(const x of[-1.1,1.1]){W(x,2.7,.5);W(x,-2.5,.5)}}
  else if(ty=='van'||ty=='ice'){k.box(c,0,.42,-.2,2.05,1.95,4.1);k.box(c,0,.42,2.2,1.95,.85,.9);k.box(gl,0,1.35,1.9,1.8,.7,.1);k.box(gl,0,1.4,.9,2.1,.6,.9);lights(.75,.75,-2.27,2.66);for(const x of[-.95,.95]){W(x,1.5);W(x,-1.5)}if(ty=='ice'){k.put('cone','#d9a05a',0,3,-.4,.45,1.2,.45,Math.PI).put('ball','#ff9fb8',0,3.8,-.4,.6,.55,.6).put('ball','#fff',.1,4.35,-.4,.42,.4,.42);k.box('#ef4b33',0,1.05,-.5,2.1,.2,2)}}
  else{const s=ty=='sport';k.box(c,0,.38,0,1.9,.55,4.3);k.box(c,0,.6,0,1.78,.35,4.1);k.box(gl,0,.93,s?-.45:-.25,1.62,.5,s?1.8:2.25);k.box(c,0,1.4,s?-.55:-.3,1.5,.1,s?1.3:1.8);for(const x of[-.7,.7])k.box(c,x,.93,s?-.5:-.3,.14,.5,.14);k.box('#4a4852',0,.36,2.16,1.8,.2,.1);k.box('#4a4852',0,.36,-2.16,1.8,.2,.1);lights(.68,.68,-2.16,2.16);for(const x of[-.88,.88]){W(x,1.35);W(x,-1.35)}
   if(ty=='taxi'){k.box('#fff7ea',0,1.5,-.3,.8,.25,.35);for(let i=0;i<8;i++)for(const x of[-.96,.96])k.box(i%2?'#1e1c22':'#fff',x,.66,-1.4+i*.4,.02,.14,.4)}
   if(ty=='cop'){k.box('#2c4a86',0,.55,.05,1.93,.3,2);k.box('#e0352b',-.35,1.5,-.3,.6,.18,.35);k.box('#3a7bff',.35,1.5,-.3,.6,.18,.35)}
   if(s)k.box('#1e1c22',0,1.05,-2,1.7,.08,.4)}
  carGeo[id]=k.geo()}
 const m=new THREE.Mesh(carGeo[id],MAT);m.castShadow=true;m.rotation.order='YXZ';return m}
// ---------- sky by time of day ----------
const SKY={morning:['#bfe3ea','#fff1d6',.6,.6,[70,80,60],'#fff2dc',0,'#5a9fae'],noon:['#8fcfe0','#ffffff',.62,.62,[50,110,30],'#ffffff',0,'#4e93a3'],gold:['#f7b98a','#ffd9a0',.58,.82,[-90,42,50],'#ffc98a',.35,'#a8767a'],night:['#2b2f55','#a9b2ee',.78,.36,[-60,90,-40],'#b9c6ff',1,'#262f58']};
const hemi=new THREE.HemisphereLight('#fff','#9a8f86',.7),sun=new THREE.DirectionalLight('#fff',1);scene.add(hemi,sun,sun.target);
let skyTo=null,skyA=null;const mixC=(a,b,t)=>a.lerp(new THREE.Color(b),t);
function sky(k,snap){skyTo=SKY[k];if(!skyA||snap){const s=skyTo;skyA={bg:new THREE.Color(s[0]),v:[s[2],s[3],s[6],...s[4]]};hemi.color.set(s[1]);sun.color.set(s[5]);LIFE.water?.material.color.set(s[7]);scene.background=skyA.bg;scene.fog=new THREE.Fog(s[0],90,430);LIFE.sun=new V3()}skyTick(snap?1:0)}
function skyTick(t){const s=skyTo,v=skyA.v;mixC(skyA.bg,s[0],t);scene.fog.color.copy(skyA.bg);mixC(hemi.color,s[1],t);mixC(sun.color,s[5],t);if(LIFE.water)mixC(LIFE.water.material.color,s[7],t);[s[2],s[3],s[6],...s[4]].forEach((x,i)=>v[i]+=(x-v[i])*t);hemi.intensity=v[0];sun.intensity=v[1];LIFE.sun.set(v[3],Math.max(35,v[4]),v[5]);BLD.emissiveIntensity=v[2]*.9;if(LIFE.signMat)LIFE.signMat.emissiveIntensity=.2+v[2]*.7}
