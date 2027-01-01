// Input, the loop, saving, starting.
const K={};const clearKeys=()=>{for(const k in K)delete K[k];stick.x=stick.y=0;$('stick').firstElementChild.style.transform=''};const stick={x:0,y:0};let lastDt=0,touch=false;
const act=()=>{if(busy||!playing)return;audio();const D=doorAt(),N0=!P.car&&nearNpc();if(D&&(!P.car||Math.abs(P.car.f)<7)&&!(N0&&dist(N0,P)<1.2)){if(P.car&&D=='home'&&!avail().some(t=>t.at=='home'))getOut();return door(D)}if(P.car){if(Math.abs(P.car.f)<9)getOut();else toast(['Slow down first.','先减速。']);return}const n=nearNpc();if(n)return chat(n.id);const c=nearCar();if(c)return getIn(c);const p=nearPed();if(p)pedChat(p)};
const cycle=()=>{const i=S.scales.indexOf(S.sc);S.sc=S.scales[(i+1)%S.scales.length];P.step=0;audio();const s=S.sc=='own'?S.own:SCALES[S.sc].s;[0,2,4].forEach((k,j)=>setTimeout(()=>lead(60+s[k%s.length],.15,.12),j*70));save();hud()};
const strum=()=>{if(busy||!playing)return;if(mission)return toast(['Finish this first, or drop it in your phone.','先做完手上的事，或者在手机里放下它。']);jam({})};
const radio=()=>{audio();setRadio((Snd.st+1)%RADIO.length);toast(RADIO[Snd.st]);hud()};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if(!$('phone').hidden){if(k=='escape'||k=='p'||k=='m'){closePhone()}return}
 if(busy){if(k=='escape'&&$('leave'))talkBail?.('bye');else if(/^[1-9]$/.test(k))pn.querySelectorAll('.opts button:not(:disabled)')[k-1]?.click();return}
 if(!playing)return;if(e.target.tagName=='BUTTON'&&(k==' '||k=='enter')&&e.target.closest('#side'))return;
 if(k.startsWith('arrow')||k==' ')e.preventDefault();K[k]=1;if(e.repeat){return}
 if(k=='e')act();else if(k=='enter'){if(!mission)nextEp()}else if(k=='t')callTurtle();else if(k=='tab'){e.preventDefault();phone('story')}else if(k=='f'||k=='j')shoot();else if(k=='g')strum();else if(k=='c')viewer(vf?0:1);else if(k=='v'){if(vf)viewer(3-vf)}else if(k=='h')phone('who');else if(k=='n')phone('write');else if(k=='r')phone('rel');else if(k=='p')phone();else if(k=='m')phone('map');else if(k==' '&&!P.car&&P.y<=(P.fy||0)+.01){P.vy=8.5;P.y+=.01}});
addEventListener('keyup',e=>delete K[e.key.toLowerCase()]);addEventListener('blur',()=>clearKeys());
{let id=null,mx=0,my=0,mv=0;const c=$('cv');c.addEventListener('pointerdown',e=>{if(!playing)return;id=e.pointerId;mx=e.clientX;my=e.clientY;mv=0;try{c.setPointerCapture(id)}catch{}document.activeElement?.blur?.();if(e.pointerType=='touch')setTouch()});
 c.addEventListener('pointermove',e=>{if(e.pointerId!=id)return;const dx=e.clientX-mx,dy=e.clientY-my;mx=e.clientX;my=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);if(mv>5&&!busy){cy-=dx*.006;cp=Math.max(-.12,Math.min(1.2,cp+dy*.004));drag=1.6}});
 const up=e=>{if(e.pointerId==id){if(mv<=5&&e.type=='pointerup')shoot();id=null}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 const st=$('stick');let sid=null;const mvS=e=>{if(e.pointerId!=sid)return;const r=st.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;st.firstElementChild.style.transform=`translate(${stick.x*42}px,${stick.y*42}px)`};
 st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(sid);mvS(e)});st.addEventListener('pointermove',mvS);const su=e=>{if(e.pointerId==sid){sid=null;stick.x=stick.y=0;st.firstElementChild.style.transform=''}};st.addEventListener('pointerup',su);st.addEventListener('pointercancel',su);
 $('tE').onclick=act;$('tF').onpointerdown=shoot;$('tJ').onpointerdown=()=>{K[' ']=1;if(!P.car&&P.y<=(P.fy||0)+.01){P.vy=8.5;P.y+=.01}};for(const n of['pointerup','pointercancel','pointerleave'])$('tJ').addEventListener(n,()=>delete K[' '])}
