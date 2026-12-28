// your rank sets how high skills can go, in Career and Story; levels already earned are kept: node skillcap.js
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1500);
const ev=(s,a)=>p.evaluate(s,a),W=t=>p.waitForTimeout(t);let bad=0;const eq=(n,a,w)=>{a=JSON.stringify(a);w=JSON.stringify(w);if(a!==w)bad++;console.log(a===w?'ok  ':'BAD ',n,a,a===w?'':'wanted '+w)};
const grow=()=>ev(()=>{const X=sxGet();X.a.aim=8;X.f.rifle=5;X.r++;sxAdd('rifle',1e6);return [stageIx(),sxLv('rifle'),sxCap('rifle')]});
await ev(()=>localStorage.clear());await p.reload();await W(2000);await p.click('[data-game=career]');await W(300);await p.click('#mmNew');await W(4000);
eq('career Marine',await grow(),[0,30,30]);
await ev(()=>{SPEC.earn(99999)});eq('career Sergeant',await grow(),[1,50,50]);
await ev(()=>{SPEC.earn(99999);LIFE.earn(1)});eq('kept after ODST',await ev(()=>sxLv('rifle')),50);eq('career ODST',await grow(),[2,75,75]);
await ev(()=>{camp.life=3});eq('Spartan',await grow(),[4,100,100]);
eq('no points spent, Marine',await ev(()=>{camp=campNew();camp.game='career';camp.spec=undefined;camp.life=0;sxAdd('medic',1e6);return sxLv('medic')}),30);
eq('old save past the limit keeps it',await ev(()=>{const X=sxGet();X.l.rifle=62;sxAdd('rifle',1e6);return [sxLv('rifle'),sxCap('rifle')]}),[62,30]);
await p.reload();await W(2000);await p.click('[data-game=story]');await W(300);await p.click('#mmNew');await W(4000);
eq('story Marine',await grow(),[0,30,30]);await ev(()=>{camp.life=2});eq('story Specialist',await grow(),[3,90,90]);
eq('errors',errs,[]);console.log(bad?'FAILED '+bad:'PASS');await b.close();process.exit(bad?1:0)})();
