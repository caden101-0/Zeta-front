global.window={innerWidth:800,innerHeight:600,addEventListener(){},devicePixelRatio:1};
const noop=()=>{};
const el=()=>({style:{},classList:{toggle(){}},querySelector:()=>el(),querySelectorAll:()=>({forEach(){}}),appendChild(){},addEventListener(){},setPointerCapture(){},getBoundingClientRect:()=>({top:0,height:1}),set innerHTML(v){},set textContent(v){}});
global.document={body:{classList:{add(){},remove(){}}},querySelectorAll:()=>({forEach(){}}),getElementById:()=>el(),createElement:()=>el()};
global.navigator={};global.performance={now:()=>0};global.requestAnimationFrame=noop;
function V(){return {set(){return this},setRGB(){},setHex(){},setScalar(){},add(){},copy(){return this},lookAt(){},x:0,y:0,z:0}}
const M=function(){return {position:V(),rotation:V(),scale:V(),material:{color:V(),emissive:V(),dispose(){}},add(){},remove(){},lookAt(){},updateMatrix(){},setMatrixAt(){},matrix:{},visible:true,userData:{}}};
global.THREE=new Proxy({},{get:(t,k)=>{if(k==='Color')return function(){return {setRGB(){},r:0,g:0,b:0}};if(k==='Float32BufferAttribute')return function(){};
 return function(){const o=M();o.attributes={position:{count:0}};o.rotateX=()=>o;o.rotateZ=()=>o;o.aspect=1;o.updateProjectionMatrix=noop;o.setSize=noop;o.setAttribute=noop;o.setFromCamera=noop;o.ray={intersectPlane:()=>true};o.render=noop;o.setPixelRatio=noop;o.set=noop;o.shadowMap={};o.shadow={mapSize:V(),camera:{}};o.target=M();o.traverse=noop;o.computeVertexNormals=noop;o.children=[];return o;}}});
require((process.env.GAME || __dirname + '/../game.js'));
const g=window.__game; g.mission(process.env.MM); g.launch();
const MS=g.mis(); console.log('regs',g.regs().map(r=>r.def.name+':'+r.side).join(' '));
let t=0,tk=0;
for(;t<400&&!g.over();t+=0.05){ g.step(0.05); tk+=0.05;
  if(process.env.GO&&tk>2){tk=0; const us=g.regs().filter(r=>r.side==='U'&&!r.gone&&!(MS.allies||[]).includes(r)); const tg=(MS.type==='hunt'?MS.marks:g.regs().filter(r=>r.side==='C')).find(r=>!r.gone&&r.alive.length); if(tg)us.forEach(r=>{if(!r.order||r.order.type!=='attack'||r.order.target.gone)r.order={type:'attack',target:tg};}); } }
const a=g.army();console.log('t',t.toFixed(0),'U',a.U.length,'C',a.C.length,'over',g.over());
g.regs().forEach(r=>console.log(r.def.name,r.soldiers.filter(s=>!s.dead).length+'/'+r.def.n,r.gone?'gone':''));
