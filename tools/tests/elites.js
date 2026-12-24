// filmstrips of the new moves
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);await ev(()=>{localStorage.clear()});await p.reload();await p.waitForTimeout(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await p.waitForTimeout(2500);
await ev(()=>{window.requestAnimationFrame=()=>0});
await ev(()=>{const s=reachState();const a=s.areas.find(y=>y.id==='sword');a.own='U';a.g=120;for(const b of s.bands)if(b.f==='C'&&!b.ex){b.down=0;b.at='sword';b.to=null;b.x=RAB.sword.x;b.z=RAB.sword.z;b.troops=40;break}reachBattle('sword');});await p.waitForTimeout(5000);
const img=await ev(()=>{loadMap(layId('ridges','autumn',91));initBattle();started=true;paused=true;cine=null;if(deploy)deployEnd();intro=null;
let X=0,Z=0;out:for(let x=-60;x<60;x+=4)for(let z=-60;z<60;z+=4){let ok=true;for(let a=-8;a<=8;a+=2)for(let c=-5;c<=5;c+=2.5)if(!footFree(x+a,z+c,1)||Math.abs(H(x+a,z+c)-H(x,z))>.35)ok=false;if(ok){X=x;Z=z;break out}}
for(const r of regs)for(const q of r.soldiers)q.g.visible=false;const R=[];['zealot','minor','vorak','tel'].forEach((k,i)=>{const r=makeReg('elite',X-4+i*2.7,Z,Object.assign({},DEFS.elite,{n:1,look:k}));const s=r.soldiers[0];r.alive=r.soldiers;R.push(s);s.x=X-4+i*2.7;s.z=Z+(i%2)*.8;s.ang=.3-i*.12;s.g.visible=true;lodSoldier(s,true)});
const e=army.U.find(q=>!q.dead&&!q.def.veh);e.x=X;e.z=Z+18;for(let k=0;k<30;k++)R.forEach((s,i)=>{s.g.position.set(s.x,H(s.x,s.z),s.z);s.g.rotation.y=s.ang;s.vx=i===3?Math.sin(s.ang)*2:0;s.vz=i===3?Math.cos(s.ang)*2:0;s.tgt=i%2?null:e;s.aimT=1;animHuman(s,1/30,i%2===0)});
renderer.setSize(1500,800,false);const c=new THREE.PerspectiveCamera(30,1500/800,.2,900);c.position.set(X+.2,H(X,Z)+2,Z+9);c.lookAt(X+.05,H(X,Z)+1.35,Z);renderer.shadowMap.needsUpdate=true;if(shroudMesh)shroudMesh.visible=false;renderer.render(scene,c);const A=renderer.domElement.toDataURL('image/jpeg',.9);for(const s of R)lodSoldier(s,false);renderer.setSize(750,400,false);renderer.render(scene,c);return [A,renderer.domElement.toDataURL('image/jpeg',.9)]});
fs.writeFileSync('/tmp/arm/elg.jpg',Buffer.from(img[0].split(',')[1],'base64'));fs.writeFileSync('/tmp/arm/elf.jpg',Buffer.from(img[1].split(',')[1],'base64'));console.log('errs',errs.slice(0,4));await b.close()})();