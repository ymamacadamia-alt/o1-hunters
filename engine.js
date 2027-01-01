// Player, vehicles, crowd, police, notes that fly, camera, HUD, map.
let ren=null;try{ren=new THREE.WebGLRenderer({canvas:$('cv'),antialias:true})}catch(e){$('load').textContent='This game needs WebGL. 这个游戏需要浏览器支持 WebGL。'}
const cam=new THREE.PerspectiveCamera(62,1,.3,900);
let last=0,T=0,playing=false,mission=null,busy=0;
const P={x:210,z:171,y:0,vy:0,h:0,sp:0,car:null,g:null,play:0,step:0,noise:0};
const VS=[],PEDS=[],NPC={},SHOTS=[],PIG=[],FX=[];
const wrapA=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const pos=()=>P.car||P;
let stars=0,seen=0,busted=0;
// ---------- NPCs ----------
function npc(id,x,z,h){if(NPC[id])scene.remove(NPC[id].g);const g=person3(lookOf(id));g.position.set(x,.14,z);g.rotation.y=h||0;scene.add(g);return NPC[id]={id,g,x,z,y:0,h:h||0,home:[x,z,h||0]}}
const place=(id,x,z,h=0)=>{const n=NPC[id]||npc(id,x,z,h);n.x=x;n.z=z;n.h=h;n.y=0;n.g.visible=true;return n};
const hide=id=>{if(NPC[id])NPC[id].g.visible=false};
const sendHome=id=>{const s=SPOT[id];if(s&&id!=S.who)place(id,...s)};
// ---------- vehicles ----------
const COL=['#5f8fa8','#e9e1d2','#7a3f73','#3f7f66','#c9b18a','#4a4e63','#d98a5a'];
function car(ty,x,z,h,kind){const s=CARS[ty],m=car3(ty,s.c||pickOf(COL));scene.add(m);const v={ty,s,m,x,z,h,y:0,vy:0,vx:0,vz:0,kind,fl:0,slow:0,spin:0,stuck:0,ghost:0,k:1};VS.push(v);return v}
const RIDE=v=>v&&v.ty in RIDER;
function turtle(){return VS.find(v=>v.pet)||Object.assign(car(WHO[S.who].pet,P.x+3,P.z,P.h,'parked'),{pet:1})}
// T: your ride is simply there, with you on it
function callTurtle(){if(busy||!playing)return;audio();const v=turtle();if(P.car==v){if(Math.abs(v.f||0)<14)getOut();else toast(['It needs a second to brake.','等它刹一下。']);return}if(P.car){if(Math.abs(P.car.f||0)>12)return toast(['Slow down first.','先减速。']);getOut()}for(let i=0;i<10;i++)puff(P.x+rand(-1.5,1.5),rand(.2,1),P.z+rand(-1.5,1.5),i%2?WHO[S.who].c:'#ffd84a',1,3);Object.assign(v,{x:P.x,z:P.z,h:P.h,y:v.s.fly?P.y+.3:0,vx:0,vz:0,vy:0,f:0,fl:0,k:1});if(!v.s.fly)pushOut(v,1);getIn(v);cy=v.h;if(v.ty=='turtle'&&!S.flewT){S.flewT=S.flew=1;toast(touch?['{her} sewed him wings. Hold Jump to take off.','{her}给乌龟缝了翅膀。按住“跳”起飞。']:['{her} sewed him wings. Hold Space to take off, Shift to come down.','{her}给乌龟缝了翅膀。按住空格起飞，按 Shift 下降。'])}else if(v.s.fly&&!S.flew){S.flew=1;toast(touch?['Hold Jump to rise, let go to come down.','按住“跳”上升，松手慢慢降下来。']:['Hold Space to rise, Shift to come down.','按住空格上升，按 Shift 下降。'])}chime([64,71,76])}
const drop=v=>{scene.remove(v.m);const i=VS.indexOf(v);if(i>=0)VS.splice(i,1)};
function drive(v,th,st,hb,dt){
 const s=v.s;if(s.fly)return hover(v,th,st,hb,dt);const sn=Math.sin(v.h),cs=Math.cos(v.h);let f=v.vx*sn+v.vz*cs,lx=v.vx-sn*f,lz=v.vz-cs*f;const air=v.y>.3;
 if(!air){if(th>0)f+=s.acc*th*dt*(f<0?2.2:1)*Math.max(0,1-f/s.max);else if(th<0)f+=(f>.5?-26:-s.acc*.7)*dt*(f<-8?0:1);else f*=Math.exp(-.55*dt);if(hb)f*=Math.exp(-1.1*dt);if(v.slow>0){v.slow-=dt;f*=Math.exp(-2.4*dt)}
  const g=Math.exp(-(hb?1.5:6.5)*dt);lx*=g;lz*=g;v.h+=st*s.turn*Math.max(-1,Math.min(1,f/7))*(1-Math.min(.45,Math.abs(f)/s.max*.45))*(hb?1.45:1)*dt}
 v.vx=Math.sin(v.h)*f+lx;v.vz=Math.cos(v.h)*f+lz;v.x+=v.vx*dt;v.z+=v.vz*dt;v.f=f;v.sl=Math.hypot(lx,lz);
 if(v.fl>0){v.fl-=dt;v.y+=(4.5+Math.sin(T*2)-v.y)*dt*2;v.vy=0}else{v.vy-=22*dt;v.y+=v.vy*dt;if(v.y<=0){if(v.vy<-6)bump(6);v.y=0;v.vy=0}}
 if(s.hop&&hb&&!air&&v.vy<=0&&v==P.car){v.vy=s.hop;v.y=.31}let hit=0;const q={x:0,z:0};for(const e of[1,-1]){const a=Math.sin(v.h)*s.L*e,b=Math.cos(v.h)*s.L*e;q.x=v.x+a;q.z=v.z+b;const ox=q.x,oz=q.z;if(pushOut(q,s.r)){const dx=q.x-ox,dz=q.z-oz,l=Math.hypot(dx,dz);v.x+=dx;v.z+=dz;if(l>1e-5){const nx=dx/l,nz=dz/l,d=v.vx*nx+v.vz*nz;if(d<0){hit=Math.max(hit,-d);v.vx-=nx*d*1.35;v.vz-=nz*d*1.35;v.h+=(nx*Math.cos(v.h)-nz*Math.sin(v.h))*e*.02*Math.min(6,-d)}}}}
 return hit}
