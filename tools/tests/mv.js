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
const kinds=(process.argv[2]||'marine,elite').split(','),acts=(process.argv[3]||'dive,vault,getup,slide,peek').split(',');
for(const kind of kinds)for(const act of acts){const img=await ev(([kind,act])=>{
 loadMap(layId('ridges','autumn',91));initBattle();started=true;paused=true;cine=null;if(deploy)deployEnd();intro=null;
 const reg=regs.find(r=>!r.gone&&!r.cmdr&&r.alive.some(s=>s.rig&&s.rig.sp===kind));if(!reg)return 'none '+[...new Set(regs.map(r=>r.key+':'+(r.alive[0]&&r.alive[0].rig.sp)))];const s=reg.alive.find(s=>s.rig.sp===kind);
 // flat open place
 let X=0,Z=0;out:for(let x=-60;x<60;x+=4)for(let z=-60;z<60;z+=4){let ok=true;for(let a=-8;a<=8;a+=2)for(let c=-5;c<=5;c+=2.5)if(!footFree(x+a,z+c,1)||Math.abs(H(x+a,z+c)-H(x,z))>.35)ok=false;if(ok){X=x;Z=z;break out}}
 for(const r of regs)for(const q of r.soldiers)if(q!==s)q.g.visible=false;s.g.visible=true;lodSoldier(s,true);
 s.x=X-(act==='limp'?6:3);s.z=Z;s.px=s.x;s.pz=s.z;s.ang=Math.PI/2;s.cov=false;s.tgt=null;s.tT=99;reg.order=null;reg.pin=false;reg.supp=0;reg.job=null;reg.repo=null;
 const N=10,W=230,HH=300,cv=document.createElement('canvas');cv.width=W*5;cv.height=HH*2;const g=cv.getContext('2d');renderer.setSize(W,HH,false);const cam3=new THREE.PerspectiveCamera(30,W/HH,.2,900);
 let T=1.4;const run=()=>{s.slotX=X+7;s.slotZ=Z;reg.x=X+7;reg.z=Z};run();
 let ob=null;if(act==='vault'||act==='slide'||act==='peek'){const tall=act==='peek';const h=tall?2.4:1.05;const m=new THREE.Mesh(new THREE.BoxGeometry(tall?2:1.1,h,2.2),new THREE.MeshLambertMaterial({color:0x8a7a58}));m.position.set(X+.6,H(X,Z)+h/2,Z);battle.add(m);window._m&&battle.remove(window._m);window._m=m;OBS.push(ob={x:X+.6,z:Z,r:tall?1.15:.95,h:h+H(X+.6,Z),tl:h,solid:true});if(typeof obsVer!=='undefined')obsVer++;OBG=null;buildNav()}else if(window._m){battle.remove(window._m);window._m=null}
 const st=dt=>{simT+=dt;s.tT=99;updateSoldier(s,dt)};
 if(act==='limp'){s.inj={arm:0,leg:.6,torso:0,head:0,as:1,ls:1,t:simT+99};for(let i=0;i<40;i++)st(1/30);T=1.2}
 if(act==='dive'){for(let i=0;i<15;i++)st(1/30);s.diveIn=.01;s.dvx=7.5;s.dvz=0;st(1/60);st(1/60);T=1.5}
 if(act==='getup'){s.x=X;s.air={vx:-5,vz:0,vy:6,y:.1,spin:6,t:0};s.g.rotation.order='YXZ';T=2.3}
 if(act==='slide'){s.slotX=X-.95;s.cov=true;s.cvh=1.05;s.cvo=ob;reg.x=X-1;T=1.6}
 if(act==='peek'){const e=army[s.reg.side==='U'?'C':'U'].find(q=>!q.dead&&!q.def.veh&&!q.def.fly);e.x=X+16;e.z=Z;s.x=X-1.4;s.slotX=s.x;s.slotZ=Z;s.cov=true;s.cvh=2.4;s.cvo=ob;reg.x=s.x;for(let i=0;i<30;i++)st(1/30);s.blk=e;s.tgt=null;peekTry(s);window._pk=JSON.stringify(s.cvp);s.tgt=e;s.tT=99;T=1.8}
 if(act==='vault'){s.x=X-3.2;T=1.7;}
 const cx=s.x+(act==='dive'?2.6:act==='vault'?3.4:act==='getup'?-1.6:act==='peek'?.8:1.5);
 for(let i=0;i<N;i++){const n=Math.round(T/N*60);for(let k=0;k<n;k++)st(1/60);const f=act==='vault'||act==='dive'||act==='limp'||act==='getup'?s.x+(act==='getup'?-.6:0):cx;cam3.position.set(f+(act==='peek'?-4:.8),H(X,Z)+(act==='peek'?3:1.9),Z+(act==='peek'?6.5:7.2));cam3.lookAt(f,H(X,Z)+.85,Z);renderer.shadowMap.needsUpdate=true;if(shroudMesh)shroudMesh.visible=false;sun&&sun.target;renderer.render(scene,cam3);g.drawImage(renderer.domElement,(i%5)*W,(i/5|0)*HH,W,HH)}
 g.fillStyle='#fff';g.font='20px sans-serif';g.fillText(kind+' '+act+' '+(window._pk||''),10,24);if(ob){OBS.pop();OBG=null}
 return cv.toDataURL('image/jpeg',.88)},[kind,act]);if(!img.startsWith('data'))console.log(kind,act,img);else fs.writeFileSync('/tmp/arm/mv_'+kind+'_'+act+'.jpg',Buffer.from(img.split(',')[1],'base64'))}
console.log('errs',errs.slice(0,4));await b.close()})();
