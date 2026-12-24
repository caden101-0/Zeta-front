const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(1200);
const ev=(s,a)=>p.evaluate(s,a);const W=t=>p.waitForTimeout(t);
const click=async t=>{await p.getByRole("button",{name:t}).first().click()};
await ev(()=>{localStorage.clear()});await p.reload();await W(1500);
await ev(()=>{camp=campNew();$('mmenu')&&($('mmenu').style.display='none');showHub()});await W(3000);
await ev(()=>{camp=campNew();camp.t=70;camp.planet=null;camp.roster=['marines'];camp.gv=3;camp.lib=PLANETS.map(()=>false);camp.disc={};for(const k in WNB)camp.disc[k]=1;camp.trail=[];for(let x=250;x<3900;x+=200)for(let y=200;y<2300;y+=200)camp.trail.push([x,y]);camp.gx=1000;camp.gy=1100;camp.intro=1;const w=warInit();for(let i=0;i<1600;i++)sStep(.05);w.scool=1e9;galShow()});await W(4000);
const at=async(js,f,w)=>{console.log(await ev(js));await W(w||4000);await p.screenshot({path:f})};
await at(()=>{gal.follow=false;camp.tg=null;const f=sList().filter(c=>c.f==='C'&&sHere(c)&&!c.foe&&c.ships>3)[0]||sList().filter(c=>sHere(c)&&c.ships>2)[0];gal.z=1.3;camp.gx=f.x+130;camp.gy=f.y+110;gal.cx=f.x+60;gal.cy=f.y+50;f.st='rest';return sName(f)+' pel '+smallFleet()},'/tmp/arm/sc1.png',7000);
await at(()=>{camp.cruiser=true;camp.roster=Array(8).fill('marines');camp.f.f3=1;camp.f.ds=1;return 'cruiser '+smallFleet()},'/tmp/arm/sc2.png',6000);
console.log('errs',errs.slice(0,3));await b.close()})();
