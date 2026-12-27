// saves: the two slots' old stores are kept apart, backup and restore bring everything back, a failed save is shown: node backup.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t);
const st=()=>ev(()=>JSON.stringify({slot:SLOT.n,cr:camp.cr,old1:(JSON.parse(localStorage.getItem('zetaFront.save.v1')||'{}')).credits,old2:(JSON.parse(localStorage.getItem('zetaFront.save.v1.2')||'{}')).credits,mem:save.credits}));
// a player from before this change: two campaigns sharing one old store
await ev(()=>{localStorage.clear();camp=campNew();camp.cr=111;camp.done=1;localStorage.setItem('zeta.camp',JSON.stringify(camp));camp.cr=222;localStorage.setItem('zeta.camp.2',JSON.stringify(camp));localStorage.setItem('zetaFront.save.v1',JSON.stringify({credits:500,xp:9}))});
await p.reload();await W(2000);console.log('split   ',await st());
await ev(()=>{save.credits=600;writeSave();slotUse(2)});console.log('slot 2  ',await st());
await ev(()=>{save.credits=700;writeSave();slotUse(1)});console.log('slot 1  ',await st());
await p.click('#mmBk');await W(400);const code=await ev(()=>$('bkOut').value);console.log('backup length',code.length);await p.screenshot({path:'/tmp/arm/backup.jpg',type:'jpeg',quality:88});
await p.click('#bkCopy');await W(300);console.log('copy    ',await ev(()=>$('bkMsg').textContent));
await ev(()=>{localStorage.clear();camp=campNew();save.credits=0});
for(const bad of ['hello','{"game":"other"}',code.slice(0,200)]){await p.fill('#bkIn',bad);await p.click('#bkGo');await p.click('#bkGo');await W(200);console.log('bad     ',await ev(()=>$('bkMsg').textContent))}
await p.fill('#bkIn',code);await p.click('#bkGo');await p.click('#bkGo');await W(500);console.log('restored',await st(),await ev(()=>$('bkMsg').textContent));
await p.click('#bkBack');await p.click('#mmNew');await W(300);await p.click('#mmNew');await W(3000);console.log('new game',await st());
await ev(()=>{const s=Storage.prototype.setItem;window._s=s;Storage.prototype.setItem=()=>{throw new Error('full')};campSave()});console.log('warned  ',await ev(()=>($('savefail')||{}).style.display),);await p.screenshot({path:'/tmp/arm/savefail.jpg',type:'jpeg',quality:80});
await ev(()=>{Storage.prototype.setItem=window._s;campSave()});console.log('cleared ',await ev(()=>$('savefail').style.display));
console.log('errs',JSON.stringify(errs));await b.close()})();
