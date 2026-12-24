// filmstrips of the new moves
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);await ev(()=>{localStorage.clear()});await p.reload();await p.waitForTimeout(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await p.waitForTimeout(2500);
await ev(()=>{window.requestAnimationFrame=()=>0});
await ev(()=>{const s=reachState();const a=s.areas.find(y=>y.id==='sword');a.own='U';a.g=120;for(const b of s.bands)if(b.f==='C'&&!b.ex){b.down=0;b.at='sword';b.to=null;b.x=RAB.sword.x;b.z=RAB.sword.z;b.troops=40;break}reachBattle('sword');});await p.waitForTimeout(5000);
console.log(await ev(()=>{loadMap(layId('ridges','autumn',91));initBattle();started=true;paused=false;if(deploy)deployEnd();intro=null;const o=[];
const mk=k=>{const r=makeReg(k,0,0,Object.assign({},DEFS[k],{n:1}));r.alive=r.soldiers;const s=r.soldiers[0];s.maxAr=s.ar=0;s.sh=0;return s};
for(const k of ['grunt','elite','jackal','brute','rebel'])for(const w of ['ar','br','sniper','magnum'])for(const z of ['head','body','leg','arm']){const s=mk(k);const p={from:{wpn:w,reg:{cmdr:1}}};o.push(k+' '+w+' '+z+' x'+zoneMul(s,z,p))}
const s=mk('rebel');s.limbZone='leg';s.limbSide=1;s.hp-=12;woundHit(s,12,5,0);o.push('leg wound '+JSON.stringify(s.inj)+' stag '+s.stagT+' lost '+JSON.stringify(s.lost||0));s.limbZone=null;woundHit(s,14,5,0);o.push('torso '+JSON.stringify(s.inj)+' bleed '+s.bleed);const h0=s.hp;let i=0;while(s.bleed>0&&!s.dead&&i++<400)injTick(s,1/30);o.push('bled '+h0.toFixed(1)+'->'+s.hp.toFixed(1)+' dead '+s.dead);
return o.filter((x,i)=>i%5===0||i>76).join('\n')}));
console.log(await ev(()=>{const c=cmdrSoldier();if(!c)return 'no cmdr';setView('fp');for(let i=0;i<20;i++)viewStep(.1);c.sh=0;c.limbZone='leg';c.limbSide=-1;woundHit(c,c.def.hp*.4,5,0);c.limbZone='arm';c.limbSide=1;woundHit(c,c.def.hp*.12,5,0);VH.t=0;vhTick(true);return JSON.stringify(c.inj)+' '+$('vhB').style.display+' '+[...$('vhB').children].map(n=>n.getAttribute('fill'))}));
await p.screenshot({path:'/tmp/arm/inj.jpg',type:'jpeg'});console.log('errs',errs.slice(0,4));await b.close()})();