// Cas part 2, the old tape: node tape.js . All three ways through, both with Roark alive and dead, the talks after, and where people sit. Pictures /tmp/arm/tp_*.jpg
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:900,height:620},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/ERR_|Failed to load/.test(t))errs.push(t.slice(0,300))});
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(2500);
const ev=(s,a)=>p.evaluate(s,a).catch(e=>'ERR '+e.message.slice(0,600)),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/tp_'+n+'.jpg',type:'jpeg',quality:86});
await ev(()=>{$('mmenu').style.display='none';camp=campNew();SY.fresh();EARLY.fresh();camp.intro=1;SY.arrive=()=>{};showHub();
window.st0=f=>{if(HUB.on)hubLeave();camp.st=Object.assign(camp.st||{},{v:6,i:10,on:1,nm:'Rook',dog:'Radar',logs:[],heard:{},mind:{},day:0,f:Object.assign({squad:1,dog:1,home_in:1,b_hill:1,b_ride:1,b_farm:1,b_tone:1,b_relay:1,b_tea:1,b_column:1,b_key:1,key1:1,b_docks:1,b_after:1},f),b:{roark:4,theo:3,doc:3,cas:5,eli:0,sael:0,harrow:0}})};
window.run=(picks)=>{const o=[];let n=0;for(let i=0;i<300&&STORY.SC;i++){const S=STORY.SC;if(S.ops){S.opT=1;const k=Math.min(picks[n++]||0,S.ops.length-1);o.push('   > '+S.ops[k].x);STORY.pick(k)}else{S.n=S.full.length;o.push(S.full);STORY.tap()}}return o.join('\n')+(STORY.SC?'\nSTUCK':'')}});
for(const [name,f,picks] of [['alone',{roark_hurt:1},[0,0,2,0]],['squad',{roark_hurt:1},[0,1,0]],['squaddead',{roark_dead:1},[1,1,1]],['quiet',{roark_hurt:1},[0,2,0]]]){
  await ev(f=>{st0(f);HOME.enter()},f);await W(2500);console.log('==',name,'auto',await ev(()=>STORY.SC&&STORY.SC.id));await shot(name+'_1');
  await ev(()=>{for(let i=0;i<12&&!STORY.SC.ops;i++){STORY.SC.n=STORY.SC.full.length;STORY.tap()}});await W(1500);await shot(name+'_2');
  console.log(await ev(a=>run(a),picks));await W(1500);await shot(name+'_3');
  console.log(await ev(()=>'flags '+Object.keys(camp.st.f).filter(k=>/cas/.test(k))+' new '+JSON.stringify(STORY.CP.folk.map(w=>[w.k,STORY.newTalk(w.k),+w.x.toFixed(1),+w.z.toFixed(1)]))));
  for(const k of ['theo','doc','roark','cas']){const r=await ev(k=>{if(!STORY.CP.folk.find(q=>q.k===k))return '';SY.use(k);if(!STORY.SC)return 'idle';const id=STORY.SC.id;const t=run([0]);return id+': '+t.slice(0,160).replace(/\n/g,' / ')},k);console.log(' talk',k,r)}
}
await ev(()=>{st0({cas_known:1,cas_squad:1});HOME.enter()});await W(2500);await shot('yard');console.log('again plays',await ev(()=>STORY.SC&&STORY.SC.id));
await ev(()=>{const w=STORY.CP.folk.find(q=>q.k==='cas');HUB.x=w.x+1.4;HUB.z=w.z-1.2;HUB.me.g.position.set(HUB.x,0,HUB.z);HUB.face=Math.atan2(w.x-HUB.x,w.z-HUB.z)});await W(1200);await shot('yardnear');
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,6)));await b.close()})();
