const $=id=>document.getElementById(id),view=$('view'),msg=$('msg'),go=$('go'),lens=$('lens'),back=$('back'),alt=$('alt');
let live=false,found=false,started=0,done=false,glass,root,scene,air=false,timeout;
const params=new URLSearchParams(location.search),door=Number(params.get('door')),names=['','التوقّع','المقارنة','الاستنتاج','السبب والنتيجة'],titles=['','البحر والهواء','الكأسان','المرآة','تشكّل الغيمة'],num='٠١٢٣٤';
let step=0,action;
if(!names[door]){
 $('start').hidden=true;$('hub').hidden=false;
 document.querySelector('nav').innerHTML=names.map((n,i)=>i?'<a href="?door='+i+'&hub=1">'+num[i]+' · '+n+'<b>'+titles[i]+'</b></a>':'').join('')
}else{document.title='مختبر الغيوم | '+titles[door];document.querySelector('#start small').textContent='الباب '+num[door]+' · '+names[door]+' | '+titles[door]}
$('again').onclick=()=>location.reload();
function renderDoor(){
 $('again').hidden=!done;
 if(door===2)return;
 lens.hidden=true;alt.hidden=found||!live;back.hidden=!done;go.hidden=!found||done||!!started;
 const initial=['','تذكّر تنبّؤك. ماذا يحدث لبخار الماء عندما يبرد الهواء؟ النقاط تمثيل لبخار الماء غير المرئي.','','ماذا سيحدث للمرآة الباردة عند تشغيل الماء الساخن؟','ماذا يحدث إذا اجتمعت قطرات صغيرة كثيرة في السماء؟'];
 const end=['','ماذا حدث لبخار الماء بعد التبريد؟ ما الرمز الذي رسمته القطرات؟','','من أين جاءت القطرات على المرآة؟ ما الرمز الذي وجدته تحتها؟','ماذا تكوّن من تجمّع القطرات الصغيرة؟ ما لون المفتاح؟'];
 go.textContent=['','❄ برّد الهواء','','افتح الماء الساخن','اجمع القطرات · '+num[step]+' من ٣'][door];
 msg.textContent=!found?'وجّه الكاميرا إلى بطاقة مختبر الغيوم وثبّت جهازك.':done?end[door]+' احفظ الإجابة ثم ارجع إلى الباب.':!started?initial[door]:door===3?(step?'امسح وسط المرآة بإصبعك لتكشف الرمز.':'راقب سطح المرآة البارد.') :door===1?'تابع النقاط وهي تبرد وتتحوّل إلى قطرات صغيرة.':'راقب القطرات الصغيرة وهي تتجمّع.'
}
const demo=()=>{params.set('demo','1');location.replace('?'+params)};
$('demo').onclick=alt.onclick=demo;
function hint(){
 msg.textContent=!found?'وجّه الكاميرا إلى بطاقة المختبر كاملةً وثبّت جهازك.':done?'لاحظْ جيّدًا: على أيِّ كأسٍ تجمّعت القطرات؟ وما الشكلُ الذي رسمته؟ احفظْه، ثمّ ارجعْ إلى الباب لتفتحَ القفل.':started?'راقب السطح الخارجي لكلّ كأس.':'تذكّرْ تنبّؤَك: على أيِّ كأسٍ ستتجمّعُ القطرات؟';
 go.hidden=!found||!!started;lens.hidden=!found;back.hidden=!done;alt.hidden=found||!live;renderDoor()
}
go.onclick=()=>{if(action)return action();started=performance.now();hint()};
lens.onclick=()=>{air=!air;lens.setAttribute('aria-pressed',air);lens.textContent=air?'إخفاء العدسة':'🔍 عدسة الهواء';if(!done)msg.textContent=air?'تمثّل النقاط بخار الماء في الهواء. راقب حركتها قرب الكأسين.':'راقب الكأسين.'};
if(params.has('hub'))back.textContent='↩ الأبواب الأربعة';
back.onclick=()=>{if(params.has('hub'))return location.assign('./');window.close();msg.innerHTML='ارجعْ إلى التبويبِ السابق أو <a href="./">اختر بابًا آخر</a>';msg.style.pointerEvents='auto'};
function fail(){clearTimeout(timeout);msg.hidden=$('bar').hidden=true;$('start').hidden=false;$('openCam').hidden=true;$('fail').textContent='تعذّر تشغيل الكاميرا. يمكنك متابعة التجربة بدونها.';document.querySelectorAll('video').forEach(v=>v.srcObject?.getTracks().forEach(t=>t.stop()))}
$('openCam').onclick=()=>{if(!navigator.mediaDevices?.getUserMedia)return fail();$('openCam').disabled=true;$('fail').textContent='جارٍ تجهيز المختبر…';const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-aframe.prod.js';s.onload=()=>boot(true);s.onerror=fail;document.head.append(s);timeout=setTimeout(fail,35000)};
if(names[door]&&params.has('demo'))boot(false);
function boot(cam){
 live=cam;found=!cam;document.body.classList.toggle('live',cam);
 view.innerHTML='<a-scene '+(cam?'mindar-image="imageTargetSrc: ./targets.mind; uiLoading:no; uiScanning:no; uiError:no; maxTrack:1"':'')+' renderer="alpha:true;antialias:true;colorManagement:true" loading-screen="enabled:false" xr-mode-ui="enabled:false" device-orientation-permission-ui="enabled:false"><a-camera position="0 0 0" look-controls="enabled:false" wasd-controls="enabled:false" near="0.01"></a-camera><a-entity id="target" '+(cam?'mindar-image-target="targetIndex:0"':'')+'></a-entity></a-scene>';
 scene=view.firstChild;let target=$('target');
 function show(){clearTimeout(timeout);$('start').hidden=true;msg.hidden=$('bar').hidden=false;hint()}
 scene.addEventListener('arError',fail);scene.addEventListener('arReady',show);
 target.addEventListener('targetFound',()=>{found=true;show()});target.addEventListener('targetLost',()=>{found=false;hint()});
 function setup(){root=new THREE.Group();target.object3D.add(root);if(cam)root.rotation.x=Math.PI/2;else{
 function resize(){root.position.set(0,door===2?-.112:-.22,-Math.max(door===2?.97:1.13,.79*innerHeight/innerWidth));root.rotation.x=door===2?.32:.14}
 resize();addEventListener('resize',resize);let x;view.onpointerdown=e=>{x=e.clientX;view.setPointerCapture(e.pointerId)};view.onpointermove=e=>{if(x!=null&&door!==3){root.rotation.y+=(e.clientX-x)*.009;x=e.clientX}};view.onpointerup=view.onpointercancel=()=>x=null;show()}
 if(door===2)build();else lab();}if(scene.hasLoaded)setup();else scene.addEventListener('loaded',setup,{once:true})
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
function lab(){
 const T=THREE,pi=Math.PI,tau=pi*2,clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>t*t*(3-2*t),unit=new T.SphereGeometry(1,18,12);
 const material=(color,opts)=>new T.MeshStandardMaterial({color,roughness:.35,...opts});
 const blue=material(0x007ed5),teal=material(0x025277),white=material(0xffffff),gold=material(0xffac08,{metalness:.22,emissive:0x754000}),steel=material(0x8eafca,{metalness:.27}),sky=material(0x178eb9);
 function mesh(g,m,x,y,z,parent=root){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
 function ball(x,y,z,r,m=white,parent=root){const o=mesh(unit,m,x,y,z,parent);o.scale.setScalar(r);return o}
 const box=(x,y,z,w,h,d,m,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const loop=(x,y,z,r,d,m,p)=>mesh(new T.TorusGeometry(r,d,12,48),m,x,y,z,p);
 const group=(x=0,y=0,z=0)=>{let o=new T.Group;root.add(o);o.position.set(x,y,z);return o};
 root.add(new T.HemisphereLight(0xfffaff,0xa9dbff,.81));let sun=new T.DirectionalLight(0xfff5d9,.76);sun.position.set(-3,5,4);root.add(sun);
 let animate=()=>{},duration=4000;
 const finish=()=>{if(!done){done=true;hint()}};
 const begin=()=>{if(!started&&found&&!done){started=performance.now();hint()}};
 action=begin;
 function base(m){mesh(new T.CylinderGeometry(.45,.425,.054,72),teal,0,-.03,0).scale.z=.64;mesh(new T.CylinderGeometry(.444,.445,.012,72),m,0,.003,0).scale.z=.64}
 if(door===1){
 base(sky);let star=group(-.32,.39,-.09);ball(0,0,0,.069,gold,star);
 for(let i=0;i<12;i++){let a=i*tau/12;box(.098*Math.cos(a),.098*Math.sin(a),0,.032,.009,.009,gold,star).rotation.z=a}
 const waves=[];for(let j=0;j<8;j++){let line=[];for(let i=0;i<=32;i++)line.push(new T.Vector3((i-16)*.019,.015+.008*Math.sin(i*.7+j),j*.047-.16));waves.push(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line),45,.0026,6,false),j%3?blue:white,0,0,0))}
 const vapor=material(0xe8ffff,{transparent:true,opacity:.74}),particles=[];
 let pts=[];
 for(let j=0;j<15;j++){let y=j*.021-.105,r=y<0?Math.sqrt(Math.max(0,.105**2-y*y)):.105*(1-(y/.189)**1.38);let n=Math.round(r/.0117);for(let k=0;k<=n;k++)pts.push([n?r*(2*k/n-1):0,y])}
 pts.forEach(([x,y],i)=>{let o=ball(0,0,0,.005,vapor);particles.push({o,x:.08+x,y:.297+y,z:.012*Math.sin(i),i})})
 animate=(time,p)=>{star.rotation.z=time*.15;waves.forEach((o,i)=>o.position.x=.018*Math.sin(time*2+i));
 for(let {o,x,y,z,i} of particles){let a=(time*.29+i*.319)%1,u=smooth(clamp((p-i%8*.021)*1.45));o.material=u>.32?blue:vapor;o.position.set((.07+.198*Math.sin(i*45+time*.33))*(1-u)+x*u,(.027+a*.37)*(1-u)+y*u,z);o.scale.setScalar(.005+u*.0075)}
 if(p===1)finish()}
 }else if(door===3){
 duration=3000;base(white);box(0,.298,-.07,.693,.476,.05,teal);box(0,.298,-.038,.646,.43,.02,steel);
 let shape=new T.Shape();for(let i=0;i<=10;i++){let a=pi/2+pi*i/5,r=i%2?.057:.118;shape[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}
 const star=mesh(new T.ExtrudeGeometry(shape,{depth:.006,bevelSize:.005,bevelThickness:.003}),gold,0,.30,-.026);star.visible=false;
 let c=document.createElement('canvas');c.width=600;c.height=400;let ctx=c.getContext('2d');ctx.fillStyle='#e5f6ff';ctx.fillRect(0,0,600,400);
 for(let i=0;i<780;i++){let x=Math.random()*600,y=Math.random()*400,r=1+Math.random()**3*7;ctx.fillStyle='#88bed9';ctx.beginPath();ctx.ellipse(x,y,r,r*1.19,0,0,tau);ctx.fill();ctx.fillStyle='white';ctx.beginPath();ctx.arc(x-r*.24,y-r*.5,r*.37,0,tau);ctx.fill()}
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const fog=mesh(new T.PlaneGeometry(.645,.43),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0}),0,.298,-.009);
 const path=new T.CatmullRomCurve3([[-.245,.015,.135],[-.245,.154,.135],[-.2,.188,.135],[-.14,.174,.135],[-.134,.139,.135]].map(a=>new T.Vector3(...a)));
 mesh(new T.TubeGeometry(path,32,.022,12,false),steel,0,0,0);ball(-.246,.088,.156,.023,material(0xef4836));
 const stream=mesh(new T.CylinderGeometry(.011,.017,.132,20),sky,-.134,.077,.135);
 const ring=loop(-.134,.018,.135,.05,.005,blue);ring.rotation.x=-pi/2;
 let held=false,last=null,cleared=new Set(),ray=new T.Raycaster();
 function wipe(e){if(!found||!step||!held)return;let rect=scene.canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},scene.camera);
 let hit=ray.intersectObject(fog)[0];if(!hit){last=null;return}let x=hit.uv.x*600,y=(1-hit.uv.y)*400;
 ctx.globalCompositeOperation='destination-out';ctx.lineWidth=93;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...(last||[x,y]));ctx.lineTo(x+.1,y);ctx.stroke();last=[x,y];tex.needsUpdate=true;
 for(let a=200;a<=400;a+=25)for(let b=100;b<=300;b+=25)if(Math.hypot(a-x,b-y)<49)cleared.add(a+','+b);
 if(cleared.size>=32&&!done){ctx.beginPath();ctx.arc(300,200,131,0,tau);ctx.fill();tex.needsUpdate=true;finish()}}
 view.onpointerdown=e=>{held=true;view.setPointerCapture(e.pointerId);wipe(e)};view.onpointermove=wipe;view.onpointercancel=view.onpointerup=()=>{held=false;last=null};
 animate=(time,p)=>{stream.visible=ring.visible=p>0;ring.scale.setScalar(.45+time%1);fog.material.opacity=smooth(p);if(p===1&&!step){step=1;star.visible=true;hint()}}
 }else{
 base(sky);duration=1050;
 const key=group(0,.30,.19);loop(-.112,0,0,.058,.019,gold,key);box(.053,0,0,.23,.034,.032,gold,key);for(let x of [.092,.147])box(x,-.029,0,.031,.063,.032,gold,key);
 const cloud=group(0,.25,0);for(let [x,y,r] of [[-.203,0,.096],[-.1,.06,.117],[.03,.085,.145],[.166,.024,.118],[.228,0,.078],[0,-.022,.12]])ball(x,y,0,r,white,cloud);
 let drops=[];for(let i=0;i<93;i++){let j=i%3,a=i*2.4,r=.115*Math.sqrt(i/93);drops.push({o:ball(0,0,0,.012,blue),j,x:(j-1)*.294+r*Math.cos(a),y:.26+r*Math.sin(a)+(j===1?.12:0),z:Math.sin(i)*.047})}
 animate=(time,p)=>{let n=step+p;for(let {o,x,y,z,j} of drops){let t=smooth(clamp(n-j));o.position.set(x*(1-t)+x*.35*t,y*(1-t)+.256*t+.009*Math.sin(time*3+x*8),z);o.visible=t<1}
 cloud.scale.setScalar(Math.min(1,n/3));key.visible=n>=3;key.rotation.z=.18+.05*Math.sin(time*2);
 if(p===1&&!done){step++;if(step===3)finish();else{started=0;hint()}}}
 }
 let q=new T.Quaternion(),prev=0;
 function tick(now){requestAnimationFrame(tick);if(!found){if(started&&!done&&prev)started+=now-prev;prev=now;return}prev=now;
 if(live){root.parent.getWorldQuaternion(q);let angle=new T.Euler().setFromQuaternion(q,'YXZ').x;root.rotation.x=Math.min(pi/2,Math.max(.16,.18-angle));root.position.y=-.20;root.scale.setScalar(.87)}
 animate(now/1000,started?clamp((now-started)/duration):0)}
 requestAnimationFrame(tick)
}
