/* A compact software renderer for the experiment's GLB mesh. Uses the real XYZ
 * positions, normals, triangles and materials; no WebGL or remote dependencies. */
const TA={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
function unpack(bytes){
  const dv=new DataView(bytes);
  if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==bytes.byteLength)throw new Error("GLB header");
  const jsLength=dv.getUint32(12,true),offset=28+jsLength;
  const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,jsLength)));
  const read=i=>{
    const a=g.accessors[i],v=g.bufferViews[a.bufferView],T=TA[a.componentType],n={SCALAR:1,VEC3:3}[a.type];
    if(!T||!n||v.buffer!==0||v.byteStride&&v.byteStride!==n*T.BYTES_PER_ELEMENT)throw new Error("GLB layout");
    return new T(bytes,offset+(v.byteOffset||0)+(a.byteOffset||0),a.count*n);
  };
  if(g.nodes.some(n=>n.matrix||n.rotation||n.scale||n.translation||n.children?.length))throw new Error("Unexpected GLB transforms");
  return g.meshes.flatMap(m=>m.primitives.map(p=>{
    if(p.mode!==undefined&&p.mode!==4)throw new Error("Expected triangles");
    const pos=read(p.attributes.POSITION),normal=read(p.attributes.NORMAL),tri=read(p.indices),material=g.materials[p.material].pbrMetallicRoughness;
    const L=pos.length/3,grain=new Float32Array(L);
    for(let i=0;i<L;i++){const j=i*3;grain[i]=1+.025*Math.sin(pos[j]*75+Math.sin(pos[j+1]*112)+pos[j+2]*78);}
    return {pos,normal,tri,base:material.baseColorFactor.slice(0,3),grain,x:new Float32Array(L),y:new Float32Array(L),z:new Float32Array(L),s:new Float32Array(L)};
  }));
}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const tau=2*Math.PI;
const colorTable=base=>{
  const out=new Uint8ClampedArray(128*3);
  for(let i=0;i<128;i++){for(let c=0;c<3;c++){
    const v=Math.max(0,base[c]*i/82);
    out[i*3+c]=(v<=.00313?v*12.92:1.055*Math.pow(v,1/2.4)-.055)*255;
  }}return out;
};
export async function makeSonicRenderer(canvas,url,onUpdate){
  const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)throw new Error("Canvas unavailable");
  const response=await fetch(url);if(!response.ok)throw new Error("Model unavailable");
  const surfaces=unpack(await response.arrayBuffer());
  let triangles=0;
  for(const a of surfaces){a.table=colorTable(a.base);triangles+=a.tri.length/3}
  let yaw=.43,pitch=.12,zoom=1,dy=0,dx=0,dragging=false,token=0,frame=null,zbuf=null;
  function paint(){
    token=0;
    const bbox=canvas.getBoundingClientRect();
    if(bbox.width<2||bbox.height<2)return;
    const cap=dragging?490:810, ratio=Math.min(1.33,cap/Math.max(bbox.width,bbox.height));
    const W=Math.round(bbox.width*ratio),H=Math.round(bbox.height*ratio);
    if(W!==canvas.width||H!==canvas.height||!frame){canvas.width=W;canvas.height=H;frame=ctx.createImageData(W,H);zbuf=new Float32Array(W*H)}
    const pixels=frame.data;pixels.fill(0);zbuf.fill(0);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),dist=4.8;
    const viewScale=Math.min(H*.84/2.302,W*.94/1.26)*zoom;
    const ox=W*.5+dx*ratio,oy=H*.5+dy*ratio;
    for(const a of surfaces){
      const {x,y,z,s,pos,normal,tri,table,grain}=a;
      for(let i=0;i<x.length;i++){
        const j=i*3,Y=pos[j+1]-1.15,U=cy*pos[j]-sy*pos[j+2],D=sy*pos[j]+cy*pos[j+2];
        const Z=sp*Y+cp*D,F=dist/(dist-Z);
        x[i]=ox+U*viewScale*F; y[i]=oy-(cp*Y-sp*D)*viewScale*F;z[i]=F;
        const Xn=cy*normal[j]-sy*normal[j+2],Dn=sy*normal[j]+cy*normal[j+2],Yn=cp*normal[j+1]-sp*Dn,Zn=sp*normal[j+1]+cp*Dn;
        // A broad upper-left key, ambient fabric fill, and a light opposing rim.
        const key=Math.max(0,-.32*Xn+.67*Yn+.67*Zn);
        const fill=Math.max(0,.70*Xn+.35*Yn-.39*Zn);
        const illumination=(.56+.63*key+.18*fill+.075*Math.max(0,Yn))*grain[i];
        s[i]=Math.min(126,illumination*82);
      }
      for(let k=0;k<tri.length;k+=3){
        const i=tri[k],j=tri[k+1],m=tri[k+2];
        const ax=x[i],ay=y[i],bx=x[j],by=y[j],cx=x[m],cy2=y[m];
        const denom=(by-cy2)*(ax-cx)+(cx-bx)*(ay-cy2);
        // Backfaces of clothing seams can be seen; leave culling to depth.
        if(Math.abs(denom)<.049)continue;
        const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx)));
        const y0=Math.max(0,Math.floor(Math.min(ay,by,cy2))),y1=Math.min(H-1,Math.ceil(Math.max(ay,by,cy2)));
        if(x0>x1||y0>y1)continue;
        const d0=(by-cy2)/denom,d1=(cy2-ay)/denom,l0=(cx-bx)/denom,l1=(ax-cx)/denom;
        const startA=d0*(x0+.5-cx)+l0*(y0+.5-cy2),startB=d1*(x0+.5-cx)+l1*(y0+.5-cy2);
        for(let v=y0;v<=y1;v++){
          let A=startA+l0*(v-y0),B=startB+l1*(v-y0),p=v*W+x0;
          for(let u=x0;u<=x1;u++,A+=d0,B+=d1,p++){
            const C=1-A-B;
            if(A<-.00001||B<-.00001||C<-.00001)continue;
            const depth=A*z[i]+B*z[j]+C*z[m];if(depth<=zbuf[p])continue;
            zbuf[p]=depth;
            const shade=Math.round(A*s[i]+B*s[j]+C*s[m])*3,q=p*4;
            pixels[q]=table[shade];pixels[q+1]=table[shade+1];pixels[q+2]=table[shade+2];pixels[q+3]=255;
          }
        }
      }
    }
    ctx.putImageData(frame,0,0);
    canvas.dataset.rendered="true";
    canvas.dataset.yaw=String(Math.round(yaw*180/Math.PI));
    canvas.dataset.pitch=String(Math.round(pitch*180/Math.PI));
    canvas.dataset.zoom=zoom.toFixed(2);
    onUpdate?.(zoom);
  }
  function queue(){if(!token)token=requestAnimationFrame(paint)}
  function reset(){yaw=.43;pitch=.12;zoom=1;dy=0;dx=0;queue()}
  function view(a,b){yaw=a*Math.PI/180;pitch=b*Math.PI/180;dx=0;dy=0;queue()}
  function adjust(f){zoom=clamp(zoom*f,.7,2.4);if(zoom<=1){dx=0;dy=0}queue()}
  const points=new Map();let snapshot=null;
  const pair=()=>Array.from(points.values());
  const span=(p,q)=>Math.max(1,Math.hypot(p.x-q.x,p.y-q.y));
  const baseline=()=>{const [p,q]=pair();snapshot=p?{p,q,span:q?span(p,q):0,yaw,pitch,zoom,dx,dy}:null};
  canvas.addEventListener("pointerdown",e=>{
    if((e.pointerType==="mouse"&&e.button!==0)||points.size>=2)return;
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);baseline();
    dragging=true;canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove",e=>{
    if(!points.has(e.pointerId)||!snapshot)return;
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const [p,q]=pair(),s=snapshot;
    if(q&&s.span){
      zoom=clamp(s.zoom*span(p,q)/s.span,.7,2.4);
      if(zoom>1){dx=s.dx+((p.x+q.x)-(s.p.x+s.q.x))*.5;dy=s.dy+((p.y+q.y)-(s.p.y+s.q.y))*.5}
      else{dx=0;dy=0}
    }else{
      yaw=(s.yaw-(p.x-s.p.x)*.009)%tau;
      pitch=clamp(s.pitch+(p.y-s.p.y)*.007,-1.47,1.52);
    }
    queue();
  });
  const end=e=>{if(!points.delete(e.pointerId))return;baseline();if(!points.size){dragging=false;canvas.classList.remove("is-dragging")}queue()};
  for(const name of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(name,end);
  canvas.addEventListener("wheel",e=>{e.preventDefault();adjust(Math.exp(clamp(-e.deltaY,-150,150)*.0025))},{passive:false});
  canvas.addEventListener("keydown",e=>{
    if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","+","=","-","0"].includes(e.key))return;e.preventDefault();
    switch(e.key){
      case "ArrowUp":pitch=clamp(pitch+.13,-1.47,1.52);break;
      case "ArrowDown":pitch=clamp(pitch-.13,-1.47,1.52);break;
      case "ArrowLeft":yaw-=.18;break;
      case "ArrowRight":yaw+=.18;break;
      case "+":case "=":adjust(1.18);break;
      case "-":adjust(1/1.18);break;
      case "0":reset();break;
    }queue();
  });
  if("ResizeObserver" in window)new ResizeObserver(queue).observe(canvas);
  else window.addEventListener("resize",queue);
  canvas.dataset.triangles=String(triangles);
  queue();
  return {view,reset,adjust,refresh:queue};
}
