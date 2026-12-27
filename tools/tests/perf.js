// where the frame time goes: node perf.js . Big battle: CPU time of the sim and the scene update per frame (worst ones too), draw calls and triangles. The GPU is not real here
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(4000);
for(const [view,type] of [['fp','village'],['fp','forest'],['cmd','village']]){
const r=await p.evaluate(async([view,type])=>{SY.arrive=()=>{};$('mmenu').style.display='none';camp=campNew();camp.intro=1;adm.on=true;adm.god=true;adm.hour=10;adm.map='lay_'+type+'_grass_91';layId(type,'grass',91);fleetSkip=true;LO.mission='clash';startMission2();await new Promise(r=>setTimeout(r,1500));if(cine)cineEnd();if(deploy)deployEnd();if(intro)introEnd();started=true;over=false;paused=true;
const men=()=>regs.reduce((n,r)=>n+(r.gone?0:r.alive.length),0);for(const r of regs)if(r.side==='C'&&!r.struct){r.ai&&(r.ai.alert=true)}
if(view==='fp')setView('fp');const S=[],V=[],T=[],worst=[];const m0=men(),shown=scene.children.length;
for(let i=0;i<1500;i++){const a=performance.now();step(1/30);const b=performance.now();if(i%2===0){viewStep(1/30);visuals();updateCam();fpTick(1/30);hudTick(1/30);atmoTick(1/30);grassTick(1/30)}const c=performance.now();S.push(b-a);if(i%2===0)V.push(c-b);if(i%25===0){await new Promise(r=>setTimeout(r,0))}}
renderer.shadowMap.autoUpdate=true;renderer.render(scene,camera);const full={calls:renderer.info.render.calls,tris:renderer.info.render.triangles};renderer.shadowMap.autoUpdate=false;renderer.render(scene,camera);const noSh={calls:renderer.info.render.calls,tris:renderer.info.render.triangles};
const st=a=>{const q=[...a].sort((x,y)=>x-y);return 'mid '+q[q.length>>1].toFixed(1)+' 95% '+q[q.length*.95|0].toFixed(1)+' 99% '+q[q.length*.99|0].toFixed(1)+' worst '+q[q.length-1].toFixed(0)+' ms'};
let meshes=0,cast=0,lights=0;scene.traverseVisible(o=>{if(o.isMesh){meshes++;if(o.castShadow)cast++}if(o.isPointLight)lights++});
return {men:m0+'->'+men(),sim:st(S),view:st(V),full,noShadowPass:noSh,meshes,cast,lights,programs:renderer.info.programs.length,geos:renderer.info.memory.geometries}},[view,type]).catch(e=>e.message.slice(0,500));console.log(view,type,JSON.stringify(r));await p.reload();await p.waitForTimeout(3500)}
console.log('errs',JSON.stringify(errs.slice(0,3)));await b.close()})();