function drawCar(v,dt){const m=v.m;m.position.set(v.x,v.y,v.z);v.lean=(v.lean||0)+(((v.sl||0)*.012)-(v.lean||0))*dt*6;m.rotation.set(v.y>.3?Math.sin(T*2.4)*.15:-(v.f||0)*.0012,v.h,v.ty=='bike'?-(v.steer||0)*.3:v.lean);if(v.k!=1||m.scale.x!=1)m.scale.setScalar(m.scale.x+(v.k-m.scale.x)*dt*4);m.visible=Math.abs(v.x-cam.position.x)<330;if(MOUNT[v.ty])mountAnim(v,dt);if(v.ty=='turtle'){const f=v.f||0,w=v.gait=(v.gait||0)+dt*(Math.abs(f)*1.1+(Math.abs(f)>1?6:0)),a=Math.min(1.1,Math.abs(f)*.12);const air=v.y-(v.fy||0)>.5,wf=air?Math.sin(T*(v.vy>1?24:15))*.55:Math.sin(T*2)*.06;m.userData.legs.forEach((l,i)=>{l.rotation.x=air?.5+Math.sin(T*4+(i<2?0:1.6))*.45:Math.sin(w+(i==0||i==3?0:Math.PI))*a;l.rotation.z=air?(i%2?1:-1)*.9:0});m.userData.w.forEach((q,i)=>{const s=i?1:-1,o=m.userData.o=(m.userData.o??0)+((air?1:0)-(m.userData.o??0))*Math.min(1,dt*5);q.scale.setScalar(.45+o*.55);q.rotation.set(-.35,s*(.75-o*.55)+s*wf,0)});if(!air)m.position.y+=Math.abs(Math.sin(w))*a*.13;m.userData.hd.rotation.x=-.1+Math.sin(T*1.7)*.08;m.userData.hd.position.z=1.35+Math.min(.3,Math.abs(f)*.01);if(f>28&&Math.random()<.7)puff(v.x-Math.sin(v.h)*1.8+rand(-.8,.8),v.y+rand(.2,1.6),v.z-Math.cos(v.h)*1.8+rand(-.8,.8),pickOf(['#ffd84a','#8fe3d4','#ff8fb0','#fff8ec']),1,1.5)}}
// lanes: node (i,j) to node (i,j)
const lane=(i,j,d,end)=>{const[dx,dz]=DIR[d],a=end?51:9;return{x:i*CELL+dx*a-dz*3.4,z:j*CELL+dz*a+dx*3.4}};
function setRoute(v,i,j,d){v.i=i;v.j=j;v.d=d;v.wp=[lane(i,j,d,1)]}
function nextRoute(v){const[dx,dz]=DIR[v.d],i=v.i+dx,j=v.j+dz,o=[0,0,1,3].map(k=>(v.d+k)%4).filter(k=>edge(i,j,k)),d=o.length?pickOf(o):(v.d+2)%4;v.i=i;v.j=j;v.d=d;v.wp=[lane(i,j,d,0),lane(i,j,d,1)]}
function spawnTraffic(v){for(let t=0;t<14;t++){const i=Math.random()*(NX+1)|0,j=Math.random()*(NZ+1)|0,d=Math.random()*4|0;if(!edge(i,j,d))continue;const p=lane(i,j,d,0),q=pos(),r=Math.hypot(p.x-q.x,p.z-q.z);if(r<(v?85:16)||r>150||VS.some(o=>o!=v&&Math.hypot(o.x-p.x,o.z-p.z)<9))continue;
  if(!v)v=car(pickOf(['taxi','taxi','taxi','sedan','sedan','sedan','van','sport','ice','bus','bike']),p.x,p.z,0,'traffic');v.x=p.x;v.z=p.z;v.h=Math.atan2(...DIR[d]);v.vx=v.vz=v.y=v.vy=v.fl=0;v.k=1;setRoute(v,i,j,d);return v}}
function steerTo(v,x,z,max,dt){const a=wrapA(Math.atan2(x-v.x,z-v.z)-v.h),f=v.f||0;v.steer=Math.max(-1,Math.min(1,a*2.6));let want=max*(Math.abs(a)>.5?.42:1);return drive(v,v.block?-1:f<want?1:f>want+3?-1:0,v.steer,0,dt)}
function ahead(v,r=9){const s=Math.sin(v.h),c=Math.cos(v.h);for(const o of[...VS,P]){if(o==v||o==P&&P.car||Math.abs(o.x-v.x)>r||Math.abs(o.z-v.z)>r||o.y>2)continue;const dx=o.x-v.x,dz=o.z-v.z,f=dx*s+dz*c,l=Math.abs(dx*c-dz*s);if(f>1&&f<r&&l<1.9)return o}return null}
function traffic(v,dt){
 if(!v.wp?.length){spawnTraffic(v);return} // a car somebody borrowed and left
 if(Math.hypot(v.x-pos().x,v.z-pos().z)>165){spawnTraffic(v);return}
 if(v.y>.3||v.dead>0){v.dead-=dt;drive(v,0,0,0,dt);return}
 const o=v.ghost>0?null:ahead(v,v.f>5?10:6.5);v.ghost-=dt;v.block=!!o;if(Math.abs(v.f||0)<.5){v.stuck+=dt;if(v.stuck>2.2&&(o==P||o==P.car)&&Math.random()<dt)honk();if(v.stuck>4){v.ghost=2.5;v.stuck=0}}else v.stuck=0;
 const w=v.wp[0];if(Math.hypot(w.x-v.x,w.z-v.z)<3.6){v.wp.shift();if(!v.wp.length)nextRoute(v)}steerTo(v,v.wp[0].x,v.wp[0].z,v.block&&v.ghost<=0?0:mission?.calm?7:10,dt);if(v.block)v.block=false}
