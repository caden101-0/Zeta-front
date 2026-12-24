const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
for(const sel of ['elite','rebel']){await ev((sel)=>{camp.t=5;camp.roster=['marines','marines'];const s=reachState();s.kcool=1e9;s.kask=null;s.pel=false;const e=kList().find(c=>c.sp===sel);e.down=0;e.troops=14;e.foe=null;s.x=e.x=-40;s.z=e.z=-60;reachShow();kBattle(e.id)},sel);await W(7000);
console.log(await ev((sel)=>{if(cine)cineEnd&&cineEnd();if(deploy)deployEnd();for(let i=0;i<30;i++)step(1/30);const n=regs.filter(r=>r.side==='C'&&!r.gone).length;for(const r of regs)if(r.side==='C')for(const x of r.alive.slice()){x.hp=0;kill(x)}let i=0;for(;i<600&&!over;i++)step(1/30);return sel+' enemy regs '+n+' ended after kills: '+over+' at step '+i},sel));for(let q=0;q<14;q++){await W(2500);if(await ev(()=>{const e=$('toMap');return !!e&&e.offsetParent!==null}))break}console.log(await ev(()=>'end btn '+!!($('toMap')&&$('toMap').offsetParent)+' over '+over+' '+($('end')?$('end').textContent.slice(0,120):'')));console.log(await ev(()=>{const b=$('toMap');b&&b.click();return 'map '+R3.on+' ask '+JSON.stringify(reachState().kask)}));await W(500)}
console.log(await ev(()=>{const s=reachState();if($('kask')&&$('kask')._o&&s.kask)$('kask')._o[1][2]();s.kcool=1e9;for(let i=0;i<1500;i++)rStep(.05);reachShow();R3.zoom=1;let t0=performance.now(),a=[];const S=R3.S;for(let i=0;i<60;i++){R3.kt=i/30;const q=performance.now();kDraw(i/30+100,[]);a.push(performance.now()-q)}a.sort((x,y)=>x-y);return 'kDraw ms median '+a[30].toFixed(2)+' max '+a[59].toFixed(1)}));
console.log(await ev(()=>{const c=JSON.parse(JSON.stringify(camp));delete c.reach.caps;delete c.reach.brig;c.reach.pats.forEach(p=>delete p.held);localStorage.setItem('zeta.camp',JSON.stringify(c));return 'old save written'}));await p.reload();await W(2500);
console.log(await ev(()=>{reachShow();for(let i=0;i<400;i++)rStep(.05);return 'old save loads: caps '+kList().length+' day '+clockDay()+' pats '+pfList().length}));await W(1500);
console.log('errs',errs.slice(0,3));await b.close()})();
