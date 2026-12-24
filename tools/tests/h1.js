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
for(const k of ['armory','barracks','motor','locals']){
 await ev(()=>{window.busy=['talkui','pmenu','captive','skills','armor','loadout','ranks','camp','kask','kstory'].filter(id=>{const e=$(id);const o=e&&e.style.display&&e.style.display!=='none';if(o)e.style.display='none';return o})});
 await ev(k=>{if(HUB.on)hubLeave();hubEnter('aszod');const a=HUBAT[k];HUB.x=a[0]-Math.sign(a[0])*0.5;HUB.z=a[1];},k);await W(1500);
 const before=await ev(()=>HUB.near);await ev(()=>press(0));await W(900);await ev(()=>rel(0));
 const t0=await ev(()=>HUB.t);await W(1500);const t1=await ev(()=>HUB.t);
 console.log(await ev(()=>busy.join()),k,'near',before,'in',await ev(()=>HUB.room&&HUB.room.k),'loop alive',t1>t0, errs.length);
 if(t1<=t0){await ev(()=>{HUB.on=false;HUB.room=null;R3.raf=requestAnimationFrame(rLoop)});}
 errs.splice(0).slice(0,1).forEach(e=>console.log('  ',e.slice(0,160)));
}
await b.close()})();
