// The ten beats of the story. Each run() is a script that waits for the player.
let boss=null,waits=[];
const until=f=>new Promise((ok,no)=>waits.push({f,ok,no}));
const tickWaits=()=>{for(const w of[...waits]){let r;try{r=w.f()}catch(e){r=null;w.no(e);waits=waits.filter(x=>x!=w);continue}if(r){waits=waits.filter(x=>x!=w);w.ok(r)}}};
const failAll=()=>{const w=waits;waits=[];w.forEach(x=>x.no('fail'))};
const scene_=async f=>{busy++;clearKeys();document.body.classList.add('busy');try{return await f()}finally{busy--;if(!busy){endTalk();document.body.classList.remove('busy')}}};
const stopped=()=>!P.car||Math.abs(P.car.f||0)<7;
async function reach(k,t,s,o={}){const[x,z]=Array.isArray(k)?k:PLACE[k];goal(t,s);setDest(x,z);let left=o.time;if(left){$('meter').hidden=false;$('mL').textContent=plain(['Time','时间'])}
 try{await until(()=>{if(left){left-=lastDt;$('mB').style.width=left/o.time*100+'%';if(left<=0)throw'fail'}if(o.extra)o.extra();const p=pos();return(p.y||0)<4&&Math.hypot(p.x-x,p.z-z)<(o.r||(P.car?6.5:3.2))&&stopped()&&(!o.foot||!P.car)&&(!o.car||P.car?.ty==o.car)})}finally{$('meter').hidden=true;setDest(null)}}
const give=(ty,x,z,h)=>{const o=VS.find(v=>v.gift);if(o&&o!=P.car)drop(o);for(const v of VS.filter(v=>v!=P.car&&!v.pet&&Math.hypot(v.x-x,v.z-z)<6))spawnTraffic(v);const v=car(ty,x,z,h,'parked');v.gift=1;return v};
const kids=['bo','pippa','marcus','ines','flat','sharp','otis','duoduo'];

// ---------- breath game: hold through the phrase, let go in the gap ----------
async function breath(who){
 show(`<p class="txt">${L(['Hold the space bar (or press the picture) while the ribbon passes. Let go in the gaps. That is where you breathe.','色带经过时按住空格（或按住画面），空白处松开。那里是换气的地方。'])}</p><canvas id="play" width="1200" height="380"></canvas><p class="tip" id="tip">${L(['Three, two, one…','三、二、一……'])}</p>`,who);audio();
 const c=$('play'),g=c.getContext('2d'),ph=[[2,4.2],[5,8.2],[9,10.3],[11.2,15.2],[16,18]],s=SCALES.lyda.s,end=18.6;let t=0,on=0,good=0,tot=0,lastN=-1,hold=false,lung=1;
 const dn=e=>{if(e.type=='keydown'&&e.key!=' ')return;e.preventDefault();hold=true},up=e=>{if(e.type=='keyup'&&e.key!=' ')return;hold=false};addEventListener('keydown',dn);addEventListener('keyup',up);c.addEventListener('pointerdown',dn);addEventListener('pointerup',up);let pv=performance.now();
 const line=x=>190-Math.sin(x*1.9)*62-Math.sin(x*.8+1)*48;
 try{await new Promise((ok,no)=>{const f=()=>{if(!c.isConnected)return no('bye');const n=performance.now(),dt=Math.min(.05,(n-pv)/1000);pv=n;t+=dt;const inP=ph.some(([a,b])=>t>a&&t<b);if(t>1.8&&t<end){tot+=dt;if(inP==hold)good+=dt}
   lung=Math.max(0,Math.min(1,lung+(hold?-dt/4.6:dt*1.5)));const i=Math.floor(t/.14);if(hold&&lung>0&&i!=lastN){lastN=i;const d=Math.round((250-line(t))/16);ping(60+(inP?s[(d%7+7)%7]:d%12)+12*Math.floor(d/7),.2)}
   g.fillStyle='#1a171d';g.fillRect(0,0,1200,380);const X=v=>300+(v-t)*170;for(const[a,b]of ph){g.lineCap='round';g.lineJoin='round';g.lineWidth=46;g.strokeStyle=t>a&&t<b&&hold?'#8fe3d4':'#ef4b33';g.beginPath();for(let q=a+.12;q<=b-.1;q+=.05)g.lineTo(X(q),line(q));g.stroke()}
   g.fillStyle='#fff8ec';g.fillRect(298,0,4,380);g.beginPath();g.arc(300,line(t),hold?30:18,0,7);g.fill();g.fillStyle='#fff3';g.fillRect(40,336,1120,18);g.fillStyle=lung<.2?'#ffd84a':'#8fe3d4';g.fillRect(40,336,1120*lung,18);
   if(t>=end)ok();else requestAnimationFrame(f)};f()})}finally{removeEventListener('keydown',dn);removeEventListener('keyup',up);removeEventListener('pointerup',up)}
 return good/tot}
// ---------- concert: four lanes ----------
async function concert(){
 show(`<p class="txt">${L(['Tap the lane when the note reaches the line. Keys D F J K, or touch.','音符碰到白线时，点那一道。键盘用 D F J K，也可以直接点。'])}</p><canvas id="play" width="1200" height="560" style="height:min(340px,46vh)"></canvas><p class="tip" id="tip">0</p>`,null);audio();
 const c=$('play'),g=c.getContext('2d'),B=.36,s=SCALES.mes3.s,N=[];let k=0;for(let i=8;i<86;i++){if([5,12,13,20,27].includes(i%28)||i%16==15)continue;if(i<40&&i%2)continue;const d=(k++*[1,2,1,3][i>>3&3])%14;N.push({t:i*B/1.0,l:(d*3+(i>>2))%4,m:57+s[d%9]+12*Math.floor(d/9),h:0})}
 const end=N[N.length-1].t+1.4,col=['#ef4b33','#ffd84a','#8fe3d4','#b9a2ff'],fl=[0,0,0,0];let t=0,hit=0,combo=0,pv=performance.now(),beat=-1;
 const tap=l=>{fl[l]=1;const n=N.find(n=>!n.h&&n.l==l&&Math.abs(n.t-t)<.17);if(n){n.h=1;hit++;combo++;S.who=='finn'?drumHit([0,1,2,5][l]):ping(n.m,.3);$('tip').textContent=plain([`${combo} in a row`,`连中 ${combo}`])}else{combo=0;pluck(40,0,.12,'square',.08)}};
 const kd=e=>{const l='dfjk'.indexOf(e.key.toLowerCase());if(l>=0&&!e.repeat)tap(l)},pd=e=>{const r=c.getBoundingClientRect();tap(Math.max(0,Math.min(3,(e.clientX-r.left)/r.width*4|0)))};addEventListener('keydown',kd);c.addEventListener('pointerdown',pd);
 try{await new Promise((ok,no)=>{const f=()=>{if(!c.isConnected)return no('bye');const n=performance.now();t+=Math.min(.1,(n-pv)/1000);pv=n;const b=Math.floor(t/B);if(b!=beat){beat=b;const ct=Snd.ctx.currentTime;if(b%2==0)hiss(ct,.05,.05);if(b%8==0){pluck(33+[0,3,8,4][(b/8|0)%4],ct,.35,'triangle',.5);pad([45,49,56,59].map(q=>q+[0,4,8,4][(b/8|0)%4]),ct,B*8,.03)}}
   g.fillStyle='#1a171d';g.fillRect(0,0,1200,560);for(let i=0;i<4;i++){fl[i]*=.86;g.fillStyle=col[i];g.globalAlpha=.08+fl[i]*.35;g.fillRect(i*300+6,0,288,560);g.globalAlpha=1;g.font='800 34px Archivo,sans-serif';g.textAlign='center';g.fillText('DFJK'[i],i*300+150,545)}g.fillStyle='#fff8ec';g.fillRect(0,468,1200,6);
   for(const q of N){if(q.h)continue;const y=470-(q.t-t)*270;if(q.t<t-.17){q.h=2;combo=0;continue}if(y>-40){g.fillStyle=col[q.l];g.beginPath();g.ellipse(q.l*300+150,y,62,24,-.18,0,7);g.fill()}}
   if(t>=end)ok();else requestAnimationFrame(f)};f()})}finally{removeEventListener('keydown',kd)}
 return hit/N.length}
async function review(){await scene_(async()=>{const ks=shuf(Object.keys(S.words)).sort((a,b)=>S.words[a]-S.words[b]).slice(0,5),all=Object.keys(WORDS);let n=0;for(const k of ks)n+=await hearPick('lin',k,shuf(all.filter(x=>x!=k&&!x.startsWith('ma'))).slice(0,3))||0;cashIn(n*3);await say('lin',[`${n} of ${ks.length} on the first try. Here, $${n*3} for tea.`,`${ks.length} 个里一次答对 ${n} 个。拿着，${n*3} 块钱去喝茶。`])}).catch(()=>{})}

// ---------- the giant metronome ----------
function makeBoss(){const k=new Kit(),a=new Kit(),g=new THREE.Group();k.put('cone','#8a4b2c',0,5,0,2.7,10,2.7,0,Math.PI/4).box('#5e311d',0,0,0,4.6,.9,4.6).put('ball','#fff',-.75,3.6,1.72,.5,.6,.3).put('ball','#fff',.75,3.6,1.72,.5,.6,.3).put('ball','#1a171d',-.7,3.5,2,.22,.3,.12).put('ball','#1a171d',.7,3.5,2,.22,.3,.12).box('#ef4b33',0,2.2,2,1.6,.35,.2).put('ball','#ffd84a',0,10,0,.4,.4,.4);a.box('#e9e1d2',0,0,0,.22,8.5,.14).box('#ffd84a',0,5.6,0,1.3,1,.4);
 const A=a.mesh();A.position.set(0,2.6,1.9);g.add(k.mesh(),A);scene.add(g);const b={g,A,x:90,z:300,y:0,oy:4,rad:3.4,hp:16,t:0,bt:0,i:1,j:5,d:1,wp:null,hit(kk){const off=Math.abs(Math.sin(this.t*Math.PI/.55))>.7,n=off?2:1;this.hp-=n;puff(this.x,5,this.z,SCALES[kk].c,8,8);this.fl=.3;if(off&&Math.random()<.5)bubble(this,['OFF the beat?!','反拍？！'],1.2);$('mB').style.width=Math.max(0,this.hp/16*100)+'%'}};setRoute(b,1,5,1);return b}
function bossTick(dt){const b=boss;if(!b)return;b.t+=dt;const beat=Math.floor(b.t/.55);if(beat!=b.bt){b.bt=beat;pluck(beat%4?84:91,0,.13,'square',.05);const p=pos(),d=dist(b,p);if(d<17&&beat%4==0){if(P.car){P.car.vx+=(p.x-b.x)/d*9;P.car.vz+=(p.z-b.z)/d*9}else{P.kx=(p.x-b.x)/d*13;P.kz=(p.z-b.z)/d*13;P.vy=6;P.y=.1}puff(b.x,1,b.z,'#ffd84a',14,14)}}
 const w=b.wp[0],dx=w.x-b.x,dz=w.z-b.z,l=Math.hypot(dx,dz);if(l<2){b.wp.shift();if(!b.wp.length){nextRoute(b)}}else{const v=5+(16-b.hp)*.18;b.x+=dx/l*v*dt;b.z+=dz/l*v*dt;b.h=(b.h||0)+wrapA(Math.atan2(dx,dz)-(b.h||0))*dt*4}
 for(const v of VS)if(v!=P.car&&dist(v,b)<4.5&&v.y<1){const d=dist(v,b)||1;v.vy=8;v.y=.1;v.dead=2;v.vx=(v.x-b.x)/d*10;v.vz=(v.z-b.z)/d*10}
 b.fl=Math.max(0,(b.fl||0)-dt);b.g.position.set(b.x,Math.abs(Math.sin(b.t*Math.PI/.55))*.7,b.z);b.g.rotation.set(0,b.h||0,Math.sin(b.t*Math.PI/.55)*.1);b.g.scale.setScalar(1+b.fl*.25);b.A.rotation.z=Math.sin(b.t*Math.PI/.55)*.55}
const bubMat=new THREE.MeshLambertMaterial({color:'#6fd8ff',transparent:true,opacity:.5,depthWrite:false}),bubG=new THREE.IcosahedronGeometry(1.15,2);

