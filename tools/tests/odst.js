// career ranks by level and the ODST final upgrade: node odst.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/odst_'+n+'.jpg',type:'jpeg',quality:85});
const st=()=>ev(()=>JSON.stringify({game:GAME,slot:SLOT.n,cr:camp.cr,story:camp.st&&camp.st.on,life:camp.life,rank:rankIx(),men:((camp.sqm||[])[0]||{m:[]}).m.filter(Boolean).length,gun:camp.load&&camp.load.p,fight:!!camp.site,map:R3.on,gal:gal.on,hill:!!(camp.site&&camp.site.sm),planet:camp.planet}));
await ev(()=>localStorage.clear());await p.click('[data-game=career]');await W(400);await p.click('#mmNew');await W(5000);
const info=()=>ev(()=>JSON.stringify({l:campLvl(),rank:rankName(),ring:skRingNow(),life:LIFE.now(),req:LIFE.req().map(r=>r[1]+'/'+r[2]),open:!!LIFE.open()}));
console.log('start ',await info());
for(const L of [9,10,20,30,50,60]){console.log('L'+L, await ev(L=>{camp.xp=0;const need=l=>Math.min(1200,300+100*(l-1));for(let l=1;l<L;l++)camp.xp+=need(l);const o=campLvl()+' '+rankName()+' ring '+skRingNow();return o},L))}
await ev(()=>{camp.xp=0;for(let l=1;l<20;l++)camp.xp+=Math.min(1200,300+100*(l-1));sxTab='skills';sxTal='';sxRkSel=2;skShow()});await W(700);await shot('card_locked');console.log('locked',await info(),await ev(()=>!document.querySelector('[data-cdrop]')));
await ev(()=>{const ids=Object.keys(SKPOS);let n=0;while(n<10){const id=ids.find(i=>!skWhy(i));skBuy(id);n++}camp.spec={cur:'tac',rank:1,c:{tac:{xp:0,done:2,own:{},pick:{}}}};camp.rec={wins:8};skDraw()});await W(500);await shot('card_ready');console.log('ready ',await info(),await ev(()=>document.querySelector('[data-cdrop]').disabled));
await p.click('[data-cdrop]');await W(7000);console.log('drop  ',await st(),await ev(()=>JSON.stringify({sm:camp.site&&camp.site.sm,started,ours:regs.filter(r=>r.side==='U').map(r=>(r.name||r.def.name)+':'+r.soldiers.length),hud:$('smhud')&&$('smhud').innerText.replace(/\s+/g,' ').slice(0,120),radio:SY&&$('smrad')&&$('smrad').innerText})));await shot('drop');
// past the deploy screen, then through each step of the mission
await ev(()=>{if(cine)cineEnd();if(deploy)deployEnd();if(intro)introEnd()});await W(3000);await shot('drop');console.log('hud   ',await ev(()=>$('smhud').innerText.replace(/\s+/g,' ').slice(0,160)+' || '+($('smrad')||{}).innerText));
const seen=[];for(let i=0;i<30;i++){const r=await ev(()=>{const R=STORY.SM.R;if(!R||!R.P[R.ph])return null;const q=R.P[R.ph],o=q.o+' | '+(q.say||[]).map(s=>s[1]).join(',');q.k='wait';q.s=0.3;return o});if(r===null)break;if(!seen.includes(r))seen.push(r);await W(1500)}
console.log('phases',JSON.stringify(seen));console.log('radio ',await ev(()=>STORY.SM.R?JSON.stringify({win:STORY.SM.R.win,t:STORY.SM.R.t,q:STORY.SM.R.q.length,say:($('smrad')||{}).innerText}):'gone'));await ev(()=>{const R=STORY.SM.R;if(R){R.t+=20}});for(let i=0;i<20;i++){if(await ev(()=>over))break;await W(1500)}console.log('end   ',await ev(()=>STORY.SM.R?JSON.stringify({win:STORY.SM.R.win,t:STORY.SM.R.t,over,paused,cine:!!cine}):'gone over='+over));await ev(()=>{if(cine)cineEnd()});await W(4000);
console.log('after ',await info(),await ev(()=>JSON.stringify({over,msg:camp.msg,pend:!!LIFE.pend,sk:Object.keys(camp.sk||{}).length,free:skFree(),btn:$('toMap')&&$('toMap').textContent})));await shot('result');
await ev(()=>{const t=$('toMap');if(t)t.click()});await W(3000);await shot('scene');
await p.reload();await W(2500);await p.click('[data-game=career]');await W(300);await p.click('#mmNew, #mmCont').catch(()=>{});
console.log('saved ',await ev(()=>localStorage.getItem('zeta.career')&&JSON.parse(localStorage.getItem('zeta.career')).life));
console.log('errs',JSON.stringify(errs));await b.close()})();
