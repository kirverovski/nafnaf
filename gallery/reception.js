import * as THREE from 'three';
import {receptionProps} from './reception-props.js';
import {addFontSign} from './sign-fonts.js';
import {createManagerAnimation} from './manager-animation.js';
export function createReception({scene,cssScene,cssPlane,canvasTex,angle,R,renderer}){
  const g=new THREE.Group();
  g.position.set((R+1.50)*Math.cos(angle),0,(R+1.50)*Math.sin(angle));g.lookAt(0,0,0);scene.add(g);
  const texture=(w,h)=>canvasTex(w,h,(c)=>{
    const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#614a36');grad.addColorStop(.4,'#3b2b20');grad.addColorStop(1,'#291e16');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    let s=7919;const rnd=()=>((s=(s*48271)%2147483647)/2147483647);
    for(let i=0;i<1400;i++){const y=rnd()*h,x=rnd()*w;c.strokeStyle=i%3?'rgba(181,129,75,.05)':'rgba(18,10,7,.14)';c.lineWidth=.25+rnd()*1.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.12,y+(rnd()-.5)*8,x+w*.4,y+(rnd()-.5)*7,x+w*.8,y);c.stroke();}
  });
  const wood=texture(768,384);
  const stone=canvasTex(512,512,c=>{c.fillStyle='#efe2c5';c.fillRect(0,0,512,512);});
  const brass=canvasTex(256,128,c=>{const gr=c.createLinearGradient(0,0,256,128);['#875727','#dbad59','#fae2a2','#b47a2c','#f5d894'].forEach((col,i)=>gr.addColorStop(i/4,col));c.fillStyle=gr;c.fillRect(0,0,256,128)});
  const mat=(color,map)=>new THREE.MeshBasicMaterial({color,map:map||null});
  const walnut=mat('#ffffff',wood),dark=mat('#30221b'),sideWood=mat('#c5a57f',wood),stoneMat=mat('#ffffff',stone),metal=mat('#ffffff',brass),lampShade=mat('#ffebbb'),laptop=mat('#302c29');
  const cssMat=m=>m.map?{backgroundImage:'url("'+m.map.image.toDataURL('image/webp',.88)+'")',backgroundSize:'100% 100%',backgroundColor:'#603c24'}:{backgroundColor:'#'+m.color.getHexString()};
  const temp=new THREE.Object3D();
  function cssFace(w,h,style,pos,rot){
    if(!cssScene)return;
    const o=cssPlane(w,h,style,0,0,0,null);
    temp.position.set(...pos);temp.rotation.set(...rot);g.add(temp);temp.updateWorldMatrix(true,false);temp.getWorldPosition(o.position);temp.getWorldQuaternion(o.quaternion);g.remove(temp);
    return o;
  }
  function box(w,h,d,x,y,z,materials){
    const ms=Array.isArray(materials)?materials:Array(6).fill(materials);
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ms);m.position.set(x,y,z);g.add(m);
    if(cssScene){
      const p=Math.PI/2;
      cssFace(d,h,cssMat(ms[0]),[x+w/2,y,z],[0,p,0]);
      cssFace(d,h,cssMat(ms[1]),[x-w/2,y,z],[0,-p,0]);
      cssFace(w,d,cssMat(ms[2]),[x,y+h/2,z],[-p,0,0]);
      cssFace(w,d,cssMat(ms[3]),[x,y-h/2,z],[p,0,0]);
      cssFace(w,h,cssMat(ms[4]),[x,y,z+d/2],[0,0,0]);
      cssFace(w,h,cssMat(ms[5]),[x,y,z-d/2],[0,Math.PI,0]);
    }
    return m;
  }
  // Slim architectural feature wall, with a matching limestone surface and subtle brass trim.
  box(2.94,3.52,.12,0,1.76,.10,stoneMat);
  // Actual alcove, extending out from the circular wall; the desk remains behind the wall plane.
  box(.10,3.52,1.52,-1.47,1.76,.91,sideWood);
  box(.10,3.52,1.52,1.47,1.76,.91,sideWood);
  box(3.04,.12,1.54,0,3.48,.91,dark);
  const nicheFloorMap=new THREE.TextureLoader().load('museum-marble-solid.webp');nicheFloorMap.colorSpace=THREE.SRGBColorSpace;
  const nf=new THREE.Mesh(new THREE.PlaneGeometry(3.02,1.54),new THREE.MeshBasicMaterial({map:nicheFloorMap}));nf.rotation.x=-Math.PI/2;nf.position.set(0,.005,.91);g.add(nf);
  if(cssScene)cssFace(3.02,1.54,{background:'url("museum-marble-solid.webp") center/cover'},[0,.006,.91],[-Math.PI/2,0,0]);
  box(2.94,.035,.15,0,3.42,1.53,metal);
  box(2.72,.035,.045,0,3.409,1.18,lampShade);
  // The backing behind the logo stays solid ivory; light is confined to the niche ceiling strips.
  // Counter's high section and the lower right-hand extension are actual 3D solids.
  const sides=[sideWood,sideWood,dark,dark,walnut,sideWood];
  function roundedCounter(w,d,h,y,material,topMaterial){
    const l=-1.24,r=l+w,lo=.66,hi=lo+d,rad=Math.min(.25,d*.44),shape=new THREE.Shape();
    shape.moveTo(l,lo);shape.lineTo(r-rad,lo);shape.quadraticCurveTo(r,lo,r,lo+rad);shape.lineTo(r,hi-rad);shape.quadraticCurveTo(r,hi,r-rad,hi);shape.lineTo(l,hi);shape.closePath();
    const geom=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:12});
    // XY footprint maps to XZ; extrusion points upwards.
    geom.rotateX(Math.PI/2);geom.translate(0,y+h,0);
    const m=new THREE.Mesh(geom,[topMaterial,material]);g.add(m);
    if(cssScene){
      const faceStyle=cssMat(material),center=l+w/2;
      cssFace(w-.15,h,faceStyle,[center-.075,y+h/2,hi],[0,0,0]);
      cssFace(.23,h,faceStyle,[r-.075,y+h/2,hi-.07],[0,Math.PI/4,0]);
      cssFace(d-.15,h,faceStyle,[r-.004,y+h/2,lo+(d-.15)/2],[0,Math.PI/2,0]);
      cssFace(w,h,faceStyle,[center,y+h/2,lo],[0,Math.PI,0]);
      cssFace(d,h,faceStyle,[l,y+h/2,lo+d/2],[0,-Math.PI/2,0]);
      cssFace(w,d,{...cssMat(topMaterial),borderRadius:'0 17px 17px 0'},[center,y+h+.002,lo+d/2],[-Math.PI/2,0,0]);
    }
  }
  roundedCounter(2.44,.75,.93,.055,walnut,sideWood);
  roundedCounter(2.46,.765,.035,.985,metal,metal);
  roundedCounter(2.48,.78,.045,1.02,walnut,sideWood);
  box(2.22,.025,.023,-.13,.145,1.417,metal);
  // An illuminated recessed toe kick follows the front edge.
  box(2.15,.017,.025,-.10,.049,1.397,lampShade);
  receptionProps({group:g,box,cssFace,cssScene,canvasTex});
  const manager=createManagerAnimation({group:g,cssScene,cssFace,renderer});
  // Use the exact pig/fireworks silhouette from the real agency logo, in the approved brown finish.
  const logo=canvasTex(512,512,()=>{});
  const rearLogo=new THREE.Mesh(new THREE.PlaneGeometry(1.88,1.88),new THREE.MeshBasicMaterial({map:logo,transparent:true,alphaTest:.025,depthWrite:false}));rearLogo.position.set(0,2.42,.22);g.add(rearLogo);
  const cssLogo=cssScene?cssFace(1.88,1.88,{backgroundSize:'100% 100%'},[0,2.42,.23],[0,0,0]):null;
  const logoImg=new Image();logoImg.onload=()=>{const c=logo.image.getContext('2d');c.clearRect(0,0,512,512);c.drawImage(logoImg,102,9,163,180,28,5,456,502);const d=c.getImageData(0,0,512,512);for(let i=0;i<d.data.length;i+=4){if(d.data[i+3]){const rr=d.data[i],gg=d.data[i+1],bb=d.data[i+2],mask=Math.max(0,Math.min(1,(rr-95)/55,(gg-38)/35,(rr-bb-10)/40));d.data[i+3]=Math.max(0,Math.min(255,Math.round((d.data[i+3]-70)*255/150*mask)));d.data[i]=107;d.data[i+1]=65;d.data[i+2]=45;}}// Contract the stroke mask of the actual logo (no redrawing or added shadows).
    // Erode in two separable passes: crisp, markedly thinner lines while retaining original contours.
    const S=512,r=4,alpha=new Uint8ClampedArray(S*S),horizontal=new Uint8ClampedArray(S*S);
    for(let i=0;i<alpha.length;i++)alpha[i]=d.data[i*4+3];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=255;for(let dx=-r;dx<=r;dx++){const xx=x+dx;v=Math.min(v,xx<0||xx>=S?0:alpha[y*S+xx]);}horizontal[y*S+x]=v;}
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=255;for(let dy=-r;dy<=r;dy++){const yy=y+dy;v=Math.min(v,yy<0||yy>=S?0:horizontal[yy*S+x]);}d.data[(y*S+x)*4+3]=v;}
    c.putImageData(d,0,0);logo.needsUpdate=true;if(cssLogo)cssLogo.element.style.backgroundImage='url("'+logo.image.toDataURL()+'")';};logoImg.src='/images/logo-banner.webp';
  // The lettering uses real extruded Cyrillic glyph geometry; the fallback has the same words.
  const localLight=new THREE.PointLight(0xffe3b1,9,7,2);localLight.position.set(-1.3,3.8,2.2);g.add(localLight);
  const signLight=new THREE.DirectionalLight(0xffe8c1,1.4);signLight.position.set(1,4,3);signLight.target.position.set(0,2.7,.1);g.add(signLight,signLight.target);
  function letterLine(key,width,maxHeight,y,z){
    const c=cssScene?cssFace(width*1.17,maxHeight*1.85,{whiteSpace:'nowrap',textAlign:'center'},[0,y,z+.055],[0,0,0]):null;
    return addFontSign({key,group:g,width,maxHeight,position:[0,y,z],css:c});
  }
  letterLine('desk',1.68,.37,.58,1.43);
  letterLine('manager',2.08,.46,3.83,1.70);
  // A shallow glow and contact shadow make the furniture sit on the current marble floor.
  const shadow=canvasTex(128,128,c=>{const q=c.createRadialGradient(64,64,5,64,64,64);q.addColorStop(0,'#1b100d80');q.addColorStop(.58,'#24171142');q.addColorStop(1,'#24171100');c.fillStyle=q;c.fillRect(0,0,128,128)});
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.55),new THREE.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}));sm.position.set(0,.015,1.05);sm.rotation.x=-Math.PI/2;g.add(sm);
  if(cssScene)cssFace(3.2,1.55,{background:'radial-gradient(ellipse,#271b1266,transparent 70%)'},[0,.018,1.05],[-Math.PI/2,0,0]);
  const hit=new THREE.Mesh(new THREE.PlaneGeometry(2.90,4.1),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));hit.position.set(0,2.05,1.72);hit.userData={reception:true,manager};g.add(hit);
  return hit;
}
