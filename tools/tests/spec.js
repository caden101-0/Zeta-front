// Career specializations: weaker Marine, class XP from battles, perks, Sergeant at 25: node spec.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/spec_'+n+'.jpg',type:'jpeg',quality:85});
const st=()=>ev(()=>JSON.stringify({game:GAME,slot:SLOT.n,cr:camp.cr,story:camp.st&&camp.st.on,life:camp.life,rank:rankIx(),men:((camp.sqm||[])[0]||{m:[]}).m.filter(Boolean).length,gun:camp.load&&camp.load.p,fight:!!camp.site,map:R3.on,gal:gal.on,hill:!!(camp.site&&camp.site.sm),planet:camp.planet}));
await ev(()=>localStorage.clear());await p.click('[data-game=career]');await W(400);await p.click('#mmNew');await W(5000);
const me=()=>ev(()=>{const d=stageBody(Object.assign({},DEFS.spartan,{name:'x',hp:110,sh:170,reload:2,range:100,mag:32}));return JSON.stringify({rank:rankName(),stage:stageIx(),hp:d.hp,dmg:d.dmg,reload:d.reload,range:d.range,mag:d.mag,cls:SPEC.at('tac').l,srank:SPEC.rank()})});
console.log('start  ',await me(),'locked',await ev(()=>JSON.stringify([rkName(3),sqLock('snipers')])));
await ev(()=>{camp.cr=5000;sxTab='class';skShow()});await W(600);await ev(()=>{SPEC.earn(2000);sxTab='class';skShow()});await W(600);
await p.click('[data-perk=hands]');await W(300);await p.click('[data-perk=disc]');await W(300);await shot('screen');console.log('perks  ',await me(),'cr',await ev(()=>camp.cr),await ev(()=>JSON.stringify(camp.spec.c.tac.own)));
await ev(()=>$('skClose').click());
// a real battle pays class XP
await ev(()=>{const s=reachState();let n=s.areas.find(a=>rForce(a.id,'C')>=1);if(!n){n=s.areas.find(a=>a.own!=='U');n.g=(n.g||0)+40}s.x=RAB[n.id].x;s.z=RAB[n.id].z;reachBattle(n.id)});await W(6000);
await ev(()=>{if(cine)cineEnd();if(deploy)deployEnd();if(intro)introEnd()});await W(2500);await shot('fight');console.log('in battle',await ev(()=>JSON.stringify(regs.filter(r=>r.cmdr).map(r=>[r.def.hp,r.def.dmg,r.def.reload]))));
const x0=await ev(()=>camp.spec.c.tac.xp);await ev(()=>{over=true;campEnd(true)});await W(2000);console.log('class xp from a win',await ev(x=>camp.spec.c.tac.xp-x,x0));await shot('result');
await ev(()=>{SPEC.earn(99999)});console.log('maxed  ',await me(),'ring',await ev(()=>skRingNow()),'odst',await ev(()=>JSON.stringify([LIFE.req(),!!LIFE.open()])));
console.log('all six',await ev(()=>{for(const k of ['hands','disc','spot','rally','mags','frag'])camp.spec.c.tac.own[k]=1;const g={recoil:1,mag:40};SPEC.gun(g,'ar');return JSON.stringify(g)}),await me());
await p.reload();await W(2500);console.log('saved  ',await ev(()=>{const c=JSON.parse(localStorage.getItem('zeta.career'));return JSON.stringify([c.spec.rank,Object.keys(c.spec.c.tac.own)])}));
await p.click('[data-game=story]');await W(300);console.log('story  ',await ev(()=>JSON.stringify([rankName(),stg().hp,stg().dmg,SPEC.rank()])));
console.log('errs',JSON.stringify(errs));await b.close()})();
