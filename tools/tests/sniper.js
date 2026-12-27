// switching to Sniper: starts at its Marine layer while you keep your rank, gets a DMR, its perks work, Tactician is untouched: node sniper.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/sniper_'+n+'.jpg',type:'jpeg',quality:85});
const st=()=>ev(()=>JSON.stringify({game:GAME,slot:SLOT.n,cr:camp.cr,story:camp.st&&camp.st.on,life:camp.life,rank:rankIx(),men:((camp.sqm||[])[0]||{m:[]}).m.filter(Boolean).length,gun:camp.load&&camp.load.p,fight:!!camp.site,map:R3.on,gal:gal.on,hill:!!(camp.site&&camp.site.sm),planet:camp.planet}));
await ev(()=>localStorage.clear());await p.click('[data-game=career]');await W(400);await p.click('#mmNew');await W(5000);
const me=()=>ev(()=>{const d=stageBody(Object.assign({},DEFS.spartan,{name:'x',hp:110,sh:170,reload:2,range:100,mag:32,spread:1,spd:5}));return JSON.stringify({spec:camp.spec&&camp.spec.cur,rank:rankName(),gun:camp.load.p,dmrOk:canUse('dmr'),hp:d.hp,dmg:d.dmg,rel:d.reload,rng:d.range,mag:d.mag,spr:+d.spread.toFixed(2),spd:d.spd})});
await ev(()=>{camp.cr=9000;SPEC.earn(99999);camp.spec.c.tac.own.hands=1;camp.spec.c.tac.pick[0]='hands';sxTab='class';skShow()});await W(600);console.log('tac sergeant',await me());
await p.click('[data-spec=sni]');await W(400);console.log('to sniper   ',await me(),await ev(()=>SPEC.at('sni').l));
await ev(()=>{SPEC.earn(3000);skDraw()});await W(400);for(const k of ['mark','breath','glass']){await p.click('[data-perk='+k+']');await W(250)}console.log('perks       ',await me());await shot('screen');
await ev(()=>$('skClose').click());
await ev(()=>{const s=reachState();let n=s.areas.find(a=>rForce(a.id,'C')>=1);if(!n){n=s.areas.find(a=>a.own!=='U');n.g=(n.g||0)+40}s.x=RAB[n.id].x;s.z=RAB[n.id].z;reachBattle(n.id)});await W(6000);
await ev(()=>{if(cine)cineEnd();if(deploy)deployEnd();if(intro)introEnd()});await W(3000);await shot('fight');console.log('in battle   ',await ev(()=>JSON.stringify({wpn:regs.filter(r=>r.cmdr).map(r=>[r.def.wpn||r.def.gun,r.def.dmg,r.def.range,r.def.mag]),hud:document.body.innerText.match(/DMR[^\n]*|MA-9[^\n]*|BR[0-9][^\n]*|M3[0-9][^\n]*/g),switchInFight:SPEC.swap('tac')})));
await ev(()=>{over=true;campEnd(true)});await W(2000);
await ev(()=>{SPEC.earn(99999);SPEC.earn(99999)});console.log('sni maxed   ',await me(),await ev(()=>JSON.stringify([camp.spec.c.sni.done,SPEC.best(),!!LIFE.open()])));
console.log('back to tac ',await ev(()=>SPEC.swap('tac')),await me());
console.log('to heavy    ',await ev(()=>SPEC.swap('hvy')),await me(),await ev(()=>camp.load.h+' rl '+canUse('rl')));
await ev(()=>{SPEC.earn(99999);for(const k of ['thick','braced','belt','jugger']){camp.spec.c.hvy.own[k]=1}Object.assign(camp.spec.c.hvy.pick,{0:'jugger',1:'braced',2:'belt'});sxTab='class';skShow()});await W(600);await shot('heavy');console.log('heavy sgt   ',await me(),await ev(()=>camp.load.h+' rl '+canUse('rl')));
await ev(()=>$('skClose').click());await ev(()=>{const s=reachState();let n=s.areas.find(a=>rForce(a.id,'C')>=1);if(!n){n=s.areas.find(a=>a.own!=='U');n.g=(n.g||0)+40}s.x=RAB[n.id].x;s.z=RAB[n.id].z;reachBattle(n.id)});await W(6000);
await ev(()=>{if(cine)cineEnd();if(deploy)deployEnd();if(intro)introEnd()});await W(3000);await shot('heavyfight');console.log('heavy guns  ',await ev(()=>JSON.stringify([loadPick(),cmdrSoldier().wpn])));await ev(()=>{for(let i=0;i<3&&cmdrSoldier().wpn!=="rl";i++)swapWeapon()});await W(2500);await shot('heavyrocket');console.log('heavy slot  ',await ev(()=>JSON.stringify([cmdrSoldier().wpn,cmdrSoldier().def.mag,cmdrSoldier().mag,document.body.innerText.match(/MACHINE GUN|ROCKET[^\n]*/g)])));await ev(()=>{over=true;campEnd(true)});await W(2000);
console.log('tac again   ',await ev(()=>SPEC.swap('tac')),await me(),await ev(()=>camp.load.h+' rl '+canUse('rl')));
console.log('errs',JSON.stringify(errs));await b.close()})();
