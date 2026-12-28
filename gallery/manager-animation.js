import * as THREE from 'three';
import {openness,SPEECH_START} from './manager-lips.js';
/* All frames are still photographic poses. No video, looping audio or autoplay. */
export function createManagerAnimation({group,cssScene,cssFace,renderer}){
 const w=595,h=887,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const W=.88,H=1.31,x=-.04,y=1.46,z=.49,m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.08,side:THREE.DoubleSide}));m.position.set(x,y,z);group.add(m);
 if(cssScene){const o=cssFace(W,H,{},[x,y,z],[0,0,0]);Object.assign(canvas.style,{width:'100%',height:'100%',display:'block'});o.element.append(canvas);}
 const files=['manager-pose-phone.webp','manager-pose-lower.webp','manager-pose-hello.webp'];
 const photos=files.map(src=>{let img=new Image();img.src=src;return img;});
 // Same head/torso in both talking frames: only a feathered lip patch changes.
 const neutral=document.createElement('canvas');neutral.width=w;neutral.height=h;
 let made=false,last=-Infinity,lastState='';
 function makeNeutral(){
   const nc=neutral.getContext('2d');nc.drawImage(photos[2],0,0);
   const patch=document.createElement('canvas');patch.width=124;patch.height=80;const c=patch.getContext('2d');
   c.drawImage(photos[1],240,224,124,80,0,0,124,80);c.globalCompositeOperation='destination-in';
   c.translate(62,40);c.scale(58,34);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#000');g.addColorStop(.70,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-1,-1,2,2);
   nc.drawImage(patch,242,224);made=true;
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function mix(a,b,t){ctx.globalAlpha=1-t;ctx.drawImage(a,0,0);ctx.globalAlpha=t;ctx.globalCompositeOperation='lighter';ctx.drawImage(b,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}
 const ease=t=>t*t*(3-2*t);
 function render(now,t=null){
   if(now-last<(t===null?1000/16:1000/40))return;last=now;
   ctx.clearRect(0,0,w,h);
   if(!photos.every(im=>im.complete&&im.naturalWidth)){if(photos[0].naturalWidth)ctx.drawImage(photos[0],0,0);texture.needsUpdate=true;return;}
   if(!made)makeNeutral();
   let state='phone',lip=0;
   if(t===null){ctx.drawImage(photos[0],0,reduced?0:Math.sin(now*.0017)*1.5);}
   else if(t<.32){mix(photos[0],photos[1],ease(t/.32));state='lowering';}
   else if(t<.76){mix(photos[1],neutral,ease((t-.32)/.44));state='lowering';}
   else{lip=openness(t);state=t<SPEECH_START?'waiting':t<4.358?'greeting':'welcomed';if(lip>0)mix(neutral,photos[2],lip);else ctx.drawImage(neutral,0,0);}
   if(state!==lastState){lastState=state;document.body.dataset.managerPose=state;}
   texture.needsUpdate=true;
 }
 return {render,reset(){last=-Infinity;}};
}
