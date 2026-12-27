// the brain, played by a robot: node mindrun.js [person]. Many careers with different manners, a transcript, how often he repeats himself, lines that can never be reached
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const who=process.argv[2]||'roark';
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/403|Failed to load/.test(m.text()))errs.push(m.text())});
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a).catch(e=>'ERR '+e.message.slice(0,600));const W=t=>p.waitForTimeout(t);
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();camp.intro=1;$('mmenu')&&($('mmenu').style.display='none');SY.arrive=()=>{};showHub();
 window.newSt=f=>({v:5,i:3,f:Object.assign({squad:1,dog:1,b_farm:1},f||{}),b:{roark:0,theo:0,doc:0,cas:0,eli:0,sael:0,harrow:0},nm:'Rook',dog:'Radar',logs:[],heard:{roark1:1,roark2:1,roark3:1},day:0,on:1});camp.st=newSt();hubEnter('aszod');
 window.FL=new Set();window.LV={};const D=BRAIN.P;
 window.runTalk=async(k,style,log)=>{const T=STORY;let lines=0,opts=0;const wait=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<120&&T.SC;i++){const S=T.SC;if(S.ops){S.opT=1;const O=BRAIN.T.ops;let c=O.map((o,i)=>[i,(style[o.act]||0)+(o.t?(style.ask||0):0)+Math.random()*1.5]).sort((a,b)=>b[1]-a[1])[0][0];if(log)log.push('     > '+S.ops.map((o,i)=>(i===c?'**'+o.x+'**':o.x)).join('  /  '));opts++;T.pick(c)}else{S.n=S.full.length;if(log)log.push('  '+(S.nar?'      ('+S.full+')':S.full));lines++;T.tap()}if(i%12===11)await wait(0)}return{lines,opts,stuck:!!T.SC}};
});await W(2500);
const styles={decent:{own:2,honest:2,care:1.5,silent:1,ask:1.6,thanks:1,learn:1.2,leave:-1},loud:{boast:3,joke:2,push:2,ask:1,leave:-.5},cold:{leave:2,silent:1,ask:.3},anyhow:{},friend:{joke:1,care:1.4,thanks:.6,honest:1,leave:-1,promise:.8}};
const res=await ev(async([who,styles])=>{const out=[],bad=[];const used=new Set();let rep=0,said=0,maxGap=1e9;
 for(const sn in styles)for(let car=0;car<8;car++){camp.st=newSt(car%2?{b_relay:1,b_tea:1,b_docks:1,b_well:1,b_bazaar:1,sael_in:1,b_after:1,roark_hurt:car%4===1?1:0,roark_dead:car%4===3&&who!=='roark'?1:0,boat_lost:car%4===1?1:0,cas_seen:1,cas_near:car===7?1:0,b_brother:car===5?1:0,b_bars:car===5?1:0,b_tithe:car===5?1:0,b_dunes:car===5?1:0,eli:1}:car%4===2?{b_tea:1,cas_seen:1,sael_in:1,eli:1}:{b_tea:1});for(const q in camp.st.f)if(!camp.st.f[q])delete camp.st.f[q];const log=[],seen=[];
  for(let n=0;n<16;n++){camp.t=Math.random()*5*DAY;const win=Math.random()<.65,lost=Math.pow(Math.random(),1.7)*42|0;SY.meDown=Math.random()<.3?1:0;stats.C=20+Math.random()*70|0;camp.site={n:['Harmony Farms','Visgrad Relay','Szurdok Ridge'][n%3]};SY.after(win,lost,Math.random()<.35?1+(Math.random()*3|0):0);const L=[];
   if(!SY.bondFresh(who))bad.push('no mark');if(!SY.bondUse(who)){bad.push('did not talk '+(STORY.SC&&STORY.SC.id));continue}const why=(BRAIN.mind(who).why||[]).map(q=>q.join(' ')).join(', ');const r=await runTalk(who,styles[sn],L);if(r.stuck){bad.push('stuck');SY.stop();continue}if(!r.opts)bad.push('no options');
   if(Math.random()<.3){SY.mindTalk(who);await runTalk(who,styles[sn],L)}
   for(const l of L)if(!l.startsWith('     >')&&l.length>14){said++;if(seen.includes(l))rep++;seen.push(l)}
   if(car===1)log.push('-- battle '+(n+1)+(win?' WON':' LOST')+', lost '+lost+(SY.meDown?', you went down':'')+' | trust '+camp.st.b[who]+' | '+BRAIN.mood(who)+' | wanted: '+why,...L)}
  for(const q in BRAIN.mind(who).use)used.add(q);
  if(car<4)out.push(sn+' '+car+': trust '+camp.st.b[who]+' levels '+JSON.stringify(BRAIN.mind(who).lv)+' said '+JSON.stringify(BRAIN.mind(who).said)+' sees '+BRAIN.view(who));if(car===1)window['LOG_'+sn]=log.join('\n')}
 const all=[];for(const s in BRAIN.P[who].b)if(s!=='judge'&&!s.startsWith('opts.'))for(const l of BRAIN.P[who].b[s])all.push(l);const nev=all.filter(l=>!used.has(l.id)).map(l=>l.id.split('#')[0]+' '+l.c);const ids={};for(const l of all)ids[l.id]=(ids[l.id]||0)+1;
 return out.join('\n')+'\nlines he has: '+all.length+', heard: '+(all.length-nev.length)+', said again within 16 battles: '+(100*rep/said).toFixed(1)+'% of '+said+'\nnever heard: '+nev.join(' ; ')+'\nsame id: '+Object.keys(ids).filter(q=>ids[q]>1)+'\nsave size '+JSON.stringify(camp.st.mind).length+'\nbad '+JSON.stringify([...new Set(bad)])},[who,styles]);
console.log(res);const fs=require('fs');for(const s in styles)fs.writeFileSync('/tmp/arm/mind_'+s+'.txt',String(await ev(s=>window['LOG_'+s],s)));
console.log('old save',await ev(()=>{camp.st=newSt();camp.st.sq={n:5,wins:3,last:{win:1,lost:5,down:0},r:{seen:4,told:{letters:1}}};camp.st.b.roark=6;return SY.bondFresh('roark')+' '+JSON.stringify(BRAIN.mind('roark').lv)+' '+SY.bondLine('roark')}));
await ev(()=>{camp.st=newSt();camp.t=.05*DAY;SY.meDown=1;camp.st.b.roark=6;stats.C=40;SY.after(true,14,0);const w=STORY.CP.folk.find(q=>q.k==='roark');HUB.x=w.x-.9;HUB.z=w.z-.7;SY.bondUse('roark')});await W(2200);
for(let i=0;i<6;i++){if(await ev(()=>{const S=STORY.SC;if(!S)return true;if(S.ops)return true;S.n=S.full.length;STORY.tap();return false}))break;await W(300)}await W(700);await p.screenshot({path:'/tmp/arm/mind1.jpg',type:'jpeg',quality:88});
await p.setViewportSize({width:820,height:1180});await W(900);await p.screenshot({path:'/tmp/arm/mind2.jpg',type:'jpeg',quality:80});
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,8)));await b.close()})();
