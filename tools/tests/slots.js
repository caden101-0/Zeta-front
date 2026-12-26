// two save slots: node slots.js. An old save must open in slot 1 and never change while slot 2 is played
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a).catch(e=>'ERR '+e.message.slice(0,500));const W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/sl_'+n+'.jpg',type:'jpeg',quality:88});
const menu=()=>ev(()=>$('mmenu').innerText.replace(/\s+/g,' ').slice(27,330)),st=()=>ev(()=>JSON.stringify({slot:SLOT.n,cr:camp.cr,xp:camp.xp,planet:camp.planet,rwd:RWD,beat:camp.st&&(STORY.beat()||{}).id,stage:EARLY.st(),ro:camp.roster.length,sizes:[1,2].map(n=>(localStorage.getItem(SLOT.key(n))||'').length)}));
await ev(()=>localStorage.clear());await p.reload();await W(1800);console.log('nothing saved:',await menu());
// an old save out on Arcadia, made without any slot key
await ev(()=>{const i=TALE.beats.findIndex(b=>b.id==='dig');camp=campNew();SY.fresh();camp.intro=1;camp.cr=7777;camp.xp=2500;camp.st.i=i;camp.st.f={squad:1,b_hill:1};worldLand('arcadia');campSave();localStorage.removeItem('zeta.slot')});await p.reload();await W(1800);
console.log('old save:',await menu(),await st());await shot('menu');const old=await ev(()=>localStorage.getItem('zeta.camp'));
await p.click('#mmCont');await W(3500);console.log('continued',await st());await ev(()=>{reachHide();menuShow()});await W(500);const mid=await ev(()=>localStorage.getItem('zeta.camp'));
await p.click('#mmNew');await W(4500);console.log('new game',await st(),'fight',await ev(()=>(camp.site||{}).sm+' map '+R3.on));
await ev(()=>{started=false;over=true;SY.arrive=()=>{};camp.site=null;if(cine)cineEnd();if(deploy)deployEnd();$('ov').style.display='none';STORY.next();STORY.next();camp.xp=310;campSave();showHub()});await W(3500);console.log('playing 2',await st());await shot('map2');
await p.reload();await W(1800);console.log('after reload:',await menu(),await st());await shot('menu2');
await p.click('[data-slot="1"]');await W(500);console.log('picked 1:',await menu(),await st());await p.click('#mmCont');await W(3500);console.log('playing 1',await st(),'built world',await ev(()=>R3.wid));await shot('map1');
await ev(()=>{reachHide();menuShow()});await p.click('#mmNew');await W(300);console.log('both used, first tap:',await ev(()=>$('mmNew').textContent),await st());
const s1=await ev(()=>JSON.parse(localStorage.getItem('zeta.camp')));const o=JSON.parse(old);console.log('slot 1 kept:',s1.cr===o.cr&&s1.xp===o.xp&&s1.st.i===o.st.i&&s1.planet===o.planet);
// controller: down and A on the menu
console.log('pad',await ev(async()=>{menuShow();window.PAD={connected:true,id:'Xbox',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[PAD];const pr=async i=>{PAD.buttons[i]={pressed:true,value:1};await new Promise(r=>setTimeout(r,250));PAD.buttons[i]={pressed:false,value:0};await new Promise(r=>setTimeout(r,350))};const f=()=>{const q=document.querySelector('#mmenu .pf');return q?q.textContent.slice(0,40):'-'};const o=[];await pr(13);o.push(f());for(const k of [12,12,15,14]){await pr(k);o.push(k+':'+f())}await pr(12);await pr(15);const w=f();await pr(0);o.push('A on '+w+' -> slot '+SLOT.n);await pr(13);const c=f();await pr(0);await new Promise(r=>setTimeout(r,2500));o.push('A on '+c+' -> menu '+$('mmenu').style.display+' map '+R3.on);return o.join(' | ')}));
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,8)));await b.close()})();
