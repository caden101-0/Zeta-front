// you at the wheel: drives each vehicle, turning, seen from outside -> /tmp/arm/ride.jpg, and checks that wheels, tracks and riders move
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
const ks=(process.argv[2]||'mongoose,hog,scorpion,hail,falcon').split(',');
const u=await ev(ks=>{const W=520,Q=330,cv=document.createElement('canvas');cv.width=W*4;cv.height=Q*ks.length;const g=cv.getContext('2d'),C=new THREE.PerspectiveCamera(34,W/Q,.1,900),log=[];renderer.setSize(W,Q,false);
ks.forEach((k,row)=>{const w=GO(k,2);if(!w){log.push(k+' no ride');return}VW.hd=0;const big={mongoose:1,hog:1.35,scorpion:1.9,hail:1.7,falcon:2.6}[k]||1.6,r=w.rig,a0=r.wheels.length?r.wheels[0].spin.rotation.x:0,p0=[w.x,w.z],lo=[9,-9];
 for(let i=0;i<4;i++){pad({ax:[i>1?(i-2?-.9:.9):0,-1,0,0]});fr(i?22:14,()=>{if(r.wheels.length&&r.wheels[0].y0!==undefined){const b=r.wheels[0].b;lo[0]=Math.min(lo[0],b);lo[1]=Math.max(lo[1],b)}});visuals();if(w.def.fly){}const s=w.ang,ca=Math.cos(s),sa=Math.sin(s),y=w.g.position.y,off=[[4.4,1.7,2.6],[4.8,1.2,0],[3.6,2.2,-4],[-3.6,1.9,4]][i].map(q=>q*big);C.position.set(w.x+ca*off[0]+sa*off[2],y+off[1]+.4,w.z-sa*off[0]+ca*off[2]);C.lookAt(w.x,y+1.1*big*(k==='falcon'?.2:.85),w.z);C.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;renderer.render(scene,C);g.drawImage(renderer.domElement,i*W,row*Q)}
 log.push(k+' went '+Math.hypot(w.x-p0[0],w.z-p0[1]).toFixed(1)+' m, wheel turned '+(r.wheels.length?(r.wheels[0].spin.rotation.x-a0).toFixed(1):'-')+', wheel up/down '+lo.map(q=>q.toFixed(3))+(r.tracks?', track step '+r.tracks.map(t=>(t.p/t.pitch).toFixed(2)):'')+(r.bars?', bars '+r.bars.rotation.y.toFixed(2):'')+', you shown '+cmdrSoldier().g.visible);pad({});fr(3)});
return [cv.toDataURL('image/jpeg',.9),log.join('\n')]},ks).catch(e=>['',e.message.slice(0,900)]);
if(u[0])sv('ride',u[0]);console.log(u[1]);console.log('errs',JSON.stringify([...new Set(errs)].slice(0,5)));await b.close()})();
