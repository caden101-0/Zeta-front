// Roark: debriefs in every mood and tier, the three secrets, the bonus, and the card after a battle: node roark.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/403|Failed to load/.test(m.text()))errs.push(m.text())});
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a).catch(e=>'ERR '+e.message.slice(0,500));const W=t=>p.waitForTimeout(t);
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();camp.intro=1;$('mmenu')&&($('mmenu').style.display='none');SY.arrive=()=>{};showHub();camp.st={v:1,i:2,f:{squad:1,dog:1,b_farm:1},b:{roark:0,theo:0,doc:0,cas:0,eli:0,sael:0,harrow:0},nm:'Rook',dog:'Radar',logs:[],heard:{},day:0,on:1};hubEnter('aszod')});await W(2500);
console.log('every talk:',await ev(async()=>{const T=STORY,wait=t=>new Promise(r=>setTimeout(r,t));const seen=[];let lines=0,bad=[];
 const run=async()=>{for(let i=0;i<200&&T.SC;i++){const S=T.SC;if(S.ops){S.opT=1;T.pick(Math.random()*S.ops.length|0)}else{S.n=S.full.length;lines++;T.tap()}await wait(5)}if(T.SC)bad.push('stuck '+T.SC.id)};
 const moods=[[0,30,0],[1,30,0],[1,12,0],[1,3,0]];
 for(const tr of[0,3,6,9])for(const m of moods)for(let k=0;k<3;k++){camp.st.b.roark=tr;delete camp.st.sq;SY.after(!!m[0],m[1],m[2]);camp.st.b.roark=tr;if(!SY.bondFresh('roark'))bad.push('no mark');if(!SY.bondUse('roark'))bad.push('no talk');await run()}
 for(const tr of[3,6,9]){camp.st.sq={n:10,wins:0,last:{win:1,lost:5,down:0},r:{seen:10,told:{}}};camp.st.b.roark=tr;let n=0;while(SY.bondUse('roark')&&n<5){seen.push(T.SC.id);await run();n++;camp.st.b.roark=tr}}
 return JSON.stringify({lines,bad:[...new Set(bad)],seen,f:Object.keys(camp.st.f)})}));
console.log('bonus:',await ev(()=>[0,3,6,9].map(t=>{camp.st.b.roark=t;return JSON.stringify(SY.bond())+' / '+SY.bondLine('roark')}).join('\n')));
console.log('old save:',await ev(()=>{delete camp.st.sq;camp.st.b.roark=3;return SY.bondFresh('roark')+' '+JSON.stringify(SY.bond())}));
await ev(()=>{camp.st.b.roark=0;delete camp.st.sq;SY.after(false,40,2);camp.st.b.roark=0;const w=STORY.CP.folk.find(q=>q.k==='roark');HUB.x=w.x-.9;HUB.z=w.z-.7;SY.bondUse('roark')});await W(2500);
await ev(()=>{const S=STORY.SC;S.n=S.full.length;});await W(400);await p.screenshot({path:'/tmp/arm/bond1.jpg',type:'jpeg',quality:88});
await ev(()=>{const T=STORY;T.tap()});await W(800);await p.screenshot({path:'/tmp/arm/bond2.jpg',type:'jpeg',quality:88});
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,8)));await b.close()})();
