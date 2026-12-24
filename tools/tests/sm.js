const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
const fs=require('fs');
await ev(()=>{const s=reachState();let x=s.areas.find(y=>y.id==='sword');x.own='C';reachBattle(x.id)});await W(7000);
for(const id of ['castle','highland','valley','river','ruins','plains','gen_reach_sword'])console.log(id,await ev(id=>{try{window.requestAnimationFrame=()=>0;loadMap(id);initBattle();started=true;paused=false;cine=null;if(deploy)deployEnd();intro=null;for(let i=0;i<90;i++){over=false;step(1/30);atmoTick(1/30)}viewStep(1/30);updateCam();visuals();renderer.info.autoReset=false;renderer.info.reset();renderer.render(scene,camera);return regs.length+' regs '+renderer.info.render.triangles+'/'+renderer.info.render.calls+' geo '+renderer.info.memory.geometries}catch(e){return 'ERR '+e.message+e.stack.split('\n')[1]}},id));
const keys=await ev(()=>Object.keys(BUILD));console.log(keys.join(','));
const rows=[['marine','odst','spartan','sniper','medic','rebel'],['grunt','jackal','elite','brute','hunter','zealot'],['hog','scorpion','falcon'],['wraith','ghost','shrike']];
for(let k=0;k<rows.length;k++){const u=await ev(row=>{const S=new THREE.Scene();S.background=new THREE.Color(0x9aa6b0);S.add(new THREE.HemisphereLight(0xffffff,0x665544,.75));const l=new THREE.DirectionalLight(0xffffff,.9);l.position.set(6,10,9);S.add(l);let x=0;const big=row.includes('hog')||row.includes('wraith');for(const k of row){if(!BUILD[k])continue;const m=BUILD[k]();m.g.position.set(x,0,0);m.g.rotation.y=big?0.7:0.35;S.add(m.g);x+=big?8.5:1.9}
const c=new THREE.PerspectiveCamera(30,1280/420,.1,200);const cx=(x-(big?8.5:1.9))/2;c.position.set(cx,big?6:1.8,big?24:9.5);c.lookAt(cx,big?1.6:1.05,0);const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1280,420);r.outputEncoding=renderer.outputEncoding;r.render(S,c);const d=r.domElement.toDataURL('image/jpeg',.9);r.dispose();return d},rows[k]);fs.writeFileSync('m_'+k+'.jpg',Buffer.from(u.split(',')[1],'base64'))}
console.log('errs',JSON.stringify(errs.slice(0,4)));await b.close()})();
