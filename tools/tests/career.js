// career mode: its own saves, a Marine with no story, and Story left exactly as it was: node career.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/arm/career_'+n+'.jpg',type:'jpeg',quality:85});
const st=()=>ev(()=>JSON.stringify({game:GAME,slot:SLOT.n,cr:camp.cr,story:camp.st&&camp.st.on,life:camp.life,rank:rankIx(),men:((camp.sqm||[])[0]||{m:[]}).m.filter(Boolean).length,gun:camp.load&&camp.load.p,fight:!!camp.site,map:R3.on,gal:gal.on,hill:!!(camp.site&&camp.site.sm),planet:camp.planet}));
// a story campaign in progress first
await ev(()=>{localStorage.clear();newGame();camp.cr=4321;camp.st.i=3;campSave();save.credits=55;writeSave();menuShow()});const story=await ev(()=>localStorage.getItem('zeta.camp'));
await p.click('[data-game=career]');await W(400);console.log('career tab ',await st());await shot('menu');
await p.click('#mmNew');await W(5000);console.log('new career ',await st());await shot('start');
console.log('words      ',await ev(()=>JSON.stringify({line:SY.line(),spot:SY.spot(),card:SY.card(),jobs:JOBS.list().length,life:LIFE.open(),early:EARLY.st()})));
const base=await ev(()=>{if(!R3.on){galArrive(WNB.reach);const l=$('wLand')||$('wBeach');if(l)l.click()}const a=reachState().areas.find(q=>q.own==='U');const s=reachState();s.x=RAB[a.id].x;s.z=RAB[a.id].z;hubEnter(a.id);return a.id});await W(6000);console.log('base',base,await ev(()=>HUB.on+' | '+$('hubui').innerText.replace(/\s+/g,' ').slice(0,200)));await shot('base');
await ev(()=>{hubLeave()});await W(500);
// a battle: does it start with our two men and nobody from the story?
const fight=await ev(()=>{const s=reachState();let n=s.areas.find(a=>rForce(a.id,'C')>=1);if(!n){n=s.areas.find(a=>a.own!=='U');n.g=(n.g||0)+40}s.x=RAB[n.id].x;s.z=RAB[n.id].z;reachBattle(n.id);return n.id});await W(6000);console.log('fight',fight,await ev(()=>JSON.stringify({started,ours:regs.filter(r=>r.side==='U').map(r=>(r.name||r.def.name)+':'+r.soldiers.length),theirs:regs.filter(r=>r.side==='C').length})));await shot('fight');
await p.reload();await W(2500);console.log('reload     ',await st(),'story untouched',await ev(s=>localStorage.getItem('zeta.camp')===s,story));
await p.click('[data-game=story]');await W(500);console.log('story tab  ',await st(),'old store',await ev(()=>save.credits),await ev(()=>$('mmenu').innerText.replace(/\s+/g,' ').slice(0,190)));
console.log('errs',JSON.stringify(errs));await b.close()})();
