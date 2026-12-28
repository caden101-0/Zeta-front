// career mode: its own saves, a Marine with no story, and Story left exactly as it was: node career.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/sw_'+n+'.jpg',type:'jpeg',quality:85});
const st=()=>ev(()=>JSON.stringify({game:GAME,slot:SLOT.n,cr:camp.cr,story:camp.st&&camp.st.on,life:camp.life,rank:rankIx(),men:((camp.sqm||[])[0]||{m:[]}).m.filter(Boolean).length,gun:camp.load&&camp.load.p,fight:!!camp.site,map:R3.on,gal:gal.on,hill:!!(camp.site&&camp.site.sm),planet:camp.planet}));
await ev(()=>localStorage.clear());await p.click('[data-game=career]');await W(400);await p.click('#mmNew');await W(5000);
const ok=(n,v)=>console.log(v?'ok ':'BAD',n);
await ev(()=>{camp.cr=9000;SPEC.earn(99999);SPEC.earn(99999);sxTab='skills';sxRkSel=2;skShow()});await W(500);
ok('ODST layer shut before the drop', await ev(()=>SPEC.earn(500)===''&&!LIFE.open()===false&&LIFE.open().id==='cdrop'));
await ev(()=>{LIFE.earn(1);LIFE.pend=null;sxRkSel=2;skDraw()});await W(500);
ok('ODST layer earns after the drop', await ev(()=>SPEC.earn(99999).includes('MAXED')&&SPEC.best()===3));
await ev(()=>{sxRkSel=2;skDraw()});await W(500);await p.click('[data-perk=t_drop]');await W(300);await p.click('[data-perk=t_link]');await W(300);
ok('ODST perks work', await ev(()=>camp.spec.c.tac.pick[0]==='t_drop'&&pk('rel')>=0.1&&pk('sqrng')>=0.15));await shot('odstlayer');
ok('trial open', await ev(()=>LIFE.open().id==='cspar'&&!!document.querySelector('[data-cdrop]')));
ok('Spartan layer shut before the trial', await ev(()=>SPEC.earn(500)===''));
await p.click('[data-cdrop]');await W(7000);ok('trial starts', await ev(()=>camp.site&&camp.site.sm==='cspar'&&started));
await ev(()=>{if(cine)cineEnd();if(deploy)deployEnd();if(intro)introEnd()});await W(2500);await shot('trial');
const seen=[];for(let i=0;i<30;i++){const r=await ev(()=>{const R=STORY.SM.R;if(!R||!R.P[R.ph])return null;const q=R.P[R.ph];if(q.on&&!q._d){}const o=q.o;if(q.k!=='wait'){q.k='wait';q.s=0.5}return o});if(r===null)break;if(!seen.includes(r))seen.push(r);await W(1500)}
console.log('phases',JSON.stringify(seen));await ev(()=>{const R=STORY.SM.R;if(R)R.t+=20});for(let i=0;i<20;i++){if(await ev(()=>over))break;await W(1500)}
await W(1500);await ev(()=>{if(cine)cineEnd()});await W(3000);console.log('end', await ev(()=>JSON.stringify({over,btn:$('toMap')&&$('toMap').textContent,ov:$('ov')&&$('ov').innerText.replace(/\s+/g,' ').slice(0,300),life:LIFE.now(),st:camp.site&&camp.site.sm})));await shot('result');await ev(()=>$('toMap')&&$('toMap').click());await W(3000);await shot('scene');ok('Spartan after winning', await ev(()=>LIFE.now()===3&&stageIx()===4&&sxRk()===100));
await ev(()=>{document.querySelectorAll('body>div').forEach(d=>{if(d.style.zIndex==='9500')d.remove()});LIFE.busy=0;LIFE.pend=null;camp.cr=9000;SPEC.earn(100);sxTab='skills';sxRkSel=4;skShow();});await W(300);
await ev(()=>{SPEC.earn(99999);skDraw()});await W(500);await p.click('[data-perk=t_calm]');await W(300);await shot('spartanlayer');
ok('Spartan layer maxed and perk works', await ev(()=>SPEC.best()===4&&camp.spec.c.tac.pick[0]==='t_calm'&&pk('spr')>=0.15));
for(const k of ['sni','hvy','brc']){await ev(k=>{const b=document.querySelector('[data-spec='+k+']');b.click()},k);await W(300);ok(k+' layers draw', await ev(()=>[0,1,2,4].every(n=>{sxRkSel=n;skDraw();return document.querySelectorAll('[data-perk]').length===6})))}
console.log('errs',JSON.stringify(errs));await b.close()})();