// ---------- police ----------
function wanted(){}
function wantedOld(n){const o=stars;stars=Math.min(4,stars+n);if((stars|0)>(o|0)){seen=0;hud();toast(['Tonality Police! Get out of sight or hide in The Wrong Note.','调性警察来了！躲出视线，或者溜进“错音酒吧”。']);chime([62,65,71,74])}}
function noStars(){if(stars){stars=0;hud()}for(const v of VS.filter(v=>v.kind=='cop'))v.kind='gone';busted=0}
function police(dt){
 const n=[0,1,2,3,4][stars|0],cs=VS.filter(v=>v.kind=='cop');if(cs.length<n){const p=pos();for(let t=0;t<10;t++){const i=Math.random()*(NX+1)|0,j=Math.random()*(NZ+1)|0;if(!node(i,j))continue;const x=i*CELL,z=j*CELL,r=Math.hypot(x-p.x,z-p.z);if(r>65&&r<150&&!VS.some(o=>Math.hypot(o.x-x,o.z-z)<7)){car('cop',x,z,0,'cop');break}}}
 let close=false,grab=false;for(const v of cs){const p=pos(),d=dist(v,p);if(d>230){drop(v);continue}if(d<15||d<60&&clear(v.x,v.z,p.x,p.z))close=true;if(v.y>.3){drive(v,0,0,0,dt);continue}
  let tx=p.x,tz=p.z;if(d>14&&!clear(v.x,v.z,p.x,p.z)){let b=1e9;const ci=Math.max(0,Math.min(NX,Math.round(v.x/CELL))),cj=Math.max(0,Math.min(NZ,Math.round(v.z/CELL)));for(const[a,q]of[[0,0],...DIR]){const i=ci+a,j=cj+q;if(!node(i,j)||(a||q)&&!edge(ci,cj,DIR.findIndex(d=>d[0]==a&&d[1]==q)))continue;const x=i*CELL,z=j*CELL,dv=Math.hypot(x-v.x,z-v.z);if(dv<8)continue;const c=dv*.9+Math.abs(x-p.x)+Math.abs(z-p.z)+(clear(v.x,v.z,x,z)?0:300);if(c<b){b=c;tx=x;tz=z}}}
  if(d<9&&!P.car&&(v.f||0)>4)v.block=true;const hit=steerTo(v,tx,tz,d<14&&!P.car?6:17+stars*1.4,dt);v.block=false;if(Math.abs(v.f||0)<1&&d>8){v.stuck+=dt;if(v.stuck>1.3){v.vx=-Math.sin(v.h)*9;v.vz=-Math.cos(v.h)*9;v.h+=.6;v.stuck=0}}else v.stuck=0;
  if(d<5.2&&(P.car?Math.abs(P.car.f||0)<2.5:1)&&P.y<2)grab=true}
 if(stars>=1){seen=close?0:seen+dt;if(seen>5.5){seen=0;stars=Math.max(0,(stars|0)-1);hud();if(!stars){noStars();toast(['Lost them. Back to being nobody.','甩掉了。又是普通人了。'])}}
  busted=grab?busted+dt:Math.max(0,busted-dt*2);if(busted>2.6)bust()}
 for(const v of VS.filter(v=>v.kind=='gone')){if(dist(v,pos())>80)drop(v);else{v.kind='traffic';spawnTraffic(v)}}}
function bust(){const fine=Math.min(S.cash,30);S.cash-=fine;noStars();big(['BACK IN KEY','拉回调内'],[`Booked for unresolved tensions. Fine $${fine}.`,`罪名：紧张音未解决。罚款 $${fine}。`],1);chime([67,65,64,60]);if(P.car)getOut();P.x=270;P.z=111;P.h=0;P.y=0;cy=Math.PI*0;mission?.fail?.();hud()}
// ---------- crowd ----------
const SK=['#f2cba6','#edbd95','#c98d5e','#8a5a38','#6b4028','#e6b28b'],HR=['#1f1715','#4a2c1c','#8a4b26','#e9c46a','#d9d4cc','#17131a','#e0567d'],TP=['#ef4b33','#3f7f86','#ffd84a','#7a3f73','#fff1d8','#2f8f6b','#5f8fa8','#d98a5a','#26262e'],CT=['short','bob','mop','bun','afro','curl','slick','bald'];
const CROWD=[...Array(16)].map((_,i)=>({skin:SK[i%6],hair:HR[(i*3+1)%7],top:TP[(i*5)%9],leg:['#2b2f3d','#5a5f70','#3c3440','#c9b18a'][i%4],cut:CT[(i*3)%8],...(i%5==1?{glasses:1}:{}),...(i%4==2?{skirt:1}:{}),...(i%6==4?{beard:1,skirt:0}:{}),...(i%7==3?{cap:TP[i%9]}:{})}));
const loopPt=(b,k)=>{const x=b[0]*CELL,z=b[1]*CELL,o=8.7;return[[x+o,z+o],[x+CELL-o,z+o],[x+CELL-o,z+CELL-o],[x+o,z+CELL-o]][(k%4+4)%4]};
function putPed(p,far){for(let t=0;t<20;t++){const q=pos(),b=pickOf(LAND),k=Math.random()*4|0,A=loopPt(b,k),B=loopPt(b,k+1),u=Math.random(),x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u,d=Math.hypot(x-q.x,z-q.z);if(d<(far?55:6)||d>115)continue;p.b=b;p.dir=Math.random()<.5?1:-1;p.k=p.dir>0?k+1:k;p.x=x;p.z=z;p.y=p.vy=p.fl=p.vx=p.vz=0;p.k2=1;p.dance=0;return}}
function crowdInit(n){for(let i=0;i<n;i++){const look=CROWD[i%16],g=person3(look);scene.add(g);const p={ped:1,look,g,x:0,z:0,y:0,vy:0,vx:0,vz:0,h:0,sp:rand(1.1,1.9),fl:0,dance:0,slow:0,k2:1,ph:rand(9),st:i%STREET.length,down:0};putPed(p);PEDS.push(p)}}
function ped(p,dt){const g=p.g,d=Math.hypot(p.x-pos().x,p.z-pos().z);if(d>130&&!p.aud){putPed(p,1);return}
 let sp=0;const air=p.y>.02||p.vy>0;
 if(p.fl>0){p.fl-=dt;p.y+=(3.2+Math.sin(T*2+p.ph)*.4-p.y)*dt*2.2;p.vy=0;g.rotation.z=Math.sin(T*1.4+p.ph)*.35;p.h+=dt}
 else if(air||p.vx||p.vz){p.vy-=20*dt;p.y+=p.vy*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;pushOut(p,.35);g.rotation.x+=dt*(p.down?7:0);if(p.y<=0){p.y=0;if(p.vy<-5&&p.down)p.vy*=-.35;else{p.vy=0;p.vx=p.vz=0}}}
 else if(p.down>0){p.down-=dt;g.rotation.x=-1.45*Math.min(1,p.down*2)}
 else if(p.dance>0){p.dance-=dt;p.h+=dt*5;if(p.vy==0)p.vy=5.5}
 else{g.rotation.x=g.rotation.z=0;if(p.aud){const dx=p.aud.x-p.x,dz=p.aud.z-p.z,l=Math.hypot(dx,dz);if(l>.4){sp=2.8;p.x+=dx/l*2.8*dt;p.z+=dz/l*2.8*dt;p.h=Math.atan2(dx,dz)}else{p.h=Math.atan2(P.x-p.x,P.z-p.z);g.rotation.z=Math.sin(T*3+p.ph)*.06}}else if(p.wait>0){p.wait-=dt;p.h=Math.atan2(P.x-p.x,P.z-p.z)}else{const c=loopPt(p.b,p.k),dx=c[0]-p.x,dz=c[1]-p.z,l=Math.hypot(dx,dz);if(l<1){p.k+=p.dir}else{const v=p.sp*(p.slow>0?.3:1)*(boss?1.5:1);sp=v;p.x+=dx/l*v*dt;p.z+=dz/l*v*dt;p.h+=wrapA(Math.atan2(dx,dz)-p.h)*Math.min(1,dt*8)}}if(p.slow>0)p.slow-=dt;
  const c=P.car;if(c&&Math.abs(c.f)>5&&d<9){const s=Math.sin(c.h),q=Math.cos(c.h),f=(p.x-c.x)*s+(p.z-c.z)*q,l=(p.x-c.x)*q-(p.z-c.z)*s;if(f>0&&f<8&&Math.abs(l)<1.7&&Math.random()<dt*7){p.vy=4.5;const o=l>0?5:-5;p.vx=q*o;p.vz=-s*o}}}
 if(P.car&&d<P.car.s.r+P.car.s.L&&P.car.y<1&&p.y<1.5&&p.down<=0&&Math.hypot(P.car.vx,P.car.vz)>4){const c=P.car;p.vx=c.vx*.7;p.vz=c.vz*.7;p.vy=7+Math.abs(c.f)*.18;p.y=.1;p.down=1.6;bubble(p,pickOf(OUCH));bump(7);if(!c.pet){S.hits++;wanted(.5)}hud()}
 g.position.set(p.x,.14+p.y,p.z);g.rotation.y=p.h;const q=(g.scale.y+(p.k2-g.scale.y)*Math.min(1,dt*4));g.scale.setScalar(q);pose(g,T+p.ph,sp);g.visible=d<120&&!(vf&&d<1.5)&&!(foc&&Math.hypot(p.x-foc.x,p.z-foc.z)<4.6)}
