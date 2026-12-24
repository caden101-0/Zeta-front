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
await ev(()=>{window.PADB=Array.from({length:17},()=>({pressed:false,value:0}));window.PADA=[0,0,0,0];const g={connected:true,buttons:PADB,axes:PADA,id:'sim',mapping:'standard',index:0};navigator.getGamepads=()=>[g];window.press=i=>{PADB[i]={pressed:true,value:1}};window.rel=i=>{PADB[i]={pressed:false,value:0}}});

await ev(()=>{for(const id of ['kask','camp'])if($(id))$(id).style.display='none';if(!VW.man)setView('fp');paused=false});await W(3000);
await ev(()=>{paused=true;const s=cmdrSoldier();const A=mySquads()[0].alive;VW.hd=Math.PI/2;VW.fpPit=0;s.wpn='pistol';
 A.forEach((q,i)=>{q.x=s.x+5+(i%2)*1.6;q.z=s.z-3.4+i*1.6;q.ang=-1.9+i*.25;q.vx=q.vz=0});
 const G=regs.filter(r=>r.side==='C'&&r.def.key==='grunt')[0];if(G)G.alive.forEach((q,i)=>{q.x=s.x+9+(i%3)*1.2;q.z=s.z+1+i*1.3;q.ang=-1.57});
 for(let i=0;i<12;i++){for(const r of regs)for(const q of r.alive){if(q.rig&&q.rig.c&&Math.hypot(q.x-s.x,q.z-s.z)<20){q.g.position.set(q.x,H(q.x,q.z),q.z);q.g.rotation.y=q.ang;lodSoldier(q,true);animHuman(q,.05,i>5&&r.side==='C')}}viewStep(.05);aimTick(.05);updateCam();fpTick(.05)}});
await W(1500);await p.screenshot({path:'/tmp/arm/tr1.jpg',type:'jpeg',quality:92});
console.log(await ev(()=>{const r=renderer.info.render;return 'draws '+r.calls+' tris '+r.triangles}));
await ev(()=>{paused=false;for(let i=0;i<40;i++)step(.033)});await W(1500);
console.log('step ms',await ev(()=>{const T=[];for(let i=0;i<120;i++){const t=performance.now();step(.033);T.push(performance.now()-t)}T.sort((a,b)=>a-b);return T[60].toFixed(2)+' max '+T[119].toFixed(1)}));
await ev(()=>{setView('table');paused=true});await W(2500);await p.screenshot({path:'/tmp/arm/tr2.jpg',type:'jpeg',quality:92});
await ev(()=>{pmOpen('battle');LK.sl='h';pm.tab='armory';pmDraw()});await W(2500);await p.screenshot({path:'/tmp/arm/tr3.jpg',type:'jpeg',quality:92});
console.log('errs',JSON.stringify(errs));await b.close()})();
