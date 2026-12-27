// one health per enemy type on every planet, and the same shot always does the same damage: node hp.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/career_'+n+'.jpg',type:'jpeg',quality:85});
const st=()=>ev(()=>JSON.stringify({game:GAME,slot:SLOT.n,cr:camp.cr,story:camp.st&&camp.st.on,life:camp.life,rank:rankIx(),men:((camp.sqm||[])[0]||{m:[]}).m.filter(Boolean).length,gun:camp.load&&camp.load.p,fight:!!camp.site,map:R3.on,gal:gal.on,hill:!!(camp.site&&camp.site.sm),planet:camp.planet}));
await ev(()=>{localStorage.clear();window.requestAnimationFrame=()=>0;$('mmenu').style.display='none';adm.on=true;loadMap(layId('ridges','autumn',91));initBattle();started=true;paused=true});
const all={};for(const pl of [0,2,4,6]){const o=await ev(p=>{campP=p;clashTune(p);const n0=regs.length,o={};let el=0,tot=0;for(let i=0;i<14;i++){rwSquad('C',60,0,5)}for(let i=0;i<4;i++){brutePack(60,0,4);rebSquad(60,0,4);mixCov(60,0,4,1)}
 for(const r of regs.splice(n0))for(const s of r.soldiers){if(s.reg.side!=='C')continue;tot++;if(s.def.key==='elite'||s.def.key==='brute')el++;(o[s.def.key||'rebel']=o[s.def.key||'rebel']||new Set()).add([s.hp,s.def.sh||0,s.maxAr||0].join('/'));battle.remove(s.g)}
 return {o:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,[...v]])),tough:Math.round(100*el/tot)}},pl);console.log('planet',pl+1,JSON.stringify(o));for(const k in o.o)(all[k]=all[k]||new Set()),o.o[k].forEach(v=>all[k].add(v))}
console.log('one health each',Object.entries(all).map(([k,v])=>k+':'+v.size).join(' '));
console.log('back / front / squad facing away',await ev(()=>{const t=(ang,rf)=>{const r=makeReg('grunt',0,0,Object.assign({},DEFS.grunt,{n:1,hp:1000})),s=r.alive[0];s.hp=1000;s.ang=ang;r.facing=rf;hurt(s,10,20,0,null);const d=1000-s.hp;regs.pop();battle.remove(s.g);return +d.toFixed(1)};const f=Math.PI/2;return JSON.stringify([t(-f,-f),t(f,f),t(f,-f)])}));
console.log('errs',JSON.stringify(errs));await b.close()})();
