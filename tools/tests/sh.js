const tag=process.argv[2]||'a', guns=(process.argv[3]||'ar,pistol,shotgun,mg').split(',');
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
const start=()=>ev(()=>{camp=campNew();camp.intro=1;$('mmenu')&&($('mmenu').style.display='none');const s=reachState();s.areas.find(a=>a.id==='city').g=120;s.bands.forEach(b=>{b.to=null;b.rest=999;b.troops=0;b.down=999});s.areas.find(a=>a.id==='city').own='U';const bb=s.bands[3];bb.down=0;bb.at='city';bb.troops=200;bb.x=40;bb.z=85;reachState();showHub();reachBattle('city')});
await start();await W(2500);
const info=()=>ev(()=>JSON.stringify({rw:rw&&[rw.u,rw.c,rw.pend.U,rw.pend.C],U:rwAlive('U'),C:rwAlive('C'),over,t:simT|0,nu:$('nu').textContent,nc:$('nc').textContent}));
console.log('start',await info());
// play the battle by killing Covenant steadily
await p.getByRole('button',{name:/Skip/}).click();await W(1200);await p.getByText('BEGIN',{exact:true}).click();await W(4000);
await ev(()=>{window.PADB=Array.from({length:17},()=>({pressed:false,value:0}));window.PADA=[0,0,0,0];const g={connected:true,buttons:PADB,axes:PADA,id:'sim',mapping:'standard',index:0};navigator.getGamepads=()=>[g];window.press=i=>{PADB[i]={pressed:true,value:1}};window.rel=i=>{PADB[i]={pressed:false,value:0}}});

console.log('panels open at battle start',await ev(()=>['talkui','pmenu','captive','skills','armor','loadout','ranks','camp','kask','kstory'].filter(id=>$(id)&&$(id).style.display&&$(id).style.display!=='none').join()));
await p.mouse.click(600,300);await W(2500);
console.log('ctx',await ev(()=>SND.ctx&&SND.ctx.state),'decoded',await ev(()=>Object.keys(SND.buf).length));
await ev(()=>{for(const id of ['kask','camp'])if($(id))$(id).style.display='none';if(!VW.man)setView('fp');paused=true;for(let i=0;i<60;i++){viewStep(.016)}VW.man=true});
const T=(hits,buf)=>ev(([hits])=>{const s=cmdrSoldier();s.wpn!=='ar'&&equip(s,'ar');s.mag=32;s.reloadT=0;s.cd=0;adm.god=false;const n0=VW.shots||0;let t=0,h=0;paused=true;for(let i=0;i<120;i++){VW.fire=true;s.hp=s.def.hp;s.dead=false;if(hits&&(h+=1/60)>.1){h=0;hurt(s,.01,s.x+5,s.z)}s.mag=32;step(1/60);}VW.fire=false;return (VW.shots||0)-n0},[hits]);
console.log('2 s of holding fire: quiet',await T(0),'shots, being hit 10x a second',await T(1));
console.log('quick tap',await ev(()=>{const s=cmdrSoldier();equip(s,'pistol');s.cd=.1;s.reloadT=0;const n=VW.shots;VW.fireB=simT+.22;for(let i=0;i<20;i++)step(1/60);return VW.shots-n}));
// controller: menu closes while the left stick and trigger are held
console.log('held through menu',JSON.stringify(await ev(()=>{paused=false;PADA[1]=-1;press(7);VW.padHold=true;pollPad(.016);const a=[VW.fire,VW.mv[1].toFixed?VW.mv[1].toFixed(2):VW.mv];rel(7);pollPad(.016);press(7);pollPad(.016);const b=[VW.fire,!!VW.padHold];rel(7);PADA[1]=0;pollPad(.016);return [a,b]})));
console.log(JSON.stringify(await ev(async()=>{const log={};const o=smpPlay;smpPlay=(k,...a)=>{const r=o(k,...a);log[k+(r?'':'!')]=(log[k+(r?'':'!')]||0)+1;return r};for(const k of Object.keys(SMP))snd(k,cam.x+5,cam.z);const s=cmdrSoldier();s.reloadT=1.6;log.reload=sndReload(s);smpPlay=o;engT=0;engTick(1);log.eng=Object.keys(ENG).map(k=>ENG[k].type).join();return log})));
await ev(()=>{paused=false});await W(6000);console.log('live',await ev(()=>SND.live),'eng',await ev(()=>Object.values(ENG).map(e=>e.type).join()));
console.log('errs',JSON.stringify(errs));await b.close()})();
