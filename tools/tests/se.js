const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
await ev(()=>{camp.t=30;camp.roster=['marines','marines'];const s=reachState();s.x=-60;s.z=18;kList();for(let i=0;i<1600;i++){rStep(0.05)}const s2=reachState();s2.kask=null;s2.kcool=1e9;camp.t=DAY*3.2;reachShow();});await W(2500);
await ev(()=>{for(const id of ['talkui','pmenu','camp','kask','kstory','mmenu'])if($(id))$(id).style.display='none';reachState().kask=null;reachState().kcool=1e9;sndInit()});await W(3000);
console.log('reach engine',await ev(()=>Object.values(ENG).map(e=>e.type+' '+e.g.gain.value.toFixed(3)).join()));
console.log(await ev(()=>{const r=[];for(const t of ['car','truck','heli','jet','cov','hover','ship']){try{const e=engMake(t);r.push(t+' '+e.N.length);for(const n of e.N)n.s.stop()}catch(x){r.push(t+' '+x.message)}}return r.join()}));
await ev(()=>{window.LOG={};const o=window.__snd;window.__snd=(k,p,v)=>{LOG[k]=(LOG[k]||0)+1;o(k,p,v)};reachHide&&reachHide();camp.planet=null;spaceFight({id:'x1',n:'Test',tier:3,foe:'C'})});await W(5000);
const f=p.frames()[1];console.log('space frame',!!f);await f.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/start|fight|begin|launch/i.test(b.textContent))[0]||document.getElementById('go');b&&b.click()});await W(45000);
await f.evaluate(()=>{state='play';document.getElementById('msg').hidden=true;for(let i=0;i<1500;i++)update(.04)});await W(1500);
console.log('state',await f.evaluate(()=>state+' shots '+shots.length+' '+ships.map(s=>s.kind+Math.round(s.y)).join()));console.log('stepped',await f.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.textContent.slice(0,14));return b.join('|')}));await p.screenshot({path:'/tmp/arm/sp.jpg',type:'jpeg'});
console.log('space sounds',await ev(()=>JSON.stringify(LOG)),'hum',await ev(()=>Object.values(ENG).map(e=>e.type).join()));
console.log('errs',JSON.stringify(errs));await b.close()})();
