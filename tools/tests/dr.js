// doorways: a squad holds the ground floor of a building, another lines up on the door and clears it. Both ways round, plus men walking through every door
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const m=$('mmenu');if(m)m.style.display='none';camp=campNew();camp.intro=1;camp.xp=900;
window.go=(area)=>{const s=reachState();s.kask=null;const a=s.areas.find(y=>y.id===area);a.own='U';a.g=120;for(const b of s.bands)if(b.f==='C'&&!b.ex){b.down=0;b.at=area;b.to=null;b.x=RAB[area].x;b.z=RAB[area].z;b.troops=60;break}reachBattle(area);if(window.MAPID)loadMap(MAPID);initBattle();started=true;paused=false;cine=null;if(deploy)deployEnd();intro=null;for(const r of regs.slice())if(!r.struct){r.gone=true;for(const s of r.soldiers){s.dead=true;battle.remove(s.g)}}regs=regs.filter(r=>r.struct);army={U:[],C:[]};rw=null;mis=null};
window.shot=(x,z,ox,oy,oz,ly)=>{visuals();renderer.setSize(1180,820,false);camera.aspect=1180/820;camera.fov=40;camera.updateProjectionMatrix();camera.position.set(x+ox,H(x,z)+oy,z+oz);camera.lookAt(x,H(x,z)+(ly||1),z);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',.88)}});
for(const [i,mapid] of ['plains','lay'].entries()){
const r=await p.evaluate(([i,mapid])=>{const out=[],log=[];window.MAPID=mapid==='lay'?Object.keys(MAPS).find(k=>/^lay_town/.test(k))||Object.keys(MAPS).find(k=>/^lay/.test(k)):mapid;go('sword');log.push(MAP.id+' buildings '+hbs.length);const b=hbs[0];if(!b)return {out,log};
const nav=b.doors.map(D=>{const a=brkAt(D,4.5,0),c=brkAt(D,-3,0);const pth=findPath(a[0],a[1],c[0],c[1]);return pth?pth.length:'none'});log.push('paths through doors '+nav);
if(!i)out.push(['out',shot(b.x,b.z,11,5,14)]);
for(const [side,def,att] of [['A','grunt','marine'],['B','marine','grunt']]){for(const r of regs.slice())if(!r.struct){r.gone=true;for(const s of r.soldiers){s.dead=true;battle.remove(s.g)}}regs=regs.filter(r=>r.struct);
const D=b.doors[2],q=makeReg(def,b.x+1,b.z+1.6),a=makeReg(att,b.x+3,b.z+20);for(const s of q.soldiers){s.x=b.x+(rnd()-.5)*6;s.z=b.z+1+rnd()*3}q.ai.alert=a.ai.alert=true;q.hold=true;for(const s of q.soldiers)s.hp=s.def.hp*(side==='A'?2:.6);
for(let k=0;k<60;k++){step(1/30)}if(side==='A')out.push(['hold'+i,shot(b.x,b.z+5,3,3.2,9,1.2)]);
a.brkCd=0;const ok=brkStart(a,b);const L=[];let ph='',thr=0,inn=0,tmax=0;for(let k=0;k<900&&(a.brk||k<5);k++){step(1/30);if(a.brk&&a.brk.ph!==ph){ph=a.brk.ph;L.push(ph+'@'+(k/30).toFixed(1));}
if(a.brk&&a.brk.ph==='stack'&&k===Math.round(30*4))out.push(['stack'+i+side,shot(b.x,b.z+7,5.5,3,8.5,1)]);if(a.brk&&a.brk.ph==='in'&&!thr&&a.alive.some(m=>m.dkT)){thr=1;for(let n=0;n<6;n++)step(1/30);out.push(['in'+i+side,shot(b.x,b.z+7,4.5,2.4,6.5,1.2)])}
inn=Math.max(inn,a.alive.filter(m=>hbInside(b,m)).length)}
log.push(side+' started '+ok+' '+L.join(' ')+' ended '+(simT|0)+' most inside '+inn+' attackers left '+a.alive.length+' defenders left '+q.alive.length);}
// walk one squad through the building again and again
for(const r of regs.slice())if(!r.struct){r.gone=true;for(const s of r.soldiers){s.dead=true;battle.remove(s.g)}}regs=regs.filter(r=>r.struct);const w=makeReg('marine',b.x-14,b.z);const T=[];for(const [x,z] of [[14,0],[0,14],[-14,0],[0,14]]){w.order={type:'move',x:b.x+x,z:b.z+z};w.hbUp=false;let k=0;for(;k<1500&&(w.order||w.alive.some(m=>Math.hypot(m.x-w.x,m.z-w.z)>9));k++)step(1/30);T.push((k/30).toFixed(0)+'s/'+w.alive.filter(m=>Math.hypot(m.x-w.x,m.z-w.z)>9).length)}log.push('walk through '+T);
return {out,log}},[i,mapid]);
console.log(r.log.join('\n'));for(const [n,u] of r.out)fs.writeFileSync('/tmp/arm/dr_'+n+'.jpg',Buffer.from(u.split(',')[1],'base64'));}
console.log('errs',JSON.stringify([...new Set(errs)].slice(0,5)));await b.close()})();