const TASKS=[
{n:['Late for second grade','二年级要迟到了'],id:'late',cat:'school',at:'home',d:['Drive to school before the bell. Ray will lend you a taxi.','打铃前开到学校，Ray 会借你出租车。'],sky:'morning',async run(){
 await scene_(async()=>{
  await say('her',['Morning! Did you fall asleep on the fretboard again? You have a chord printed on your cheek.','早！你又趴在指板上睡着了？脸上印着一个和弦。'],{look:LOOK.her});
  await choose('her',['I flew past your window at three. You were still playing. What was it?','我三点钟从你窗外飞过，你还在弹。弹的什么呀？'],[[['A scale with nine notes. I’ll play it to you tonight.','一个九个音的音阶。今晚弹给你听。'],3,['Good. I’ll bring the stars down a bit so we can see your hands.','好。我把星星放低一点，好看清你的手。']],[['Nothing useful. I couldn’t stop.','没什么用的东西。就是停不下来。'],2,['Those are my favourite. Eat something, though.','我最喜欢这种。不过记得吃点东西。']]]);
  
  
  await say('her',['Now look at the clock.','现在看一眼钟。'])});
 give('taxi',576,175.6,Math.PI/2);
 goal(['Late for second grade','二年级要迟到了'],['Talk to Ray by his taxi','去找出租车旁的 Ray']);setDest(SPOT.ray[0]-1.6,SPOT.ray[1]);await until(()=>dist(P,NPC.ray)<3.4);
 await scene_(async()=>{await say('ray',['P.S. 88½ again? Take mine. I’m on break until the next chorus.','又是 88½ 小学？开我的吧，我休息到下一段副歌。']);await say('ray',['E gets you in. Space is the handbrake. Red line on the little map. And kid: roll through the corners, legato.','按 E 上车，空格是手刹，小地图上有红线。还有，小伙子，过弯要连奏，别顿。'])});
 await reach('school',['Late for second grade','二年级要迟到了'],['Drive to P.S. 88½ before the bell','打铃前开到 88½ 小学'],{time:115});
 if(P.car)getOut();await scene_(async()=>{await say('okafor',['Ninety seconds to spare. That’s early, for a jazz musician.','还剩点时间。对爵士乐手来说算早到了。']);await say('okafor',['A word of warning about today. The recorders arrived.','今天有件事得提醒你：竖笛到货了。'])});return 40}},
{n:['The recorders have arrived','竖笛到货了'],id:'bubbles',cat:'school',at:'school',d:['Forty recorders. What could float away?','四十支竖笛。会有什么东西飘走呢？'],sky:'morning',async run(){
 for(const k of kids)sendHome(k);
 await scene_(async()=>{await say('duoduo',['老师好！ My mum says I’m your Chinese assistant now.','老师好！我妈妈说我现在是你的中文助教。']);
  await say('pippa',['Mister, what happens if everyone blows at the same time?','老师，要是大家一起吹会怎样？']);
  await choose('ines',['Is it bad to find out?','试一试是坏事吗？'],[[['On three. One, two…','数到三。一、二……'],0,['Is this three?','这就是三吗？']],[['Let’s breathe first. In through the nose…','先呼吸。用鼻子吸气……'],0,['Is it too late to breathe?','现在呼吸还来得及吗？']]]);
  await say(null,['Forty recorders. One B flat, more or less. Six bubbles, each with a child in it, leave the ground.','四十支竖笛，一个大概是降 B 的音。六个泡泡离开地面，每个里面坐着一个孩子。'])});
 const six=kids.slice(0,6);let left=6;six.forEach((k,i)=>{const n=NPC[k],b=new THREE.Mesh(bubG,bubMat);scene.add(b);const a=i/6*TAU;const o={x:n.x,z:n.z,y:1,oy:.7,rad:1.9,n,b,hp:3,a,r:14+i*4,hit(kk){if(this.hp<=0)return;this.hp--;b.scale.setScalar(.8+this.hp*.1);puff(this.x,this.y,this.z,'#c9f3ff',6);if(!this.hp){left--;chime([72+i,76+i,81+i]);bubble(n,pickOf([['Again! Again!','再来一次！'],['I saw a cloud’s bald spot.','我看见云的秃头了。'],['I’d like to speak to the bubble’s manager.','我要找泡泡的经理。'],['Was that flying?','那算飞吗？']]),4);scene.remove(b)}}};goals.push(o)});
 mission.tick=dt=>{for(const o of[...goals]){if(o.hp>0){o.a+=dt*.22;const q=Math.min(1,(o.up=(o.up||0)+dt)/5);o.x=90+Math.cos(o.a)*o.r*q+(1-q)*(o.n.home[0]-90);o.z=292+Math.sin(o.a)*o.r*.7*q+(1-q)*(o.n.home[1]-292);o.y=1+q*(5+Math.sin(T+o.a*3)*2.5)}else{o.y-=dt*4;if(o.y<=0){o.n.y=0;pushOut(o,.4);goals=goals.filter(g=>g!=o)}}o.n.x=o.x;o.n.z=o.z;o.n.y=Math.max(0,o.y-.5);o.n.h+=dt;o.b.position.set(o.x,o.y+.35,o.z)}};
 mission.clean=()=>{goals.forEach(o=>scene.remove(o.b));goals=[];for(const k of kids)sendHome(k)};mission.loud=1;
 goal(['The recorders have arrived','竖笛到货了'],['Face a bubble and play long notes (F or click), three each','面向泡泡弹长音（F 键或点击），每个三下']);
 let tm=130;$('meter').hidden=false;$('mL').textContent=plain(['Until they reach New Jersey','再过这么久就飘到新泽西']);await until(()=>{tm-=lastDt;$('mB').style.width=tm/130*100+'%';if(tm<0)throw'fail';return left<=0&&!goals.length});$('meter').hidden=true;
 await scene_(async()=>{for(const k of kids)sendHome(k);await say('marcus',['My manager says that was the best lesson of the year. He’d like it in writing.','我经纪人说这是今年最棒的一节课。他要书面证明。']);await say('okafor',['You didn’t shout. You played, and they came down. Most people do it the other way round.','你没有喊。你弹琴，他们就下来了。多数人都反着来。'])});love(4);return 60}},
{n:['Dinner at seven','七点吃晚饭'],id:'dinner',cat:'love',at:'studio',d:['An evening with {her}. Mostly: listen.','和{her}的一个晚上。重点是：听。'],sky:'gold',async run(){
 sendHome('her');await scene_(async()=>{
  await choose('her',['You’re on time! Are you ill?','你居然准时！你没生病吧？'],[[['I said seven. And I missed you.','说好七点。而且我想你了。'],6,['Well. Now I’m the one who’s blushing in public.','哎呀。这下轮到我在大街上脸红了。']],[['I practised outside so I wouldn’t lose track.','我在外面练琴，免得忘了时间。'],3,['Solving it with more practice. Very you.','用练琴来解决练琴问题。很像你。']]]);
  
  await say('her',['Zhou’s? He keeps a high stool for me. Wings and booths don’t mix.','去周师傅那儿？他给我留了高脚凳。翅膀坐不进卡座。'])});
 await reach('food',['Dinner at seven','七点吃晚饭'],['Take {her} to Zhou’s in Chinatown. She’ll fly beside the car','带{her}去唐人街的周记饺子，她会飞在车旁'],{extra:()=>fly('her',lastDt)});if(P.car)getOut();place('her',213.5,309,-2);
 await scene_(async()=>{
  
  
  
  await say('zhou',['The fairy is here! Cilantro on top?','仙子来啦！上面放香菜吗？']);
  await say('her',['No cilantro. It tastes like soap and regret.','不要香菜。吃起来像肥皂，还有后悔。']);
  await say(null,['Eighteen folds each. You eat eleven. She eats nine, hovering slightly, which is how you know they’re good.','每个十八道褶。你吃了十一个。她吃了九个，身子微微飘起来，说明真的好吃。']);
  await say('her',['Today was hard. The gallery wants the puppets to be “more fun”. And I ran out of blue thread, right in the middle of the river scene.','今天很难熬。画廊希望皮影“更好玩一点”。而且蓝色的线用完了，正好缝到河那一幕。']);
  const i=await choose('her',['I just… sat there on the floor for a while.','我就……在地上坐了好一会儿。'],[[['That sounds lonely. What was it like, on the floor?','听着好孤单。坐在地上的时候是什么感觉？'],10,['Quiet. I thought about my grandmother. She kept black sesame candy in her sewing box, so I’d stay still while she worked. Thank you for asking.','很安静。我想起外婆。她在针线盒里放黑芝麻糖，好让我乖乖坐着看她干活。谢谢你问我。']],[['You should email them a list of demands.','你该给他们发一份条件清单。'],1,['Maybe. I didn’t want a plan yet. I wanted company. …My grandmother would’ve given me black sesame candy from her sewing box.','也许吧。我还不想要方案，我想有人陪。……要是外婆在，会从针线盒里拿黑芝麻糖给我。']],[['That’s like when a dominant chord has nowhere to go…','这就像属和弦没有地方去……'],-3,['Hm. It’s like when a person has a bad day. …I kept wishing for my grandmother’s black sesame candy. She kept it in her sewing box.','嗯。这就像一个人今天过得不好。……我一直在想外婆的黑芝麻糖，她放在针线盒里。']]]);
  await say('her',[i?'It’s okay. You can learn to listen. You do it for a living, just not with words.':'You listened like you listen to records.',i?'没关系，倾听是可以学的。你就靠耳朵吃饭，只是没用在说话上。':'你刚才听我说话的样子，跟听唱片一样。'])});
 sendHome('her');return 20}},
{n:['The man on the bridge','桥上的人'],id:'bridge',cat:'music',at:'bridge',d:['Long tones with an old tenor player. Learn where to breathe.','跟老次中音手练长音，学会在哪儿换气。'],rep:1,sky:'gold',async run(){
 await scene_(async()=>{await say('moss',['I’ve heard you from here. Lots of notes. No commas.','我在这儿都听见你了。音很多，没有逗号。']);
  await say('moss',['Holdsworth wanted a saxophone first, you know. So he made the guitar do what a horn does: long air, no hammering at every door. But a horn player gets one thing free that you don’t.','你知道 Holdsworth 最早想要的是萨克斯。所以他让吉他去做管乐器的事：长长的气，不用每道门都敲一下。但管乐手白得一样东西，你没有。']);
  await choose('moss',['What is it?','是什么？'],[[['Running out of breath.','气会用完。'],0,['Smart. The end of the breath is the end of the sentence. That’s where the meaning goes.','聪明。气的尽头就是句子的尽头，意思就落在那儿。']],[['A better hat.','更好看的帽子。'],0,['Also true. But no: running out of air. It makes you finish your sentences.','这也对。不过答案是：气会用完。它逼你把话说完。']]]);
  for(;;){const r=await breath('moss');if(r>.66){await say('moss',[`${Math.round(r*100)}%. There. I could hear where you were going, and I had time to want it.`,`${Math.round(r*100)}%。这就对了。我听得出你要去哪儿，还来得及期待。`]);break}
   if(await choose('moss',[`${Math.round(r*100)}%. You’re talking through the commas. Again?`,`${Math.round(r*100)}%。你把逗号都说过去了。再来？`],[[['Again.','再来。'],0],[['Let me sit with it.','让我消化一下。'],0]]))break}
  await say('moss',['Now leave the key and stay in the breath. Lydian augmented. Put an E triad over C and don’t apologise. It’s light. Things float.','现在离开调，但留在呼吸里。利底亚增五。C 上面弹 E 大三和弦，别道歉。它很轻，东西会飘起来。']);
  await say('moss',['One more thing. When she talks, what do you do with your hands?','还有一件事。她说话的时候，你的手在干嘛？']);
  await choose('moss',['…','……'],[[['Practise. On my leg. Silently.','练琴。在腿上，没声音地练。'],1,['She can see it. Put the hands down. That’s a rest, and rests are music.','她看得见。把手放下。那是休止符，休止符也是音乐。']],[['Hold hers.','牵着她的。'],5,['Then you’re further along than your eighth notes.','那你比你的八分音符走得更远。']]])});gain('lyda');return 30}},
{n:['Tick tock','滴答'],id:'metro',cat:'school',at:'school',d:['A ten-metre metronome is correcting the traffic.','一台十米高的节拍器正在纠正交通。'],need:['bubbles'],sky:'noon',async run(){
 for(const k of kids)sendHome(k);await scene_(async()=>{await say('okafor',['The school board sent a “classroom rhythm solution”. We plugged it in.','教育局送来一台“课堂节奏解决方案”。我们插上电了。']);await say('okafor',['It ate the photocopier, grew ten metres and went out to correct the traffic.','它吃了复印机，长到十米高，出门纠正交通去了。']);
  await say('bo',['It told me trains must be on time. I have never been so insulted.','它说地铁必须准点。我从没受过这种侮辱。']);
  await say('flat',['We know what it hates. Watch how we walk. Little step…','我们知道它讨厌什么。看我们怎么走。小步……']);await say('sharp',['…big step. Little step, big step. It never knows which one is ONE.','……大步。小步，大步。它永远搞不清哪个是第一拍。']);
  await say('sharp',['Hit it when the arm is all the way out to the side. That’s off the beat. Counts double.','等它的摆臂甩到最边上再打，那是反拍，伤害翻倍。'])});gain('dim');give('sport',90,295.8,Math.PI/2);
 boss=makeBoss();goals.push(boss);mission.loud=1;mission.clean=()=>{if(boss)scene.remove(boss.g);boss=null;goals=[]};$('meter').hidden=false;$('mL').textContent=plain(['The Metronome','巨型节拍器']);$('mB').style.width='100%';
 goal(['Tick tock','滴答'],['Chase the metronome and play at it. Swing the arm wide, then strike','追上节拍器，对它弹琴。摆臂甩到最边上时出手']);let tm=0;
 await until(()=>{tm+=lastDt;setDest(boss.x,boss.z,2.2);if(tm>200)throw'fail';return boss.hp<=0});setDest(null);$('meter').hidden=true;puff(boss.x,5,boss.z,'#ffd84a',40,16);puff(boss.x,3,boss.z,'#8a4b2c',40,14);bump(16);chime([60,63,66,69,72]);big(['5/4!','五四拍！'],['It lost count.','它数丢了。']);mission.clean();
 await until((n=>()=>(n-=lastDt)<0)(3));await scene_(async()=>{await say('okafor',['The board asks whether you’d recommend the product. I’ve written “No” in seven different fonts.','教育局问你是否推荐这款产品。我用七种字体写了“不”。']);await say('her',['(text) Dinner tonight at mine? 7. I’m making the thing you like.','（短信）今晚来我家吃饭？七点。我做你爱吃的那个。'],{look:LOOK.her})});return 80}},
{n:['Three a.m., again','又到凌晨三点'],id:'sorry',cat:'love',at:'home',d:['You forgot something important. Fix it properly.','你忘了一件重要的事。好好弥补。'],need:['dinner'],sky:'night',async run(){
 await scene_(async()=>{await say(null,['You sat down at six to check one fingering. It is now 3:07. Nine missed calls. A photo of a cold dinner for two.','六点坐下来只想确认一个指法。现在是三点零七分。九个未接来电。一张照片：两人份的晚饭，凉了。']);
  await choose('me',['What do you send?','你发什么？'],[[['“I forgot dinner. No excuse. I’m sorry. May I come by tomorrow?”','“我把晚饭忘了。没有借口。对不起。明天我能来找你吗？”'],5,['…She reads it. The dots appear, and stop. “Tomorrow.”','……她看了。省略号出现，又停下。“明天。”']],[['“You won’t BELIEVE this fingering though”','“不过你绝对想不到这个指法有多神”'],-8,['She reads it. No dots at all.','她看了。连省略号都没有。']],[['Eleven crying emoji.','十一个哭脸。'],-2,['“What are these.” Fair.','“这都是啥。”有道理。']]]);
  await say('me',['Flowers would be about flowers. What did she actually tell me she needed?','送花说的只是花。她当时到底跟我说过需要什么？'])});
 sky('noon');
 await reach('shop',['Make it right','好好弥补'],['Lin’s Everything: get the thing she ran out of','林记杂货：买她用完的那样东西'],{});
 await scene_(async()=>{await say('lin',['So. You are the cold dinner.','哦。你就是那顿凉了的晚饭。']);
  let ok=0;while(!ok){const i=await choose('lin',['What do you need?','要买什么？'],shuf([[['Blue thread. She ran out in the river scene.','蓝色的线。她缝到河那一幕用完了。'],0],[['Red ribbon. It’s romantic.','红丝带，浪漫。'],0],[['A capo. For me.','一个变调夹，给我自己。'],0]]).map((q,n)=>(q.r=q[0][0].startsWith('Blue'),q)));ok=lastOpts[i].r;if(!ok)await say('lin',['Did she say that? Think. She was sitting on the floor.','她说过这个吗？想想。她当时坐在地上。'])}
  cashIn(-Math.min(S.cash,8));love(4)});
 await reach('food',['Make it right','好好弥补'],['Chef Zhou: the sweet from the sewing box','周师傅：针线盒里的那种糖']);
 await scene_(async()=>{let ok=0;while(!ok){const i=await choose('zhou',['Which one? I have three jars.','哪一种？我有三罐。'],shuf([[['Black sesame, like her grandmother’s.','黑芝麻的，像她外婆那种。'],0],[['White rabbit milk candy.','大白兔奶糖。'],0],[['Whichever has cilantro.','有香菜味的那种。'],0]]).map(q=>(q.r=q[0][0].startsWith('Black'),q)));ok=lastOpts[i].r;if(!ok)await say('zhou',['Good candy. Wrong grandmother.','糖是好糖，外婆不对。'])}
  love(4)});
 await reach('hard',['Make it right','好好弥补'],['Hardware & Moonlight: a small lamp for her puppet screen','五金与月光：给她的影窗配一盏小灯']);
 await scene_(async()=>{await say(null,['The shop sells nails by the pound and moonlight by the hour. You buy a lamp the size of a pear. It hums a very soft F sharp.','这家店钉子论斤卖，月光按小时卖。你买了一盏梨那么大的灯，它轻轻哼着升 F。']);cashIn(-Math.min(S.cash,12))});
 sendHome('her');await reach('studio',['Make it right','好好弥补'],['Go to {her}','去找{her}'],{foot:1});
 await scene_(async()=>{
  await choose('her',['Go on, then.','那你说吧。'],[[['I left you waiting and I let you worry. That’s on me, not on the scale.','我让你白等，还让你担心。这是我的错，不是音阶的错。'],10,['…Thank you for saying the actual thing.','……谢谢你把真正的那件事说出来。']],[['I’m sorry you felt upset.','很抱歉让你感到不高兴。'],-4,['I didn’t “feel upset” by accident. Try again, about you this time.','我不是碰巧“感到不高兴”。再来一次，这回说你自己。']],[['But you know how I get when I practise.','可你知道我练起琴来什么样。'],-4,['I do know. That’s the problem, not the reason.','我知道。这是问题，不是理由。']]]);
  await choose('her',['And next time?','那下次呢？'],[[['An alarm at six, and the guitar stays in its case on dinner nights.','六点设闹钟。约好吃饭的晚上，琴不出琴盒。'],8,['That’s a plan with a guitar case in it. I believe it.','计划里连琴盒都有，我信。']],[['It will never happen again!','再也不会发生了！'],1,['“Never” is a big interval. I’d settle for an alarm.','“再也不会”是个很大的音程。设个闹钟就行。']]]);
  await say('her',['What’s in the bag? …Blue. And black sesame. You were listening. In March you’d have brought me a capo.','袋子里是什么？……蓝色的线。还有黑芝麻糖。原来你在听。要是三月份，你会给我带个变调夹。']);
  await say('her',['It’s all right.','没关系。']);
  await say('her',['Play me the sad-happy one while I sew.','我缝线的时候，弹那个又难过又开心的给我听。'])});gain('harm');return 0}},
{n:['The archtop job','夺回老空心琴'],id:'heist',cat:'music',at:'luth',d:['Juno’s old archtop was impounded. Get it back.','Juno 的老空心琴被扣了，去抢回来。'],sky:'night',async run(){
 await scene_(async()=>{await say('juno',['They took her. My ’52 archtop. No pedals, no amp worth mentioning. Spruce, maple and air. A guitar with lungs.','他们把她抢走了。我那把五二年的空心琴。没有踏板，也不靠音箱，就是云杉、枫木和空气。一把有肺的吉他。']);await say('juno',['The Tonality Police say an instrument that quiet is “evasive”. It’s in the yard behind the precinct, two blocks east.','调性警察说，这么轻声的乐器属于“逃避行为”。东西就在警局门口的扣押点，往东两个街口。']);
  await choose('juno',['You in?','干不干？'],[[['I’ve been practising for this my whole life.','我练了一辈子琴就为这一天。'],0,['You’ve been practising instead of your whole life. But sure.','你是用练琴代替了一辈子。不过行吧。']],[['Can we ask them nicely?','能不能好好跟他们说？'],0,['I did. They answered with a perfect cadence.','说过了。他们用一个完全终止打发了我。']]]);await say('juno',['Grab it, get out of sight, bring it home. If it gets hot, duck into The Wrong Note. They can’t stand the changes in there.','拿了就跑，躲开视线，带回来。要是被追得紧，就钻进“错音酒吧”，他们受不了那里的和弦。'])});
 give('sport',158,115.6,Math.PI/2);await reach('police',['The archtop job','夺回老空心琴'],['Go to the precinct','去警局']);
 await scene_(async()=>{await say('serge',['Halt. State your key.','站住。报上你的调。']);await choose('serge',['Well?','嗯？'],[[['C major, officer.','C 大调，长官。'],0,['Suspiciously white. Go on, then… wait. Why is that crate breathing?','白得可疑。走吧……等等，那个箱子为什么在呼吸？']],[['B, G and E flat. All three.','B、G、降 E，三个都是。'],0,['That is a CONFESSION.','这是自首！']],[['Which key do YOU feel like today, Sergeant?','警长，你今天觉得自己是什么调？'],0,['Nobody has ever… I… no. NO. Put the crate DOWN.','从来没有人……我……不。不！把箱子放下！']]])});
 gain('alt');stars=0;wanted(3);mission.fail=()=>failAll();goal(['The archtop job','夺回老空心琴'],['Lose the police: break their line of sight, or reach The Wrong Note','甩掉警察：躲开视线，或者冲进“错音酒吧”']);setDest(210,111);await until(()=>stars<1);setDest(null);
 await reach('luth',['The archtop job','夺回老空心琴'],['Bring the archtop home to Juno','把空心琴送回给 Juno']);
 await scene_(async()=>{await say('juno',['Listen to her breathe. She missed you, and she only met you ten minutes ago.','听她呼吸。她想你了，虽然才认识你十分钟。']);await say('juno',['Keep her for the school concert. She likes the augmented scale: three keys at once, a major third apart. Fires in triplets.','学校音乐会你先用着。她喜欢增音阶：三个调同时在，相隔大三度，一次射三发。'])});gain('aug');return 120}},
{n:['Auntie arrives','阿姨来了'],id:'mom',cat:'love',at:'studio',d:['Fetch {her}’s mother. Gently. She has soup.','去接{her}的妈妈。慢点开，她抱着汤。'],need:['sorry'],sky:'noon',async run(){
 sendHome('her');await scene_(async()=>{await say('her',['Okay. Don’t panic. My mum lands today, by bus, her wings hate the cold, and I’m stuck here with wet glue. Can you fetch her from the bus terminal?','好。别慌。我妈今天坐大巴到，她的翅膀怕冷。我手上全是没干的胶水。你能去客运站接她吗？']);
  await say('her',['She doesn’t trust maps. She’ll tell you where to turn. And please drive GENTLY: she’s carrying soup.','她不信地图，她会告诉你往哪儿拐。还有，慢点开，她抱着一锅汤。'])});
 give('taxi',570,244.2,-Math.PI/2);place('mom',30,49.5,0);await reach('bus',['Auntie arrives','阿姨来了'],['Drive to the bus terminal','开车去客运站'],{r:7});
 if(!P.car){give('taxi',38,55.8,Math.PI/2)}
 await scene_(async()=>{await say('mom',['Hm. So you are the guitar. Thin, but polite. Let’s go.','嗯。你就是那个弹吉他的。瘦是瘦了点，有礼貌。走吧。'])});
 goal(['Auntie arrives','阿姨来了'],['Get in a car. Auntie comes too','上车，阿姨跟你一起']);await until(()=>P.car);hide('mom');mission.nogps=1;mission.calm=1;mission.soup=100;$('meter').hidden=false;$('mL').textContent=plain(['Soup','汤']);await momDrive();$('meter').hidden=true;mission.nogps=0;const soup=mission.soup;if(P.car)getOut();place('mom',567,249,1.4);
 await scene_(async()=>{await say('mom',soup>70?['The soup did not move. A man who brakes like this can be trusted with porcelain.','汤一点没晃。这样踩刹车的人，瓷器可以交给他。']:soup>30?['Half the soup arrived. The other half is in my shoe. We will discuss.','汤到了一半，另一半在我鞋里。这事回头再说。']:['There is no soup. There was soup.','没有汤了。本来有汤的。']);love(soup>70?10:soup>30?5:1);
  await say('mom',['Sit. {her} says you study “strange scales”. Play one. Not the fastest one.','坐。{her}说你研究“怪音阶”。弹一个。别弹最快的那个。']);
  await choose('mom',['(You have her attention.)','（她在认真听。）'],[[['Play harmonic major. Slowly, with breaths.','弹和声大调。慢慢地，带呼吸。'],8,['…My mother’s radio sounded like this, through a wall. Again.','……我母亲的收音机就是这个声音，隔着一堵墙。再来一遍。']],[['Explain Messiaen’s modes for eleven minutes.','用十一分钟讲解梅西安的调式。'],1,['He has much to say. Good. Next time, say it with the thing in your hands.','他话很多。好。下次用手里那个东西说。']],[['Play as fast as humanly possible.','用人类极限的速度弹。'],2,['Very fast. Is someone chasing you?','很快。有人在追你吗？']]]);
  playScale(SCALES.harm.s,50,'breath');await choose('mom',['Dishes?','碗呢？'],[[['Already standing up.','已经站起来了。'],6,['He’ll do.','他可以。']],[['Does {her} usually…?','平时是{her}……？'],-3,['She usually. Today: you.','平时是她。今天是你。']]])});return 40}},
{n:['The recorder concerto','竖笛协奏曲'],id:'concert',cat:'school',at:'school',d:['Collect the soloists by bus, then play the park.','开校车接齐独奏员，然后去公园演出。'],need:['bubbles'],sky:'gold',async run(){
 await scene_(async()=>{await say('okafor',['Concert day. Small issue: three of our soloists have become… distributed.','音乐会当天。小问题：有三位独奏员……散落在城里了。']);await say('okafor',['Bo is being the L train on Fifth. Otis fell asleep and drifted to the bridge. The twins are arguing with a lantern in Chinatown. Take the bus. The big yellow one.','Bo 在路上当 L 线地铁。Otis 睡着了，飘到了桥头。双胞胎在唐人街跟灯笼吵架。开校车去，黄色那辆大的。'])});
 give('bus',90,295.8,Math.PI/2);place('bo',248,69,0);const ot=place('otis',368,189,0);ot.y=2.6;place('flat',292,309,3);place('sharp',294.4,309,3);
 mission.clean=()=>{for(const k of kids)sendHome(k)};mission.tick=dt=>{const b=NPC.bo;if(b.g.visible&&!mission.bo){b.a=(b.a||0)+dt*1.4;b.x=248+Math.sin(b.a)*7;b.h=Math.cos(b.a)>0?1.57:-1.57}if(!mission.ot)NPC.otis.y=2.4+Math.sin(T)*.6};
 const stop=async(k,x,z,who,t,say_)=>{await reach([x,z],['The recorder concerto','竖笛协奏曲'],t,{car:'bus',r:9});await scene_(async()=>{for(const l of say_)await say(who,l)});};
 await stop('bo',248,63,'bo',['Take the school bus to Bo, the human train','开校车去接人形地铁 Bo'],[['This is a Brooklyn-bound teacher. Are you making all stops?','这是开往布鲁克林的老师。您站站都停吗？'],['I’ll couple on at the back. Tsssss.','我挂在最后一节。嗤——']]);mission.bo=1;hide('bo');
 await stop('ot',364,184,'otis',['Catch Otis before he crosses the river','趁 Otis 还没飘过河，接住他'],[['Is it morning in 7/8?','七八拍的早晨到了吗？'],['I dreamed I was a long note. Nobody picked me.','我梦见自己是个长音，没有人拨我。']]);mission.ot=1;hide('otis');
 await stop('tw',293,304,'flat',['Collect Flat and Sharp in Chinatown','去唐人街接降降和升升'],[['The lantern says it’s in B. It is CLEARLY in B quarter-flat.','灯笼说它是 B。它明明是低了四分之一音的 B。']]);hide('flat');hide('sharp');
 await reach('stage',['The recorder concerto','竖笛协奏曲'],['Drive everyone to the park stage','把大家送到公园舞台'],{r:20,car:'bus'});if(P.car)getOut();P.x=150;P.z=147;P.h=0;cy=Math.PI;sky('night');kids.forEach((k,i)=>place(k,141+i*2.6,146.2+(i%2)*1.2,0));place('her',146,157,Math.PI);place('mom',149,158,Math.PI);place('okafor',153,157.5,Math.PI);
 await scene_(async()=>{await say('ines',['What if we play it wrong?','要是我们弹错了呢？']);await choose('ines',['Mister?','老师？'],[[['Then play it wrong twice. Now it’s a theme.','那就错两遍，这就成主题了。'],3,['Can I be wrong first?','我能先错吗？']],[['Breathe together. The rest is weather.','一起呼吸。其余的随它去。'],3,['Is this the breath?','是现在吸气吗？']]]);
  for(;;){const r=await concert();if(r>=.45){await say('okafor',[`${Math.round(r*100)}% of the notes, and all of the audience. A colour I have no name for just came out of the tuba.`,`弹中了 ${Math.round(r*100)}% 的音，拿下了全部观众。大号里刚刚冒出一种我叫不出名字的颜色。`]);break}
   if(await choose('okafor',[`${Math.round(r*100)}%. The audience believes that was the tuning.`,`${Math.round(r*100)}%。观众以为刚才是在调音。`],[[['From the top!','从头再来！'],0],[['Take a bow anyway.','那也谢个幕。'],0]]))break}
  await say('mom',['The small one with the fish was very good.','抱鱼的那个小朋友特别好。']);await say('her',['You looked at every one of them before they came in. Do you know you do that?','每个孩子进来之前，你都看了他一眼。你知道自己会这样吗？']);love(8)});gain('mes3');for(const k of['her','mom','okafor'])sendHome(k);hide('mom');return 150}},
{n:['Coming home','回家'],id:'home',cat:'love',at:'home',d:['When you’re ready. No hurry.','等你准备好了再来。不着急。'],need:['mom'],sky:'night',async run(){
 await scene_(async()=>{await say('me',['A scale can leave the key for as long as it likes, as long as it knows where home is. I know where home is.','音阶可以想离开多久就离开多久，只要它知道家在哪儿。我知道家在哪儿。']);});
 await reach('food',['Coming home','回家'],['Get dumplings for the road. You know how to order','买饺子带上。你会点菜了']);
 await scene_(async()=>{await say('zhou',['You remembered. Tonight, no charge.','你记得。今晚不收钱。'])});
 place('her',437,187,Math.PI);place('moss',447,188.6,3);place('bro',443,188.6,3);place('pal',423,188.6,3);place('mom',427,188.6,3);kids.forEach((k,i)=>place(k,410+i*2.2,172,0));
 await reach([437,185],['Coming home','回家'],['She’s waiting on the bridge','她在桥上等你'],{r:5});if(P.car)getOut();P.x=434.6;P.z=186.6;P.h=1.57;
 await scene_(async()=>{await choose('her',['You’re early. And your hands are still. What’s going on?','你来早了。而且你的手没在动。怎么回事？'],[[['How was your day? Properly.','你今天过得怎么样？认真问的。'],6,['The river scene is finished. Blue all the way across. …And you asked first.','河那一幕缝完了，从头蓝到尾。……而且你先问了我。']],[['I left the guitar with Moss.','我把吉他留给 Moss 了。'],4,['Voluntarily?!','自愿的？！']]]);
  
  await say('me',['There’s a home I’d like us both to come back to. Wherever we’ve been flying.','我想有一个家，不管我们飞去哪儿，都一起回来的那种。']);
  await say(null,['Moss plays one long note. No attack at all.','Moss 吹了一个长音，完全没有起音。']);
  const o=[[['Play it: harmonic major, slowly, and let the last note ask.','弹给她：和声大调，慢慢地，让最后一个音来问。'],0],[['Say it: “Will you marry me?”','说出来：“你愿意嫁给我吗？”'],0]];if('jiehun'in S.words)o.push([['Say it in Chinese, the way Auntie Lin taught you: 我们结婚吧。','用林阿姨教的中文说：“我们结婚吧。”'],0]);
  const i=await choose('me',['How do you ask?','怎么开口？'],o);if(!i)playScale(SCALES.harm.s,50,'breath');if(i==2)speak('jiehun');
  await say('her',i==2?['You learned that. For me. On your own, when nobody asked you to.','你学了这个。为了我。没人要求，你自己去学的。']:i?['You put your hands in your pockets so they wouldn’t practise. I noticed.','你把手插进口袋，免得它们又练起来。我看见了。']:['That was a question. I heard the question mark. It had a ♭6 in it.','那是一个问句。我听见问号了，里面有个降六音。']);
  await say('her',S.heart>=75?['Yes. I’ve been over every roof in this city, and yours is the only window I slow down for.','我愿意。这座城的每个屋顶我都飞过，只有你那扇窗会让我慢下来。']:['Yes. We both have practising to do. I like how we practise.','我愿意。我们俩都还有要练的。我喜欢我们练习的样子。']);if(i==2)speak('yuanyi')});
 love(100);let n=9,q=0;goal(['',''],['','']);big(['HOME','回家'],['{me} & {her}','{me}和{her}']);for(let i=0;i<40;i++)setTimeout(()=>{const x=437+rand(-34,34),y=rand(20,36),z=180+pickOf([-1,1])*rand(22,44);puff(x,y,z,pickOf(['#ef4b33','#ffd84a','#8fe3d4','#b9a2ff','#f7b3cf']),20,14);pluck(60+SCALES.lyda.s[i%7]+12*(i%3),0,.12,'triangle',1)},i*230);await until(()=>(n-=lastDt)<0);
 await scene_(async()=>{await say('moss',['Good phrase, kid. It had an ending.','好句子，小伙子。有结尾。']);await say('her',['Tomorrow, no plans. You play, I’ll fly. Dumplings after.','明天什么都不安排。你弹琴，我飞。然后吃饺子。'])});
 for(const k of[...kids,'her','moss','bro','pal'])sendHome(k);return 200}},
{n:['Busk in the park','去公园卖艺'],id:'busk',cat:'music',at:'fount',rep:1,d:['Open the case and play. A crowd comes for sentences, not for speed.','打开琴盒就弹。人们为句子停下来，不为速度。'],async run(){
 const got=await jam({goal:100,back:'walk',title:['Fill the circle. Play a phrase, then breathe.','让人围过来。弹一句，然后换气。']});if(!got)throw'quit';await scene_(async()=>{await say(...pickOf([['pawn',['I counted your phrases. Seven, then five, then a silence. The silence was best.','我数了你的乐句。七个音，五个音，然后一个停顿。停顿最好。']],['dmitri',['My line stopped to listen. Terrible for sausage. Good for people.','我的队伍停下来听了。对香肠很糟，对人很好。']],['pigeon',['Coo. I stood still for eleven bars. It is my record.','咕。我站着没动整整十一小节。这是我的纪录。']]]))});return 25}},
{n:['A set at The Wrong Note','错音酒吧的一场演出'],id:'gig',cat:'music',at:'club',rep:1,sky:'night',d:['Play over moving changes with the house band. The pads follow the chords.','跟驻场乐队在变化的和弦上即兴，琴键会跟着和弦换。'],async run(){
 await scene_(()=>say('sal',['Eight chords, none of them related. Don’t chase them. Pick one line and let the floor move under it.','八个和弦，互相不沾亲。别追着跑。挑一条线，让地板在下面动。']));
 const got=await jam({goal:140,back:'club',title:['Win the room before last orders.','打烊前征服全场。']});if(!got)throw'quit';await scene_(()=>say('sal',pickOf([['A man at the bar cried and then asked what a hexatonic was. Good night.','吧台有个人哭了，然后问什么是六声音阶。今晚不错。'],['Two tables argued about your third chorus. That’s art, kid. Here’s your cut.','两桌客人为你第三段吵起来了。这就是艺术。这是你的分成。']])));return 70}},
{n:['Steal the phrase','偷乐句'],id:'echo',cat:'music',at:'luth',rep:1,d:['Juno plays a line once. Find it on your guitar by ear.','Juno 弹一句，你用耳朵在琴上找出来。'],async run(){
 await scene_(()=>say('juno',['Learning by ear is how a horn player’s breath gets into a guitarist’s hands. Four phrases. Ask for a repeat, nobody’s proud here.','靠耳朵学，管乐手的气息才会跑进吉他手的手里。四句。要重听就说，这儿没人要面子。']));
 const n=await jam({echo:4,title:['Listen, then play it back.','先听，再弹出来。']});if(n==null)throw'quit';await scene_(()=>say('juno',n>=3?[`${n} of 4 first time. You’re hearing shapes now, not frets.`,`四句里一次弹对 ${n} 句。你现在听见的是形状，不是品格。`]:[`${n} of 4 first time. The rest you worked for, and those you’ll keep.`,`一次弹对 ${n} 句。其余是磨出来的，磨出来的才忘不掉。`]));return 15+n*8}},
{n:['Make a tape','录一盘带子'],id:'tape',cat:'music',at:'home',d:['Loop at least two layers and save it. It will play on your car radio.','至少叠录两层再保存，之后能在车载收音机里放。'],async run(){
 const k=S.tapes.length?S.tapes[S.tapes.length-1].id:0;await jam({back:'none',title:['Record a loop, add a second layer, then save.','录一段循环，再叠一层，然后保存。']});const t=S.tapes[S.tapes.length-1];if(!t||t.id==k)throw'quit';if(t.layers.length<2){toast(['Saved. Add a second layer next time and it counts.','已保存。下次叠上第二层就算完成。']);throw'quit'}
 await scene_(()=>say('her',['I hung it on the radio mast so the whole city gets it faintly. You don’t mind?','我把它挂到电台天线上了，全城都能隐约听见。你不介意吧？'],{look:LOOK.her}));love(4);return 30}},
{n:['Drive a taxi','开出租车'],id:'taxi',cat:'odd',at:'rank',rep:1,d:['Three fares across town. Drive any way you like.','接三位客人，爱怎么开怎么开。'],async run(){
 give('taxi',30,115.6,Math.PI/2);let sum=0;const E=Object.keys(PLACE).filter(k=>!['bridge','rank','stage','home'].includes(k)),T_=['Drive a taxi','开出租车'];mission.clean=()=>hide('fare');
 for(let i=0;i<3;i++){const from=pickOf(E),A=PLACE[from];LOOK.fare=pickOf(CROWD);npc('fare',A[0]+2,A[1],0);await reach(from,T_,[`Pick up passenger ${i+1} of 3`,`接第 ${i+1} 位客人，共 3 位`],{car:'taxi',r:9});hide('fare');
  const to=shuf(E.filter(k=>k!=from&&Math.hypot(PLACE[k][0]-A[0],PLACE[k][1]-A[1])>90))[0],s=pickOf(STREET),t0=T;bubble(P.car,s[1],5);setTimeout(()=>P.car&&bubble(P.car,s[3],6),6500);await reach(to,T_,[`Take them to ${PLACE[to][2][0]}`,`送到${PLACE[to][2][1]}`],{car:'taxi',r:9});
  const tip=Math.max(8,Math.round(34-(T-t0)*.35));sum+=tip;cashIn(tip);const B=PLACE[to];place('fare',B[0]+2,B[1],0);toast([`Fare and tip: $${tip}`,`车费加小费：$${tip}`])}return 0}},
{n:['A Chinese lesson','上一节中文课'],id:'zh',cat:'zh',at:'shop',rep:1,d:['Five short lessons with Auntie Lin. Only if you feel like it.','林阿姨的五节小课。想学再来。'],async run(){
 const i=S.lesson%LESSONS.length,[n,ks]=LESSONS[i];await scene_(async()=>{await say('lin',i?['Back again? Good. Nobody made you.','又来啦？好。可没人逼你。']:['You have a good ear, so we start with your ear. Four tones. You know them already as bends.','你耳朵好，就从耳朵开始。四个声调，你早就会了，就是推弦。']);
  for(const k of ks){await teach('lin',k);if(!i)await toneQuiz('lin',k)}const o=Object.keys(WORDS);if(i)for(const k of shuf(ks).slice(0,4))await hearPick('lin',k,shuf(o.filter(x=>x!=k&&!x.startsWith('ma')&&W(x)[2]!=W(k)[2])).slice(0,3));
  await say('lin',i==4?['That is all five. The rest you learn by living with a fairy.','五节都上完了。剩下的，跟仙子过日子自然就会。']:['Enough. A lesson should end while you still want more. Like a solo.','够了。课要在你还想听的时候结束，跟独奏一样。'])});S.lesson=i+1;love(3);return 0}}
,{n:['Breath and glass','气息与玻璃'],id:'glass',cat:'family',at:'studio',rep:1,d:['{pal} blows glass. It’s a wind instrument that melts.','{pal}吹玻璃，那是一种会融化的管乐器。'],async run(){
 await scene_(async()=>{await say('pal',['You talk about horn players’ air. Come and hold some. Blow too hard and it bursts, stop and it sags.','你总说管乐手的气。来，亲手拿一次。吹太猛会炸，一停就塌。']);await say('her',['She makes the glass wings, I make them move. The light does the rest.','翅膀是她吹的，动作是我做的，剩下的交给光。'])});
 let r=0;await scene_(async()=>{for(;;){r=await breath('pal');if(r>.6)break;if(await choose('pal',['It slumped. Beautiful, but it’s a bowl now. Again?','塌了。挺美的，不过现在是个碗。再来？'],[[['Again.','再来。'],0],[['I like the bowl.','我喜欢这个碗。'],0]]))break}
  await say('pal',r>.6?['Even walls all the way round. You never pushed. That’s a good long tone.','一圈壁厚都匀。你一次都没用蛮力，这就是好的长音。']:['It will hold soup. {her}’s mother will approve.','能盛汤，{her}的妈妈会喜欢的。'])});if(!S.tones.includes('bell')){S.tones.push('bell');toast(['{pal} blew you a glass slide for your guitar.','{pal}给你吹了一根玻璃滑棒，滑着弹。'])}love(2);return 0}},
{n:['Opening night','开幕之夜'],id:'show',cat:'family',at:'studio',need:['glass'],sky:'gold',d:['Drive their glass shadow piece to the gallery. Do not brake like a drummer.','把她们的玻璃皮影送去画廊。别像鼓手那样踩刹车。'],async run(){
 await scene_(async()=>{await say('pal',['Forty-one pieces of glass, one fairy’s puppet rods. It took us the whole winter.','四十一片玻璃，加上仙子的皮影杆。我们做了整整一个冬天。']);await say('her',['I’d fly it over, but {pal} has seen me land.','本来我可以带着它飞过去，但{pal}见过我落地的样子。'])});
 give('van',570,244.2,-Math.PI/2);await careful('gallery',['Opening night','开幕之夜'],['Drive the glass to the gallery in Manhattan','把玻璃作品送到曼哈顿的画廊'],['Glass','玻璃']);const g=mission.soup;mission.soup=0;if(P.car)getOut();place('her',264,171,0);place('pal',267,171,0);mission.clean=()=>{sendHome('her');sendHome('pal')};
 await scene_(async()=>{await say('pal',g>70?['Not one chip. I’m going to cry on the invoice.','一个缺口都没有。我要哭在发票上了。']:g>25?['Some of it is now a mosaic. We’ll say we meant it.','有些变成马赛克了，就说是故意的。']:['It’s sand again. …We’ll project light through the sand.','又变回沙子了。……那就让光从沙子里穿过去。']);await say('her',['Play while people look? Quietly. The kind with no edges.','大家看的时候你弹琴好吗？轻轻的，没有边的那种。'])});
 if(!await jam({goal:70,back:'drone',title:['Play softly for the opening. Leave room to look.','为开幕轻轻地弹，给人留出看的空间。']}))throw'quit';await scene_(()=>say('her',['Did you see? When you held the long one, her glass put a second river on the wall.','你看见了吗？你按住那个长音的时候，她的玻璃在墙上照出了第二条河。']));love(8);return 60}},
{n:['Duet with {bro}','和{bro}二重奏'],id:'duo',cat:'family',at:'brother',rep:1,d:['Your brother plays classical piano by the river. Meet in the middle.','你弟弟住在河边，弹古典钢琴。各走一半，在中间碰头。'],async run(){
 await scene_(async()=>{await say('bro',['You keep telling people you hate attack. My whole instrument is hammers. So I practise hiding them.','你老跟人说你讨厌起音。我的乐器全是锤子，所以我练的就是把它们藏起来。']);await say('bro',['Ravel, Debussy: Holdsworth loved them too. I’ll roll some chords in three. You be the voice I haven’t got.','拉威尔、德彪西，Holdsworth 也喜欢。我用三拍滚和弦，你来当我没有的那个嗓子。'])});
 const k=S.sc;if(S.scales.includes('lyda'))S.sc='lyda';const ok=await jam({goal:90,back:'piano',title:['Sing over {bro}’s piano. Long lines, long rests.','在{bro}的钢琴上面唱。长句子，长休止。']});S.sc=k;if(!ok)throw'quit';
 await scene_(()=>say('bro',pickOf([['You waited for my left hand. Nobody waits for my left hand.','你等了我的左手。从来没人等我的左手。'],['There. For two bars I forgot there were hammers.','就是这样。有两小节我忘了锤子的存在。'],['That was almost Chopin, if Chopin had owned a guitar.','差点就是肖邦了，如果肖邦有把吉他的话。']])));love(2);return 0}},
{n:['Bandshell night','露天舞台之夜'],id:'shell',cat:'family',at:'shell',need:['duo','show'],sky:'night',d:['Everyone together in Prospect Park: guitar, piano, glass, wings.','大家一起在展望公园演出：吉他、钢琴、玻璃和翅膀。'],async run(){
 const A=['her','pal','bro','moss','mendy','dez'];mission.clean=()=>A.forEach(sendHome);A.forEach((k,i)=>place(k,651+i*3.6,299,0));P.x=660;P.z=303;P.h=0;cy=Math.PI;
 await scene_(async()=>{await say('bro',['The piano is out of tune by one mosquito.','钢琴的音准差了一只蚊子。']);await say('pal',['I hung the glass in the trees. If you play long, it rings back.','我把玻璃挂在树上了。你弹长一点，它会应你。']);await say('her',['I’ll be directly above you. Don’t look up during the hard part.','我就在你头顶上。难的那段别抬头。'])});
 NPC.her.up=1;if(!await jam({goal:160,back:'piano',title:['The whole park is listening. Take your time.','整个公园都在听。慢慢来。']}))throw'quit';for(let i=0;i<14;i++)setTimeout(()=>{puff(660+rand(-20,20),rand(9,18),300+rand(-10,14),pickOf(['#8fe3d4','#ffd84a','#ff8fb0','#b9a2ff']),18,8);pluck(84+pickOf([0,2,4,6,8,9,11]),0,.08,'sine',1.6)},i*260);
 await scene_(()=>say('her',['Do you hear that? The glass is still going. That’s your last note, walking home through the trees.','你听见了吗？玻璃还在响。那是你最后一个音，正穿过树林往家走。']));love(10);return 120}},
{n:['Wedding band','婚礼乐队'],id:'wedding',cat:'music',at:'bakery',rep:1,d:['Mendy’s klezmer band is short a guitar. Learn freygish.','Mendy 的克莱兹默乐队缺一把吉他。学一学 freygish 音阶。'],async run(){
 await scene_(async()=>{await say('mendy',['My guitarist has a cold and my cousin’s daughter gets married tonight. You know freygish? One, flat two, major three. That gap in the middle, that’s where the whole family lives.','我的吉他手感冒了，表亲的女儿今晚结婚。你会 freygish 吗？一、降二、大三。中间那个大空档，全家人都住在里面。'])});gain('frey');const k=S.sc;S.sc='frey';
 const ok=await jam({goal:110,back:'frey',title:['Keep them dancing. Short phrases, big finish.','让大家一直跳。短句子，收得漂亮。']});if(!ok)throw'quit';await scene_(()=>say('mendy',['The grandmother asked who the violin was. I said: a guitar with good manners.','老奶奶问拉小提琴的是谁。我说：是一把有教养的吉他。']));return 55}},
{n:['Late session in Brooklyn','布鲁克林深夜即兴'],id:'session',cat:'music',at:'bar',rep:1,sky:'night',d:['The Low Ceiling, last set. The tune moves in major thirds.','“矮天花板”酒吧的最后一场，曲子按大三度转调。'],async run(){
 await scene_(()=>say('dez',['House rule: three keys, two bars each, a major third apart. Don’t announce the change. Lean on the note they share.','店里规矩：三个调，每个两小节，相隔大三度。换调别嚷嚷，靠在它们共有的那个音上。']));if(!await jam({goal:130,back:'thirds',lock:1,title:['Glide through the three keys.','滑过三个调。']}))throw'quit';await scene_(()=>say('dez',['Somebody at the back stopped mid-sentence to listen. In Brooklyn. That’s a standing ovation.','后排有人话说一半停下来听。在布鲁克林，这就算全场起立了。']));return 65}},
{n:['Ear class at The New School','New School 听音课'],id:'class',cat:'music',at:'newschool',rep:1,d:['Four sounds. Name what you hear.','四段声音，说出你听见的是什么。'],async run(){
 let n=0;await scene_(async()=>{await say('vale',['We don’t name scales to own them. We name them so we can find our way back. Listen for the odd interval.','我们给音阶起名，不是为了占有，是为了还能找回来。注意听那个奇怪的音程。']);const ks=['ion','lyda','dim','harm','aug','alt','mes3','frey'],qs=shuf(ks).slice(0,4);
  for(const k of qs){const o=shuf([k,...shuf(ks.filter(x=>x!=k)).slice(0,2)]);let first=1;for(;;){playScale(SCALES[k].s,50,'breath');const i=await choose('vale',['What was that?','刚才那是什么？'],[...o.map(x=>[SCALES[x].n,0]),[['Play it again.','再放一遍。'],0]]);if(i==3)continue;if(o[i]==k){n+=first;await say('vale',SCALES[k].d);break}first=0;await say('vale',['Not that one. Hear where the big gap sits.','不是这个。听听大空档在哪儿。'])}}
  await say('vale',[`${n} of 4 on first hearing. Your ears are ahead of your vocabulary. Keep it that way.`,`一次听出 ${n} 个。你的耳朵走在词汇前面，就保持这样。`])});return 10+n*8}}];

