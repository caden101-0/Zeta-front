// Cas's story moments: node castalk.js. Plays the scenes he is in with every first choice, checks the order they come in, takes pictures
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a).catch(e=>'ERR '+e.message.slice(0,600)),W=t=>p.waitForTimeout(t);await ev(()=>localStorage.clear());await p.reload();await W(1500);
await ev(()=>{camp=campNew();camp.intro=1;$('mmenu').style.display='none';SY.arrive=()=>{};showHub();window.st0=f=>{camp.st=Object.assign(camp.st||{}, {v:6,i:6,f:Object.assign({squad:1,dog:1,b_hill:1,b_ride:1,b_farm:1,b_tone:1,b_relay:1,b_tea:1},f||{}),b:{roark:4,theo:3,doc:3,cas:5,eli:0,sael:0,harrow:0},nm:'Rook',dog:'Radar',logs:[],heard:{},day:0,on:1})};st0();hubEnter('aszod');
window.run=(c)=>{const o=[],T=STORY;for(let i=0;i<200&&T.SC;i++){const S=T.SC;if(S.ops){S.opT=1;const k=Math.min(c,S.ops.length-1);o.push('   > '+S.ops[k].x);T.pick(k)}else{S.n=S.full.length;o.push(S.full);T.tap()}}return o.join('\n')+(T.SC?'\nSTUCK':'')}});await W(2500);
const stop=()=>ev(()=>{if(STORY.SC)STORY.stop&&STORY.stop();return 1});
for(const [f,c] of [[{},0],[{},1],[{},2]])console.log('GATE',c,await ev(([f,c])=>{st0(f);STORY.play('cas_gate');const r=run(c);return r+'\nflags '+Object.keys(camp.st.f).filter(k=>/cas/.test(k))+' cas '+camp.st.b.cas},[f,c]),'\n');
for(const [f,c] of [[{b_docks:1,b_after:1,roark_hurt:1},0],[{b_docks:1,b_after:1,roark_dead:1},1],[{b_docks:1,b_after:1,roark_dead:1},2]])console.log('AFTER',c,await ev(([f,c])=>{st0(f);STORY.play('cas_after');const r=run(c);return r+'\nflags '+Object.keys(camp.st.f).filter(k=>/cas/.test(k))},[f,c]),'\n');
console.log('CAMP',await ev(()=>{st0({b_docks:1,roark_hurt:1});STORY.play('after');return run(0)}).then(s=>s.slice(0,1800)));
console.log('KEY',await ev(()=>{st0({});STORY.play('key');return run(0)}).then(s=>s.slice(-420)));
console.log('order',await ev(()=>{st0({});SY.meDown=0;stats.C=40;camp.site={n:'Visgrad Relay'};const t=SY.after(true,4,0);SY.talkTo&&0;return t}));
await ev(()=>{st0({});const w=STORY.CP.folk.find(q=>q.k==='cas');HUB.x=w.x-.9;HUB.z=w.z-.7;camp.t=.5*DAY;camp.st.b.cas=5;SY.use('cas');console.log(STORY.SC.id)});await W(1500);console.log('first press plays',await ev(()=>STORY.SC&&STORY.SC.id+' hour '+clockHour().toFixed(1)));await ev(()=>{for(let i=0;i<6&&!STORY.SC.ops;i++){STORY.SC.n=STORY.SC.full.length;STORY.tap()}});await W(1500);await p.screenshot({path:'/tmp/arm/cas1.jpg',type:'jpeg',quality:88});await stop();
await ev(()=>{while(STORY.SC){const S=STORY.SC;if(S.ops){S.opT=1;STORY.pick(0)}else{S.n=S.full.length;STORY.tap()}}st0({b_docks:1,b_after:1,roark_hurt:1});STORY.play('cas_after')});await W(1200);await ev(()=>{for(let i=0;i<9;i++){const S=STORY.SC;if(!S)break;if(S.ops){if(S.ops.length>2)break;S.opT=1;STORY.pick(1)}else{S.n=S.full.length;STORY.tap()}}});await W(1500);await p.screenshot({path:'/tmp/arm/cas2.jpg',type:'jpeg',quality:88});
console.log('errs',JSON.stringify([...new Set(errs)]));await b.close()})();