// ---------- notes that fly ----------
const noteTex=cv(64,64,g=>{g.fillStyle='#fff';g.beginPath();g.ellipse(20,48,13,10,-.4,0,7);g.fill();g.fillRect(28,8,6,40);g.beginPath();g.moveTo(28,6);g.quadraticCurveTo(56,16,48,36);g.quadraticCurveTo(48,22,30,24);g.fill()});
const NM={};const noteMat=c=>NM[c]??=new THREE.SpriteMaterial({map:noteTex,color:c});
let goals=[];// mission targets {x,y,z,hit(k)}
function shoot(){if(busy||!playing||P.play>.86)return;audio();if(vf)return snap();const k=S.sc,sc=k=='own'?{...SCALES.own,s:S.own}:SCALES[k],n=sc.s.length,m=57+S.root+sc.s[P.step%n]+12*(Math.floor(P.step/n)%2);P.step++;ping(m,.28);P.play=1;
 const o=pos(),h=P.car?P.car.h:P.h,y=(o.y||0)+1.4;let best=null,bs=1e9;const all=[...goals,...VS.filter(v=>v!=P.car),...PEDS,...PIG];
 for(const t of all){const dx=t.x-o.x,dz=t.z-o.z,d=Math.hypot(dx,dz);if(d>(t.hit?75:32)||d<.5)continue;const a=Math.abs(wrapA(Math.atan2(dx,dz)-h));if(a>(t.hit?1.1:.55))continue;const s=d+a*22-(t.hit?60:0)-(t.kind=='cop'?14:0);if(s<bs){bs=s;best=t}}
 for(let i=sc.fx=='triple'?-1:0;i<=(sc.fx=='triple'?1:0);i++){const s=missile(S.who,sc.c,P.step);const a=h+i*.28;s.rotation.y=a;s.position.set(o.x+Math.sin(a)*1.2,y,o.z+Math.cos(a)*1.2);scene.add(s);SHOTS.push({s,k,fx:sc.fx,t:1.7,vx:Math.sin(a)*34,vy:0,vz:Math.cos(a)*34,aim:best})}
 P.noise+=1;if(P.noise>26&&!mission?.loud){P.noise=0;wanted(1)}}
function shots(dt){P.noise=Math.max(0,P.noise-dt*1.1);for(let i=SHOTS.length;i--;){const b=SHOTS[i],s=b.s.position;b.t-=dt;
  if(b.aim){const a=b.aim,dx=a.x-s.x,dy=(a.y||0)+(a.oy??1)-s.y,dz=a.z-s.z,l=Math.hypot(dx,dy,dz)||1,q=Math.min(1,dt*9);b.vx+=(dx/l*36-b.vx)*q;b.vy+=(dy/l*36-b.vy)*q;b.vz+=(dz/l*36-b.vz)*q;if(l<(a.rad||1.7)){effect(a,b);b.t=0}}
  s.x+=b.vx*dt;s.y+=b.vy*dt;s.z+=b.vz*dt;if(b.s.isSprite)b.s.scale.setScalar(.9+Math.sin(b.t*20)*.12);else{b.s.rotation.x+=dt*17;b.s.rotation.z+=dt*(S.who=='pal'?9:0)}if(S.who=='her'&&Math.random()<.6)puff(s.x,s.y,s.z,pickOf(['#ffd84a','#fff','#ff8fb0']),1,1);if(!b.aim?.hit&&inSolid(s.x,s.z,s.y))b.t=0;if(b.t<=0){smash(S.who,s,SCALES[b.k].c);scene.remove(b.s);SHOTS.splice(i,1)}}}
