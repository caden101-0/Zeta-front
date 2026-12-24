const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
const fs=require('fs');await ev(()=>{window._raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0});
await ev(()=>{const s=reachState();const a=s.areas.find(y=>y.id==='sword');a.own='U';a.g=120;for(const b of s.bands)if(b.f==='C'&&!b.ex){b.down=0;b.at='sword';b.to=null;b.x=RAB.sword.x;b.z=RAB.sword.z;b.troops=40;break}reachBattle('sword');});await W(6000);

const run=(id,seed)=>ev(([id,seed])=>{try{let _s=seed*7919+13;const R0=Math.random;Math.random=()=>{_s=(_s*1103515245+12345)&0x7fffffff;return _s/0x7fffffff};
loadMap(id);initBattle();started=true;paused=false;cine=null;if(deploy)deployEnd();intro=null;const T=[];let st=0,tot=0,vt=0,dv=0,pk=0,cv=0,jobs={},v0=window.VAULTN||0;
for(let i=0;i<2700&&!over;i++){const t=performance.now();step(1/30);T.push(performance.now()-t);const c=cmdrSoldier();if(c)c.hp=c.def.hp;
 if(i%10===0)for(const r of regs){if(r.gone||r.struct||r.def.veh||r.def.fly||r.cmdr)continue;if(i%60===0&&r.side==='C')jobs[(r.job&&r.job.k)||'-']=(jobs[(r.job&&r.job.k)||'-']||0)+1;for(const s of r.alive){if(s.seat||s.rf)continue;tot++;if(s.cov)cv++;if(s.cvp)pk++;if(s.diveT>0)dv++;if(Math.hypot(s.slotX-s.x,s.slotZ-s.z)>2.5&&Math.hypot(s.vx||0,s.vz||0)<0.3&&!(s.wait>0)&&!s.vt&&!(s.diveT>0||s.getUp>0||s.air))st++}}}
const d=regs.reduce((n,r)=>{n[r.side]+=r.deaths||0;return n},{U:0,C:0});T.sort((a,b)=>a-b);Math.random=R0;
return {U:d.U,C:d.C,over,t:simT|0,stuck:+(st/tot*100).toFixed(2),cov:+(cv/tot*100).toFixed(0),peek:+(pk/tot*100).toFixed(1),dive:dv,vault:(window.VAULTN||0)-v0,ms:+T[T.length>>1].toFixed(2),p95:+T[Math.floor(T.length*.95)].toFixed(1),jobs:JSON.stringify(jobs)}}catch(e){return {err:e.message+e.stack.split('\n').slice(1,3).join('|')}}},[id,seed]);
const S={U:0,C:0,stuck:0,cov:0,peek:0,vault:0,dive:0,ms:0,p95:0};let n=0;const V=process.argv[2]!=='q';
for(const m of ['gen_alexandria','gen_earth',['fort','grass'],['farm','autumn'],['village','snow'],['river','jungle'],['ridges','autumn'],['suburb','grass'],['oldtown','autumn'],['works','grass'],['canal','grass']])for(const sd of [1,2]){const id=Array.isArray(m)?await ev(([l,k])=>layId(l,k,91),m):m;const r=await run(id,sd);if(r.err){console.log(id,r.err);continue}n++;for(const k in S)S[k]+=r[k];if(V)console.log((''+id).slice(0,22).padEnd(22),'U',r.U,'C',r.C,'stuck',r.stuck,'cov',r.cov,'peek',r.peek,'vlt',r.vault,'dive',r.dive,'ms',r.ms,r.p95,r.jobs)}
for(const k in S)S[k]=+(S[k]/n).toFixed(2);console.log('AVG',JSON.stringify(S));console.log('errs',JSON.stringify([...new Set(errs)].slice(0,3)));await b.close()})();
