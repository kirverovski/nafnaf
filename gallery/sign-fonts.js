import * as THREE from 'three';
import {FONT_DATA} from './sign-font-data.js';
import {signMaterials,signText} from './sign-palette.js';
const WORDS={manager:'Менеджер',desk:'Наф Нафики',hall:'Холл'};
const PARAMS={manager:'fontManager',desk:'fontDesk',hall:'fontHall'};
const selected={desk:0,manager:1,hall:1};
const bindings={};
const kind=k=>k==='desk'?'desk':'wall';
export function geometry(key,idx,width,maxHeight,depth=.052){
 const shapes=[];
 for(const commands of FONT_DATA[idx].glyphs[key]){
  const p=new THREE.ShapePath();
  for(const [cmd,...args] of commands){if(cmd==='M')p.moveTo(...args);else if(cmd==='L')p.lineTo(...args);else if(cmd==='Q')p.quadraticCurveTo(...args);else if(cmd==='C')p.bezierCurveTo(...args);else if(cmd==='Z')p.currentPath.closePath();}
  shapes.push(...p.toShapes());
 }
 const g=new THREE.ExtrudeGeometry(shapes,{depth:.052,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,steps:1,curveSegments:6});
 g.computeBoundingBox();const b=g.boundingBox,s=Math.min(width/(b.max.x-b.min.x),maxHeight/(b.max.y-b.min.y));
 g.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,0);g.scale(s,s,depth/.052);g.computeBoundingBox();
 return {g,s,height:g.boundingBox.max.y-g.boundingBox.min.y};
}
function apply(key){
 const b=bindings[key];if(!b)return;
 const {g,s,height}=geometry(key,selected[key],b.width,b.maxHeight);
 const old=b.mesh.geometry;b.mesh.geometry=g;old.dispose();
 if(b.css){const e=b.css.element;e.style.fontFamily=FONT_DATA[selected[key]].family;e.style.fontWeight='400';e.style.fontSize=(s*100)+'px';e.style.lineHeight='1';e.style.display='flex';e.style.alignItems='center';e.style.justifyContent='center';e.style.letterSpacing=((FONT_DATA[selected[key]].tracking||0)*s*100)+'px';e.textContent=FONT_DATA[selected[key]].texts?.[key]||WORDS[key];}
 document.body.dataset[PARAMS[key]]=String(key==="desk"?11:14);
}
export function addFontSign({key,group,width,maxHeight,position,css}){
 const m=new THREE.Mesh(new THREE.BufferGeometry(),signMaterials(kind(key)));m.position.set(...position);group.add(m);
 if(css){css.element.textContent=WORDS[key];signText(css.element,kind(key));}
 bindings[key]={mesh:m,width,maxHeight,css};apply(key);
 return m;
}
