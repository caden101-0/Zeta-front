const tag=process.argv[2]||'a', guns=(process.argv[3]||'ar,pistol,shotgun,mg').split(',');
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
const start=()=>ev(()=>{camp=campNew();camp.intro=1;$('mmenu')&&($('mmenu').style.display='none');const s=reachState();s.areas.find(a=>a.id==='city').g=120;s.bands.forEach(b=>{b.to=null;b.rest=999;b.troops=0;b.down=999});s.areas.find(a=>a.id==='city').own='U';const bb=s.bands[3];bb.down=0;bb.at='city';bb.troops=200;bb.x=40;bb.z=85;reachState();showHub();reachBattle('city')});
await start();await W(2500);
const info=()=>ev(()=>JSON.stringify({rw:rw&&[rw.u,rw.c,rw.pend.U,rw.pend.C],U:rwAlive('U'),C:rwAlive('C'),over,t:simT|0,nu:$('nu').textContent,nc:$('nc').textContent}));
console.log('start',await info());
// play the battle by killing Covenant steadily
await p.getByRole('button',{name:/Skip/}).click();await W(1200);await p.getByText('BEGIN',{exact:true}).click();await W(4000);
await ev(()=>{paused=true;if(!VW.man)setView('fp');for(const id of ['kask','camp'])if($(id))$(id).style.display='none';const s=cmdrSoldier();s.x=-30;s.z=4;VW.hd=Math.PI/2;
 const keep=[regs.find(r=>r.side==='C'&&r.def.key==='grunt'),regs.find(r=>r.side==='C'&&r.def.key==='elite')];keep.forEach((r,i)=>r.alive.forEach((q,j)=>{q.x=i?-60:30+j;q.z=i?14:20+j*2}));for(const r of regs)if(r.side==='C'&&!keep.includes(r))for(const q of r.alive.slice()){q.hp=0;q.sh=0;kill(q)}
 rw.c=0;rw.pend.C=0;for(let i=0;i<4;i++)step(.016);rw.c=0;rw.pend.C=0;lastT=0;for(let i=0;i<30;i++){viewStep(.016);aimTick(.016);updateCam();fpTick(.016)}});
await W(1800);console.log(await ev(()=>JSON.stringify([over,started,!!raid,!!tut,rw&&[rw.c,rw.pend.C],base&&base.wavesDone,!!mis,regs.filter(r=>r.side==="C"&&!r.gone).map(r=>[r.def.key,r.alive.length,r.routing,!!r.struct])])));console.log(await ev(()=>JSON.stringify([lastL.length,lastL.n,[...$('lastE').children].map(e=>e.textContent+' '+e.style.left+' '+e.style.top)])));await p.screenshot({path:'/tmp/arm/le.jpg',type:'jpeg'});
console.log('errs',JSON.stringify(errs));await b.close()})();