function setTouch(){if(touch)return;touch=true;document.body.classList.add('touch');$('touch').hidden=!playing}
$('bPhone').onclick=()=>phone();$('bRadio').onclick=radio;$('bJam').onclick=strum;$('bTur').onclick=callTurtle;$('bCam').onclick=()=>viewer(vf?0:1);$('vS').onclick=()=>viewer(3-vf);$('bWho').onclick=()=>phone('who');$('bPen').onclick=()=>phone('write');$('bTask').onclick=()=>mission?phone('story'):nextEp();

function walk(dt){
 let ix=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0)+stick.x,iy=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0)-stick.y;const l=Math.hypot(ix,iy);let sp=0;
 if(l>.15&&!busy){ix/=Math.max(1,l);iy/=Math.max(1,l);const fx=Math.sin(cy)*iy-Math.cos(cy)*ix,fz=Math.cos(cy)*iy+Math.sin(cy)*ix;sp=(K.shift||Math.hypot(stick.x,stick.y)>.93?9.5:5.6)*Math.min(1,l);P.x+=fx*sp*dt/Math.max(.01,Math.hypot(fx,fz));P.z+=fz*sp*dt/Math.max(.01,Math.hypot(fx,fz));P.h+=wrapA(Math.atan2(fx,fz)-P.h)*Math.min(1,dt*12)}
 if(P.kx||P.kz){P.x+=P.kx*dt;P.z+=P.kz*dt;P.kx*=.9;P.kz*=.9;if(Math.abs(P.kx)+Math.abs(P.kz)<.3)P.kx=P.kz=0}
 const f0=P.fy=floorAt(P.x,P.z,P.y);P.sp=sp;if(P.y>f0||P.vy>0){P.vy=Math.max(-26,P.vy-(S.who=='her'?9:22)*dt);P.y=Math.max(f0,P.y+P.vy*dt);if(P.y==f0)P.vy=0}
 for(const v of VS){const dx=P.x-v.x,dz=P.z-v.z,s=Math.sin(v.h),c=Math.cos(v.h),f=dx*s+dz*c,q=dx*c-dz*s,L2=v.s.L+v.s.r+.3,w=v.s.r+.15;if(v.y<1.5&&P.y<1.2&&Math.abs(f)<L2&&Math.abs(q)<w){const pf=L2-Math.abs(f),pq=w-Math.abs(q);if(pq<pf){const o=Math.sign(q)*pq;P.x+=c*o;P.z-=s*o}else{const o=Math.sign(f)*pf;P.x+=s*o;P.z+=c*o}if(Math.hypot(v.vx,v.vz)>9){P.kx=v.vx*.7;P.kz=v.vz*.7;P.vy=6;P.y=.1;bump(6)}}}
 pushOut(P,.38,P.y)}
function carHits(){for(let i=0;i<VS.length;i++)for(let j=i+1;j<VS.length;j++){const a=VS[i],b=VS[j];if(Math.abs(a.x-b.x)>9||Math.abs(a.z-b.z)>9||Math.abs(a.y-b.y)>1.6)continue;
  for(const p of[1,-1])for(const q of[1,-1]){const ax=a.x+Math.sin(a.h)*a.s.L*p,az=a.z+Math.cos(a.h)*a.s.L*p,bx=b.x+Math.sin(b.h)*b.s.L*q,bz=b.z+Math.cos(b.h)*b.s.L*q,dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz)||.01,m=a.s.r+b.s.r-d;if(m<=0)continue;const nx=dx/d,nz=dz/d,h=m/2;a.x-=nx*h;a.z-=nz*h;b.x+=nx*h;b.z+=nz*h;const v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(v>0){a.vx-=nx*v*.6;a.vz-=nz*v*.6;b.vx+=nx*v*.6;b.vz+=nz*v*.6;const me=a==P.car?a:b==P.car?b:null;if(me&&v>3){me.hitNow=Math.max(me.hitNow||0,v);bump(v);puff((ax+bx)/2,1,(az+bz)/2,'#ffd84a',5);const o=me==a?b:a;if(me.pet){o.vy=6+Math.min(6,v*.2);o.y=Math.max(o.y,.4);o.dead=2;const w=me==a?1:-1;me.vx+=w*nx*v*.5;me.vz+=w*nz*v*.5;if(Math.random()<.5)bubble(o,pickOf(WHO[S.who].bonk))}else if(o.kind=='traffic'&&v>7){bubble(o,pickOf(OUCH));wanted(.4)}}}}}}