function effect(t,b){if(t.hit)return t.hit(b.k,b);if(t.pig!=null)return catchPig(t);let fx=b.fx;if(fx=='rand')fx=pickOf(['lift','hop','slow','blast','grow']);const v=!!t.s,c=pos(),dx=t.x-c.x,dz=t.z-c.z,l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l;
 if(fx=='lift')t.fl=v?4:5;else if(fx=='hop'){t.vy=v?9:6;t.y=Math.max(t.y,.1);if(!v)t.dance=3}else if(fx=='slow'){t.slow=6;if(!v)bubble(t,['…that was beautiful.','……真好听。'])}
 else if(fx=='blast'){t.vx=nx*(v?26:13);t.vz=nz*(v?26:13);t.vy=v?8:9;t.y=Math.max(t.y,.1);t.dead=2;if(!v)t.down=1.4}else if(fx=='grow'){const k=pickOf([.55,1.6]);if(v)t.k=k;else t.k2=k}
 else{if(v){t.vx+=nx*7;t.vz+=nz*7}else{t.vx=nx*4;t.vz=nz*4;t.vy=3;if(Math.random()<.4)bubble(t,['Nice tone.','音色不错。'])}}
 if(t.kind=='traffic'&&fx!='slow')wanted(.12)}
const ptG=new THREE.IcosahedronGeometry(.16,0),ptM={};
function puff(x,y,z,c,n=8,v=5){for(let i=0;i<n&&FX.length<150;i++){const m=new THREE.Mesh(ptG,ptM[c]??=new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);scene.add(m);FX.push({m,t:rand(.4,1),vx:rand(-v,v),vy:rand(0,v*1.3),vz:rand(-v,v)})}}
function parts(dt){for(let i=FX.length;i--;){const p=FX[i];p.t-=dt;p.vy-=9*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.m.scale.setScalar(Math.max(.01,p.t*1.4));if(p.t<=0){scene.remove(p.m);FX.splice(i,1)}}}
// ---------- twelve pigeons ----------
const PIGS=[[128,20],[330,51],[68,110],[352,170],[508,350],[108,130],[190,262],[440,171.5],[700,300],[500,412],[232,412],[740,50]];
function pigs(){PIGS.forEach(([x,z],i)=>{if(S.pig.includes(i))return;const g=bird3('#f6f2ea');g.position.set(x,.14,z);scene.add(g);PIG.push({pig:i,x,z,y:0,g,oy:.6})})}
function catchPig(p){const i=PIG.indexOf(p);if(i<0)return;PIG.splice(i,1);scene.remove(p.g);S.pig.push(p.pig);S.cash+=10;save();puff(p.x,1,p.z,'#fff8ec',14);lead(60+p.pig,1);toast([`${NOTE[p.pig]} is found. ${S.pig.length} of 12. +$10`,`找到 ${NOTE[p.pig]} 了，${S.pig.length} / 12。+$10`]);if(S.pig.length==12)gain('slon');hud()}
const gain=k=>{if(!S.scales.includes(k)){S.scales.push(k);S.sc=k;S.lab=[...SCALES[k].s];save();hud();const v=SCALES[k];toast([`New scale: ${v.n[0]}. ${v.e[0]}.`,`新音阶：${v.n[1]}。${v.e[1]}。`])}};
const loveK=()=>({tam:'heart',her:'heart',pal:'heart2',finn:'heart2'})[S.who],love=n=>{S.joy=Math.max(0,Math.min(100,S.joy+Math.sign(n)*Math.min(4,Math.ceil(Math.abs(n)/2))));save();hud();if(n>0)chime([72,76,83])};
const cashIn=n=>{if(n>0)S.joy=Math.min(100,S.joy+1);save();hud()};
// ---------- labels over heads ----------
const TAGS=[];function bubble(o,t,s=3){if(TAGS.filter(q=>!q.nm).length>4)return;const e=document.createElement('div');e.innerHTML=L(t);$('tags').append(e);TAGS.push({o,e,t:s,h:o.s?3:2.5})}
function tags(dt){const w=innerWidth,h=innerHeight;for(let i=TAGS.length;i--;){const q=TAGS[i];if(!q.nm){q.t-=dt;if(q.t<=0){q.e.remove();TAGS.splice(i,1);continue}}
  _v.set(q.o.x,(q.o.y||0)+q.h,q.o.z);const d=_v.distanceTo(cam.position);_v.project(cam);const v=_v.z<1&&d<(q.far||(q.nm?16:60))&&(!q.nm||(q.bea||q.o.g.visible)&&!busy&&playing);q.e.style.display=v?'':'none';if(v)q.e.style.transform=`translate(${((_v.x*.5+.5)*w).toFixed(0)}px,${((-_v.y*.5+.5)*h).toFixed(0)}px) translate(-50%,-100%)`}}
