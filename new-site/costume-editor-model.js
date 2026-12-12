"use strict";
const StudioModel=(()=>{
  const W=760,H=W, VERSION=3, LEGACY_H=550, FRAME_MIN=240, FRAME_MAX=3840;
  const frames={
    mobile:{label:"Как Banana Show · телефон",w:840,h:984},
    large:{label:"Как Banana Show · крупнее",w:1536,h:1800},
    square:{label:"Квадрат",w:1520,h:1520},
    wide:{label:"Широкий",w:1920,h:1080}
  };
  const cleanFrame=(w,h)=>(
    [w,h].every(n=>Number.isInteger(n)&&n>=FRAME_MIN&&n<=FRAME_MAX)
    &&w<=3*h&&h<=3*w
  )?{w,h}:null;
  // Stable layer positions: framing reveals or crops at the center, not by rescaling heroes.
  function viewport(frame){
    const height=W*frame.h/frame.w;
    return {height,top:(H-height)/2};
  }
  const posY=y=>clamp(y,-W*3,W*4);
  const palettes={
    violet:{name:"Фиолетовый каталога",base:"#906dff",light:"#b59bff",glow:"#ffc6d9"},
    sun:{name:"Жёлтый главной",base:"#ffcf01",light:"#ffe580",glow:"#fff5c3"},
    sky:{name:"Голубой районных страниц",base:"#36a6fb",light:"#6dc5ff",glow:"#cdf6ff"},
    coral:{name:"Коралл шоу",base:"#f48e87",light:"#ffc4a9",glow:"#ffe9be"},
    peach:{name:"Персик отзывов",base:"#fed9c2",light:"#ffefe1",glow:"#fff4f1"},
    mint:{name:"Мятный",base:"#9cf0d2",light:"#bef6e5",glow:"#edfff0"},
    emerald:{name:"Изумрудный",base:"#003e24",light:"#167451",glow:"#67c691"},
    plain:{name:"Прозрачный",base:null,light:null,glow:null}
  };
  const id=()=>typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36);
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const num=(n,d)=>typeof n==="number"&&Number.isFinite(n)?n:d;
  const width=n=>clamp(num(n,280),W*.07,W*1.7);
  const rot=n=>((num(n,0)+180)%360+360)%360-180;
  const clone=o=>JSON.parse(JSON.stringify(o));
  function layer(d){
    return {id:typeof d.id==="string"&&/^[a-zA-Z0-9_-]{1,70}$/.test(d.id)?d.id:id(),
      asset:d.asset,x:clamp(num(d.x,W/2),-W,2*W),y:posY(num(d.y,H/2)),w:width(d.w),
      angle:rot(d.angle),flip:d.flip===true,hide:d.hide===true};
  }
  function project(raw,allowed){
    if(![1,2,VERSION].includes(raw?.version)||!Array.isArray(raw.layers))throw Error("Некорректный файл проекта.");
    const frame=raw.version===VERSION?cleanFrame(raw.frame?.w,raw.frame?.h):cleanFrame(frames.square.w,frames.square.h);
    if(!frame)throw Error("Некорректный размер сцены.");
    const seen=new Set(), list=[];
    for(const entry of raw.layers.slice(0,32)){
      if(!entry||!allowed(entry.asset))continue;
      // A wider vertical canvas, not a rescaling: keep the original scene centered.
      const source=raw.version===1?
        {...entry,y:clamp(num(entry.y,LEGACY_H/2),-LEGACY_H,2*LEGACY_H)+(H-LEGACY_H)/2}:entry;
      const l=layer(source);if(seen.has(l.id))l.id=id();seen.add(l.id);list.push(l);
    }
    return {version:VERSION,frame,bg:Object.hasOwn(palettes,raw.bg)?raw.bg:"violet",layers:list};
  }
  function dims(l,asset){return {w:l.w,h:l.w*asset.box[3]/asset.box[2]};}
  function toLocal(layer,p){
    const t=-layer.angle*Math.PI/180, c=Math.cos(t),s=Math.sin(t),x=p.x-layer.x,y=p.y-layer.y;
    return {x:(x*c-y*s)*(layer.flip?-1:1),y:x*s+y*c};
  }
  function reorder(list,from,delta){
    const to=clamp(from+delta,0,list.length-1);
    if(from<0||to===from)return false;
    list.splice(to,0,list.splice(from,1)[0]);return true;
  }
  return {W,H,VERSION,FRAME_MIN,FRAME_MAX,frames,cleanFrame,viewport,posY,palettes,id,clamp,num,width,rot,clone,layer,project,dims,toLocal,reorder};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=StudioModel;

