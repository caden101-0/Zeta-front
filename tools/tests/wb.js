// battles on the other planets: lands there, joins an area fight, lets it run, checks both sides act and takes a picture
const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
for(const [w,id,boss] of [['freeport','fp_city','crow'],['freeport','fp_redoubt','marrok'],['freeport','fp_bazaar','sands'],['arcadia','ac_dig','ythek'],['arcadia','ac_drop','brakk']].filter(q=>!process.argv[2]||q[1]===process.argv[2])){
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1000);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);await ev(()=>localStorage.clear());await p.reload();await W(1500);
await ev(w=>{const m=$('mmenu');if(m)m.style.display='none';camp=campNew();camp.intro=1;camp.xp=900;worldLand(w);showHub()},w);await W(2500);
await ev(()=>{window._raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0});
await ev(([id,boss])=>{const s=reachState(),u=s.bands.find(b=>b.f==='U'&&!b.down);for(const q of [u,s.bands.find(b=>b.id===boss)]){q.down=0;q.at=id;q.to=null;q.foe=null;q.x=RAB[id].x;q.z=RAB[id].z;q.troops=55}reachBattle(id)},[id,boss]);await W(5000);
const r=await ev(()=>{try{started=true;paused=false;cine=null;if(deploy)deployEnd();intro=null;const says=[],o=say;const h=$('hint');let last='';let st=0,tot=0,tr=0,tk=0;const pos=new Map();
for(let i=0;i<3300&&!over;i++){step(1/30);const c=cmdrSoldier();if(c)c.hp=c.def.hp;if(h.textContent!==last){last=h.textContent;says.push(last)}
if(i%15===0)for(const r of regs){if(r.gone||r.struct||r.def.fly||r.cmdr)continue;if(r.side==='C'&&r.key==='hog'){const q=pos.get(r);tk=Math.max(tk,r.shotsN||0);if(!q)pos.set(r,[r.x,r.z,0]);else{q[2]+=Math.hypot(r.x-q[0],r.z-q[1]);q[0]=r.x;q[1]=r.z}continue}if(r.def.veh)continue;for(const s of r.alive){if(s.seat||s.rf)continue;tot++;if(Math.hypot(s.slotX-s.x,s.slotZ-s.z)>2.5&&Math.hypot(s.vx||0,s.vz||0)<.3&&!(s.wait>0)&&!s.vt&&!(s.diveT>0||s.getUp>0||s.air))st++}}
if(i===900)window._mid=1}
const d=regs.reduce((n,r)=>{n[r.side]+=r.deaths||0;return n},{U:0,C:0});return {map:curMap,foe:camp.site.foe,start:[camp.site.u,camp.site.c],dead:d,over,t:simT|0,left:rw?[rw.u,rw.c]:0,stuck:+(st/tot*100).toFixed(2),trucks:[...pos.values()].map(q=>Math.round(q[2])),kinds:[...new Set(regs.filter(r=>r.side==='C').map(r=>r.key+':'+r.name))].slice(0,12),says:[...new Set(says)].filter(t=>/ebel|ovenant|field|with you|rolling|moving/.test(t)).slice(0,14)}}catch(e){return e.message+e.stack}});
console.log(id,JSON.stringify(r));
const img=await ev(()=>{const S=regs.filter(r=>r.side==='C'&&!r.gone&&r.alive.length),B=S.find(r=>r.boss)||S.find(r=>r.key==='hog')||S[0];if(!B)return '';const T=S.find(r=>r.key==='hog')||B,out=[];for(const q of [B,T]){const s=q.alive[0],x=s.x,z=s.z;visuals();if(shroudMesh)shroudMesh.visible=false;renderer.setSize(1000,700,false);camera.aspect=10/7;camera.fov=40;camera.updateProjectionMatrix();const a=s.ang||0,d=q.key==='hog'?9:5;camera.position.set(x+Math.sin(a+.6)*d,H(x,z)+(q.key==='hog'?4:2.4),z+Math.cos(a+.6)*d);camera.lookAt(x,H(x,z)+1.2,z);renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);out.push(renderer.domElement.toDataURL('image/jpeg',.88))}return out});
if(img)img.forEach((u,i)=>require('fs').writeFileSync('/tmp/arm/wb_'+id+'_'+i+'.jpg',Buffer.from(u.split(',')[1],'base64')));
// win it and check the map takes the result
const e=await ev(id=>{try{const st=camp.site,b0=rTotals();reachEnd(st,true);return {own:rArea(id).own,before:b0,after:rTotals()}}catch(e){return e.message+e.stack}},id);console.log('  after a win',JSON.stringify(e),'errs',JSON.stringify([...new Set(errs)].slice(0,4)));await p.close()}
await b.close()})();