// ---------- 31 December, one step after another ----------
const DAY=[['nye1',['Teach the last lesson of the year','给学生上今年最后一课']],['nye2',['Dinner at home with {her} and {pal}','回家跟{her}和{pal}吃饭']],['nye3',['Sauna at {bro}’s place','去{bro}家蒸桑拿']],['nye4',['Fireworks at midnight','零点看烟花']]],DAYCAP=[960,1170,1320,1430];
const dayI=()=>-1,together=()=>false;
let cine=null;
// little rooms, built far from the city
const ROOM={x:3000,z:0};
function set_(paint,who,cam_){const k=new Kit(),g=new THREE.Group();paint(k,g);g.add(k.mesh());const pp={};for(const[id,x,y,z,h,sit,look]of who){const r=person3(look||LOOK[id]);r.position.set(x,y,z);r.rotation.y=h;if(sit){r.userData.l1.rotation.x=r.userData.l2.rotation.x=-1.45}r.userData.y0=y;r.userData.sit=sit;g.add(r);pp[id]=r}
 const at=cam_.at||[ROOM.x,0,ROOM.z];g.position.set(...at);scene.add(g);cine={g,pp,p:new V3(at[0]+cam_.p[0],at[1]+cam_.p[1],at[2]+cam_.p[2]),l:new V3(at[0]+cam_.l[0],at[1]+cam_.l[1],at[2]+cam_.l[2]),bg:cam_.bg&&new THREE.Color(cam_.bg),who:null,look:null,near:cam_.near??.35};P.g.visible=false;if(vf)viewer(0);return cine}
