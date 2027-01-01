// Sound: every note is synthesised here. Starts on the first tap or key.
const Snd={ctx:null,vol:1,st:0};
const hz=m=>440*2**((m-69)/12);
function audio(){
 if(Snd.ctx){if(Snd.ctx.state=='suspended')Snd.ctx.resume();return Snd.ctx}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 const c=Snd.ctx=new AC(),out=Snd.out=c.createGain(),cp=c.createDynamicsCompressor();out.gain.value=S.mute?0:.6;out.connect(cp).connect(c.destination);
 Snd.fx=out; // dry on purpose
 const nb=Snd.noise=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 Snd.lead=new Str();Snd.solo=new Str();setInterval(radioTick,90);setInterval(bandTick,40);
 const e=c.createOscillator(),ef=c.createBiquadFilter();Snd.eng=c.createGain();Snd.engO=e;e.type='sawtooth';ef.type='lowpass';ef.frequency.value=260;Snd.eng.gain.value=0;e.connect(ef).connect(Snd.eng).connect(out);e.start();
 return c}
// ---------- the guitar: plucked-string model (Karplus-Strong), computed once per note. No pedals, no delay, no reverb ----------
// t: ring time, b: brightness of the pick, p: where the string is picked, lp: tone knob, body: wood resonance
const GTR={lead:{t:3.4,b:.34,p:.21,lp:2300,body:.5},pad:{t:2.9,b:.17,p:.27,lp:1500,body:.65},reed:{t:1.5,b:.75,p:.09,lp:4600,body:1},bell:{t:3.8,b:.42,p:.2,lp:2900,body:.4},bass:{t:1.9,b:.22,p:.2,lp:900,body:.7}};
const gCache=new Map();
function gBuf(k,m){const id=k+m;let u=gCache.get(id);if(u)return u;const c=Snd.ctx,sr=c.sampleRate,G=GTR[k],f=hz(m),n=sr*Math.min(3,G.t)|0,per=sr/f,N=Math.floor(per-.5),fr=per-.5-N,x=new Float32Array(n),L_=new Float32Array(N+1);
 // pick: short burst, softened by the thumb or plectrum, notched by the picking point
 let a=0,a2=0;const e=new Float32Array(N+1);for(let i=0;i<=N;i++){a+=(Math.random()*2-1-a)*G.b;a2+=(a-a2)*Math.min(1,G.b*1.6);e[i]=a2}
 const q=Math.max(1,Math.round(N*G.p));let mean=0;for(let i=0;i<=N;i++){L_[i]=e[i]-e[(i-q+N+1)%(N+1)];mean+=L_[i]/(N+1)}for(let i=0;i<=N;i++)L_[i]-=mean;
 const g=10**(-3/(f*G.t*(m<52?1.15:m>70?.7:1)));let w=0,pr=0;for(let i=0;i<n;i++){const r=w,s=L_[r],s1=L_[(r+1)%(N+1)],y=s+(s1-s)*(1-fr);x[i]=y;L_[r]=g*(.5*y+.5*pr);pr=y;w=(w+1)%(N+1)}
 // wood and tone knob
 const bq=(ty,f0,Q,gain)=>{const o=TAU*f0/sr,al=Math.sin(o)/2/Q,cs=Math.cos(o),A=10**(gain/40);let b0,b1,b2,a0,a1,a2;if(ty){b0=1+al*A;b1=-2*cs;b2=1-al*A;a0=1+al/A;a1=-2*cs;a2=1-al/A}else{b0=(1-cs)/2;b1=1-cs;b2=b0;a0=1+al;a1=-2*cs;a2=1-al}let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<n;i++){const v=x[i],y=(b0*v+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;x[i]=y}};
 bq(1,k=='bass'?90:190,1.1,7*G.body);bq(1,420,1.4,4*G.body);bq(0,G.lp,.75);
 let mx=1e-6;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(x[i]));for(let i=0;i<n;i++)x[i]*=Math.min(1,i/(sr*.0015))*Math.min(1,(n-i)/(sr*.25))/mx;
 u=c.createBuffer(1,n,sr);u.copyToChannel(x,0);gCache.set(id,u);return u}