const nameTags=()=>{for(let i=TAGS.length;i--;)if(TAGS[i].nm&&!TAGS[i].bea){TAGS[i].e.remove();TAGS.splice(i,1)}for(const n of Object.values(NPC)){const e=document.createElement('div');e.className='nm';e.innerHTML=L(NAME[n.id]);$('tags').append(e);TAGS.push({o:n,e,nm:1,h:LOOK[n.id].bird?1.7:LOOK[n.id].kid?1.75:2.4})}};
// ---------- getting in and out ----------
function getIn(v){if(vf)viewer(0);P.car=v;v.wp=null;P.g.visible=!!RIDE(v);if(v.kind=='traffic'){bubble({x:v.x+2,y:0,z:v.z,s:0},pickOf(S.who=='tam'?LEND:LEND.filter((_,i)=>i!=2)),3.5)}v.kind='player';v.dead=0;audio();hud()}
function getOut(){const v=P.car;if(!v)return;P.car=null;v.kind='parked';P.x=v.x+Math.cos(v.h)*2.4;P.z=v.z-Math.sin(v.h)*2.4;P.h=v.h;P.y=v.y;if(v.s.fly){P.x=v.x;P.z=v.z;P.vy=0}if(v.ty=='wings')drop(v);pushOut(P,.4,P.y);P.g.visible=true;hud()}
const nearCar=()=>VS.filter(v=>v!=P.car&&v.pet&&v.kind!='cop'&&dist(v,P)<4.4+v.s.L*.6&&v.y<1).sort((a,b)=>dist(a,P)-dist(b,P))[0];
const nearNpc=()=>Object.values(NPC).filter(n=>n.g.visible&&dist(n,P)<3&&(TALK[n.id])).sort((a,b)=>dist(a,P)-dist(b,P))[0];
const nearPed=()=>PEDS.filter(p=>dist(p,P)<2.6&&p.y<.5&&p.down<=0).sort((a,b)=>dist(a,P)-dist(b,P))[0];
// ---------- camera ----------
let cy=0,cp=.3,drag=0,foc=null,cd=7;const cpos=new V3(210,8,185),clook=new V3();
function focusOn(id){if(cine){cine.who=id;foc=null;return}foc=id&&NPC[id]?.g.visible&&!P.car&&dist(NPC[id],P)<14?NPC[id]:null}
function camera(dt,snap){
 const o=pos(),a=P.car;let tx,ty,tz,lx=o.x,ly=(o.y||0)+(jamOn?.1:1.7),lz=o.z;
 if(!playing){const t=T*.05;cpos.set(545+Math.sin(t)*22,31,214+Math.cos(t*1.3)*16);cam.position.copy(cpos);cam.lookAt(400,17,176);titleCast();return}
 if(cine){cineCam(dt);return}
 if(vf&&!a)P.h=cy+(vf==2?Math.PI:0);
 const fv=(innerWidth<innerHeight?74:62)+(a?.pet?Math.min(20,Math.abs(a.f||0)*.4):0);if(Math.abs(fv-cam.fov)>.1){cam.fov+=(fv-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix()}
 if(foc){const d=Math.atan2(foc.x-P.x,foc.z-P.z),s=.62,q=LOOK[foc.id]?.kid||LOOK[foc.id]?.bird?1.2:1.62;tx=foc.x-Math.sin(d+s)*3.6;tz=foc.z-Math.cos(d+s)*3.6;ty=q+.4;lx=foc.x;lz=foc.z;ly=q-.75;if(inSolid(tx,tz,ty)){tx=P.x;tz=P.z;ty=2.6}}
 else{drag-=dt;if(a&&drag<=0){const v=Math.hypot(a.vx,a.vz),t=(a.f||0)<-1.5?a.h:v>4?Math.atan2(a.vx,a.vz)*.0+a.h:a.h;cy+=wrapA(t-cy)*Math.min(1,dt*3.2);cp+=(.24-cp)*dt*2}else if(!a&&drag<=0&&P.sp>.5){cy+=wrapA(P.h-cy)*Math.min(1,dt*1.1)}
  const D=vf?(a?8:3.1):a?7.5+a.s.L*1.6+Math.min(3,Math.abs(a.f||0)*.1):5.6,c=Math.cos(cp);let r=D;for(let i=2;i<=14;i++){const q=D*i/14,x=o.x-Math.sin(cy)*c*q,z=o.z-Math.cos(cy)*c*q,y=ly+Math.sin(cp)*q+.3;if(inSolid(x,z,y)){r=D*(i-1)/14-.2;break}}cd+=(r-cd)*Math.min(1,dt*(r<cd?18:3));
  tx=o.x-Math.sin(cy)*c*cd;tz=o.z-Math.cos(cy)*c*cd;ty=ly+Math.sin(cp)*cd+.35;if(vf&&!a){const q=(vf==2?.55:.75)*(innerWidth<innerHeight?.3:1);tx-=Math.cos(cy)*q;tz+=Math.sin(cy)*q;lx-=Math.cos(cy)*q;lz+=Math.sin(cy)*q;ly-=.25}}
 const k=snap?1:Math.min(1,dt*(foc?5:14));cpos.x+=(tx-cpos.x)*k;cpos.y+=(ty-cpos.y)*k;cpos.z+=(tz-cpos.z)*k;clook.x+=(lx-clook.x)*(snap?1:Math.min(1,dt*(foc?6:20)));clook.y+=(ly-clook.y)*(snap?1:Math.min(1,dt*8));clook.z+=(lz-clook.z)*(snap?1:Math.min(1,dt*(foc?6:20)));cam.position.copy(cpos);cam.lookAt(clook)}
// ---------- marker ----------
const mk=new THREE.Group();{const c=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,34,24,1,true),new THREE.MeshBasicMaterial({color:'#ef4b33',transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false,fog:false}));c.position.y=17;const r=new THREE.Mesh(new THREE.TorusGeometry(1.9,.13,8,30),new THREE.MeshBasicMaterial({color:'#ef4b33'}));r.rotation.x=Math.PI/2;r.position.y=.3;mk.add(c,r);mk.visible=false;scene.add(mk)}
let dest=null;const setDest=(x,z,big)=>{dest=x==null?null:{x,z};mk.visible=!!dest;if(dest){mk.position.set(x,0,z);mk.scale.set(big||1,1,big||1)}};
const BEA=[];function marks(){BEA.splice(0).forEach(b=>scene.remove(b));for(let i=TAGS.length;i--;)if(TAGS[i].bea){TAGS[i].e.remove();TAGS.splice(i,1)}if(mission)return;const at={};const td=dayI();for(const t of avail())if(t.cat!='day'||t.id==DAY[td]?.[0])(at[t.at]??=[])[t.cat=='day'?'unshift':'push'](t);for(const k in at){const[x,z]=PLACE[k];if(dest&&dest.x==x&&dest.z==z)continue;const g=new THREE.Group(),c=CAT[at[k][0].cat][1],r=new THREE.Mesh(RINGG,new THREE.MeshBasicMaterial({color:c})),p=new THREE.Mesh(POLEG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,depthWrite:false}));r.rotation.x=Math.PI/2;r.position.y=.3;p.position.y=5;g.add(r,p);g.position.set(x,0,z);scene.add(g);BEA.push(g);const e=document.createElement('div'),n=at[k].length;e.className='nm bea';e.style.background=c;e.innerHTML=L(at[k][0].n)+(n>1?` +${n-1}`:'');$('tags').append(e);TAGS.push({o:{x,z,y:0},e,nm:1,bea:1,far:46,h:4.2})}}
const RINGG=new THREE.TorusGeometry(1.3,.12,8,28),POLEG=new THREE.CylinderGeometry(.22,.22,10,10,1,true);
// ---------- HUD ----------
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7.500.600-5.700 5 1.800 7.400L12 18l-6.600 4 1.800-7.400-5.700-5L9 9Z"/></svg>';
let goalT=['',''],goalS=['',''];const goal=(t,s)=>{goalT=t;goalS=s;hud()};
function hud(){$('gT').innerHTML=L(goalT);$('gS').innerHTML=L(goalS);$('goal').hidden=!goalS[0];$('pgs').innerHTML=L([`Our book: ${S.pages} pages`,`画册 ${S.pages} 页`]);$('joyL').innerHTML=L(['Joy','快乐']);$('loveB').style.width=S.joy+'%';$('love').title=S.joy+'/100';$('bRadio').hidden=!P.car;$('bRadio').textContent=plain(RADIO[Snd.st])}
function labels(){document.documentElement.lang=S.lang=='zh'?'zh-CN':'en';$('bPhone').textContent=plain(['Phone','手机']);const kb=(k,t)=>`<kbd>${k}</kbd>${L(t)}`;$('bJam').innerHTML=kb('G',WHO[S.who].play);$('bTur').innerHTML=kb('T',WHO[S.who].ride);$('bCam').innerHTML=kb('C',vf?['Put it away','收起相机']:['Take photos','拍照']);$('bWho').innerHTML=kb('H',['Switch person','换人玩']);$('bPen').innerHTML=kb('N',['Write a story','编剧情']);$('bTask').innerHTML=S.ep<12?kb('Enter',[`▶ Episode ${S.ep+1}`,`▶ 第 ${S.ep+1} 集`]):kb('Tab',['Story','剧情']);$('vS').innerHTML=kb('V',vf==2?['Look ahead','拍前面']:['Selfie','自拍']);$('bPhone').innerHTML=kb('P',['Phone','手机']);$('n1').textContent=plain(['Guitarist','吉他手']);$('n2').textContent=plain(['Fairy','仙子']);$('n3').textContent=plain(['Pianist','钢琴家']);$('n4').textContent=plain(['Glass artist','玻璃艺术家']);$('n5').textContent=plain(['Drummer','鼓手']);$('n6').textContent=plain(['Producer','制作人']);$('rename').textContent=plain(['Change names','改名字']);$('pick').textContent=plain(['Who do you want to be?','你想玩谁？']);drawCast();$('tE').textContent=plain(['Talk Ride','聊天 上车']);$('tF').innerHTML=L(vf?['Shoot','拍']:WHO[S.who].f);$('tJ').textContent=plain(CARS[WHO[S.who].pet].fly?['Jump Rise','跳 上升']:['Jump Drift','跳 漂移']);$('blurb').textContent=plain(['Six friends, one year in New York: making art, playing games, filling an empty book together. Twelve episodes, seen through whoever you pick.','六个好朋友，在纽约的一年：一起做艺术，玩游戏，填满一本空白的画册。十二集，选谁就从谁的眼睛里看。']);$('start').textContent=plain(S.on?['Continue','继续']:['Start playing','开始']);$('reset').textContent=plain(sure?['Really erase everything?','真的清空全部进度？']:['New game','重新开始']);$('lEn').setAttribute('aria-pressed',S.lang!='zh');$('lZh').setAttribute('aria-pressed',S.lang=='zh');if(playing){hud();nameTags()}}
let sure=0,hinted='';
function hints(){let k='',t=null;if(!busy&&playing){const D=doorAt();if(D)k='E',t=doorName(D);else if(P.car){if(P.car.f<3&&T-(P.car.t0??=T)<5)k='E',t=P.car.pet?P.car.s.fly?['Land here','在这儿下来']:['Hop off','下来']:['Get out','下车']}else{const n=nearNpc(),c=nearCar();if(n)k='E',t=[`Talk to ${plain(NAME[n.id])}`,`跟${plain(NAME[n.id])}聊聊`];else if(c)k='E',t=c.pet?WHO[S.who].ride:[`Borrow the ${c.s.n[0].toLowerCase()}`,`借这辆${c.s.n[1]}`];else if(nearPed())k='E',t=['Chat','搭话']}}
 const s=t?k+plain(t):'';if(s!=hinted){hinted=s;$('hint').hidden=!s;if(s)$('hint').innerHTML=`<kbd>${k}</kbd>${L(t)}`}}