function setOff(){if(cine){scene.background=skyA.bg;scene.remove(cine.g);cine=null}P.g.visible=true}
function cineCam(dt){const c=cine;if(c.bg)scene.background=c.bg;const p=c.pp[c.who],t=c.l.clone();if(p)t.lerp(_v.set(c.g.position.x+p.position.x,c.l.y,c.g.position.z+p.position.z),c.near);(c.look??=t.clone()).lerp(t,Math.min(1,dt*3));cam.position.copy(c.p);cam.position.x+=Math.sin(T*.3)*.12;cam.position.y+=Math.sin(T*.4)*.05;if(innerWidth<innerHeight)cam.position.addScaledVector(_v.copy(c.p).sub(c.l),c.bg?.72:.42);cam.lookAt(c.look);
 for(const id in c.pp){const r=c.pp[id],u=r.userData;r.position.y=u.y0+Math.sin(T*2+r.position.x*3)*.015+(id==c.who?Math.abs(Math.sin(T*7))*.03:0);if(u.w){const f=Math.sin(T*5)*.2;u.w[0].rotation.y=.35+f;u.w[1].rotation.y=-.35-f}if(!u.sit)pose(r,T+r.position.x,0)}c.tick?.(dt)}
const room=(k,w,d,h,wall,floor)=>{k.box(floor,0,-.1,0,w,.1,d);k.box(wall,0,0,-d/2,w,h,.2);k.box(wall,-w/2,0,0,.2,h,d);k.box(wall,w/2,0,0,.2,h,d);k.box(wall,0,h,0,w,.15,d)};
const chair=(k,x,z)=>k.box('#8a4b2c',x,0,z,.62,.52,.62);
function homeSet(pp){return set_((k,g)=>{room(k,8.4,6,4,'#e8a33c','#a8683f');for(let i=0;i<9;i++)k.box('#8f5533',-4+i,.001,0,.04,.004,6);
  k.box('#1b2147',1.9,1.35,-2.88,2.5,1.7,.06);for(let i=0;i<16;i++)k.box(i%3?'#ffd98a':'#8a90b8',.85+i%8*.3,1.4+(i*7%5)*.09,-2.84,.14,.1+(i*5%4)*.16,.03);k.box('#fff8ec',1.9,2.15,-2.83,2.5,.07,.05).box('#fff8ec',1.9,1.35,-2.83,.07,1.7,.05);for(const s of[-1,1])k.box('#d9476a',1.9+s*1.5,1.1,-2.82,.5,2.2,.1);
  // the guitar on its wall hook, two shadow puppets
  k.put('ball','#c4702b',-1.5,1.75,-2.8,.34,.38,.08).put('ball','#c4702b',-1.5,2.2,-2.8,.26,.28,.08).box('#3a2318',-1.5,2.3,-2.76,.09,1.05,.06).put('ball','#1c1412',-1.5,1.95,-2.72,.05,.12,.02);
  for(const[x,c]of[[-3.1,'#2f8f6b'],[-2.5,'#ef4b33']])k.put('ball',c,x,2.4,-2.8,.16,.18,.03).box(c,x,1.7,-2.8,.3,.55,.03).box('#5e311d',x,1.1,-2.8,.03,.7,.03);
  k.put('cyl','#7a3f2a',0,.42,0,.16,.84,.16).put('cyl','#b06a40',0,.88,0,1.5,.09,1.05);k.put('cyl','#c9c5bd',0,1.02,0,.42,.22,.42).put('cyl','#d9502e',0,1.13,0,.37,.03,.37);for(let i=0;i<7;i++)k.put('ball',['#fff','#7ccf6b','#ffd84a'][i%3],Math.cos(i)*.24,1.16,Math.sin(i)*.24,.07,.05,.07);
  for(const[x,z]of[[-.95,.1],[.95,.1],[0,-.72]]){k.put('cyl','#fff',x,.96,z,.2,.09,.2).put('cyl','#fbf3dc',x,1.01,z,.16,.02,.16);for(let q=0;q<3;q++)k.put('ball','#fff',x-.07+q*.07,1.03,z,.045,.03,.06)}
  for(let i=0;i<6;i++)k.put('ball','#fff4df',-.62+i%3*.13,.99,.52+(i>2?.13:0),.07,.05,.05);k.put('cyl','#3f7f86',-.5,.945,.58,.3,.03,.2);
  chair(k,-1.75,.1);chair(k,1.75,.1);if(pp){chair(k,-.66,-1.35);chair(k,.66,-1.35);k.box('#8a4b2c',2.9,0,-1.5,.8,.36,.6)}else chair(k,0,-1.3);
  const b=new Kit();for(const[x,c]of[[-1.2,'#8fe3d4'],[0,'#ffb35c'],[1.2,'#ff8fb0']]){k.box('#2a2730',x,3.05,-.3,.02,1,.02);b.put('ball',c,x,2.95,-.3,.24,.3,.24)}for(const x of[-.45,.5]){k.box('#fff',x,.93,-.3,.06,.22,.06);b.put('ball','#ffd84a',x,1.2,-.3,.03,.06,.03)}g.add(b.mesh(GLOW));
  const t=turtle3();t.scale.setScalar(.55);t.position.set(2.6,0,1.6);t.rotation.y=-2.2;g.add(t);k.put('ball','#8fd36a',2.1,.1,1.05,.22,.12,.22)},
 pp||[['me',-1.7,-.1,.1,1.4,1],['pal',1.7,-.1,.1,-1.4,1],['her',0,-.08,-1.25,0,1]],{p:[.2,2.35,5.1],l:[0,.72,-.4],bg:'#4a2a1c'})}
