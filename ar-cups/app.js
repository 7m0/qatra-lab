const $=id=>document.getElementById(id),view=$('view'),msg=$('msg'),go=$('go'),lens=$('lens'),back=$('back'),alt=$('alt');
let live=false,found=false,started=0,done=false,glass,root,scene,air=false,timeout;
const demo=()=>location.replace(location.pathname+'?demo=1');
$('demo').onclick=alt.onclick=demo;
function hint(){
 msg.textContent=!found?'وجّه الكاميرا إلى بطاقة المختبر كاملةً وثبّت جهازك.':done?'لاحظْ جيّدًا: على أيِّ كأسٍ تجمّعت القطرات؟ وما الشكلُ الذي رسمته؟ احفظْه، ثمّ ارجعْ إلى الباب لتفتحَ القفل.':started?'راقب السطح الخارجي لكلّ كأس.':'تذكّرْ تنبّؤَك: على أيِّ كأسٍ ستتجمّعُ القطرات؟';
 go.hidden=!found||!!started;lens.hidden=!found;back.hidden=!done;alt.hidden=found||!live
}
go.onclick=()=>{started=performance.now();hint()};
lens.onclick=()=>{air=!air;lens.setAttribute('aria-pressed',air);lens.textContent=air?'إخفاء العدسة':'🔍 عدسة الهواء';if(!done)msg.textContent=air?'تمثّل النقاط بخار الماء في الهواء. راقب حركتها قرب الكأسين.':'راقب الكأسين.'};
back.onclick=()=>{window.close();msg.textContent='ارجعْ إلى التبويبِ السابق'};
function fail(){clearTimeout(timeout);msg.hidden=$('bar').hidden=true;$('start').hidden=false;$('openCam').hidden=true;$('fail').textContent='تعذّر تشغيل الكاميرا. يمكنك متابعة التجربة بدونها.';document.querySelectorAll('video').forEach(v=>v.srcObject?.getTracks().forEach(t=>t.stop()))}
$('openCam').onclick=()=>{if(!navigator.mediaDevices?.getUserMedia)return fail();$('openCam').disabled=true;$('fail').textContent='جارٍ تجهيز المختبر…';const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js';s.onload=()=>boot(true);s.onerror=fail;document.head.append(s);timeout=setTimeout(fail,35000)};
if(location.search.includes('demo=1'))boot(false);
function boot(cam){
 live=cam;found=!cam;document.body.classList.toggle('live',cam);
 view.innerHTML='<a-scene '+(cam?'mindar-image="imageTargetSrc: ./targets.mind; uiLoading:no; uiScanning:no; uiError:no; maxTrack:1"':'')+' renderer="alpha:true;antialias:true;colorManagement:true" loading-screen="enabled:false" xr-mode-ui="enabled:false" device-orientation-permission-ui="enabled:false"><a-camera position="0 0 0" look-controls="enabled:false" wasd-controls="enabled:false" near="0.01"></a-camera><a-entity id="target" '+(cam?'mindar-image-target="targetIndex:0"':'')+'></a-entity></a-scene>';
 scene=view.firstChild;let target=$('target');
 function show(){clearTimeout(timeout);$('start').hidden=true;msg.hidden=$('bar').hidden=false;hint()}
 scene.addEventListener('arError',fail);scene.addEventListener('arReady',show);
 target.addEventListener('targetFound',()=>{found=true;show()});target.addEventListener('targetLost',()=>{found=false;hint()});
 function setup(){root=new THREE.Group();target.object3D.add(root);if(cam)root.rotation.x=Math.PI/2;else{
 function resize(){root.position.set(0,-.112,-Math.max(.97,.69*innerHeight/innerWidth));root.rotation.x=.32}
 resize();addEventListener('resize',resize);let x;view.onpointerdown=e=>{x=e.clientX;view.setPointerCapture(e.pointerId)};view.onpointermove=e=>{if(x!=null){root.rotation.y+=(e.clientX-x)*.009;x=e.clientX}};view.onpointerup=view.onpointercancel=()=>x=null;show()}
 build();}if(scene.hasLoaded)setup();else scene.addEventListener('loaded',setup,{once:true})
}
function build(){
 const T=THREE,water=[],dots=[],sphere=new T.SphereGeometry(1,14,10),mat=(color,opacity=1)=>new T.MeshStandardMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,roughness:.26,side:T.DoubleSide});
 function add(g,m,x,y,z,parent=root){let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o}
 const cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,64),ice=mat(0xe2fbff,.86),rim=mat(0xeaffff),drop=mat(0x0061a8,.88),shine=mat(0xffffff),vapor=new T.MeshBasicMaterial({color:0xffed92,transparent:true,opacity:.78});
 root.add(new T.HemisphereLight(0xffffff,0xb6d8ff,0.62));let light=new T.DirectionalLight(0xffffff,.46);light.position.set(-2,4,3);root.add(light);
 if(!live){add(new T.BoxGeometry(1.48,.07,.88),mat(0xe2b478),0,-.044,0);add(new T.BoxGeometry(1.07,.009,.66),mat(0xfff8e7),0,-.005,0)}
 for(let side of [-1,1]){
 let x=.238*side,cold=side<0;
 add(cyl(.17,.144,.39),mat(0xa8eafa,.19),x,.2,0).renderOrder=3;
 add(cyl(.158,.137,.284),mat(cold?0x44b2f9:0xffcf91,.73),x,.16,0).renderOrder=1;
 for(let [h,r] of [[.395,.17],[.014,.144],[.302,.159]])add(new T.TorusGeometry(r,.005,10,64),rim,x,h,0).rotation.x=Math.PI/2;
 if(cold)for(let i=0;i<5;i++){let a=i*2.4;let cube=add(new T.BoxGeometry(.076,.077,.077),ice,x+.093*Math.cos(a),.312+.023*Math.sin(i),.09*Math.sin(a));cube.rotation.set(i*.46,i,.23);cube.renderOrder=2}
 let tex=new T.TextureLoader().load(cold?'cold.png':'warm.png');tex.colorSpace=T.SRGBColorSpace;
 let label=add(new T.PlaneGeometry(.34,.097),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide}),x,.051,.237);label.rotation.x=-.75;label.renderOrder=7;
 for(let i=0;i<44;i++){let a=i*2.4;dots.push({o:add(sphere,vapor,0,0,0),x,a,cold,i})}
 }
 function bead(u,h,r,delay,run=0){let o=add(sphere,drop,0,0,0);o.renderOrder=5;let s=add(sphere,shine,-.23,.28,.91,o);s.scale.setScalar(.26);s.renderOrder=6;water.push({o,u,h,r,delay,run})}
 for(let j=0;j<10;j++)for(let k=-8;k<=8;k++){let x=k*.016,y=j*.016;if((y<=.035&&Math.abs(x)<.104)||Math.hypot(x+.08,y-.033)<.036||Math.hypot(x+.009,y-.078)<.061||Math.hypot(x-.072,y-.038)<.042)bead(x,.151+y,.008,Math.random()*.63)}
 for(let i=0;i<56;i++)bead((i%2?1:-1)*(.125+Math.random()*.023),i<3?.24:.095+Math.random()*.245,.002+Math.random()*.004,Math.random()*.48,i<3?.075:0)
 const q=new T.Quaternion(),up=new T.Vector3(1,0,0);
 function tick(now){
 if(live&&found){root.parent.getWorldQuaternion(q);let angle=new T.Euler().setFromQuaternion(q,'YXZ').x;root.rotation.x=Math.min(Math.PI/2,Math.max(.34,.36-angle));root.position.y=-.12;root.scale.setScalar(.85)}
 let p=started?Math.min(1,(now-started)/4700):0;if(p>=1&&!done){done=true;hint()}
 for(let {o,u,h,r,delay,run} of water){let t=Math.max(0,Math.min(1,(p-delay)*3)),y=h-run*Math.max(0,p-.45)*1.7;let rad=.147+y*.067;o.position.set(-.238+u,y,Math.sqrt(Math.max(.0001,rad*rad-u*u)));o.scale.set(r*t,r*t*(run?1.65:1),r*t);o.visible=t>0}
 for(let {o,x,a,cold,i} of dots){o.visible=air;if(!air)continue;let t=(now/3600+i*.421)%1,r=.168+.232*Math.max(0,1-t*1.26)**2;o.position.set(x+(cold?r*Math.cos(a):.74*t-.37),.09+i%13*.022,cold?r*Math.sin(a):.2+.045*Math.sin(a));o.material=cold&&t>.79?drop:vapor;o.scale.setScalar(cold&&t>.79?.008:.0045);o.renderOrder=4}
 requestAnimationFrame(tick)}requestAnimationFrame(tick)
}