// where to go next: always on screen, with the distance
function way(){const e=$('way');if(!dest||busy||!playing||mission?.nogps){e.hidden=true;return}const p=pos(),d=Math.hypot(dest.x-p.x,dest.z-p.z),w=innerWidth,h=innerHeight;e.hidden=d<5;if(d<5)return;_v.set(dest.x,3.4,dest.z).project(cam);let x=_v.x,y=_v.y;const bk=_v.z>1;if(bk){x=-x;y=-1}const mx=1-70/w*2,my=.62;let off=bk||Math.abs(x)>mx||Math.abs(y)>my;if(off){const k=Math.max(Math.abs(x)/mx,Math.abs(y)/my);x/=k;y/=k}const px=(x*.5+.5)*w,py=(-y*.5+.5)*h;e.style.transform=`translate(${px.toFixed(0)}px,${py.toFixed(0)}px) translate(-50%,-50%)`;e.firstElementChild.style.transform=`rotate(${off?Math.atan2(x*w,y*h):Math.PI}rad)`;const t=Math.round(d)+' m';if(e.lastElementChild.textContent!=t)e.lastElementChild.textContent=t}
// ---------- map ----------
const MS=2,mapC=document.createElement('canvas');
function mapBase(){mapC.width=832*MS;mapC.height=460*MS;const g=mapC.getContext('2d');g.scale(MS,MS);g.translate(20,16);g.fillStyle='#7fb4bf';g.fillRect(-20,-20,860,500);g.fillStyle='#f6eedd';g.fillRect(-12,-12,MX+24,SZ+24);g.fillRect(BX-12,-12,SX-BX+24,SZ+24);g.fillRect(370,169,100,22);
 for(const[i,j,k]of LAND){g.fillStyle=k=='g'||k=='k'?'#9cbf7a':k=='s'?'#e9a08a':'cnz'.includes(k)?'#efc6a0':'jy'.includes(k)?'#b9c6de':'#d3cabb';g.fillRect(i*CELL+7,j*CELL+7,46,46)}g.fillStyle='#9cbf7a';g.fillRect(607,247,106,106);g.fillStyle='#7fb4bf';g.beginPath();g.ellipse(660,335,33,12,0,0,7);g.fill()}