const ROBE={top:'#fffaf0',leg:'#f1e6d2',skirt:1,felt:1,apron:null,bow:0,goggle:0,guitar:0};
function saunaSet(pp){const c=set_((k,g)=>{room(k,7,5,3.4,'#b9793f','#8a5630');for(let i=0;i<9;i++){k.box('#8f5a2c',0,.3+i*.36,-2.38,7,.03,.02);for(const s of[-1,1])k.box('#8f5a2c',s*3.38,.3+i*.36,0,.02,.03,5)}
  k.box('#d79a58',0,.55,-1.75,6.4,.14,1.1).box('#a8683a',0,0,-1.3,6.4,.55,.08);k.box('#d79a58',0,.22,-.65,6.4,.12,.9);
  k.put('cyl','#17204a',-2.3,2.35,-2.36,.5,.05,.5,Math.PI/2);k.put('tor','#e3b071',-2.3,2.35,-2.32,.52,.52,.52);
  k.box('#2a2730',2.6,0,.7,1,.95,.9);for(let i=0;i<11;i++)k.put('ball',i%2?'#6d6a74':'#8b8791',2.25+(i%4)*.23,1.02+(i>6?.13:0),.45+(i%3)*.25,.17,.13,.16);
  k.put('cyl','#d79a58',1.6,.2,1,.28,.4,.28).put('cyl','#6fb9c6',1.6,.38,1,.24,.04,.24).put('box','#8a5630',1.75,.6,1,.04,.7,.04,0,0,-.5);
  const b=new Kit();b.box('#ff8a3c',2.6,.25,1.17,.5,.3,.03);b.put('ball','#ffc98a',0,3,-2,.16,.2,.16);g.add(b.mesh(GLOW))},
 pp||[['me',-1.9,.02,-1.5,.25,1,{...LOOK.me,...ROBE}],['her',-.65,.02,-1.5,.08,1,{...LOOK.her,...ROBE}],['pal',.6,.02,-1.5,-.08,1,{...LOOK.pal,...ROBE}],['bro',1.85,.02,-1.5,-.3,1,{...LOOK.bro,...ROBE}]],{p:[-.2,2.1,4.4],l:[0,.72,-1.2],bg:'#3a2214'});
 const st=[],sm=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.2,depthWrite:false});for(let i=0;i<18;i++){const m=new THREE.Mesh(ptG,sm);c.g.add(m);st.push({m,t:Math.random()*4})}c.heat=.4;c.tick=dt=>{c.heat+=(.4-c.heat)*dt*.12;for(const q of st){q.t+=dt*(.4+c.heat*.5);if(q.t>4)q.t=0;q.m.position.set(2.6-q.t*1.1+Math.sin(q.t*2+q.m.id)*.5,1.1+q.t*.5,.7-q.t*.45);q.m.scale.setScalar((.6+q.t*1.1)*c.heat*1.6)}};return c}
