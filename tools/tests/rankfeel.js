// how each rank feels, measured in a real battle: node rankfeel.js -> numbers, and /tmp/arm/rf_STAGE.jpg (first person, with enemies in front)
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
for(const stage of [0,1,2,4]){await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2000);
const r=await p.evaluate(async stage=>{const wait=t=>new Promise(r=>setTimeout(r,t));SY.arrive=()=>{};$('mmenu').style.display='none';camp=campNew();camp.intro=1;adm.on=true;adm.stage=stage;adm.hour=10;adm.cov=2;const id=layId('ridges','autumn',91);adm.map=id;fleetSkip=true;LO.mission='clash';startMission2();await wait(1500);if(cine)cineEnd();if(deploy)deployEnd();if(intro)introEnd();started=true;setView('fp');await wait(800);window.requestAnimationFrame=()=>0;
 const DT=1/60,o={rank:STAGE[stage].n},c=cmdrSoldier(),R=c.reg;
 const run=(n,f)=>{for(let i=0;i<n;i++){over=false;R.gone=false;R.routing=false;c.dead=false;f&&f(i);step(DT);over=false;R.gone=false;viewStep(DT);aimTick(DT);updateCam();fpTick(DT)}};
 // an open strip to run on
 let X=0,Z=0,bd=1e9;for(let x=-80;x<40;x+=6)for(let z=-60;z<60;z+=6){let q=0;for(let a=0;a<=44;a+=2)if(!footFree(x+a,z,1.6))q+=2;if(q<bd){bd=q;X=x;Z=z}}
 for(const r of regs)if(r!==R)for(const s of r.soldiers){s.cd=1e9}
 const put=()=>{c.x=c.px=X;c.z=c.pz=Z;c.mv2=[0,0];c.jy=0;VW.sl=null;VW.st=0;VW.hd=Math.PI/2;VW.mv=[0,0];VW.spr=false;c.hp=c.def.hp;c.sh=c.maxSh||0;VW.rat=0;c.inj=null};
 put();run(20);R.stam=R.stamMax;let top=0,tired=0,x0=c.x;run(600,i=>{c.x=c.x>X+38?X:c.x;if(R.stamLock&&!tired)tired=i*DT;if(tired)return;VW.mv=[0,1];VW.spr=true;top=Math.max(top,Math.hypot(c.vx||0,c.vz||0)<20?Math.hypot(c.vx||0,c.vz||0):0)});o.sprint=+top.toFixed(1);o.sprintFor=+(tired||10).toFixed(1);o.breath=+(VW.pant||0).toFixed(2);
 put();run(30);jumpPress();let h=0;run(80,()=>{h=Math.max(h,c.jy||0)});o.jump=+h.toFixed(2);
 put();R.stam=R.stamMax;run(60,()=>{VW.mv=[0,1];VW.spr=true});const sx=c.x;const sl=slideTry();run(70,()=>{VW.mv=[0,0]});o.slide=sl?+(c.x-sx).toFixed(1):'no';
 put();c.reloadT=0;VW.fpPit=0;VW.rkP=0;run(30);const p0=VW.fpPit;let mx=0;c.wpn='ar';for(let k=0;k<8;k++){c.cd=0;aimShot(c);run(6,()=>{mx=Math.max(mx,VW.fpPit-p0)})}o.kickDeg=+(mx*57.3).toFixed(2);
 put();run(30);const spr0=VW.spread;for(let k=0;k<6;k++)rattle(.13);o.rattle=+(VW.rat||0).toFixed(2);run(3);o.rel=c.def.reload;
 const punch=k=>{const e=makeReg(k,X+2.2,Z,Object.assign({},DEFS[k],{n:1})),s=e.alive[0];army.C.push(s);put();run(2,()=>{s.x=X+2.2;s.z=Z;s.cd=99});s.x=s.px=X+2.2;s.z=s.pz=Z;const h0=s.hp+(s.sh||0),ex=s.x;c.meleeCd=0;meleeStrike();const d=h0-s.hp-Math.max(0,s.sh||0);let far=0;run(50,()=>{s.g.updateMatrixWorld(true);far=Math.max(far,Math.abs(new THREE.Vector3().setFromMatrixPosition((s.rig?s.rig.torso:s.g).matrixWorld).x-ex))});const dead=s.dead;s.dead=true;e.gone=true;s.g.visible=false;return Math.round(d)+(dead?' dead':'')+' thrown '+far.toFixed(1)};
 o.punchGrunt=punch('grunt');o.punchElite=punch('elite');
 const near=makeReg('marine',X+5,Z+5,Object.assign({},DEFS.marine,{n:2}));put();run(40,()=>{near.x=X+5;near.z=Z+5;near.order=null});o.led=near.led>simT;
 // the view, with enemies in front
 put();const E=[];for(const [k,dx,dz] of [['elite',16,-3],['grunt',12,2.5],['grunt',20,5],['brute',26,-7]]){const e=makeReg(k,X+dx,Z+dz,Object.assign({},DEFS[k],{n:1})),s=e.alive[0];s.x=s.px=X+dx;s.z=s.pz=Z+dz;s.ang=-Math.PI/2;s.cd=99;e.spotU=true;army.C.push(s);E.push(s)}
 put();run(40,()=>{for(const s of E){s.reg.spotU=true;s.cd=99;s.reg.order=null}});for(const s of E)s.g.visible=true;paused=true;renderer.render(scene,camera);fpDraw();o.marked=VISP.filter(m=>m.visible).length;return [o,renderer.domElement.toDataURL('image/jpeg',.88)]},stage).catch(e=>e.message+e.stack);
if(typeof r==='string')console.log(stage,r.slice(0,600));else{console.log(JSON.stringify(r[0]));fs.writeFileSync('/tmp/arm/rf_'+stage+'.jpg',Buffer.from(r[1].split(',')[1],'base64'))}}
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,4)));await b.close()})();
