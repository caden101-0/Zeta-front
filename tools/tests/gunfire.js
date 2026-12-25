// you fire every gun at three frozen Brutes for four seconds: what flies, the damage, reloads -> /tmp/arm/gunfire.jpg
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
const fs=require('fs');const sv=(n,u)=>fs.writeFileSync('/tmp/arm/'+n+'.jpg',Buffer.from(u.split(',')[1],'base64'));
await ev(()=>{const s=reachState();let x=s.areas.find(y=>y.id==='flats');x.own='C';reachBattle(x.id)});await W(7000);
console.log(await ev(()=>{started=true;paused=false;cine=null;if(deploy)deployEnd();intro=null;window.requestAnimationFrame=()=>0;renderer.setPixelRatio(1);const c0=cmdrSoldier();rw&&(rw.gv=[],rw.c=0,rw.u=0);
for(const r of regs)for(const s of r.alive.slice())if(r!==c0.reg&&!r.def.struct){s.hp=0;kill(s)}for(const r of regs)if(r!==c0.reg&&!r.def.struct)r.gone=true;
window.PAD=null;navigator.getGamepads=()=>PAD?[PAD]:[];window.pad=o=>{PAD={connected:true,axes:o.ax||[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:(o.b||[]).includes(i),value:(o.b||[]).includes(i)?1:0}))}};pad({});
window.fr=(n,f)=>{for(let i=0;i<n;i++){over=false;f&&f(i);pollPad(1/30);vehInput(1/30);step(1/30);over=false;roofHud();vehTip();viewStep(1/30);updateCam()}};window.tap=b=>{pad({b:[b]});fr(2);pad({});fr(2)};
window.shot=()=>{visuals();updateCam();renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',.9)};
adm.on=true;adm.frz=true;adm.god=true;setView('fp');fr(40);const out=[];window.out=out;window.C0=c0;c0.x=-70;c0.z=0;fr(3);
window.aim=(t)=>{for(let i=0;i<30;i++){const R=aimRay(),dx=t.x-R.o.x,dz=t.z-R.o.z,l=Math.hypot(dx,dz);VW.hd+=angDiff(Math.atan2(R.d.x,R.d.z),Math.atan2(dx,dz));VW.fpPit=clamp(VW.fpPit+(Math.atan2(H(t.x,t.z)+(t.elv||0)+(t.def.aimY||1)-R.o.y,l)-Math.asin(R.d.y)),-.7,.7);fr(1)}};
let OX=-70,OZ=0;{let bs=1e9;for(let x=-120;x<40;x+=5)for(let z=-110;z<110;z+=5){let n=0;for(const o of OBS){const a=o.x-x,b=o.z-z;if(a>-6&&a<48&&Math.abs(b)<5)n++}if(n<bs){bs=n;OX=x;OZ=z}}out.push('open spot '+OX+','+OZ+' obs '+bs)}const go=(k,n)=>{if(VW.ride){dismount(cmdrSoldier(),0);for(const q of regs)if(q.def.veh&&!q.def.struct){for(const s of q.alive.slice()){s.hp=0;kill(s)}q.gone=true}for(const q of regs)if(q.side==='C'&&!q.def.struct){for(const s of q.alive.slice()){s.hp=0;kill(s)}q.gone=true}}c0.x=OX;c0.z=OZ;c0.hp=c0.def.hp;fr(4);makeReg(k,OX+4,OZ+2,n?Object.assign({},DEFS[k],{n}):undefined);fr(5);tap(0);fr(20);return VW.ride};
document.body.classList.remove('cine');for(const e of document.querySelectorAll('button'))if(/Skip flyover/.test(e.textContent))e.style.display='none';window.GO=go;$('sndHint')&&$('sndHint').remove();
return out.join('\n')}).catch(e=>e.message.slice(0,900)));
await ev(()=>{window.OX0=cmdrSoldier().x;window.OZ0=cmdrSoldier().z;let bs=1e9;for(let x=-120;x<40;x+=5)for(let z=-110;z<110;z+=5){let n=0;for(const o of OBS){const a=o.x-x,b=o.z-z;if(a>-6&&a<52&&Math.abs(b)<7)n++}if(n<bs){bs=n;OX0=x;OZ0=z}}window.aimAt=t=>{for(let i=0;i<3;i++){camera.updateMatrixWorld();updateCam();const R=aimRay(),dx=t.x-R.o.x,dz=t.z-R.o.z,l=Math.hypot(dx,dz);VW.hd+=angDiff(Math.atan2(R.d.x,R.d.z),Math.atan2(dx,dz));VW.fpPit=clamp(VW.fpPit+(Math.atan2(H(t.x,t.z)+(t.def.aimY||1)-R.o.y,l)-Math.asin(R.d.y)),-.7,.7)}}});
const ks=process.argv[2]?process.argv[2].split(','):await ev(()=>Object.keys(WPN));
const u=await ev(ks=>{const W=300,Q=200,cols=8,cv=document.createElement('canvas');cv.width=W*cols;cv.height=Q*Math.ceil(ks.length/cols);const g=cv.getContext('2d'),log=[];renderer.setSize(W,Q,false);camera.aspect=W/Q;camera.updateProjectionMatrix();adm.god=false;adm.frz=true;const c0=C0;c0.x=OX0;c0.z=OZ0;fr(3);
ks.forEach((k,i)=>{const far=/snp|rail|dmr|lance|hbr|ranch/.test(k)?40:/gl|masher|rl|furnace/.test(k)?26:14;c0.x=OX0;c0.z=OZ0;c0.hp=c0.def.hp=9999;fr(2);const r=makeReg('brute',OX0+far,OZ0,Object.assign({},DEFS.brute,{n:3,hp:90000}));for(const s of r.alive){s.hp=90000;s.def.hp=90000;s.sh=0}VW.hd=Math.PI/2;VW.fpPit=0;equip(c0,k);c0.mag=c0.def.mag;c0.reloadT=0;c0.cd=0;fr(20);
 const kinds={};let shots=0,rel=0,lastM=c0.mag,seen=new Set();const h0=r.alive.reduce((a,s)=>a+s.hp+(s.ar||0),0);let snap=false;
 for(let t=0;t<120;t++){aimAt(r.alive[1]||r.alive[0]);pad({b:[7]});fr(1);for(const p of projs)if(p.from===c0&&!seen.has(p)){seen.add(p);kinds[p.kind]=(kinds[p.kind]||0)+1}if(c0.reloadT>0&&!c0._w){c0._w=1;rel++}if(!(c0.reloadT>0))c0._w=0;if(!snap&&t>8&&(VW.shots||0)&&c0.rec>.3){snap=true;fpTick(.016);shot();g.drawImage(renderer.domElement,(i%cols)*W,Math.floor(i/cols)*Q)}}
 pad({});fr(30);const h1=r.soldiers.reduce((a,s)=>a+Math.max(0,s.hp)+(s.ar||0),0);log.push(k.padEnd(8)+' at '+far+' m: '+JSON.stringify(kinds)+' damage a second '+((h0-h1)/4).toFixed(0)+', reloads '+rel+', magazine '+c0.def.mag+', range '+c0.def.range);for(const s of r.alive.slice()){s.hp=0;kill(s)}r.gone=true;fr(2)});
return [cv.toDataURL('image/jpeg',.9),log.join('\n')]},ks).catch(e=>['',e.message.slice(0,900)]);
if(u[0])sv('gunfire',u[0]);console.log(u[1]);console.log('errs',JSON.stringify([...new Set(errs)].slice(0,5)));await b.close()})();