function props(dt){const c=P.car;for(const p of PROPS){const m=p.m;if(p.v){p.v.y-=20*dt;m.position.x+=p.v.x*dt;m.position.y+=p.v.y*dt;m.position.z+=p.v.z*dt;m.rotation.x+=p.v.r*dt;m.rotation.z+=p.v.r*dt*.7;if(m.position.y<.2){m.position.y=.2;p.v.y*=-.4;p.v.x*=.6;p.v.z*=.6;p.v.r*=.6;if(Math.abs(p.v.y)<1&&Math.hypot(p.v.x,p.v.z)<.4)p.v=null}}
  else if(c&&c.y<1&&Math.abs(m.position.x-c.x)<3.4&&Math.abs(m.position.z-c.z)<3.4){const v=Math.hypot(c.vx,c.vz);if(v>3&&Math.hypot(m.position.x-c.x,m.position.z-c.z)<c.s.r+c.s.L){p.v={x:c.vx*1.1+rand(-3,3),y:4+v*.28,z:c.vz*1.1+rand(-3,3),r:rand(4,12)};bump(4);if(p.ty=='hyd')p.w=12}}
  if(p.w>0){p.w-=dt;if(Math.random()<dt*26)puff(p.x,.4+Math.random()*3,p.z,'#bfe9f5',2,3)}m.visible=Math.abs(m.position.x-cam.position.x)<120&&Math.abs(m.position.z-cam.position.z)<120}}
let skyK='';const phase=()=>{const h=S.clock/60;return h<6||h>=20.5?'night':h<10.5?'morning':h<17?'noon':'gold'};
let acc=0,fps=60,slowT=0,mapT=0,shut=false;
function step(dt){
 lastDt=dt;T+=dt;
 if(P.car){const c=P.car,go=(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0)-(Math.abs(stick.y)>.2?stick.y:0),st=(K.a||K.arrowleft?1:0)-(K.d||K.arrowright?1:0)-stick.x;c.steer=busy?0:st;const h=drive(c,busy?(Math.abs(c.f||0)>1?-Math.sign(c.f):0):go,busy?0:st,!!K[' ']&&!busy,dt);if(h>3){bump(h);c.hitNow=Math.max(c.hitNow||0,h);puff(c.x+Math.sin(c.h)*2,1,c.z+Math.cos(c.h)*2,'#fff0c2',4)}
  if(c.sl>5&&Math.random()<.4)puff(c.x-Math.sin(c.h)*1.5,.2,c.z-Math.cos(c.h)*1.5,'#d8d2c8',1,1.5);if(!mission?.calm&&!mission?.soup)c.hitNow=0;P.x=c.x;P.z=c.z}else walk(dt);
 for(const v of[...VS]){if(v.kind=='traffic')traffic(v,dt);else if(v.kind=='parked'){drive(v,0,0,1,dt);if(!v.gift&&!v.pet&&dist(v,pos())>120)drop(v)}}
 if(VS.filter(v=>v.kind=='traffic').length<(touch?16:26))spawnTraffic();
 carHits();if(!busy)police(dt);for(const p of PEDS)ped(p,dt);
 if(stars>=1&&Math.hypot(pos().x-210,pos().z-111)<6){noStars();toast(['Inside The Wrong Note. The police wince and drive off.','躲进“错音酒吧”。警察皱着眉头开走了。'])}
 for(const n of Object.values(NPC)){n.g.position.set(n.x,.14+n.y,n.z);if(n.sit){n.g.rotation.y=n.h}else n.g.rotation.y+=wrapA(n.h-n.g.rotation.y)*Math.min(1,dt*7);pose(n.g,n.sit?0:T+n.x,n.sit?0:n.sp||0,!n.sp&&n.id=='tam');if(n.sit)n.g.userData.l1.rotation.x=n.g.userData.l2.rotation.x=-1.2;if(!n.sp&&!n.y)n.g.position.y+=Math.max(0,Math.sin(T*2.2+n.x))*.03;n.sp=0}
 shots(dt);mission?.tick?.(dt);bossTick(dt);props(dt);parts(dt);tickWaits();mateTick(dt);dayTick(dt);fireworks(dt);if(!mission?.i&&mission?.i!==0||!TASKS[mission.i].sky){{const cp=DAYCAP[dayI()],n=S.clock+dt*1.2;if(cp==null)S.clock=n%1440;else if(S.clock<cp)S.clock=Math.min(cp,n)}const h=phase();if(h!=skyK){skyK=h;sky(h)}}else skyK='';skyTick(Math.min(1,dt*.7));{const f=NPC.her;if(f?.g.visible){if(!mate&&f.y<.3)f.y=.16+Math.sin(T*1.8)*.07;if(f.up)f.y+=(4.5+Math.sin(T)*.5-f.y)*dt;if(!mission)f.up=0;if(Math.random()<dt*5&&FX.length<110)puff(f.x+rand(-.4,.4),1+f.y,f.z+rand(-.4,.4),pickOf(['#ffd84a','#ffffff','#ff8fb0','#b9a2ff']),1,.7)}}
 for(const p of[...PIG]){p.g.position.y=.14+Math.abs(Math.sin(T*3+p.pig))*.12;p.g.rotation.y=T*.6+p.pig;if(dist(p,pos())<(P.car?3.4:1.8))catchPig(p)}
 P.play=Math.max(0,P.play-dt*(S.who=='tam'?4.5:3.4));if(S.who=='her'&&Math.random()<dt*7&&FX.length<110){const p=pos();puff(p.x+rand(-.5,.5),1+(p.y||0),p.z+rand(-.5,.5),pickOf(['#ffd84a','#ffffff','#ff8fb0','#b9a2ff']),1,.7)}}
