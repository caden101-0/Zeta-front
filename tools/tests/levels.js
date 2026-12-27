// levelling: node levels.js . The XP curve, an old save keeping its level and rank, gun upgrades at the bench and in your hands, the end of battle screen
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:900,height:620},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(2500);
const ev=(s,a)=>p.evaluate(s,a).catch(e=>'ERR '+e.message.slice(0,600)),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/lv_'+n+'.jpg',type:'jpeg',quality:86});
console.log('new',await ev(()=>{camp=campNew();const o=[];for(const x of [0,299,300,700,1200,3000,8000]){camp.xp=x;o.push(x+':L'+campLvl()+' '+CRANK[rankIx()][0])}return o.join(' | ')}));
console.log('old',await ev(()=>{camp=campNew();delete camp.lv2;camp.xp=3720;const a=campLvl()+' '+rankName()+' pts '+skTotal();camp.xp+=300;return a+' then +300 -> '+campLvl()+' need '+lvAt(camp).need}));
console.log('gun',await ev(async()=>{$('mmenu').style.display='none';camp=campNew();camp.intro=1;camp.cr=9000;camp.parts=25;const n0=gunNums('br',{})[0][1];const buy=[mkBuy('br')];const n1=gunNums('br',{})[0][1];buy.push(mkBuy('br'),mkBuy('br'));return JSON.stringify({buy,n0,n1,mk:camp.mk,cr:camp.cr,parts:camp.parts})}));
await ev(()=>{camp.mk={};camp.cr=9000;camp.parts=9;gsOpen('br',true)});await W(2500);await shot('bench');
await ev(()=>$('gsMk').click());await W(300);await ev(()=>$('gsMk').click());await W(1200);await shot('bought');console.log('bench',await ev(()=>JSON.stringify([camp.mk,camp.cr,camp.parts])));await ev(()=>gsClose());
console.log('battle',await ev(async()=>{SY.arrive=()=>{};const dmg=async mk=>{camp.mk=mk?{br:2}:{};LO.mission='clash';fleetSkip=true;camp.site=null;campP=0;startMission2();await new Promise(r=>setTimeout(r,800));const c=cmdrSoldier();equip(c,'br');return c.def.dmg};const a=await dmg(0),z=await dmg(1);const men=regs.filter(r=>r.side==='U'&&!r.cmdr).length;return a+' -> '+z}));
await ev(()=>{if(cine)cineEnd();if(deploy)deployEnd();camp.parts=0;stats.C=40;campEnd(true)});await W(1200);await shot('end');console.log('parts after win',await ev(()=>camp.parts));
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,6)));await b.close()})();
