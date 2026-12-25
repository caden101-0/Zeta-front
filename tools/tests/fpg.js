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
await ev(()=>{SY.arrive=()=>{}});await start();await W(2500);
const info=()=>ev(()=>JSON.stringify({rw:rw&&[rw.u,rw.c,rw.pend.U,rw.pend.C],U:rwAlive('U'),C:rwAlive('C'),over,t:simT|0,nu:$('nu').textContent,nc:$('nc').textContent}));
console.log('start',await info());
// play the battle by killing Covenant steadily
await p.getByRole('button',{name:/Skip/}).click();await W(1200);await p.getByText('BEGIN',{exact:true}).click();await W(4000);
await ev(()=>{paused=true;if(!VW.man)setView('fp');for(const id of ['kask','camp'])if($(id))$(id).style.display='none';const s=cmdrSoldier();s.x=-30;s.z=4;VW.hd=Math.PI/2;VW.fpPit=0.02;
 window.run=(n)=>{for(let i=0;i<n;i++){viewStep(.016);aimTick(.016);updateCam();fpTick(.016)}}});
for(const w of guns){
 for(const m of [0,1]){await ev(([w,m])=>{const s=cmdrSoldier();s.wpn=w;s.reloadT=0;VW.aimT=!!m;run(90)},[w,m]);await W(1100);await p.screenshot({path:`/tmp/arm/fpg_${tag}_${w}_${m}.jpg`,type:'jpeg',quality:80})}
}
console.log('errs',JSON.stringify(errs));await b.close()})();
