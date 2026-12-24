// the flight between planet and space: steps the clock by hand and takes stills of the climb and the landing. node lf.js [planet] [up|down|both]
const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const w=process.argv[2]||'reach',m=process.argv[3]||'both';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:900,height:640},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/403|ERR_/.test(m.text()))errs.push(m.text().slice(0,250))});
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1000);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t);await ev(()=>localStorage.clear());await p.reload();await W(1500);
await ev(w=>{const m=$('mmenu');if(m)m.style.display='none';camp=campNew();camp.intro=1;camp.xp=900;camp.t=80;if(w!=='reach')worldLand(w);reachShow();const s=reachState();s.pel=true;s.drive=false;R3.alt=0;s.hd=.7},w);await W(1500);
await ev(()=>{window.Q=[];window.CK=performance.now();window.requestAnimationFrame=f=>{Q.push(f);return Q.length};window.STEP=(n,h)=>{for(let i=0;i<n;i++){CK+=h||33.4;const q=Q;Q=[];for(const f of q)f(CK)}}});await W(300);
const shot=async n=>{await p.screenshot({path:'/tmp/arm/lf_'+n+'.jpg',type:'jpeg',quality:86})};const st=()=>ev(()=>({on:LFT.on,ph:LFT.ph,t:+(LFT.t||0).toFixed(2),planet:camp.planet,gal:gal.on,r3:R3.on,z:+gal.z.toFixed(2)}));
await ev(()=>STEP(6));console.log('button',await ev(()=>{rHud();return $('rclimb').style.display+'|'+$('rclimb').textContent}));
if(m==='skip');else if(m!=='down'){await ev(()=>$('rclimb').click());let i=0,l='';for(;i<40;i++){await ev(()=>STEP(8));const s=await st();await shot('up'+String(i).padStart(2,'0'));l=s.ph;if(!s.on)break}console.log('up done after',i,await st(),await ev(()=>gal.tip));await ev(()=>STEP(30));await shot('up_end')}
else{await ev(()=>{liftOff(camp.planet);reachHide();galShow();STEP(10)})}
if(m!=='up'&&m!=='skip'){await ev(w=>{galArrive(WNB[w])},w);await shot('card');console.log('card',await ev(()=>$('galcard').innerText.replace(/\n/g,' | ')));await ev(()=>$('wLand').click());await ev(()=>STEP(3));let i=0;for(;i<44;i++){await ev(()=>STEP(8));const s=await st();await shot('dn'+String(i).padStart(2,'0'));if(!s.on&&i>2)break}console.log('down done after',i,await st());await ev(()=>STEP(30));await shot('dn_end')}
// skipping in the middle must land you in the same place
await ev(()=>{const s=reachState();if(camp.planet){s.pel=true;s.drive=false;liftUp();STEP(40);lftEnd();STEP(5)}});console.log('skip up',await st());await ev(w=>{galArrive(WNB[w]);$('wLand').click();STEP(30);lftEnd();STEP(5)},w);console.log('skip down',await st());
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,6)));await b.close()})();