// one string: pick it, hammer on, slide, let it go
class Str{constructor(k='lead'){this.k=k;this.cur=[];this.till=0}
 on(m,at,leg,vol=.34){const ms=Array.isArray(m)?m:[m],t=Math.max(at,Snd.ctx.currentTime);if(leg&&this.k=='bell'&&this.cur.length==1&&ms.length==1&&t-this.cur[0].t0<1){const u=this.cur[0];u.s.playbackRate.setTargetAtTime(2**((ms[0]-u.m)/12),t,.028);this.till=1e9;return}
  this.choke(t,leg?.012:.02);this.cur=ms.map(m=>{const c=Snd.ctx,s=c.createBufferSource(),g=c.createGain(),v=vol*(leg?.8:1)*(ms.length>1?.7:1);s.buffer=gBuf(this.k,Math.round(m));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(leg?.011:.002));s.connect(g).connect(Snd.out);s.start(t,leg?.014:0);return{s,g,m,t0:t}});this.till=1e9}
 choke(t,r=.02){for(const{s,g}of this.cur){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,r);s.stop(t+r*9)}this.cur=[]}
 off(at){for(const{s,g}of this.cur){g.gain.setTargetAtTime(0,Math.max(at,Snd.ctx.currentTime),.06);s.stop(Math.max(at,Snd.ctx.currentTime)+.7)}this.till=at}
 end(){this.off(Snd.ctx.currentTime);this.cur=[]}}
function blow(v,m,t,dur,vol=.3){const leg=t<=v.till+.03&&v.cur.length>0;v.on(m,t,leg,vol);v.off(t+dur)}
const lead=(m,dur=.3)=>{const c=audio();if(c){Snd.lead.k=S.tone;blow(Snd.lead,m,c.currentTime,dur,.34)}};
function string1(k,m,t,vol,dec){const c=Snd.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=gBuf(k,Math.round(m));g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t+dec*.7,dec*.25+.02);s.connect(g).connect(Snd.out);s.start(t);s.stop(t+dec*2.2+.3)}
function pluck(m,t=0,vol=.2,type='triangle',dec=.35){const c=audio();if(!c)return;t=Math.max(t||0,c.currentTime);if(type=='triangle'||type=='sawtooth')return m<50?string1('bass',m,t,vol*1.5,Math.max(.4,dec)):string1('lead',m,t,vol*1.3,Math.max(.25,dec));
 const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+dec);g.connect(Snd.out);for(const[k,a]of type=='piano'?[[1,1],[2.001,.42],[3.004,.2],[4.01,.09],[5.02,.05]]:[[1,1]]){const o=c.createOscillator(),q=c.createGain();o.type=type=='piano'?'sine':type;o.frequency.value=hz(m)*k;q.gain.value=a;o.connect(q).connect(g);o.start(t);o.stop(t+dec+.05)}}
// a strummed chord, low string first
function pad(ms,t,dur,vol=.035){[...ms].sort((a,b)=>a-b).forEach((m,i)=>string1(S.tone=='bell'?'lead':S.tone,m,t+i*.016,vol*4.4,Math.min(2.2,dur*.8)))}
const recorder=(m,t,d)=>{pluck(m,t,.12,'sine',d);pluck(m+12.07,t,.03,'sine',d);hiss(t,.05,.02,3000,'bandpass')};
function hiss(t,dur,vol,fq=6000,type='highpass'){const c=audio();if(!c)return;t=t||c.currentTime;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=Snd.noise;s.loop=true;f.type=type;f.frequency.value=fq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(Snd.out);s.start(t,Math.random()*.8);s.stop(t+dur+.02)}
const bump=v=>{hiss(0,.25,Math.min(.5,v*.03),500,'lowpass');pluck(30,0,.3,'sine',.2)};
const chime=ms=>{const c=audio();if(c)ms.forEach((m,i)=>pluck(m,c.currentTime+i*.09,.18,'triangle',.7))};
const honk=()=>{pluck(65,0,.09,'sawtooth',.3);pluck(69,0,.09,'sawtooth',.3)};

// scale player for the lab: breath (one attack, everything slurred) or pick (attack on every note)
function playScale(s,root,mode){const c=audio();if(!c)return 0;const up=[];for(let o=0;o<2;o++)for(const x of s)up.push(root+x+12*o);up.push(root+24);
 const seq=[...up,...up.slice(0,-1).reverse()],t0=c.currentTime+.05;
 if(mode=='chord'){for(let i=0;i<Math.min(4,s.length);i++){const n=[0,2,4,6].map((k,j)=>{const q=k+i;return root+s[q%s.length]+12*Math.floor(q/s.length)+(j==1?12:0)});pad(n,t0+i*1.1,1.4,.06)}return 4400}
 const v=.15;Snd.lead.k=S.tone;Snd.lead.choke(c.currentTime);seq.forEach((m,i)=>mode=='pick'?blow(Snd.lead,m,t0+i*v,v*.7,.36):blow(Snd.lead,m,t0+i*v,i==seq.length-1?1.4:v*1.6,.32));return seq.length*v*1000}

