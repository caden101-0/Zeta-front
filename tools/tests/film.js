// a short film of one unit: runs in, bends, plants, fires, is shot, falls. node film.js elite [dir] [out] -> /tmp/arm/film_OUT/0000.jpg ...
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');(async()=>{
const kind=process.argv[2]||'elite',dir=process.argv[3]||'/tmp/prev',out='/tmp/arm/film_'+(process.argv[4]||'new');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file://'+dir+'/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);await ev(()=>{localStorage.clear()});await p.reload();await p.waitForTimeout(1500);
await ev(kind=>{window.requestAnimationFrame=()=>0;const m=$('mmenu');if(m)m.style.display='none';adm.on=true;loadMap(layId('ridges','autumn',91));initBattle();started=true;paused=true;cine=null;if(deploy)deployEnd();intro=null;
 let X=0,Z=0,bd=1e9;for(let x=-90;x<90;x+=5)for(let z=-90;z<90;z+=5){let q=0;if(cpts.some(q=>Math.hypot(q.x-x,q.z-z)<16))continue;for(let a=-12;a<=6;a+=2)for(let c=-6;c<=8;c+=2){q+=Math.abs(H(x+a,z+c)-H(x,z));if(!footFree(x+a,z+c,1))q+=3}if(q<bd){bd=q;X=x;Z=z}}
 for(const r of regs)for(const q of r.soldiers)q.g.visible=false;if(shroudMesh)shroudMesh.visible=false;const f0=makeReg('marine',X+14,Z,Object.assign({},DEFS.marine,{n:1})),e=f0.alive[0];e.g.visible=false;
 const D=DEFS[kind],r=makeReg(kind,X,Z,Object.assign({},D,{n:1,look:'major'})),s=r.alive[0];s.id=3;s.ph=0;lodSoldier(s,true);s.x=X-9.5;s.z=Z+1.5;s.ang=Math.PI/2+.25;let v=0,t=0,nh=3.6;
 const C=new THREE.PerspectiveCamera(30,560/480,.2,900);renderer.setPixelRatio(1);renderer.setSize(560,480,false);const big=(D.scale||1);let cx=s.x;
 window.FR=()=>{for(let i=0;i<4;i++){const dt=1/120;t+=dt;simT+=dt;if(s.rag){ragStep(s,dt);continue}if(s.dead)continue;const sp=t<.35?0:t<2.3?D.spd*1.15:0;v+=clamp(sp-v,-20*dt,11*dt);s.ang=t<2?s.ang+clamp(angDiff(s.ang,Math.atan2(X-s.x+.5,Z-s.z)),-2.6*dt,2.6*dt):turnToward(s.ang,Math.PI/2,5*dt);
  s.vx=Math.sin(s.ang)*v;s.vz=Math.cos(s.ang)*v;s.x+=s.vx*dt;s.z+=s.vz*dt;s.moving=v>.8;const aim=t>2.35;s.tgt=aim?e:null;s.aimT=aim?9:0;if(aim&&t<5.1&&(s._f=(s._f||.3)-dt)<=0){s._f=t%1<.6?.13:.5;s.rec=1;s.mz=.04}
  if(t>nh&&t<5.1){nh+=.5;s.lastHit=simT;s.lastAmt=nh>4.5?34:15;if(kind==='brute')s.hp-=s.def.hp*.12;s.flinch=1;s.flinchA=nh>4.5?1.2:.85;s.flinchV=0;s.flinchDir=nh%1>.5?1:-1;s.hitA=s.ang+.4*s.flinchDir}
  s.g.position.set(s.x,H(s.x,s.z),s.z);s.g.rotation.set(0,s.ang,0);animHuman(s,dt,aim);
  if(t>5.2){s.hitA=s.ang+.2;s.killPush=1.2;s.hitY=1.1;s.lastAmt=30;s.dead=true;s.g.updateMatrixWorld(true);s.rag=ragNew(s)}}
  for(const q of regs)for(const o of q.soldiers)o.g.visible=o===s;cx+=(s.x-cx)*.12;const y=H(X,Z);C.position.set(cx+4.6*big,y+1.7*big,Z+6.2*big);C.lookAt(cx+.3,y+.85*big,Z);C.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;renderer.render(scene,C);return renderer.domElement.toDataURL('image/jpeg',.9)}},kind);
for(let i=0;i<204;i++)fs.writeFileSync(out+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from((await ev(()=>FR())).split(',')[1],'base64'));
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,4)));await b.close()})();