const ROOFY=13;
function roofSet(pp){return set_((k,g)=>{k.box('#8a6246',0,.02,-1,12,.12,12);for(let i=0;i<4;i++)k.box('#5e4432',-5.6+i*3.7,.1,4.6,.12,1,.12);k.box('#5e4432',0,1,4.6,11.3,.1,.12);
  const b=new Kit();for(let i=0;i<15;i++)b.put('ball',['#ffd84a','#ff8fb0','#8fe3d4','#fff'][i%4],-5.6+i*.8,2.9-Math.sin(i/14*Math.PI)*.45,4.5,.09,.11,.09);for(const x of[-5.7,5.7])k.box('#5e4432',x,.1,4.5,.1,2.9,.1);g.add(b.mesh(GLOW));
  k.box('#1c1a22',3.4,.1,2.6,1.7,.85,.55).box('#fff',3.4,.86,2.2,1.6,.05,.3);const t=turtle3();t.scale.setScalar(.7);t.position.set(-3.9,.1,2);t.rotation.y=.3;g.add(t)},
 pp||[['me',-1.5,.12,2.9,0,0],['her',-.55,.4,3,0,0],['pal',.5,.12,2.9,0,0],['bro',1.7,.12,2.7,.3,0]],{at:[510,ROOFY,41],p:[0,1.5,-3.2],l:[0,1.75,9],near:0})}
