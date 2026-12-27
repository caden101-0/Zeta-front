// the Strays' farm: node dairy.js out hour [views: x,z,yaw[,pitch];... or top] [flags,...] . Four pictures to a sheet, /tmp/arm/<out>.jpg
const {chromium}=require('/opt/npm-tools/node_modules/playwright');const [,,out='home',hour='16',views='0,24,0;0,1,0;-2,-9,0.5;top',flags='']=process.argv;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{const t=m.text();if((m.type()==='error'||m.type()==='warning')&&!/ERR_|Failed to load|GPU stall|GL Driver/.test(t)&&errs.length<6)errs.push(t.slice(0,600))});
await p.context().route('**/*three*.js',r=>r.fulfill({path:'/tmp/prev/three.min.js',contentType:'application/javascript'}));await p.goto('file:///tmp/prev/index.html');await p.waitForTimeout(3000);
const r=await p.evaluate(async([hour,views,flags])=>{SY.arrive=()=>{};$('mmenu')&&($('mmenu').style.display='none');camp=campNew();camp.intro=1;camp.t=((hour-8+24)%24)/24*DAY;const f={squad:1,dog:1,b_hill:1,b_ride:1,b_farm:1,b_tone:1,b_relay:1,b_tea:1};for(const k of flags.split(',').filter(Boolean))f[k]=1;camp.st={v:6,i:6,f,b:{roark:4,theo:3,doc:3,cas:5,eli:0,sael:0,harrow:0},nm:'Rook',dog:'Radar',logs:[],heard:{},day:0,on:1};worldLand('reach');reachState();reachShow();await new Promise(r=>setTimeout(r,900));const t0=performance.now();HOME.enter();const t1=performance.now();
R3.on=false;const out=[],inf=[];const W=1180,H_=820;renderer.setPixelRatio(1);renderer.setSize(W,H_,false);
for(const v of views.split(';')){const top=v==='top',q=top?[0,8,0,0]:v.split(',').map(Number);HUB.x=q[0];HUB.z=q[1];HUB.yaw=q[2];HUB.face=q[2]+Math.PI;HUB.pit=q[3]||0;HUB.ck=1;for(let i=0;i<40;i++)hubTick(1/30);if(top){const c=HUB.cam;c.position.set(0,52,46);c.lookAt(0,0,-2);camera.position.copy(c.position);camera.quaternion.copy(c.quaternion)}renderer.shadowMap.autoUpdate=true;renderer.render(scene,camera);
inf.push(renderer.info.render.calls+' calls '+(renderer.info.render.triangles/1000|0)+'k near '+HUB.near);out.push(renderer.domElement.toDataURL('image/jpeg',.9));await new Promise(r=>setTimeout(r,20))}
return {ms:Math.round(t1-t0),tw:!!HUB.tw,inf,out,n:STORY.CP?STORY.CP.folk.length:-1,hr:clockHour()}},[+hour,views,flags]).catch(e=>({err:e.message.slice(0,1200)}));
if(r.err)console.log(r.err);else{r.out.forEach((u,i)=>require('fs').writeFileSync('/tmp/arm/hm_'+i+'.jpg',Buffer.from(u.split(',')[1],'base64')));require('child_process').execFileSync('python3',['-c',`
import sys
from PIL import Image
n=int(sys.argv[2]);c=1 if n<2 else 2;s=(1003,697);W=Image.new('RGB',(s[0]*c,s[1]*((n+c-1)//c)))
for i in range(n): W.paste(Image.open('/tmp/arm/hm_%d.jpg'%i).resize(s,Image.LANCZOS),((i%c)*s[0],(i//c)*s[1]))
W.save('/tmp/arm/%s.jpg'%sys.argv[1],quality=86)`,out,String(r.out.length)]);console.log(out,'made in',r.ms+'ms','new look',r.tw,'people',r.n,'hour',r.hr,r.inf.join(' | '))}
console.log('errs',JSON.stringify(errs.slice(0,4)));await b.close()})();
