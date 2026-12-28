import * as THREE from 'three';
export function receptionProps({group,box,cssFace,cssScene,canvasTex}){
 const g=group,mat=(color,map)=>new THREE.MeshBasicMaterial({color,map:map||null});
 const silverTex=canvasTex(512,320,c=>{const gr=c.createLinearGradient(0,0,512,320);gr.addColorStop(0,'#c0c6ce');gr.addColorStop(.52,'#858e98');gr.addColorStop(1,'#5e6770');c.fillStyle=gr;c.fillRect(0,0,512,320);c.strokeStyle='#fcfcfc88';c.lineWidth=3;c.strokeRect(4,4,504,312);c.fillStyle='#fffef6';c.save();c.translate(256-31,160-31);c.scale(.48,.48);c.shadowColor='#ffffef';c.shadowBlur=11;const p=new Path2D('M64 40 C54 40 48 32 37 34 C21 38 18 53 24 74 C29 93 39 105 48 101 C55 97 64 96 71 101 C80 107 92 94 99 76 C87 70 84 54 94 45 C86 36 77 32 64 40 Z M63 32 C62 20 74 9 84 8 C85 20 77 31 63 32 Z');c.fill(p);c.restore()});
 const silver=mat('#9ca6af'),rim=mat('#666f77'),back=mat('#ffffff',silverTex),black=mat('#222326');
 const keys=canvasTex(512,320,c=>{c.fillStyle='#b9bdc2';c.fillRect(0,0,512,320);c.fillStyle='#3f4146';for(let j=0;j<5;j++)for(let i=0;i<13;i++){const x=18+i*36,y=12+j*29;c.beginPath();c.roundRect(x,y,31,24,3);c.fill()}c.strokeStyle='#85898e';c.lineWidth=2;c.strokeRect(164,171,184,127);});
 const screenTex=canvasTex(512,320,c=>{const gr=c.createLinearGradient(0,0,512,320);gr.addColorStop(0,'#273d60');gr.addColorStop(1,'#ac6b76');c.fillStyle=gr;c.fillRect(0,0,512,320);c.fillStyle='#f7f1e9';c.fillRect(94,35,335,243);c.fillStyle='#171b1e';c.fillRect(226,0,60,8);c.fillStyle='#e2d9d4';c.fillRect(94,35,335,25);c.fillStyle='#a0aab6';for(let y=84;y<240;y+=22)c.fillRect(115,y,240-(y%44)*2,6);});
 // The working surface faces back toward the manager (-Z), not the visitor.
 box(.48,.017,.32,-.69,1.083,.98,[rim,rim,mat('#ffffff',keys),silver,rim,rim]);
 const hinge=new THREE.Group();hinge.position.set(-.69,1.095,1.134);hinge.rotation.x=.22;g.add(hinge);
 const lid=new THREE.Mesh(new THREE.BoxGeometry(.48,.302,.013),[rim,rim,rim,rim,back,black]);lid.position.y=.151;hinge.add(lid);
 const display=new THREE.Mesh(new THREE.PlaneGeometry(.448,.270),mat('#ffffff',screenTex));display.rotation.y=Math.PI;display.position.set(0,.154,-.007);hinge.add(display);
 if(cssScene){
   const y=1.095+.151*Math.cos(.22),z=1.134+.151*Math.sin(.22);
   cssFace(.48,.302,{background:'url("'+silverTex.image.toDataURL()+'") center/100% 100%',borderRadius:'3px',boxShadow:'0 0 0 1px #74787e'},[-.69,y,z+.007],[.22,0,0]);
   cssFace(.448,.270,{background:'url("'+screenTex.image.toDataURL()+'") center/cover',border:'2px solid #252729'},[-.69,y,z-.007],[.22,Math.PI,0]);
 }
 // Photorealistic porcelain sculpture on its own plinth, set into the 3D scene.
 const art=new THREE.TextureLoader().load('reception-pig-artdeco.webp');art.colorSpace=THREE.SRGBColorSpace;
 const pig=new THREE.Mesh(new THREE.PlaneGeometry(.36,.50),new THREE.MeshBasicMaterial({map:art,transparent:true,alphaTest:.12,side:THREE.DoubleSide}));pig.position.set(.85,1.316,1.045);g.add(pig);
 if(cssScene)cssFace(.36,.50,{background:'url("reception-pig-artdeco.webp") center/contain no-repeat'},[.85,1.316,1.045],[0,0,0]);
 // Contact shadow anchors the plinth to the actual desktop.
 const shadow=canvasTex(128,128,c=>{const gr=c.createRadialGradient(64,64,3,64,64,64);gr.addColorStop(0,'#1c130db0');gr.addColorStop(.55,'#1c130d55');gr.addColorStop(1,'#1c130d00');c.fillStyle=gr;c.fillRect(0,0,128,128)});
 const sm=new THREE.Mesh(new THREE.PlaneGeometry(.29,.18),new THREE.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}));sm.position.set(.85,1.067,1.05);sm.rotation.x=-Math.PI/2;g.add(sm);
 if(cssScene)cssFace(.29,.18,{background:'radial-gradient(ellipse,#1c130d70,transparent 72%)'},[.85,1.068,1.05],[-Math.PI/2,0,0]);
}
