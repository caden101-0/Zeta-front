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
await ev(()=>{camp.xp=0;for(let l=1;l<9;l++)camp.xp+=Math.min(1200,300+100*(l-1));camp.sk={tough:2};skShow()});await W(600);
ok('one tab, old tree gone', await ev(()=>document.querySelectorAll('#skills [data-tab]').length===1));
console.log(await ev(()=>JSON.stringify([document.querySelectorAll('[data-tal]').length,document.querySelectorAll('#skills').length,$('skills').style.display,$('skills').innerText.slice(0,200)])));await shot('talents');
const free=await ev(()=>skFree());await p.click('#skills [data-tal=aim]');await W(300);
ok('aim talents show', await ev(()=>document.querySelectorAll('#skills [data-node]').length===SK.find(t=>t.id==='mark').sk.length));
await p.click('#skills [data-node=sharp]');await W(200);ok('first press only asks', await ev(()=>skv('sharp')===0));await p.click('#skills [data-node=sharp]');await W(300);
ok('second press buys', await ev(f=>skv('sharp')===1&&skFree()===f-1,free));
await p.click('#skills [data-node=rapid]');await W(200);await p.click('#skills [data-node=rapid]');await W(200);ok('rank lock holds', await ev(()=>skv('rapid')===0));
for(const k of ['might','body','cmd']){await p.click('#skills [data-tal='+k+']');await W(200);ok(k+' talents show', await ev(()=>document.querySelectorAll('#skills [data-node]').length>5))}
await p.click('#skills [data-tal=body]');await W(200);ok('old purchases kept', await ev(()=>skv('tough')===2));
await p.click('#skills [data-tal=aim]');await W(300);await shot('talents');
await p.click('#skills [data-sk=rifle]');await W(200);ok('skill pane returns', await ev(()=>!!document.querySelector('#sxD .p4')));
await p.click('#skills [data-rk="0"]');await W(200);ok('rank pane returns', await ev(()=>!!document.querySelector('[data-spec]')));
await p.click('#skills [data-tal=aim]');await W(200);await p.click('#skReset');await W(200);await p.click('#skReset');await W(300);ok('reset returns points', await ev(()=>Object.keys(camp.sk).length===0));
console.log('errs',JSON.stringify(errs));await b.close()})();
