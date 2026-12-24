const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
await ev(()=>{camp.t=30;camp.roster=['marines','marines'];const s=reachState();s.x=-60;s.z=18;kList();for(let i=0;i<1600;i++){rStep(0.05)}const s2=reachState();s2.kask=null;s2.kcool=1e9;camp.t=DAY*3.2;reachShow();});await W(2500);
await ev(()=>{window.PADB=Array.from({length:17},()=>({pressed:false,value:0}));window.PADA=[0,0,0,0];const g={connected:true,buttons:PADB,axes:PADA,id:'sim',mapping:'standard',index:0};navigator.getGamepads=()=>[g];window.press=i=>{PADB[i]={pressed:true,value:1}};window.rel=i=>{PADB[i]={pressed:false,value:0}}});
await ev(()=>{const m=$('mmenu');if(m)m.style.display='none';const s=reachState();s.kask=null;s.kcool=1e9;camp.cr=9999;reachShow();});await W(1500);

const tap=async(i,w=450)=>{await ev(i=>press(i),i);await W(w);await ev(i=>rel(i),i);await W(w)};
const foc=()=>ev(()=>{const f=(uiRoot()||document).querySelector('.pf');return (uiRoot()||{}).id+' > '+(f?f.textContent.slice(0,46):'none')});
await ev(()=>{for(const id of ['talkui','pmenu','captive','skills','armor','loadout','ranks','camp','kask','kstory'])if($(id))$(id).style.display='none';reachState().kask=null});
await tap(9,900);console.log('reach pause',await foc());await tap(5);await tap(5);await tap(5);await tap(0,900);console.log('skill tree',await foc());await tap(15);console.log('move',await foc());await tap(1,700);console.log('B',await foc());await p.screenshot({path:'/tmp/arm/t5.jpg',type:'jpeg'});
await tap(9,900);console.log('start closes',await foc());await W(800);console.log('stays closed',await foc());
await ev(()=>{hubEnter('aszod');HUB.x=14.5;HUB.z=-10;camp.cr=9999});await W(1500);await ev(()=>{hubUse('motor')});await W(300);console.log('room',await ev(()=>HUB.room&&HUB.room.k));
await ev(()=>{hubUse('motor')});await W(700);console.log('motor panel',await foc());await tap(13);console.log('down',await foc());await tap(0);console.log('A',await foc(),await ev(()=>camp.cr+' '+camp.roster));await tap(1,700);console.log('B',await foc());
await ev(()=>hubShop('armory'));await W(700);console.log('shop',await foc());await tap(5);console.log('RB',await foc());await tap(4);await tap(13);await tap(0);console.log('buy',await foc(),await ev(()=>camp.cr));await p.screenshot({path:'/tmp/arm/t6.jpg',type:'jpeg'});await tap(1,700);console.log('B',await foc(),await ev(()=>HUB.on+' '+(HUB.room&&HUB.room.k)));
console.log('errs',JSON.stringify(errs));await b.close()})();