function frame(t){requestAnimationFrame(frame);let dt=Math.min(.1,(t-last)/1000)||0;last=t;if(!$('phone').hidden||shut)return;
 if(playing){let n=Math.max(1,Math.ceil(dt/.034));for(let i=0;i<n;i++)step(dt/n)}else{T+=dt;lastDt=dt;for(const v of VS)if(v.kind=='traffic')traffic(v,dt);for(const p of PEDS)ped(p,dt);parts(dt)}
 for(const v of VS)drawCar(v,dt);
 if(RIDE(P.car)){const c=P.car,[ry,rz]=RIDER[c.ty];P.g.position.set(c.x+Math.sin(c.h)*rz,c.m.position.y+ry,c.z+Math.cos(c.h)*rz);P.g.rotation.set(0,c.h,-(c.steer||0)*.3);if(c.ty=='wings')pose(P.g,T,7,P.play>0);else{const u=P.g.userData;u.sp=0;u.play=P.play>0;u.l1.rotation.x=u.l2.rotation.x=-.9}}else{P.g.position.set(P.x,.14+P.y,P.z);P.g.rotation.set(0,P.h,0);pose(P.g,T,P.sp,P.play>0)}
 palCloud();camera(dt);dollsTick(dt);tags(dt);hints();way();mapT+=dt;if(playing&&mapT>.07){mapT=0;mini()}
 if(mk.visible)mk.children[1].rotation.z=T;const o=playing?pos():{x:510,z:190};sun.position.set(o.x+LIFE.sun.x,LIFE.sun.y,o.z+LIFE.sun.z);sun.target.position.set(o.x,0,o.z);
 if(Snd.eng){const c=P.car,v=c?Math.hypot(c.vx,c.vz):0;Snd.eng.gain.setTargetAtTime(c&&!RIDE(c)&&!S.mute?.05+v*.0022:0,Snd.ctx.currentTime,.08);Snd.engO.frequency.setTargetAtTime(42+(v%9)*7+v*1.8,Snd.ctx.currentTime,.05)}
 camFeed();ren.render(scene,cam);pip();
 if(dt>0&&!document.hidden){fps+=(1/dt-fps)*.03;slowT=fps<33?slowT+dt:0;if(slowT>3){slowT=0;fps=50;const p=ren.getPixelRatio();if(p>.8)ren.setPixelRatio(Math.max(.75,p*.75));else if(ren.shadowMap.enabled){ren.shadowMap.enabled=sun.castShadow=false;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}}
 }
function resize(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?74:62;cam.updateProjectionMatrix()}
let savT=0;setInterval(()=>{if(playing&&!mission){const p=pos();if(S.who=='tam'){S.x=p.x;S.z=p.z}else S.at[S.who]=[p.x,p.z];save()}},4000);
function begin(newGame){S.on=1;playing=true;scene.remove(titleM||P.g);titleM=null;if(P.g.parent!=scene)dress();P.g.rotation.set(0,0,0);for(const k of CASTS)sendHome(k);$('title').hidden=true;$('hud').hidden=$('mapbox').hidden=$('side').hidden=false;$('touch').hidden=!touch;land();const t0=dayI()==0;if(t0)toast(touch?['31 December, three in the afternoon. The kids are waiting: tap Talk.','12月31日，下午三点。孩子们在等你，点“聊天”开始上课。']:['31 December, three in the afternoon. The kids are waiting: press E.','12月31日，下午三点。孩子们在等你，按 E 开始上课。']);else toast(WHO[S.who].hi);if(!S.ep&&!window.noAuto)setTimeout(()=>{if(!mission&&!busy&&!S.ep)startEp(0)},900)}
// put the chosen person down where they left off
function land(){const a=S.who=='tam'?[S.x,S.z]:S.at[S.who]||WHO[S.who].at;P.x=a[0];P.z=a[1];P.y=P.vy=0;P.h=cy=dayI()==0?Math.PI:Math.PI/2;pushOut(P,.4);for(const v of VS.filter(v=>v.pet))drop(v);if(WHO[S.who].pet!='wings'){const t=turtle();t.x=P.x+3.2;t.z=P.z+2.6;t.h=Math.PI/2}labels();idle();camera(1,true);save()}
function boot(d){
 let o=d?.S;if(!o)try{o=JSON.parse(localStorage.getItem(KEY))}catch{}if(o){const old=!o.v3;S={...fresh(),...o};if(old){S.v3=1;S.x=90;S.z=293.4;S.clock=900;if(S.me=='Theo')S.me='Tamimi';if(S.her=='小满')S.her='Yma';if(S.bro=='阿澈')S.bro='Lior'}if(!o.y27&&o.ep!=null){S.ep=S.pages=0;S.mem={};S.first=null;for(const k in S.done)if(/^(ep|f_)/.test(k))delete S.done[k]}S.y27=1;if(S.her=='Bunini')S.her='Yma';if(S.bro=='Milo')S.bro='Lior';if(!WHO[S.who])S.who='tam';if(o.m&&!o.done){S.done={};TASKS.slice(0,o.m).forEach(t=>S.done[t.id]=1)}if(S.pal=='지우')S.pal='Jungeun';delete S.m;for(const k in S.words)if(!WORDS[k])delete S.words[k]}else if(/^zh/i.test(navigator.language||''))S.lang='zh';
 S.scales=S.scales.filter(k=>SCALES[k]);if(!SCALES[S.sc])S.sc='ion';SCALES.own.s=S.own;$('nMe').value=S.me;$('nHer').value=S.her;$('nBro').value=S.bro;$('nPal').value=S.pal;$('nFinn').value=S.finn;$('reset').hidden=!S.on;labels();
 if(!ren)return;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;touch=false;const coarse=matchMedia('(pointer:coarse)').matches;ren.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.25:1.6));sun.castShadow=true;const q=sun.shadow;q.mapSize.set(coarse?1024:2048,coarse?1024:2048);Object.assign(q.camera,{left:-62,right:62,top:62,bottom:-62,near:1,far:320});q.bias=-.0012;q.normalBias=.05;
 build();mapBase();sky(S.on?phase():'gold',1);LOOK.tam=LOOK.me;dress();P.x=570;P.z=171;P.g.position.set(570,.14,171);
 for(const k in SPOT)if(k!=S.who)npc(k,...SPOT[k]);SPOT.mom=[552,249,3.14];if(S.done.mom&&S.who=='tam')npc('mom',...SPOT.mom);crowdInit(coarse?22:34);for(let i=0;i<(coarse?16:26);i++)spawnTraffic();pigs();resize();addEventListener('resize',resize);if(coarse)setTouch();
 $('load').textContent='';$('start').disabled=false;syncMine();photosOfCast();requestAnimationFrame(frame);if(d?.playing)begin(false)}
const names=()=>{S.me=$('nMe').value.trim()||'Tamimi';S.her=$('nHer').value.trim()||'Yma';S.bro=$('nBro').value.trim()||'Lior';S.pal=$('nPal').value.trim()||'Jungeun';S.finn=$('nFinn').value.trim()||'Finn';save()};
$('start').onclick=()=>{audio();names();begin(!S.on)};
$('reset').onclick=()=>{if(!sure){sure=1;labels();return}const k={lang:S.lang};names();const{me,her,bro,pal,finn,who}=S;S={...fresh(),...k,me,her,bro,pal,finn,who};dress();PIG.splice(0).forEach(p=>scene.remove(p.g));pigs();begin(true)};
$('lEn').onclick=()=>{S.lang='en';names();labels()};$('lZh').onclick=()=>{S.lang='zh';names();labels()};
$('nMe').onchange=$('nHer').onchange=$('nBro').onchange=$('nPal').onchange=$('nFinn').onchange=names;
if(window.claude?.hot?.snapshot)window.claude.hot.snapshot(()=>({S,playing}));
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data??{});
