import * as THREE from 'three';
import {CSS3DRenderer,CSS3DObject} from './vendor/CSS3DRenderer.js';
import {geometry} from './sign-fonts.js';
import {FONT_DATA} from './sign-font-data.js';
import {signMaterials,signText} from './sign-palette.js';
const $=s=>document.querySelector(s),stage=$('#stage'),params=new URLSearchParams(location.search),keep=new URLSearchParams(),path=p=>/^https:\/\//i.test(p)?p:p+(keep.toString()?'?'+keep:'');
for(const key of ['theme','floor','ceiling','swipe']){const value=params.get(key);if(value)keep.set(key,value)}
$('#back').href=path('index.html');
const names=[['Аниматоры','https://nafnafiki.ru/animators.html'],['Шоу-программы','https://nafnafiki.ru/shows.html'],['Квесты','https://nafnafiki.ru/quests.html'],['Мастер-классы','https://nafnafiki.ru/masters.html'],['Фотогалерея','index.html']];
const N=40,R=700,H=620,span=2*R*Math.tan(Math.PI/N),angle=2*Math.PI/names.length;
const portalW=382,portalH=450,photoH=portalW*490/440,leafW=portalW*(259-123)/380,leafH=photoH*(420-79)/423;
const leafX=portalW*((123+259)/760-.5),leafY=photoH*(1-(79+420)/846),leafTop=leafY+leafH/2+5,entryHalf=Math.atan((leafW/2+9)/R);
const activeAngles=names.map((_,i)=>i*angle),cutAngles=[...Array.from({length:N+1},(_,i)=>i*2*Math.PI/N),...activeAngles.flatMap(a=>[a-entryHalf,a+entryHalf]).map(a=>(a+2*Math.PI)%(2*Math.PI))].sort((a,b)=>a-b);
function wallSegments(fn){for(let i=0;i<cutAngles.length-1;i++){const a0=cutAngles[i],a1=cutAngles[i+1];if(a1-a0<1e-6)continue;const a=(a1+a0)/2;const gap=activeAngles.some(d=>Math.abs(Math.atan2(Math.sin(a-d),Math.cos(a-d)))<entryHalf);const rr=R*Math.cos((a1-a0)/2),w=2*R*Math.sin((a1-a0)/2)+.6;fn(a,rr,w,gap?leafTop:0)}}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(54,1,1,3000),renderer=new CSS3DRenderer();
renderer.domElement.style.position='absolute';renderer.domElement.style.inset='0';stage.append(renderer.domElement);
const make=(className,w,h)=>{const e=document.createElement('div');e.className=className;Object.assign(e.style,{width:w+'px',height:h+'px',backfaceVisibility:'hidden'});return e};
function obj(el,x,y,z,yaw=0,pitch=0){const o=new CSS3DObject(el);el.style.pointerEvents='none';o.position.set(x,y,z);o.rotation.set(pitch,yaw,0);scene.add(o);return o}
let web=null,world=null;
try{
 web=new THREE.WebGLRenderer({antialias:true,alpha:false});web.setPixelRatio(Math.min(1.75,devicePixelRatio));web.setClearColor(0x9d7959);web.domElement.style.position='absolute';web.domElement.style.inset='0';stage.prepend(web.domElement);world=new THREE.Scene();
 function tex(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
 const wallMat=new THREE.MeshBasicMaterial({map:tex(512,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dec19b');g.addColorStop(.22,'#f1d4ad');g.addColorStop(.65,'#e5c49e');g.addColorStop(1,'#b68c64');c.fillStyle=g;c.fillRect(0,0,w,h);for(const [y,height,color] of [[0,12,'#65432e'],[12,3,'#d5ab72'],[h-25,25,'#65452e'],[h-26,3,'#c09971']]){c.fillStyle=color;c.fillRect(0,y,w,height)}})});
 const diskMat=(ceil)=>new THREE.MeshBasicMaterial({map:tex(512,512,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);for(const [k,col] of (ceil?[[0,'#fbdfae'],[.2,'#eacda9'],[.218,'#b99063'],[.24,'#eed9b7'],[.55,'#eed9b7'],[.56,'#cba77e'],[.58,'#e9c69b'],[1,'#d3a674']]:[[0,'#c09873'],[.26,'#d2ab82'],[.274,'#63442d'],[.284,'#cda577'],[.61,'#bd986f'],[.64,'#9f7756'],[.695,'#634633'],[.705,'#bc9169'],[1,'#a87950']]))g.addColorStop(k,col);c.fillStyle=g;c.fillRect(0,0,w,h)})});
 function mesh(geo,mat,x,y,z,yaw,pitch=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(pitch,yaw,0);world.add(m)}
 wallSegments((a,rr,w,y0)=>{const g=new THREE.PlaneGeometry(w,H-y0);const uv=g.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setY(i,(y0+uv.getY(i)*(H-y0))/H);mesh(g,wallMat,rr*Math.sin(a),(H+y0)/2,-rr*Math.cos(a),-a)})
 mesh(new THREE.CircleGeometry(R*1.07,80),diskMat(false),0,0,0,0,-Math.PI/2);mesh(new THREE.CircleGeometry(R*1.07,80),diskMat(true),0,H,0,0,Math.PI/2)
}catch(e){web?.domElement.remove();web?.dispose();web=null;world=null}
if(!web){
 wallSegments((a,rr,w,y0)=>{const e=make('room-wall',w,H-y0);if(y0){e.style.backgroundSize='100% '+H+'px';e.style.borderBottom='0'}obj(e,rr*Math.sin(a),(H+y0)/2,-rr*Math.cos(a),-a)})
 const d=R*2.15;obj(make('room-floor',d,d),0,1,0,0,-Math.PI/2);obj(make('room-ceiling',d,d),0,H-1,0,0,Math.PI/2)
}
/* A suspended multi-tier candelabra, built in room coordinates. The fallback retains
   radial arms, separate crystal pendants, rings and chain as spatial CSS3D objects. */
const chandelier=new THREE.Group(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const goldCss='linear-gradient(90deg,#654319,#e4b85d 35%,#fff0bb 52%,#b07b29 80%,#644218)';
const svgNS='http://www.w3.org/2000/svg';
function cssPart(el,x,y,z,yaw=0,pitch=0){
  const o=new CSS3DObject(el);el.style.pointerEvents='none';o.position.set(x,y,z);o.rotation.set(pitch,yaw,0);chandelier.add(o);return o;
}
function cssShape(w,h,style,x,y,z,yaw=0,pitch=0){const e=make('',w,h);Object.assign(e.style,{backfaceVisibility:'visible',...style});return cssPart(e,x,y,z,yaw,pitch)}
const crystalStyle={background:'linear-gradient(120deg,#fff3c54d 5%,#fffdf9d9 22%,#baa27098 41%,#fffdf4ea 53%,#aa854b98 69%,#fff7d5bc 89%)',clipPath:'polygon(50% 0,87% 24%,100% 56%,50% 100%,0 56%,13% 24%)',filter:'drop-shadow(0 0 2px #ffedc8aa)'};
if(web){
 world.add(chandelier);
 world.add(new THREE.HemisphereLight(0xffefd0,0x806344,1.7));
 const shine=new THREE.DirectionalLight(0xfff0cc,2.1);shine.position.set(-170,590,160);world.add(shine);
 const warm=new THREE.PointLight(0xffb653,80,330,1.2);warm.position.set(0,490,0);world.add(warm);
 const gold=new THREE.MeshPhongMaterial({color:0xc7953f,emissive:0x2d1b07,shininess:90,specular:0xffe6aa});
 const gilt=new THREE.MeshPhongMaterial({color:0xa36b24,shininess:65,specular:0xffd98a});
 const glass=new THREE.MeshPhongMaterial({color:0xffe7b5,specular:0xffffff,shininess:150,transparent:true,opacity:.78,emissive:0x473315,flatShading:true});
 const wax=new THREE.MeshPhongMaterial({color:0xffe9ba,emissive:0x5d4527,shininess:28});
 const flame=new THREE.MeshBasicMaterial({color:0xffcf70}),flameCore=new THREE.MeshBasicMaterial({color:0xfff9d1});
 function part(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);chandelier.add(m);return m}
 function stem(rTop,rBottom,h,y,x=0,z=0,mat=gold){return part(new THREE.CylinderGeometry(rTop,rBottom,h,16),mat,x,y,z)}
 function ring(r,t,y,mat=gold){const m=part(new THREE.TorusGeometry(r,t,8,48),mat,0,y,0);m.rotation.x=Math.PI/2;return m}
 function curve(pts,r=1.6,mat=gold){return part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(14,pts.length*5),r,6,false),mat,0,0,0)}
 function jewel(x,y,z,w=4,h=10){const m=part(new THREE.OctahedronGeometry(1),glass,x,y,z);m.scale.set(w,h,w);return m}
 stem(15,9,10,613);stem(5,5,8,604);
 for(let i=0;i<8;i++){const m=part(new THREE.TorusGeometry(4.5,1.25,7,18),gold,0,598-i*6.4,0);m.rotation.y=i%2?Math.PI/2:0}
 stem(10,6,14,546);part(new THREE.SphereGeometry(12,18,12),gold,0,537,0).scale.y=.63;
 stem(4,7,100,488);ring(19,2.8,530);ring(27,2.4,524);ring(45,2.3,495);ring(57,2,480);ring(76,2,456);ring(89,2.5,439);ring(80,1.9,431);
 part(new THREE.SphereGeometry(14,16,10),gold,0,427,0).scale.set(.8,1.15,.8);stem(5,2,13,408);jewel(0,391,0,7,16);
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;const g=glowCanvas.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,32);gr.addColorStop(0,'rgba(255,235,174,.85)');gr.addColorStop(.32,'rgba(255,188,77,.18)');gr.addColorStop(1,'rgba(255,170,66,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const halo=new THREE.CanvasTexture(glowCanvas);
 function candle(x,y,z){stem(7,5,4,y,x,z,gilt);stem(3.2,3.8,18,y+11,x,z,wax);
  const a=part(new THREE.SphereGeometry(3.4,12,10),flame,x,y+24,z);a.scale.set(.67,1.65,.67);
  const b=part(new THREE.SphereGeometry(1.7,10,8),flameCore,x,y+23,z);b.scale.y=1.6;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.position.set(x,y+24,z);sp.scale.set(33,33,1);chandelier.add(sp);
 }
 function tier(n,r,y,offset){for(let i=0;i<n;i++){const a=i*2*Math.PI/n+offset,at=(rad,h)=>V(rad*Math.cos(a),h,rad*Math.sin(a)),x=r*Math.cos(a),z=r*Math.sin(a);
  curve([at(5,y+20),at(r*.30,y+7),at(r*.67,y-18),at(r*.90,y-12),at(r,y)],2,gold);candle(x,y,z);
  for(const [rad,drop] of [[r*.66,18],[r*.89,20]]){const p=at(rad,y-16),q=at(rad,y-16-drop);curve([p,q],.65,gilt);jewel(q.x,q.y-5,q.z,3.5,8.5)}
  const b=a+Math.PI*2/n;const end=V(r*.88*Math.cos(b),y-6,r*.88*Math.sin(b)),first=at(r*.88,y-6),mid=first.clone().lerp(end,.5);mid.y-=18;
  curve([first,mid,end],.75,gilt);
  for(let k=1;k<5;k++){const p=first.clone().lerp(end,k/5);p.y-=18*Math.sin(Math.PI*k/5);jewel(p.x,p.y,p.z,2.5,3.8)}
 }}
 tier(12,105,458,0);tier(4,61,512,Math.PI/4);
 for(let i=0;i<18;i++){const a=i*2*Math.PI/18;const x=76*Math.cos(a),z=76*Math.sin(a);jewel(x,412+(i%2)*5,z,3.8,9)}
}else{
 scene.add(chandelier);
 function brassRing(r,y,t){return cssShape(r*2,r*2,{border:t+'px solid #cfa75d',borderRadius:'50%',boxShadow:'inset 0 0 3px #714a1d,0 0 2px #fff0bc'},0,y,0,0,-Math.PI/2)}
 function jewel(x,y,z,w,h,yaw){for(const a of [yaw,yaw+Math.PI/2])cssShape(w,h,crystalStyle,x,y,z,a)}
 function centerRod(w,h,y){for(const a of [0,Math.PI/2])cssShape(w,h,{background:goldCss,borderRadius:'45%'},0,y,0,a)}
 centerRod(24,12,614);centerRod(9,8,605);centerRod(9,104,485);centerRod(24,19,536);centerRod(18,26,427);centerRod(8,15,409);
 for(let i=0;i<8;i++)cssShape(9,12,{border:'2px solid #dfb46f',borderRadius:'50%',boxShadow:'inset 1px 0 #80501d'},0,598-i*6.4,0,i%2?Math.PI/2:0);
 [[19,530,4],[27,524,4],[45,495,3],[57,480,3],[76,456,3],[89,439,4],[80,431,3]].forEach(([r,y,t])=>brassRing(r,y,t));
 jewel(0,391,0,13,30,0);
 function radialArm(r,y,a){
  const el=document.createElementNS(svgNS,'svg');el.setAttribute('viewBox',`0 0 ${r+33} 102`);
  el.style.width=r+33+'px';el.style.height='102px';el.style.overflow='visible';
  const ns='http://www.w3.org/2000/svg';const makeSVG=(tag,attrs,parent=el)=>{const p=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))p.setAttribute(k,v);parent.append(p);return p};
  const defs=makeSVG('defs',{}),metal=makeSVG('linearGradient',{id:'g'+r+'-'+Math.round(a*1000),x1:'0',x2:'0',y1:'0',y2:'1'},defs),id='g'+r+'-'+Math.round(a*1000);
  [['0%','#fff0ad'],['43%','#d4a450'],['100%','#704715']].forEach(([offset,color])=>makeSVG('stop',{offset,'stop-color':color},metal));
  const path=`M 6 31 C ${r*.28} 35,${r*.57} 83,${r*.83} 64 Q ${r} 58,${r} 50`;
  makeSVG('path',{d:path,fill:'none',stroke:'#674820','stroke-width':5,'stroke-linecap':'round'});makeSVG('path',{d:path,fill:'none',stroke:'#d6ad61','stroke-width':3,'stroke-linecap':'round'});
  makeSVG('ellipse',{cx:r,cy:50,rx:9,ry:3,fill:'#cda04d',stroke:'#805321'});
  makeSVG('rect',{x:r-3.5,y:30,width:7,height:20,rx:2,fill:'#f9e6ba'});
  const halo=makeSVG('radialGradient',{id:'h'+id},defs);[['0%','rgba(255,238,172,.83)'],['30%','rgba(255,186,66,.31)'],['100%','rgba(255,186,66,0)']].forEach(([offset,col])=>makeSVG('stop',{offset,'stop-color':col},halo));
  makeSVG('circle',{cx:r,cy:23,r:22,fill:'url(#h'+id+')'});makeSVG('path',{d:`M ${r} 13 Q ${r+7} 25 ${r} 29 Q ${r-7} 25 ${r} 13`,fill:'#ffe6a3'});makeSVG('ellipse',{cx:r,cy:24,rx:1.6,ry:4,fill:'#fffbdb'});
  const rad=(r+33)/2,arm=cssPart(el,rad*Math.cos(a),y-1,rad*Math.sin(a),-a);arm.element.style.backfaceVisibility='visible';
  for(const [f,d] of [[.66,18],[.88,23]]){const rr=r*f,y0=66,y1=y0+d;makeSVG('path',{d:`M ${rr} ${y0} V ${y1}`,stroke:'#cdb27c','stroke-width':1});makeSVG('path',{d:`M ${rr} ${y1-2} l 4 5 -4 9 -4 -9 Z`,fill:'#fff3d8',stroke:'#c3a76f','stroke-width':.5})}
 }
 function tier(n,r,y,offset){for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n+offset,b=a+2*Math.PI/n;radialArm(r,y,a);
   const A=V(r*.88*Math.cos(a),y-6,r*.88*Math.sin(a)), B=V(r*.88*Math.cos(b),y-6,r*.88*Math.sin(b)), mid=A.clone().lerp(B,.5), width=A.distanceTo(B);
   const e=document.createElementNS(svgNS,'svg');e.setAttribute('viewBox',`0 0 ${width} 30`);e.style.width=width+'px';e.style.height='30px';e.style.overflow='visible';
   const path=document.createElementNS(svgNS,'path');path.setAttribute('d',`M 0 2 Q ${width/2} 32 ${width} 2`);path.setAttribute('stroke','#c9a35a');path.setAttribute('stroke-width','1.4');path.setAttribute('fill','none');e.append(path);
   for(let k=1;k<5;k++){const t=k/5,x=width*t,yy=2+60*t*(1-t),p=document.createElementNS(svgNS,'path');p.setAttribute('d',`M ${x} ${yy-3} l 2.5 4 -2.5 5 -2.5 -5 Z`);p.setAttribute('fill','#fff1d2');p.setAttribute('stroke','#bca16b');p.setAttribute('stroke-width','.5');e.append(p)}
   const yaw=-Math.atan2(B.z-A.z,B.x-A.x);cssPart(e,mid.x,mid.y-13,mid.z,yaw)
 }}
 tier(12,105,458,0);tier(4,61,512,Math.PI/4);
 for(let i=0;i<12;i++){const a=i*2*Math.PI/12;cssShape(7,18,crystalStyle,76*Math.cos(a),412+(i%2)*5,76*Math.sin(a),-a)}
}