function nearNodes(p){const i=p.x/CELL,j=p.z/CELL,o=[];for(const x of[Math.floor(i),Math.ceil(i)])for(const y of[Math.floor(j),Math.ceil(j)])if(node(x,y))o.push([x,y]);if(!o.length){let b=null,d=1e9;for(let x=0;x<=NX;x++)for(let y=0;y<=NZ;y++)if(node(x,y)){const q=Math.hypot(x-i,y-j);if(q<d){d=q;b=[x,y]}}o.push(b)}return o.sort((q,w)=>Math.hypot(q[0]-i,q[1]-j)-Math.hypot(w[0]-i,w[1]-j))}
let rC=null;function route(a,b){if(Math.hypot(a.x-b.x,a.z-b.z)<42)return[[a.x,a.z],[b.x,b.z]];const A=nearNodes(a)[0],B=nearNodes(b).slice(0,2),k=A+'|'+b.x+','+b.z;if(!rC||rC.k!=k)rC={k,p:gridPath(A,B)};let p=rC.p.map(q=>[q[0]*CELL,q[1]*CELL]);if(p.length>1){const[q,w]=p;if(Math.hypot(a.x-w[0],a.z-w[1])<Math.hypot(q[0]-w[0],q[1]-w[1])+4)p=p.slice(1)}return[[a.x,a.z],...p,[b.x,b.z]]}
const district=()=>{const p=pos();return p.x>468?(p.x>602&&p.x<718&&p.z>242&&p.z<358?['Prospect Park','展望公园']:p.x<662&&p.z>302?['South Williamsburg','南威廉斯堡']:['Brooklyn','布鲁克林']):p.x>372?['The bridge','大桥']:p.z>238&&p.x>178?['Chinatown','唐人街']:p.z<118?['Midtown','中城']:p.x>62&&p.x<178&&p.z<182?['The park','公园']:['The Village','格林威治村']};
function mini(){const c=$('mini'),g=c.getContext('2d'),p=pos(),z=1.35,X=x=>90+(x-p.x)*z,Y=y=>90+(y-p.z)*z;g.fillStyle='#7fb4bf';g.fillRect(0,0,180,180);g.drawImage(mapC,X(-20),Y(-16),832*z,460*z);
 if(dest&&!mission?.nogps){g.strokeStyle='#ef4b33';g.lineWidth=5;g.lineJoin='round';g.beginPath();route(p,dest).forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()}
 g.fillStyle='#fff';for(const q of PIG){g.beginPath();g.arc(X(q.x),Y(q.z),4,0,7);g.fill()}
 for(const v of VS)if(v.kind=='cop'){g.fillStyle=T*4%2<1?'#e0352b':'#2456b8';g.beginPath();g.arc(X(v.x),Y(v.z),5,0,7);g.fill()}
 for(const t of goals){g.fillStyle='#7a3f73';g.beginPath();g.arc(Math.max(6,Math.min(174,X(t.x))),Math.max(6,Math.min(174,Y(t.z))),6,0,7);g.fill()}
 if(!mission)for(const t of avail()){if(t.cat=='day')continue;const q=PLACE[t.at];g.fillStyle='#1a171d';g.fillRect(X(q[0])-6,Y(q[1])-6,12,12);g.fillStyle=CAT[t.cat][1];g.fillRect(X(q[0])-4.5,Y(q[1])-4.5,9,9)}
 if(dest&&!mission?.nogps){const x=Math.max(9,Math.min(171,X(dest.x))),y=Math.max(9,Math.min(171,Y(dest.z)));g.fillStyle='#ef4b33';g.fillRect(x-7,y-7,14,14);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x-7,y-7,14,14)}
 g.save();g.translate(90,90);g.rotate(Math.PI-(P.car?P.car.h:P.h));g.fillStyle='#1a171d';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(0,-10);g.lineTo(8,8);g.lineTo(0,4);g.lineTo(-8,8);g.closePath();g.fill();g.stroke();g.restore();
 const h=S.clock/60|0,s=plain(district())+'  '+h+':'+String(S.clock%60|0).padStart(2,'0');if($('street').textContent!=s)$('street').textContent=s}
function bigMap(c){const g=c.getContext('2d'),z=c.width/832;c.height=460*z;g.drawImage(mapC,0,0,c.width,c.height);const X=x=>(x+20)*z,Y=y=>(y+16)*z;g.font='800 21px Archivo,"PingFang SC","Microsoft YaHei",sans-serif';g.textAlign='center';for(const[x,y,n]of Object.values(PLACE)){const c_=!mission&&avail().find(t=>PLACE[t.at][0]==x&&PLACE[t.at][1]==y);g.fillStyle='#1a171d';g.fillRect(X(x)-11,Y(y)-11,22,22);g.fillStyle=c_?CAT[c_.cat][1]:'#8a8590';g.fillRect(X(x)-8,Y(y)-8,16,16);const t=plain(n).replace(/ studio$| bandshell$|露天舞台$|工作室$/,''),w=g.measureText(t).width+14;g.fillStyle='#fff8ec';g.fillRect(X(x)-w/2,Y(y)-42,w,30);g.fillStyle='#1a171d';g.fillText(t,X(x),Y(y)-19)}
 g.fillStyle='#fff';for(const q of PIG){g.beginPath();g.arc(X(q.x),Y(q.z),7,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#1a171d';g.stroke()}if(dest){g.fillStyle='#ef4b33';g.fillRect(X(dest.x)-12,Y(dest.z)-2,24,24)}const p=pos();g.fillStyle='#2456b8';g.beginPath();g.arc(X(p.x),Y(p.z),12,0,7);g.fill();g.fillStyle="#1a171d";g.fillText(plain(["You","你"]),X(p.x),Y(p.z)+36)}
