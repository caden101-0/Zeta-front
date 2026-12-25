// first-person controller feel, measured with a pretend pad: how fast looking and walking start and stop, stick shape, run, slide, vault, aim assist
// node feel.js [folder with another copy of the game to compare]
const DIR=process.argv[2]||'/tmp/prev';const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file://'+DIR+'/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
await ev(()=>{const s=reachState();let x=s.areas.find(y=>y.id==='flats');x.own='C';reachBattle(x.id)});await W(7000);
console.log(await ev(()=>{const out=[];try{started=true;paused=false;cine=null;if(deploy)deployEnd();intro=null;window.requestAnimationFrame=()=>0;const c0=cmdrSoldier();rw&&(rw.gv=[],rw.c=0,rw.u=0);
for(const r of regs)for(const s of r.alive.slice())if(r!==c0.reg&&!r.def.struct&&r.side==='U'){s.hp=0;kill(s)}const foe=regs.find(r=>r.side==='C'&&!r.def.veh&&!r.def.struct&&r.alive.length);for(const r of regs)if(r!==c0.reg&&r!==foe&&!r.def.struct){for(const s of r.alive.slice()){s.hp=0;kill(s)}r.gone=true}
let PAD=null;navigator.getGamepads=()=>PAD?[PAD]:[];const pad=o=>{o=o||{};PAD={connected:true,axes:o.ax||[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:(o.b||[]).includes(i),value:(o.b||[]).includes(i)?1:0}))}};pad();
adm.on=true;adm.god=true;adm.frz=true;setView('fp');let DT=1/60;
const fr=(n,f)=>{for(let i=0;i<n;i++){over=false;VW.cdt=DT;pollPad(DT);step(DT);over=false;if(window.EN&&EN.on){const e=EN.e;e.reg.gone=false;e.reg.routing=false;e.reg.spotU=true;e.hp=1e5;e.dead=false;if(!army.C.includes(e))army.C.push(e)}viewStep(DT);aimTick(DT);updateCam();fpTick(DT);if(f&&f(i)===false)return i}return n};
const E=foe&&foe.alive[0];if(foe)for(const s of foe.alive.slice(1)){s.hp=0;kill(s)}if(E){E.x=-60;E.z=-60;E.def=Object.create(E.def);E.def.spd=0}
fr(60);
// an open spot
let OX=0,OZ=0;{let bs=1e9;for(let x=-110;x<70;x+=5)for(let z=-90;z<90;z+=5){let n=0;for(const o of OBS)if(Math.abs(o.x-x)<14&&Math.abs(o.z-z)<22)n++;if(n<bs){bs=n;OX=x;OZ=z}}out.push('open spot '+OX+','+OZ+' things near '+bs)}
const put=(x,z,h)=>{pad();const s=c0;s.x=x;s.z=z;s.px=x;s.pz=z;VW.hd=h||0;VW.fpPit=0;VW.st=0;VW.sprT=false;VW.lx=VW.ly=0;s.vx=s.vz=0;s.reg.stam=s.reg.stamMax;s.reg.stamLock=false;fr(40);s.x=x;s.z=z;s.px=x;s.pz=z;VW.hd=h||0;VW.fpPit=0};
const deg=r=>(r*180/Math.PI);
for(const hz of [60,30]){DT=1/hz;put(OX,OZ);const T=[];out.push('--- '+hz+' frames a second');
 // look: push to 0.6, hold, release
 let h0=VW.hd,rate=[];pad({ax:[0,0,.6,0]});fr(hz,()=>{const d=Math.abs(VW.hd-h0);h0=VW.hd;rate.push(deg(d)*hz)});const top=rate[rate.length-1],up=rate.findIndex(r=>r>=top*.9)+1;const hr=VW.hd;pad();rate=[];h0=VW.hd;fr(hz,()=>{rate.push(deg(Math.abs(VW.hd-h0))*hz);h0=VW.hd});const dn=rate.findIndex(r=>r<top*.05);
 out.push('look at 60% stick: '+top.toFixed(0)+' deg/s, 90% of it after '+(up*1000/hz).toFixed(0)+' ms; let go: stops in '+((dn<0?999:dn)*1000/hz).toFixed(0)+' ms, drifts on '+deg(Math.abs(VW.hd-hr)).toFixed(2)+' deg');
 put(OX,OZ);h0=VW.hd;let acc=0;pad({ax:[0,0,1,0]});const n=fr(hz*4,()=>{acc+=Math.abs(VW.hd-h0);h0=VW.hd;return acc<Math.PI});out.push('full stick half turn: '+(n/hz).toFixed(2)+' s');
 put(OX,OZ);let s=c0;pad({ax:[0,-1,0,0]});const sp=()=>Math.hypot(s.vx,s.vz);let v=[];fr(hz,()=>{v.push(sp())});const vt=v[v.length-1],k=v.findIndex(q=>q>=vt*.9)+1;const x0=s.x,z0=s.z;pad();const st=fr(hz,()=>sp()>.15);out.push('walk '+vt.toFixed(2)+' m/s, 90% after '+(k*1000/hz).toFixed(0)+' ms; let go: still in '+(st*1000/hz).toFixed(0)+' ms after '+Math.hypot(s.x-x0,s.z-z0).toFixed(2)+' m')}
DT=1/60;
// stick shape
{const r=[];for(const [x,y] of [[.5,.5],[.7,.25],[.25,.7],[.12,.12],[.95,.06]]){put(OX,OZ);pad({ax:[0,0,x,y]});const a=[VW.hd,VW.fpPit];fr(6);const h=Math.abs(VW.hd-a[0])/2.9,q=Math.abs(VW.fpPit-a[1])/1.85;r.push(x+','+y+' pushed '+deg(Math.atan2(y,x)).toFixed(0)+' deg, looks '+(h+q<1e-6?'still':deg(Math.atan2(q,h)).toFixed(0)))}out.push('stick direction: '+r.join(' | '))}
{const r=[];for(const [x,y,n] of [[0,-1,'fwd'],[.71,-.71,'diagonal'],[1,0,'side'],[0,1,'back'],[0,-.5,'half']]){put(OX,OZ);pad({ax:[x,y,0,0]});fr(50);r.push(n+' '+Math.hypot(c0.vx,c0.vz).toFixed(2))}out.push('walk speed: '+r.join(', '))}
// run
{put(OX,OZ);pad({ax:[0,-1,0,0]});fr(20);pad({ax:[0,-1,0,0],b:[10]});fr(4);pad({ax:[0,-1,0,0]});fr(30);const a=Math.hypot(c0.vx,c0.vz),on=VW.spr;pad({ax:[0,-1,0,0],b:[7]});let ff=-1;const m0=c0.mag,sh0=c0.shots||0;fr(60,i=>{if(c0.mag<m0){ff=i;return false}});pad();fr(20);out.push('click run: '+(on?'still running after letting go':'stops when you let go')+', '+a.toFixed(2)+' m/s; fire while running: first shot after '+(ff<0?'?':(ff*1000/60).toFixed(0)+' ms')+', running after '+VW.spr);
 put(OX,OZ);pad({ax:[0,-1,0,0],b:[10]});fr(30);pad({ax:[0,-.3,0,0]});fr(30);out.push('ease off the stick: running '+VW.spr)}
// slide
{put(OX,OZ);pad({ax:[0,-1,0,0],b:[10]});fr(3);pad({ax:[0,-1,0,0]});fr(45);const v0=Math.hypot(c0.vx,c0.vz);pad({ax:[0,-1,0,0],b:[1]});const x=c0.x,z=c0.z;let pk=0,ey=9;fr(3,()=>{pk=Math.max(pk,Math.hypot(c0.vx,c0.vz))});pad({ax:[0,-1,0,0]});let t=0;fr(90,i=>{pk=Math.max(pk,Math.hypot(c0.vx,c0.vz));ey=Math.min(ey,VW.stH);if(VW.sl)t=i});out.push('crouch at a run ('+v0.toFixed(1)+' m/s): peak '+pk.toFixed(1)+' m/s, slid '+(t/60).toFixed(2)+' s, went '+Math.hypot(c0.x-x,c0.z-z).toFixed(1)+' m, eye '+ey.toFixed(2)+', stance after '+VW.st)}
// vault: low things to go over
{const lo=OBS.filter(o=>typeof vaultable==='function'&&vaultable(o)&&Math.abs(o.x)<100&&Math.abs(o.z)<80).slice(0,60);let ok=0,tr=0,auto=0,at=0,vn=0,av=0;const w=[];for(const o of lo){const a=Math.random()*6.28,d=o.r+1.0,x=o.x-Math.sin(a)*d,z=o.z-Math.cos(a)*d;if(OBS.some(q=>q!==o&&Math.hypot(q.x-x,q.z-z)<q.r+.6)||OBS.some(q=>q!==o&&Math.hypot(q.x-(o.x*2-x),q.z-(o.z*2-z))<q.r+.6))continue;if(tr<12){put(x,z,a);c0.x=x;c0.z=z;c0.px=x;c0.pz=z;const n0=window.VAULTN||0;pad({ax:[0,-1,0,0],b:[0]});fr(3);pad({ax:[0,-1,0,0]});tr++;fr(60);if((window.VAULTN||0)>n0)vn++;const al=(c0.x-o.x)*Math.sin(a)+(c0.z-o.z)*Math.cos(a);if(al>0)ok++;else w.push([o.r.toFixed(1),(o.h||0).toFixed(1)].join('/'))}
 if(at<12){const x2=o.x-Math.sin(a)*(d+5),z2=o.z-Math.cos(a)*(d+5);if(!OBS.some(q=>q!==o&&Math.hypot(q.x-x2,q.z-z2)<q.r+.8)){at++;put(x2,z2,a);const n1=window.VAULTN||0;pad({ax:[0,-1,0,0],b:[10]});fr(4);pad({ax:[0,-1,0,0]});fr(100);if((window.VAULTN||0)>n1)av++;const al=(c0.x-o.x)*Math.sin(a)+(c0.z-o.z)*Math.cos(a);if(al>0)auto++}}}
 out.push('A in front of low cover: over it '+ok+' of '+tr+' (missed '+w.join(' ')+'), climbed over '+vn+'; run into it: climbed over '+av+', past it '+auto+' of '+at)}
// aim assist
if(E){window.EN={e:E,on:true};const wall=()=>OBS.filter(o=>(o.h||0)-H(o.x,o.z)>2.6&&o.r>1&&o.solid&&!o.water).sort((a,b)=>Math.hypot(a.x-OX,a.z-OZ)-Math.hypot(b.x-OX,b.z-OZ))[0];
 const face=(d,off)=>{put(OX,OZ);E.x=OX;E.z=OZ+d;E.hp=1e5;E.dead=false;E.reg.spotU=true;fr(20);for(let i=0;i<30;i++){const R=aimRay(),dx=E.x-R.o.x,dz=E.z-R.o.z;VW.hd+=angDiff(Math.atan2(R.d.x,R.d.z),Math.atan2(dx,dz)+(off||0));const l=Math.hypot(dx,dz);VW.fpPit+=Math.atan2(H(E.x,E.z)+1.1-R.o.y,l)-Math.asin(R.d.y);fr(1)}};const err=()=>{const R=aimRay();return deg(angDiff(Math.atan2(R.d.x,R.d.z),Math.atan2(E.x-R.o.x,E.z-R.o.z)))};
 face(25);const sl=VW.slow;face(25,.045);const s2=VW.slow;face(25,.12);const s3=VW.slow;out.push('assist, enemy 25 m: look speed on him '+sl.toFixed(2)+', just off him '+s2.toFixed(2)+', well off '+s3.toFixed(2)+' (sees '+(E.asV)+')');
 face(25);const e0=err();pad({ax:[1,0,0,0]});fr(40);out.push('strafe 0.67 s with no aiming: off by '+Math.abs(err()-e0).toFixed(1)+' deg (without help '+deg(Math.atan2(Math.hypot(c0.x-OX,c0.z-OZ),25)).toFixed(1)+')');
 face(25);pad();const h1=VW.hd;for(let i=0;i<60;i++){E.x+=3/60;fr(1)}out.push('hands off, he walks 3 m: view moved '+deg(Math.abs(VW.hd-h1)).toFixed(2)+' deg');
 const o=wall();if(o){const d=o.r+2;put(o.x,o.z-d);c0.x=o.x;c0.z=o.z-d;E.x=o.x;E.z=o.z+o.r+3;fr(2);for(let i=0;i<30;i++){const R=aimRay();VW.hd+=angDiff(Math.atan2(R.d.x,R.d.z),Math.atan2(E.x-R.o.x,E.z-R.o.z));VW.fpPit=clamp(VW.fpPit+Math.atan2(H(E.x,E.z)+1.1-R.o.y,Math.hypot(E.x-R.o.x,E.z-R.o.z))-Math.asin(R.d.y),-.7,.7);fr(1)}out.push('enemy behind a '+o.h.toFixed(1)+' m thing: look speed '+VW.slow.toFixed(2)+' (1 = no pull through walls)')}}
}catch(e){out.push('ERR '+e.stack.slice(0,500))}return out.join('\n')}));
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,5)));await b.close()})();