// ---------- car radio ----------
const RADIO=[['Radio off','收音机关'],['91.3 Legato','91.3 连奏台'],['88.5 Recorder Room','88.5 竖笛教室'],['102.7 Shadow Theatre','102.7 皮影台'],['Your tapes','你的录音带']];
const CH=[[2,'ion'],[5,'lyda'],[10,'lyda'],[1,'dim'],[0,'aug'],[7,'alt'],[3,'mes3'],[8,'harm']];
const Rd={t:0,i:0,deg:7,left:0,rest:0};
function radioTick(){const c=Snd.ctx;if(!Snd.st||Snd.st==4||jamOn||S.mute||c.state!='running')return;const b=Snd.st==1?.113:Snd.st==2?.24:.2;if(Rd.t<c.currentTime)Rd.t=c.currentTime+.05;
 while(Rd.t<c.currentTime+.25){const t=Rd.t,i=Rd.i++;
  if(Snd.st==1){const bar=i>>5,[r,k]=CH[bar%CH.length],s=SCALES[k].s,n=s.length;
   if(i%32==0){const o=i/32*2%n|0;pad([0,2,4,6].map((q,j)=>48+r%12+s[(q+o)%n]+(j%2?12:0)),t,b*32)}
   if([0,7,12,20,27].includes(i%32))pluck(36+r%12+(i%32==20?s[Math.min(4,n-1)]:0),t,.22,'triangle',.3);
   if(i%4==0||i%16==6)hiss(t,.09,.035);if(i%16==8)hiss(t,.12,.07,1800,'bandpass');
   if(Rd.rest>0)Rd.rest--;else{if(Rd.left<=0)Rd.left=5+(Math.random()*9|0);Rd.deg+=[-2,-1,-1,1,1,2,3,-3][Math.random()*8|0];if(Rd.deg<2)Rd.deg+=4;if(Rd.deg>n*2)Rd.deg-=5;const d=Rd.deg,last=--Rd.left==0,m=60+r%12+s[(d%n+n)%n]+12*Math.floor(d/n);blow(Snd.solo,m,t,last?b*5:b*1.5,.26);if(last)Rd.rest=6+(Math.random()*8|0)}}
  else if(Snd.st==2){const M=[76,0,74,0,72,0,0,0,76,0,74,0,72,0,0,0,72,72,72,72,74,74,74,74,76,0,74,0,72,0,0,0],m=M[i%32];if(m)for(let k=0;k<4;k++)pluck(m+12+(Math.random()-.5)*.9+(Math.random()<.06?1:0),t+Math.random()*.06,.06,'sine',.26)}
  else{const s=[0,2,4,7,9];if(Math.random()<.62)pluck(62+s[Math.random()*5|0]+12*(Math.random()*2|0),t,.13,'triangle',.9);if(i%8==0)pluck(50+(i%16?7:0),t,.16,'triangle',1.2)}
  Rd.t+=b}}
function setRadio(n){Snd.st=n;tapeRadio(n==4);if(Snd.ctx)Snd.solo.choke(Snd.ctx.currentTime+.001)}

// ---------- Mandarin: human recordings in zh/, from Audio-CMN (Chen Wang, Yue Tan), CC BY-SA 4.0 ----------
const toneOf=p=>/[āēīōūǖ]/.test(p)?1:/[áéíóúǘ]/.test(p)?2:/[ǎěǐǒǔǚ]/.test(p)?3:/[àèìòùǜ]/.test(p)?4:0;
const CURVE={1:[9,9,9],2:[4,6,9],3:[3,0,5],4:[10,5,0],0:[4,3,3]};
// the same contours on a dry horn: no echo, no vibrato, so tone 1 stays dead level
function hum(ts){const c=audio();if(!c)return 0;hush();const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=1500;g.gain.value=0;o.connect(f).connect(g).connect(Snd.out);let t=c.currentTime+.06;const t0=t;
 for(const k of ts){const d=k?.5:.22,q=CURVE[k];o.frequency.setValueAtTime(hz(52+q[0]),t);if(k!=1){o.frequency.linearRampToValueAtTime(hz(52+q[1]),t+d*.5);o.frequency.linearRampToValueAtTime(hz(52+q[2]),t+d)}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.03);g.gain.setValueAtTime(.2,t+d-.04);g.gain.linearRampToValueAtTime(0,t+d);t+=d+.14}
 o.start(t0);o.stop(t);return(t-t0)*1000}
const clips={};let clip=null;const hush=()=>{if(clip){clip.pause();clip=null}};
function speak(k,slow){if(S.mute)return;hush();const a=clips[k]??=new Audio('zh/'+k+'.mp3');clip=a;a.currentTime=0;a.preservesPitch=true;a.playbackRate=slow?.65:1;a.play().catch(()=>{})}