// ---------- fireworks: one per note ----------
const BUR=[];function firework(o={}){if(BUR.length>13)return;const n=coarse_()?60:110,x=o.x??rand(438,566),z=o.z??rand(120,185),y=o.y??rand(42,72),c=new THREE.Color(o.c||pickOf(['#ffd84a','#ff8fb0','#8fe3d4','#ff6a4a','#b9a2ff','#fff1c0'])),p=new Float32Array(n*3),v=[],sh=o.s||pickOf(['ball','ring','ball','heart','willow']);
 for(let i=0;i<n;i++){p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;const a=i/n*TAU;if(sh=='heart')v.push([-16*Math.sin(a)**3*.95,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.95+2,rand(-.6,.6)]);else if(sh=='ring')v.push([Math.cos(a)*16,Math.sin(a)*16,Math.cos(a*2)*5]);else{const u=rand(-1,1),r=Math.sqrt(1-u*u),k=sh=='willow'?rand(6,13):15;v.push([Math.cos(a*7)*r*k,u*k+2,Math.sin(a*7)*r*k])}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:c,size:sh=='willow'?1.1:1.7,transparent:true,fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;scene.add(m);BUR.push({m,v,t:0,g:sh=='willow'?5:3,L:sh=='willow'?3.2:2.1});if(!o.q)hiss(0,.5,.05,240,'lowpass')}
function fireworks(dt){for(let i=BUR.length;i--;){const b=BUR[i],p=b.m.geometry.attributes.position;b.t+=dt;const k=Math.exp(-1.5*dt);b.v.forEach((v,j)=>{v[0]*=k;v[1]=v[1]*k-b.g*dt;v[2]*=k;p.array[j*3]+=v[0]*dt*1.6;p.array[j*3+1]+=v[1]*dt*1.6;p.array[j*3+2]+=v[2]*dt*1.6});p.needsUpdate=true;b.m.material.opacity=Math.max(0,1-(b.t/b.L)**2);if(b.t>b.L){scene.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();BUR.splice(i,1)}}}
const coarse_=()=>matchMedia('(pointer:coarse)').matches;
// ---------- walking digits ----------
const DIGM={};const digit=n=>{const m=DIGM[n]??=new THREE.SpriteMaterial({map:cv(128,128,g=>{g.font='900 112px Archivo,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=16;g.lineJoin='round';g.strokeStyle='#1a171d';g.strokeText(n,64,68);g.fillStyle=['#ffd84a','#ff8fb0','#8fe3d4','#fff8ec','#ff8a5c'][n%5];g.fillText(n,64,68)})}),s=new THREE.Sprite(m);s.scale.setScalar(n>9?3.4:3);return s};
const wait_=s=>until(()=>(s-=lastDt)<0);
const DAYS=[
{n:['The last lesson of the year','今年最后一课'],id:'nye1',cat:'day',at:'school',sky:'noon',d:['The kids play a phrase, you answer on guitar. Then something runs away.','孩子们吹一句，你用吉他回一句。然后，有东西跑掉了。'],async run(){
 for(const k of kids)sendHome(k);
 await scene_(async()=>{await say('pippa',['Mister {me}! It’s the last day of the whole year. Do notes expire?','{me}老师！今天是一整年的最后一天。音符会过期吗？']);
  await choose('pippa',['My mum says milk does.','我妈妈说牛奶会。'],[[['Only the ones nobody listened to.','只有没人听过的才会。'],0,['Then we have to play them ALL. Right now.','那我们得把它们全吹完。现在就吹。']],[['No. They just change key.','不会，它们只是换个调。'],0,['Like when you move house.','就像搬家。']]]);
  await say('marcus',['We each made one line for the new year. You have to say it back on guitar. Exactly. No being a grown-up about it.','我们每人给新年写了一句。你要用吉他原样说回来，不许用大人的办法。'])});
 const n=await jam({echo:3,rec:1,title:['The kids play one line on recorder. Find it on your guitar.','孩子用竖笛吹一句，你在吉他上找出来。']});if(n==null)throw'quit';
 await scene_(async()=>{await say('ines',n>=2?['You got them. Even the bit where Otis sneezed.','你都弹对了，连 Otis 打喷嚏那一下都有。']:['You looked for it for a long time. I liked watching you look.','你找了好久。我喜欢看你找的样子。']);
  await say('bo',['We also made the countdown. Ten to one, out of cardboard. For midnight.','我们还做了倒计时，从十到一，硬纸板做的，零点要用。']);await say('otis',['I taught them to walk.','我教会它们走路了。']);
  await say('okafor',['And the door is open.','而且门开着。']);await say('duoduo',['If there’s no countdown it stays this year forever! Take the turtle!','没有倒计时，就会永远停在今年！快骑乌龟去追！'])});
 const D=[],sp=(o,i,j,d)=>{o.i=i;o.j=j;o.d=d;const p=lane(i,j,d,1);o.tx=p.x;o.tz=p.z};let left=10;mission.loud=1;
 const NN=[[1,5],[2,5],[1,4],[2,4],[3,5],[0,5],[3,4],[1,3],[2,3],[0,4]];for(let i=0;i<10;i++){const s=digit(i+1);scene.add(s);const[a,b]=NN[i],o={x:a*CELL,z:b*CELL,y:0,oy:1.6,rad:2.4,s1:s,ph:i,hit(){if(this.got)return;this.got=1;left--;goals=goals.filter(g=>g!=this);scene.remove(s);puff(this.x,1.6,this.z,'#ffd84a',12,7);chime([60+i,64+i,67+i]);toast([`${i+1} is back. ${left} to go.`,`${i+1} 抓回来了，还差 ${left} 个。`])}};sp(o,a,b,[0,1,2,3].find(d=>edge(a,b,d)));D.push(o);goals.push(o)}
 mission.clean=()=>{D.forEach(o=>scene.remove(o.s1));goals=[]};
 mission.tick=dt=>{const p=pos();let near=null,nd=1e9;for(const o of D){if(o.got)continue;const dx=o.tx-o.x,dz=o.tz-o.z,l=Math.hypot(dx,dz),v=8;if(l<1){const i=o.i+DIR[o.d][0],j=o.j+DIR[o.d][1],q=[0,1,2,3].filter(k=>edge(i,j,k)&&k!=(o.d+2)%4&&Math.abs(i+DIR[k][0]-2)<4&&Math.abs(j+DIR[k][1]-4)<3);sp(o,i,j,q.length?pickOf(q):(o.d+2)%4)}else{o.x+=dx/l*v*dt;o.z+=dz/l*v*dt}o.s1.position.set(o.x,1.7+Math.abs(Math.sin(T*7+o.ph))*1.1,o.z);o.s1.material.rotation=Math.sin(T*7+o.ph)*.16;const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<(P.car?4.6:2.6)){o.hit();continue}if(d<nd){nd=d;near=o}}if(near)setDest(near.x,near.z,.6)};
 const v=turtle();v.x=94;v.z=297;v.h=Math.PI/2;goal(['The last lesson of the year','今年最后一课'],['Catch the ten numbers. Ride the turtle (T) and run into them','抓回十个数字。骑上乌龟（T），直接撞上去']);
 await until(()=>left<=0);mission.tick=null;setDest(null);if(P.car)getOut();P.x=90;P.z=294;P.h=0;kids.forEach(sendHome);
 await scene_(async()=>{await say('otis',['They’re very out of breath. They’re only cardboard.','它们喘得好厉害，它们只是纸板呀。']);await say('pippa',['Take them with you. You’ll be somewhere high up at midnight, won’t you?','你带着它们吧。零点的时候，你会在很高的地方，对不对？']);await say('duoduo',['Happy New Year, teacher! Next year I’ll play something you don’t know.','老师新年快乐！明年我要吹一个你不会的。'])});S.clock=1050;return 60}},
{n:['Dinner at home','回家吃晚饭'],id:'nye2',cat:'day',at:'home',need:['nye1'],sky:'gold',d:['{her} and {pal} came straight from the studio. Hotpot, dumplings, rice-cake soup.','{her}和{pal}刚从工作室过来。火锅、饺子、年糕汤。'],async run(){
 homeSet();mission.clean=setOff;await scene_(async()=>{
  await say('her',['You’re home! Don’t step on the turtle, he got here before you and he’s being smug about it.','你回来啦！别踩到乌龟，它比你先到，正得意呢。']);
  await say('pal',['I made rice-cake soup. In Korea you eat a bowl at New Year and you’re one year older. So choose your portion carefully.','我做了年糕汤。在韩国，新年吃一碗就长一岁。所以盛多少你想好。']);
  await say('finn',['Hello from Germany! It’s half past eleven here. I get midnight first, so I’ll tell you if it’s any good.','德国这边向你们问好！我这儿十一点半了。零点我先到，好不好玩我先告诉你们。']);await say('pal',['That’s my drummer. Wave at the camera.','这是我家鼓手。对着相机挥挥手。']);
  await say('her',['And I made dumplings. Some of them hover. Hold them down with your chopsticks.','我包了饺子。有几个会飘，用筷子按住。']);
  await choose('her',['We’ve been at the furnace since six this morning, the two of us.','我们俩今天早上六点就在炉子边了。'],[[['What did you make? Tell me from the start.','做了什么？从头讲给我听。'],6,['A river. {pal} blew it in one breath and I held the light still. We didn’t speak for an hour. It was the best hour of the year.','一条河。{pal}一口气吹出来的，我负责让光别动。我们一个小时没说话，那是今年最好的一个小时。']],[['I chased ten numbers on a turtle.','我骑着乌龟追了十个数字。'],3,['Of course you did. Eat, then tell us in order. Ten first.','我就知道。先吃，再按顺序讲，从十开始。']]]);
  await choose('pal',['We never stop working, you know. She starts talking about blue and suddenly it’s midnight.','你知道吗，我们俩一干起来就停不下。她一说到蓝色，一抬头就半夜了。'],[[['I hear it from upstairs. It sounds like a good duo.','我在楼上听得见，听着就是一对好搭档。'],5,['It is. She floats, I sweat. Everybody needs a rhythm section.','是啊。她负责飘，我负责出汗。谁都需要节奏组。']],[['Do you ever get tired of her glitter?','你会不会受够她的闪粉？'],2,['I found some in my rice this morning. It was fine.','今早饭里就有。也还行。']]]);
  await say('her',['Play something while I get the fruit? Nothing clever. Just the wood.','我去切水果，你弹点什么？别弹聪明的，就听听木头的声音。'])});
 if(!await jam({goal:45,room:1,back:'none',title:['Play for the table. Just the guitar, plugged into nothing.','给这桌人弹一段。只有一把吉他，什么都不接。']}))throw'quit';
 await scene_(async()=>{await say('pal',['That low note went into the soup. I saw it.','那个低音掉进汤里了，我看见的。']);await choose('her',['Dishes?','碗呢？'],[[['I’m on it. You two sit.','我来，你们俩坐着。'],6,['She’s crying. No, that’s the chilli.','她哭了。哦不是，是辣的。']],[['All three of us, then we go.','三个人一起，洗完就走。'],5,['I’ll dry. I just have to shake my wings.','我负责擦干，抖抖翅膀就行。']]]);
  await say('her',['Bring a towel. {bro} has had the sauna on since four and he keeps texting me the temperature.','带条毛巾。{bro}四点就把桑拿烧上了，一直给我发温度。'])});setOff();S.clock=1240;love(4);return 0}},
{n:['Sauna at {bro}’s','{bro}家的桑拿'],id:'nye3',cat:'day',at:'brother',need:['nye2'],sky:'night',d:['Your brother’s wooden sauna by the river. Bring everyone.','你弟弟家在河边，有一间木头桑拿房。大家一起去。'],async run(){
 saunaSet();mission.clean=setOff;await scene_(async()=>{
  await say('bro',['Eighty-two degrees. Felt hats on, or your ears go first. A pianist told me that. He couldn’t hear me answer.','八十二度。戴上毡帽，不然耳朵先遭殃。这是一位钢琴家告诉我的，他已经听不见我回答了。']);
  await say('her',['My wings have gone soft. They look like lasagne.','我的翅膀都软了，像千层面。']);await say('pal',['This is nothing. The furnace is eleven hundred.','这算什么，我那炉子一千一百度。']);
  await choose('bro',['Remember the one bathroom at Mum’s? You practised in there for the echo.','还记得妈妈家那个唯一的卫生间吗？你为了回声躲在里面练琴。'],[[['And you played scales on the door.','你就在门上敲音阶。'],3,['Hanon, on the door, for an hour. That’s where I got my left hand.','哈农，敲门敲了一个小时。我的左手就是那么练出来的。']],[['I never said sorry for that.','那件事我一直没跟你道歉。'],5,['You don’t need to. I heard every note. It’s why I started.','不用。每个音我都听见了，我就是因为这个才开始弹琴的。']]]);
  await say('bro',['Now the water. Slowly, one long breath each time. The stones hiss if you rush them.','现在浇水。慢一点，每次一口长气。你一急，石头就会吼你。']);
  const r=await breath('bro');if(cine)cine.heat=1.6;hiss(0,2.2,.16,2500);await say('bro',r>.6?['There. You feel it come round the back of the room? That’s a legato.','就是这样。感觉到热气从后面绕过来了吗？这就叫连奏。']:['They hissed at you. It’s all right, they hiss at everyone. Mostly at me.','石头吼你了。没关系，它们谁都吼，吼我最多。']);
  await say('pal',['If I sit here any longer I’ll be a vase.','再坐下去我就变成花瓶了。']);await say('her',['Twenty to midnight. Coats on. The roof!','差二十分零点。穿上大衣，上屋顶！'])});setOff();S.clock=1420;love(3);return 0}},
{n:['Fireworks on the roof','屋顶烟花'],id:'nye4',cat:'day',at:'brother',need:['nye3'],sky:'night',d:['Four people, one turtle, ten cardboard numbers.','四个人，一只乌龟，十个纸板数字。'],async run(){
 roofSet();mission.clean=()=>{setOff();nums.forEach(s=>scene.remove(s))};const nums=[];
 await scene_(async()=>{await say('bro',['I carried the piano up. Don’t ask. The turtle helped.','我把钢琴搬上来了。别问。乌龟帮的忙。']);await say('pal',['The river’s holding its breath. Look how flat it is, like a sheet just before you cut it.','河在屏住呼吸。你看它多平，像还没下刀的玻璃板。']);
  await choose('her',['Quick, before the numbers go. What do you want from next year?','快，趁数字还没飞走。新的一年你想要什么？'],[[['This, on an ordinary Tuesday.','就要现在这样，在一个普普通通的星期二。'],8,['Then I’ll keep Tuesdays free.','那我把星期二都空出来。']],[['One line that is really mine.','一句真正属于我的旋律。'],5,['You played it over dinner. You just didn’t notice.','吃饭的时候你已经弹出来了，你自己没发现。']],[['To hear what you want first.','我想先听你说。'],8,['More blue. More of the four of us. You, asleep before three.','多一点蓝色。多一点我们四个在一起。还有你，三点以前睡着。']]]);
  await say(null,['The cardboard numbers climb out of the guitar case and take off, ten first.','纸板数字从琴盒里爬出来，一个个起飞，十先走。'])});
 busy++;document.body.classList.add('busy');try{for(let i=10;i>0;i--){const s=digit(i);s.material.fog=false;s.position.set(510+(i%2?1:-1)*(3+i*.5),ROOFY+3,58);scene.add(s);nums.push(s);pluck(50+(10-i)*2,0,.3,'triangle',1);const v0=T;await until(()=>{for(const q of nums){q.position.y+=lastDt*9;q.position.z+=lastDt*7}return T-v0>.85})}}finally{busy--}
 big([`${NY()}`,`${NY()}`],['Happy New Year','新年快乐']);for(let i=0;i<7;i++)setTimeout(()=>cine&&firework({s:i%3?null:'heart'}),i*160);chime([52,59,64,68,71,76]);
 const col=()=>SCALES[Band.csc||S.sc].c;if(!await jam({goal:100,room:1,sky:1,back:'piano',onnote:()=>firework({c:Math.random()<.5?col():null}),title:['Every note you play lights a firework. {bro} is on piano.','你每弹一个音，天上就放一朵烟花。{bro}弹钢琴陪你。']}))throw'quit';
 for(let i=0;i<12;i++)setTimeout(()=>cine&&firework({s:i%2?'heart':null}),i*220);
 await scene_(async()=>{await say('pal',['I want to make that in glass. All of it. Tomorrow.','我要把它做成玻璃，全部。明天就做。']);await say('bro',['You held the last note across the bar line. Into the next year, technically.','你最后那个音拖过了小节线。严格来说，拖进了新的一年。']);await say('her',['Happy New Year, {me}. Nothing planned tomorrow. The whole city’s yours.','新年快乐，{me}。明天什么都没安排，整座城都是你的。'])});
 setOff();S.clock=600;love(10);return 100}}];
const NY=()=>2027;
TASKS.push(...DAYS);

function follow(k){const n=NPC[k],d=dist(n,P);if(P.car){n.g.visible=false;n.x=P.car.x;n.z=P.car.z}else{n.g.visible=true;if(d>12){n.x=P.x-1.5;n.z=P.z-1.5}if(d>2){const v=Math.min(6,d*1.7);n.x+=(P.x-n.x)/d*v*lastDt;n.z+=(P.z-n.z)/d*v*lastDt;n.h=Math.atan2(P.x-n.x,P.z-n.z);n.sp=v}else n.sp=0}}
// Auntie calls the turns. No line on the map until you miss one.
async function momDrive(){
 const D=PLACE.studio;let R=null,k=0,cue=null,lh=0,seg=0;
 const tell=(id,t)=>{const w={zhizou:['Straight on','直走'],zuozhuan:['Turn left','左转'],youzhuan:['Turn right','右转'],ting:['Stop here','停']}[id];cue=id;lead({zhizou:67,zuozhuan:71,youzhuan:63,ting:60}[id],.25);$('goal').hidden=false;$('gT').innerHTML=L(['Auntie says','阿姨说']);$('gS').innerHTML=`<span style="font-size:28px;font-weight:800">${L(w)}</span>`;if(t)bubble(P.car||P,t,3)};
 const plan=()=>{const p=pos(),h=P.car?.h||0,fx=Math.sin(h),fz=Math.cos(h),ew=Math.abs(fx)>Math.abs(fz);let i=Math.round(p.x/CELL),j=Math.round(p.z/CELL);if(ew){i=fx>0?Math.ceil((p.x+4)/CELL):Math.floor((p.x-4)/CELL);j=Math.round(p.z/CELL)}else{j=fz>0?Math.ceil((p.z+4)/CELL):Math.floor((p.z-4)/CELL);i=Math.round(p.x/CELL)}i=Math.max(0,Math.min(NX,i));j=Math.max(0,Math.min(NZ,j));
  if(!node(i,j))[i,j]=nearNodes(p)[0];const N=gridPath([i,j],[[9,4],[10,4]]);
  R=N;k=0;seg=T;call()};
 const call=()=>{const p=pos(),A=k?R[k-1].map(v=>v*CELL):[p.x,p.z],B=R[k].map(v=>v*CELL),C=R[k+1]?R[k+1].map(v=>v*CELL):[D[0],D[1]-9];const a=Math.atan2(B[0]-A[0],B[1]-A[1]),b=Math.atan2(C[0]-B[0],C[1]-B[1]),d=wrapA(b-a);tell(Math.abs(d)<.6?'zhizou':d>0?'zuozhuan':'youzhuan')};
 plan();let miss=0,bd=1e9;
 await until(()=>{const p=pos(),c=P.car;$('mB').style.width=mission.soup+'%';if(!c)return false;if(c.hitNow>4){mission.soup=Math.max(0,mission.soup-Math.min(22,c.hitNow*2.2));bubble(c,pickOf([['My soup!','我的汤！'],['Slowly!','慢慢开！'],['Is this jazz?','这就是爵士？']]),2.5);c.hitNow=0}
  if(Math.hypot(p.x-D[0],p.z-(D[1]-9))<13){if(cue!='ting'){tell('ting');setDest(D[0],D[1]-6)}if(Math.abs(c.f)<1.5)return true;return false}
  if(k<R.length){const B=R[k],d=Math.hypot(p.x-B[0]*CELL,p.z-B[1]*CELL);if(d<11){k++;bd=1e9;if(k<R.length)call();else{tell('zhizou');setDest(D[0],D[1]-6)}}else{bd=Math.min(bd,d);if(d>bd+24){mission.soup=Math.max(0,mission.soup-6);miss++;bubble(c,['Not that way!','不对！'],3);bd=1e9;plan()}}}
  else if(Math.hypot(p.x-D[0],p.z-D[1])>62){bd=1e9;setDest(null);plan()}
  return false});setDest(null)}
let lastOpts=null;{const c0=choose;choose=async(w,t,o,q)=>{lastOpts=o;return c0(w,t,o,q)}}

async function careful(k,t,s,lab){const[x,z]=PLACE[k];mission.soup=100;$('meter').hidden=false;$('mL').textContent=plain(lab);$('mB').style.width='100%';goal(t,s);setDest(x,z);
 try{await until(()=>{const c=P.car,p=pos();if(c?.hitNow>4){mission.soup=Math.max(0,mission.soup-Math.min(20,c.hitNow*2));bubble(c,pickOf([['Tinkle.','叮。'],['That was a wing.','刚才那是一片翅膀。'],['Gently!','轻点！']]),2.5);$('mB').style.width=mission.soup+'%';c.hitNow=0}return c&&Math.hypot(p.x-x,p.z-z)<8&&stopped()})}finally{$('meter').hidden=true;setDest(null)}}
// ---------- choosing, starting, ending ----------
const CAT={visa:[['The O-1 visa','O-1 签证'],'#8fe3d4'],day:[['Today, 31 December','今天，12月31日'],'#ef4b33'],music:[['Music','音乐'],'#ff9a3c'],school:[['School','学校'],'#ffd84a'],love:[['{her}','{her}'],'#ff8fb0'],mine:[['Stories you wrote','你编的剧情'],'#ff6fa8'],family:[['Family and friends','家人朋友'],'#b9a2ff'],odd:[['Odd jobs','零活'],'#8fb4ff'],zh:[['Chinese, optional','中文（选做）'],'#7ccf6b']};
const TK=id=>TASKS.find(t=>t.id==id),mine=t=>(t.who||['tam']).includes(S.who),open_=t=>mine(t)&&(t.ep==null||t.ep==S.ep)&&(!t.duo||S.ep>=t.duo.after&&!S.done[t.id])&&(t.rep||!S.done[t.id])&&(t.need||[]).every(k=>S.done[k]),avail=()=>TASKS.filter(open_);
async function runTask(id){
 const m=TK(id);mission={id,i:TASKS.indexOf(m)};mate=null;setDest(null);marks();if(m.sky)sky(m.sky);noStars();goal(m.n,['','']);
 let ok_=0;try{const pay=await m.run();mission.clean?.();S.done[id]=(S.done[id]||0)+1;if(S.track==id&&!open_(m))S.track=null;if(pay)cashIn(pay);save();if(id!='home')big(m.ep!=null?[`End of episode ${m.ep+1}`,`第 ${m.ep+1} 集 完`]:['Done','完成'],m.n);ok_=1;chime([60,64,67,71,74])}
 catch(e){mission.clean?.();if(e!='quit'){if(e!='fail'&&e!='bye')console.error(e);big(['To be continued','未完待续'],['It can wait. Pick it up whenever you like.','不着急，想看的时候再来。'],1);chime([64,63,62,61])}}
 finally{$('meter').hidden=true;mission=null;waits=[];goals=[];if(NPC.mom&&(!S.done.mom||S.who!='tam'))hide('mom');nameTags();if(id=='nye4'){for(const k of['her','pal','bro','finn'])sendHome(k)}else if(together()){place('her',P.x+1.5,P.z+1,0);place('pal',P.x-1.5,P.z+1,0)}idle();if(ok_&&m.ep!=null&&m.ep==S.ep-1)setTimeout(afterEp,2600)}}
const quitTask=()=>{const w=waits;waits=[];w.forEach(x=>x.no('quit'))};
function idle(){setDest(null);const e=EPS[S.ep];if(e)goal([`Next: episode ${S.ep+1}`,`下一集：第 ${S.ep+1} 集`],e.n);else goal(['Season one is over','第一季完'],['Wander, replay, or write season two','随便逛逛、重看，或者自己写第二季']);labels();marks()}
const track=id=>{S.track=id;save();if(!mission)idle()};
// what this doorstep offers
const doorAt=()=>{if(mission)return null;const p=pos(),r=P.car?6.5:2.8;let b=null,bd=r;for(const k of new Set([...avail().map(t=>t.at),'home'])){const d=Math.hypot(PLACE[k][0]-p.x,PLACE[k][1]-p.z);if(d<bd){bd=d;b=k}}return b};
const doorName=k=>{const a=avail().filter(t=>t.at==k),d=a.find(t=>t.cat=='day');return d?d.n:k!='home'&&a.length==1?a[0].n:PLACE[k][2]};
const SHIRTS=['#1b1a20','#ef4b33','#ffd84a','#7a3f73','#f3ead8','#3f7f86'];
async function door(k){
 let go=null;await scene_(async()=>{for(;;){const a=avail().filter(t=>t.at==k).sort((p,q)=>(q.cat=='day')-(p.cat=='day')),dn=dayI()<0,o=a.map(t=>[[`${t.n[0]}. ${t.d[0]}`,`${t.n[1]}：${t.d[1]}`],0]);
  if(k=='home')o.push(...(dn?[[['Sleep till morning','睡到早上'],0],[['Laze about till evening','赖到傍晚'],0]]:[]),[['Sit on the bed and play','坐在床上玩音乐'],0],...(S.who=='tam'?[[['Change shirt','换件上衣'],0]]:[]));
  const i=await choose(null,PLACE[k][2],o,{leave:1});if(i<a.length){go=a[i].id;break}const j=i-a.length+(dn?0:2);
  if(j<2){S.clock=j?18*60:8*60;sky(phase());toast(j?['The light goes orange.','天色变橙了。']:['Morning. Nothing you have to do.','早上了。没有非做不可的事。']);break}if(j==2){go='jam';break}S.shirt=(S.shirt+1)%SHIRTS.length;dress()}}).catch(e=>{if(e!='bye')throw e});save();
 if(go=='jam')jam({});else if(go){if(P.car)getOut();runTask(go)}}
function dress(){LOOK.me.top=SHIRTS[S.shirt]||SHIRTS[0];if(P.g)scene.remove(P.g);P.g=person3(lookOf(S.who));scene.add(P.g)}
// ---------- walking about with a fairy ----------
let mate=null,mateT=0,beenTo={};
const SAID={'Brooklyn':[['{bro} is practising. I can feel it in the pavement.','{bro}在练琴，我脚底都感觉到了。'],['{pal} says the furnace is lonely. Shall we visit?','{pal}说炉子有点孤单，去看看？'],['Hold my hand? I drift when I’m happy.','牵着我好吗？我一高兴就会飘走。']],'Prospect Park':[['I learned to land here. Badly. The swans remember.','我在这儿学的降落，降得很烂。天鹅还记得。'],['Lie down a minute? The trees are in 5/4 today.','躺一会儿？今天的树是五四拍。']],'South Williamsburg':[['Smell that? Mrs Feldman’s rye. Fly slower here, everyone does.','闻到了吗？Feldman 太太的黑麦面包。到这儿大家都飞慢一点。'],['Mendy’s clarinet laughs and cries in the same breath. Teach me that.','Mendy 的单簧管一口气里又哭又笑，我也想学。']],'The Village':[['The New School kids practise on the fire escapes. I give them notes. Actual notes.','New School 的学生在消防梯上练琴。我会给他们送音符，真的音符。']],'The bridge':[['From above, the cables look like staff lines. You’re a very small note.','从上面看，钢缆像五线谱。你是个很小的音符。'],['Moss leaves the light on for me up there.','Moss 在上面给我留了灯。']],'Chinatown':[['The lanterns ask me how you’re doing. I say: he ate today.','灯笼问我你好不好。我说：他今天吃饭了。'],['That lantern used to be a moon. Long story.','那盏灯笼以前是月亮，说来话长。']],'Midtown':[['Tall buildings are just slow notes.','高楼就是很慢的音。'],['I once got a parking ticket on that roof.','我在那个楼顶吃过一张停车罚单。']],'The park':[['Play something. The trees lean when you do, have you seen?','弹点什么吧。你一弹树就往这边歪，你发现没有？'],['Leave a crumb for the B flat pigeon. She’s shy.','给降 B 鸽子留点面包屑，她怕生。']]};
function fly(k,dt,sd=1){const n=NPC[k],p=pos();if(P.car){n.g.visible=true;const s=Math.sin(P.car.h),c=Math.cos(P.car.h);n.x+=(p.x+c*2.8*sd-s*1.2-n.x)*Math.min(1,dt*8);n.z+=(p.z-s*2.8*sd-c*1.2-n.z)*Math.min(1,dt*8);n.y+=((p.y||0)+(k=='her'?1.9:.6)+Math.sin(T*2+sd)*.25-n.y)*dt*3;n.h=P.car.h;n.sp=k=='pal'?0:6}else{follow(k);n.y+=((k=='her'?.28:.1)+P.y-n.y)*dt*3}}
// after dinner everyone comes along: she flies, the friend rides behind you
const GO=[['My duck can’t keep up with a turtle. Write that down.','我的鸭子追不上一只乌龟。这话你记下来。'],['Has he always been this fast?','它一直都这么快吗？'],['Smile, I’m filming the front.','笑一个，我在拍前面呢。'],['I left the furnace on low. It’s fine. It’s fine.','炉子我开了小火。没事的。没事的。']];
function dayTick(dt){if(!together())return;if(mate)mate=null;fly('her',dt);fly('pal',dt,-1);mateT-=dt;if(mateT<0&&!busy){mateT=11;Math.random()<.5?bubble(NPC.pal,pickOf(GO),4):bubble(NPC.her,pickOf(SAID[district()[0]]),4.5)}}
function mateTick(dt){if(!mate||mission)return;const n=NPC[mate];if(mate=='her'||mate=='pal')fly(mate,dt);else walkMate(n,dt);
 mateT-=dt;if(mateT<0&&!busy){mateT=16;const d=district()[0];bubble(n,pickOf(mate=='her'&&S.who=='tam'?SAID[d]:MATE[mate]),5);if(!beenTo[d]){beenTo[d]=1;love(2)}}}
// ---------- chatting with anyone ----------
const SHOP=[['pad','Thumb lesson','拇指拨弦课',40],['reed','Gypsy acoustic guitar','吉普赛原声琴',60]];
async function chat(id){const n=NPC[id],d=talkOf(id);n.h=Math.atan2(P.x-n.x,P.z-n.z);
 await scene_(async()=>{let g=d.g;for(;;){const o=d.t.map(t=>[t[0],0]),x=[];if(CASTS.includes(id))x.push([['Say something of your own…','自己打字说……'],()=>typeTo(id)]);
   if(CASTS.includes(id)&&!together())x.push([mate==id?['Shall we call it a day?','今天就到这儿？']:['Come out with me?','跟我出去走走？'],()=>{const o_=mate;mate=mate==id?null:id;mateT=3;beenTo={};if(o_)sendHome(o_);toast(mate?[`{${id}} comes along.`,`{${id}}跟你一起走。`]:['See you later, then.','那回头见。']);return 1}]);
   if(id=='juno'&&S.who=='tam')for(const[k,e,z,c]of SHOP)if(!S.tones.includes(k))x.push([[`Borrow: ${e}`,`借来试试：${z}`],()=>{S.tones.push(k);S.tone=k;save();toast(['Yours. Press G to play it.','归你了，按 G 弹弹看。'])}]);
   if(FAVOR[id]&&!S.done['f_'+id]&&S.ep>1)x.push([['Would you write me a letter for my visa?','能帮我写封签证推荐信吗？'],async()=>{await say(id,FAVOR[id],{leave:1});S.done['f_'+id]=1;fx('p+5 j+2')}]);
   if(id=='lin'&&Object.keys(S.words).length>=4)x.push([['Test me on five Chinese words','考我五个中文词'],()=>{setTimeout(review);return 1}]);
   const i=await choose(id,g,[...o,...x.map(q=>[q[0],0]),[['See you around.','回头见。'],0]],{leave:1});
   if(i==o.length+x.length)break;if(i>=o.length){if(await x[i-o.length][1]())break;g=['Anything else?','还想聊什么？'];continue}for(const l of d.t[i].slice(1))await say(id,l,{leave:1});g=['Anything else?','还想聊什么？']}}).catch(e=>{if(e!='bye')throw e});if(mate!=id)n.h=n.home[2]}
async function pedChat(p){if(S.who!='tam'&&p.st==STREET.length-1)p.st=0;const s=STREET[p.st];p.wait=99;p.h=Math.atan2(P.x-p.x,P.z-p.z);await scene_(async()=>{const o={look:p.look,leave:1};const i=await choose(s[0],s[1],[[s[2],0],[['Have a good one.','祝你愉快。'],0]],o);if(!i)await say(s[0],s[3],o)}).catch(e=>{if(e!='bye')throw e});p.wait=1;p.st=Math.random()*STREET.length|0}