let pos=0,zoom=0,frame=0,down=null,suppress=0,state='overview',selected=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,mod=i=>(i%names.length+names.length)%names.length,near=()=>mod(Math.round(pos));
const keys=['masks','magic','quest','palette','painting'],hubGlyphKeys=['hubAnimators','hubShows','hubQuests','hubMasters','hubGallery'],hubFont=1,portals=[],hinges=[],activeBits=[];
const root=new THREE.Group();scene.add(root);
function localObject(group,el,x,y,z,yaw=0,pitch=0){const o=new CSS3DObject(el);if(el.tagName!=='BUTTON')el.style.pointerEvents='none';o.position.set(x,y,z);o.rotation.set(pitch,yaw,0);group.add(o);return o}
names.forEach(([name,link],i)=>{
 const a=i*angle,group=new THREE.Group();group.position.set((R-42)*Math.sin(a),0,-(R-42)*Math.cos(a));group.rotation.y=-a;root.add(group);
 const e=document.createElement('button');e.className='portal';e.type='button';e.style.width=portalW+'px';e.style.height=portalH+'px';e.setAttribute('aria-label',name+(link?'':' — пока закрыто'));
 const img=new Image();img.src='museum-real-door-'+keys[i]+'.webp';img.alt='';img.draggable=false;
 e.append(img);e.onclick=()=>{if(performance.now()<suppress)return;select(i)};
 localObject(group,e,0,portalH/2,0);
 const width=Math.min(350,Math.max(180,name.length*25+25)),maxHeight=50;
 const {g:letterGeometry,s:fontScale}=geometry(hubGlyphKeys[i],hubFont,width,maxHeight,5.6);
 if(web){
   const letters=new THREE.Mesh(letterGeometry,signMaterials('wall'));
   const signGroup=new THREE.Group();signGroup.position.copy(group.position);signGroup.rotation.copy(group.rotation);world.add(signGroup);
   letters.position.set(0,488,6);signGroup.add(letters);
 }else{
   letterGeometry.dispose();const label=document.createElement('span');label.className='door-sign-volume';label.textContent=FONT_DATA[hubFont].texts?.[hubGlyphKeys[i]]||name;
   Object.assign(label.style,{width:width*1.17+'px',height:'76px',fontFamily:FONT_DATA[hubFont].family,fontSize:fontScale+'px',fontWeight:'400',letterSpacing:((FONT_DATA[hubFont].tracking||0)*fontScale)+'px'});
   signText(label,'wall');localObject(group,label,0,488,6);
 }
 portals.push(e);
 if(link){
   const dep=170,half=leafW/2+8;
   const bits=[];const panel=(w,h,x,y,z,cls,yaw=0,pitch=0)=>{const p=localObject(group,make(cls,w,h),x,y,z,yaw,pitch);p.visible=false;bits.push(p);return p};
   panel(leafW+16,leafTop,leafX,leafTop/2,-dep,'hub-recess-back');
   panel(dep+4,leafTop,leafX-half,leafTop/2,-dep/2,'hub-recess-side',Math.PI/2);
   panel(dep+4,leafTop,leafX+half,leafTop/2,-dep/2,'hub-recess-side',-Math.PI/2);
   panel(leafW+16,dep+4,leafX,2,-dep/2,'hub-recess-floor',0,-Math.PI/2);
   panel(leafW+16,dep+4,leafX,leafTop,-dep/2,'hub-recess-ceiling',0,Math.PI/2);
   const pivot=new THREE.Group();pivot.position.set(leafX+leafW/2,leafY,2);group.add(pivot);
   const slab=make('hub-door-leaf',leafW,leafH);slab.style.backgroundImage='url("museum-hub-'+keys[i]+'-leaf.webp")';localObject(pivot,slab,-leafW/2,0,0);hinges[i]=pivot;pivot.visible=false;activeBits[i]={img,parts:[...bits,pivot],split:false};const preload=new Image();preload.src='museum-hub-'+keys[i]+'-frame.webp';
 }
});
function distances(){const tan=Math.tan(camera.fov*Math.PI/360),aspect=Math.max(.24,camera.aspect);const overview=R-42+(camera.aspect>1.2?490:Math.min(570,Math.max(510,portalW/(2*tan*Math.max(.28,camera.aspect)*.74)-(R-42))));
const focus=Math.max(portalW/(2*tan*aspect*.84),530/(2*tan*(stage.clientHeight<520?.69:.76)));return{overview,focus}}
function draw(){
 const a=pos*angle,{overview,focus}=distances(),d=zoom<=1?overview+(focus-overview)*zoom:focus+(94-focus)*(zoom-1);
 const r=R-42-d,y=270+(234-270)*Math.min(1,zoom);camera.position.set(r*Math.sin(a),y,-r*Math.cos(a));camera.lookAt(R*Math.sin(a),y+(camera.aspect<1?105:53)*Math.max(0,1-zoom),-R*Math.cos(a));
 for(let j=0;j<activeBits.length;j++){const b=activeBits[j];if(!b)continue;const split=j===selected&&['opening','ready','entering','returning'].includes(state);if(b.split!==split){b.split=split;b.img.src=split?'museum-hub-'+keys[j]+'-frame.webp':'museum-real-door-'+keys[j]+'.webp';b.parts.forEach(p=>p.visible=split)}}
 web?.render(world,camera);renderer.render(scene,camera);
 const i=state==='overview'?near():selected;portals.forEach((p,j)=>p.tabIndex=j===i?0:-1);$('#name').textContent=names[i][0];
 $('#hint').textContent=state==='entering'?'Входим…':(state==='approach'||state==='opening')?'':state==='ready'?(names[i][1]?'Нажмите ещё раз, чтобы войти':'Пока закрыто'):'Нажмите на дверь';
 document.body.dataset.hubState=state;
}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;chandelier.scale.set(w<h?.80:1,1,w<h?.80:1);camera.fov=w<h?63:65;camera.updateProjectionMatrix();renderer.setSize(w,h);web?.setSize(w,h);draw()}
function animate({to=pos,toZoom=zoom,duration=700,hinge=null,doorAngle=0,fade=false,done}){
 cancelAnimationFrame(frame);const from=pos,z=zoom,start=performance.now(),fromAngle=hinge?.rotation.y||0;duration=reduce?0:duration;
 function tick(now){const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1,e=1-(1-t)**3;pos=from+(to-from)*e;zoom=z+(toZoom-z)*e;if(hinge)hinge.rotation.y=fromAngle+(doorAngle-fromAngle)*e;if(fade)$('#hubFade').style.opacity=String(Math.max(0,(t-.25)/.75));draw();if(t<1)frame=requestAnimationFrame(tick);else done?.()}
 frame=requestAnimationFrame(tick);
}
function move(to){animate({to,toZoom:0,duration:340})}
function returnOverview(){if(state==='entering'||state==='returning'||state==='overview')return;state='returning';const h=hinges[selected];animate({toZoom:0,hinge:h,doorAngle:0,duration:560,done:()=>{state='overview';draw()}})}
function select(i){
 if(state==='entering'||state==='approach'||state==='opening'||state==='returning')return;
 if(state==='ready'&&selected===i){if(!names[i][1])return;state='entering';animate({toZoom:2,hinge:hinges[i],doorAngle:-1.22,fade:true,duration:850,done:()=>{location.href=path(names[i][1])}});return}
 if(state!=='overview'){returnOverview();return}
 selected=i;state='approach';const to=pos+((i-pos+names.length*1.5)%names.length-names.length/2);
 animate({to,toZoom:1,duration:950,done:()=>{const hinge=hinges[i];if(hinge){state='opening';animate({hinge,doorAngle:-.32,duration:550,done:()=>{state='ready';draw()}})}else{state='ready';draw()}}});
}
function step(d){if(state!=='overview'){returnOverview();return}move(Math.round(pos)+d)}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#back').onclick=e=>{if(state!=='overview'){e.preventDefault();returnOverview()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){returnOverview();return}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
stage.addEventListener('click',e=>{if(performance.now()<suppress||e.target.closest('.portal'))return;if(state!=='overview')returnOverview()});
stage.addEventListener('pointerdown',e=>{if(down||e.button!==0||state==='entering')return;down={id:e.pointerId,x:e.clientX,from:pos,drag:false}});
window.addEventListener('pointermove',e=>{if(!down||e.pointerId!==down.id)return;const d=e.clientX-down.x;if(Math.abs(d)>6&&!down.drag){down.drag=true;if(state!=='overview'){returnOverview();down.from=pos;down.ignore=true}else cancelAnimationFrame(frame)}if(!down.drag||down.ignore)return;pos=down.from-d/Math.min(330,Math.max(140,stage.clientWidth*.35));draw()});
function finish(e){if(!down||e.pointerId!==down.id)return;if(down.drag){suppress=performance.now()+350;if(!down.ignore)move(Math.round(pos))}down=null}window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);window.addEventListener('resize',resize);resize();
