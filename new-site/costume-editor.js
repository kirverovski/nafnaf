"use strict";
(() => {
  const M=StudioModel, {W,H,palettes,frames}=M, $=id=>document.getElementById(id);
  const known=new Map(window.NAF_COSTUMES.map(a=>[a.id,a])), uploads=new Map(), images=new Map();
  const canvas=$("canvas"), ctx=canvas.getContext("2d",{alpha:true}), stage=$("stage-wrap");
  const saveKey="nafnafiki.cast-studio.v3", past=[], future=[];
  const frameBox=$("stage-viewport"), frameSelect=$("frame-preset"),dragGrip=$("drag-grip");
  let frameLayout="", scrollMode=false;
  const filePattern=/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
  let state, selected=null, tab="catalog", queued=false, saveTimer=0, pngURL="", lastFocus, gesture=null, gestureStart=null, sliderStart=null;
  const pointers=new Map();
  const node=(tag,cls,label)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(label!=null)a.textContent=label;return a;};
  const get=id=>known.get(id)||uploads.get(id);
  const active=()=>state.layers.find(l=>l.id===selected);
  const snapshot=()=>M.clone(state);
  const status=s=>{$("status").textContent=s;};
  const lower=s=>String(s||"").toLocaleLowerCase("ru").replace(/ё/g,"е");
  const fmtCount=n=>n+" "+((n%100>=11&&n%100<=14)?"слоёв":n%10===1?"слой":n%10>=2&&n%10<=4?"слоя":"слоёв");

  function starter(frame=frames.mobile){
    const sample=[["hedgehog-squirrel2",133,53,243],["clowns2",608,75,252],["lions2",98,250,242],["modern-hosts",681,244,221],["minions",381,24,515]];
    const p=M.project({version:1,bg:"violet",layers:sample.filter(x=>known.has(x[0])).map(([asset,x,top,w])=>{
      const a=known.get(asset);return {asset,x,y:top+w*a.box[3]/(2*a.box[2]),w};
    })},id=>known.has(id));
    return {...p,frame:M.cleanFrame(frame.w,frame.h)};
  }
  function parseCustom(item){
    if(!item||typeof item.id!=="string"||!/^local-[A-Za-z0-9_-]{1,60}$/.test(item.id)||typeof item.src!=="string"||item.src.length>1600000||!filePattern.test(item.src))return null;
    const b=item.box;
    if(!Array.isArray(b)||b.length!==4||!b.every(Number.isInteger)||b.some(v=>v<0||v>1200)||!b[2]||!b[3])return null;
    const name=typeof item.name==="string"&&item.name.trim()?item.name.trim().slice(0,55):"Своё фото";
    return {id:item.id,group:item.id,name,caption:"Своё фото",src:item.src,box:b};
  }
  function parse(raw){
    const custom=(Array.isArray(raw?.custom)?raw.custom:[]).slice(0,10).map(parseCustom).filter(Boolean);
    const lookup=new Map(custom.map(x=>[x.id,x]));
    const project=M.project(raw,id=>typeof id==="string"&&(known.has(id)||lookup.has(id)));
    return {custom,project};
  }
  function fileProject(includeUnused){
    const used=new Set(state.layers.map(l=>l.asset));
    const custom=[...uploads.values()].filter(a=>includeUnused||used.has(a.id));
    return {...state,custom};
  }
  for(const key of [saveKey,"nafnafiki.cast-studio.v2","nafnafiki.cast-studio.v1"]){
    try{
      const raw=localStorage.getItem(key);if(!raw)continue;
      const restored=parse(JSON.parse(raw));
      restored.custom.forEach(a=>uploads.set(a.id,a));state=restored.project;break;
    }catch{}
  }
  if(!state)state=starter();
  function persist(){
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>{
      try{localStorage.setItem(saveKey,JSON.stringify(fileProject(true)));}
      catch{try{localStorage.setItem(saveKey,JSON.stringify(fileProject(false)));}catch{status("В браузере нет места для автосохранения. Скачай проект, чтобы не потерять изменения.");}}
    },180);
  }
  function history(before){
    if(JSON.stringify(before)===JSON.stringify(state))return;
    past.push(before);if(past.length>38)past.shift();future.length=0;updateBasic();persist();
  }
  function change(fn){const before=snapshot();fn();render();history(before);}
  function undo(){
    if(!past.length)return;
    future.push(snapshot());state=past.pop();render();persist();status("Последнее действие отменено.");
  }
  function redo(){
    if(!future.length)return;
    past.push(snapshot());state=future.pop();render();persist();status("Действие возвращено.");
  }
  function option(value,text){const o=node("option",null,text);o.value=value;return o;}
  for(const [key,p] of Object.entries(palettes))$("backdrop").append(option(key,p.name));

  function imageFor(a){
    if(!a)return null;
    if(images.has(a.id))return images.get(a.id);
    const im=new Image(), record={im,ready:false,error:false,alpha:null,aw:0,ah:0};
    images.set(a.id,record);
    record.promise=new Promise(resolve=>{
      im.onload=()=>{
        record.ready=true;
        const b=a.box, sc=128/Math.max(b[2],b[3]);
        record.aw=Math.max(1,Math.round(b[2]*sc));record.ah=Math.max(1,Math.round(b[3]*sc));
        try{
          const probe=document.createElement("canvas");probe.width=record.aw;probe.height=record.ah;
          const pc=probe.getContext("2d",{willReadFrequently:true});pc.drawImage(im,...b,0,0,probe.width,probe.height);
          record.alpha=pc.getImageData(0,0,probe.width,probe.height).data;
        }catch{}
        requestDraw();resolve(true);
      };
      im.onerror=()=>{record.error=true;requestDraw();resolve(false);};
    });
    im.src=a.src;
    return record;
  }
  function sceneBG(c, bg, height){
    const colors=palettes[bg]||palettes.violet;if(!colors.base)return;
    c.fillStyle=colors.base;c.fillRect(0,0,W,height);
    const field=c.createLinearGradient(0,0,W,height);
    field.addColorStop(0,colors.light);field.addColorStop(.64,colors.base);field.addColorStop(1,colors.base);
    c.fillStyle=field;c.fillRect(0,0,W,height);
    const light=c.createRadialGradient(W*.55,height*.47,12,W*.55,height*.59,W*.50);
    light.addColorStop(0,colors.glow+"cd");light.addColorStop(.52,colors.glow+"54");light.addColorStop(1,colors.glow+"00");
    c.fillStyle=light;c.fillRect(0,0,W,height);
  }
  function draw(target,projection,{bg=true,outline=false}={}){
    const {height,top}=M.viewport(state.frame),sx=target.width/W,sy=target.height/height;
    projection.setTransform(sx,0,0,sy,0,0);projection.clearRect(0,0,W,height);
    if(bg)sceneBG(projection,state.bg,height);
    projection.translate(0,-top);
    for(const l of state.layers){
      if(l.hide)continue;
      const a=get(l.asset),record=imageFor(a);if(!record?.ready)continue;
      const d=M.dims(l,a);
      projection.save();projection.translate(l.x,l.y);projection.rotate(l.angle*Math.PI/180);if(l.flip)projection.scale(-1,1);
      projection.shadowColor="#3219454d";projection.shadowBlur=10*sx;projection.shadowOffsetY=3*sy;
      projection.drawImage(record.im,...a.box,-d.w/2,-d.h/2,d.w,d.h);projection.restore();
    }
    const l=outline?active():null,a=l?get(l.asset):null;
    if(a&&!l.hide){
      const d=M.dims(l,a);
      projection.save();projection.translate(l.x,l.y);projection.rotate(l.angle*Math.PI/180);projection.strokeStyle="#392568";projection.lineWidth=7;
      projection.strokeRect(-d.w/2,-d.h/2,d.w,d.h);
      projection.strokeStyle="#fff6e8";projection.lineWidth=3.3;projection.setLineDash([9,6]);
      projection.strokeRect(-d.w/2,-d.h/2,d.w,d.h);projection.setLineDash([]);
      for(const [x,y] of [[-d.w/2,-d.h/2],[d.w/2,-d.h/2],[-d.w/2,d.h/2],[d.w/2,d.h/2]]){
        projection.fillStyle="#fff7ec";projection.fillRect(x-4,y-4,8,8);
      }
      projection.restore();
    }
  }
  function renderGrip(){
    const l=active(),a=l&&get(l.asset);
    dragGrip.hidden=!a||l.hide;
    if(dragGrip.hidden)return;
    const d=M.dims(l,a),t=l.angle*Math.PI/180,{height,top}=M.viewport(state.frame);
    const x=l.x-Math.cos(t)*d.w/2,y=l.y-Math.sin(t)*d.w/2;
    dragGrip.style.setProperty("--grip-x",x/W*100+"%");
    dragGrip.style.setProperty("--grip-y",(y-top)/height*100+"%");
  }
  function requestDraw(){
    if(queued)return;
    queued=true;requestAnimationFrame(()=>{queued=false;draw(canvas,ctx,{outline:true});renderGrip();});
  }
  function chooseTab(next,scroll=false){
    tab=next;
    for(const b of document.querySelectorAll("[data-tab]")){
      const yes=b.dataset.tab===tab;b.setAttribute("aria-pressed",yes?"true":"false");$(b.dataset.tab).hidden=!yes;
    }
    if(scroll&&matchMedia("(max-width:850px)").matches)stage.scrollIntoView({block:"start",behavior:"auto"});
  }
  function renderCatalog(){
    const query=lower($("find").value.trim()),items=[...uploads.values(),...known.values()].filter(p=>lower(p.name+" "+p.caption).includes(query));
    $("catalog-hint").textContent=items.length?("Фото: "+items.length+" · нажми, чтобы добавить на сцену"):"По этому запросу нет фотографий.";
    $("results").replaceChildren();
    for(const item of items){
      const b=node("button","asset-button");b.type="button";b.dataset.add=item.id;b.setAttribute("aria-label","Добавить: "+item.name+", "+item.caption);
      const figure=node("span","asset-figure"),img=node("img");img.alt="";img.src=item.src;img.loading="lazy";img.decoding="async";figure.append(img);
      b.append(figure,node("strong",null,item.name),node("small",null,item.caption));$("results").append(b);
    }
  }
  function updateBasic(){
    $("undo").disabled=!past.length;$("redo").disabled=!future.length;$("clear").disabled=!state.layers.length;
    $("export-png").disabled=!state.layers.some(l=>!l.hide);
    $("stage-empty").hidden=state.layers.some(l=>!l.hide);
    $("stage-layer-count").textContent=fmtCount(state.layers.length);
    $("tab-layer-count").textContent=String(state.layers.length);
    $("layer-empty").hidden=state.layers.length!==0;
    stage.classList.toggle("is-transparent",state.bg==="plain");
  }
  function values(){
    const l=active();if(!l)return;
    const pct=Math.round(l.w/W*100),angle=Math.round(l.angle);
    $("scale").value=pct;$("scale-val").value=pct+"%";
    $("rotation").value=angle;$("rotation-val").value=angle+"°";
    const {top,height}=M.viewport(state.frame);
    $("pos-x").value=Math.round(l.x/W*100);$("pos-y").value=Math.round((l.y-top)/height*100);
  }
  function renderInspector(){
    $("backdrop").value=state.bg;
    const l=active(), a=l?get(l.asset):null;
    $("selection-empty").hidden=!!a;$("active-tools").hidden=!a;
    if(!a)return;
    $("active-name").textContent=a.name;$("flip").setAttribute("aria-pressed",String(l.flip));
    const alternatives=[...known.values(),...uploads.values()].filter(x=>x.group===a.group), opts=$("photo");
    opts.replaceChildren(...alternatives.map(x=>option(x.id,x.caption)));opts.value=a.id;
    opts.disabled=alternatives.length<2;
    $("angle-help").textContent=alternatives.length<2?"Для этого костюма в каталоге один снимок. Наклон не создаёт новый ракурс.":"Другой снимок меняет ракурс, наклон поворачивает фото в плоскости экрана.";
    const idx=state.layers.indexOf(l);
    $("up").disabled=idx>=state.layers.length-1;$("down").disabled=idx<=0;
    $("duplicate").disabled=state.layers.length>=32;values();
  }
  function renderLayers(){
    $("layer-list").replaceChildren();
    for(const l of [...state.layers].reverse()){
      const a=get(l.asset),row=node("li","layer-row"),pick=node("button","layer-select");
      pick.type="button";pick.dataset.select=l.id;pick.setAttribute("aria-pressed",String(l.id===selected));
      const im=node("img");im.src=a.src;im.alt="";im.loading="lazy";pick.append(im,node("span",null,a.name+(l.hide?" · скрыт":"")));
      const i=state.layers.indexOf(l), actions=[["↑","Поднять "+a.name,"up",i>=state.layers.length-1],["↓","Опустить "+a.name,"down",i<=0],[l.hide?"○":"●",(l.hide?"Показать ":"Скрыть ")+a.name,"hide",false]];
      row.append(pick);
      for(const [symbol,label,key,disabled] of actions){
        const b=node("button","small",symbol);b.type="button";b.setAttribute("aria-label",label);b.title=label;b.dataset.action=key;b.dataset.layer=l.id;b.disabled=disabled;row.append(b);
      }
      $("layer-list").append(row);
    }
  }
  function renderFrame(){
    const {w,h}=state.frame,key=w+"×"+h;
    if(frameLayout===key)return;
    frameLayout=key;
    const dpr=Math.min(1,1520/Math.max(w,h));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    canvas.style.aspectRatio=w+" / "+h;
    frameBox.style.setProperty("--frame-ratio",String(w/h));
    $("resolution").textContent=w+" × "+h;
    const preset=Object.entries(frames).find(([,f])=>f.w===w&&f.h===h)?.[0]??"custom";
    frameSelect.value=preset;$("frame-custom").hidden=preset!=="custom";
    for(const [id,value] of [["frame-width",w],["frame-height",h]]){
      const input=$(id);input.value=value;input.disabled=preset!=="custom";
    }
  }
  for(const [key,f] of Object.entries(frames))frameSelect.append(option(key,f.label+" · "+f.w+" × "+f.h));
  frameSelect.append(option("custom","Свой размер"));
  function useFrame(frame){
    if(frame.w===state.frame.w&&frame.h===state.frame.h)return;
    change(()=>{state.frame={w:frame.w,h:frame.h};});
    status("Размер сцены: "+frame.w+" × "+frame.h+" px.");
  }
  const frameHelp="От 240 до 3840 px на сторону, пропорции до 3:1.";
  frameSelect.addEventListener("change",()=>{
    const custom=frameSelect.value==="custom";
    $("frame-custom").hidden=!custom;$("frame-error").textContent=frameHelp;
    for(const id of ["frame-width","frame-height"])$(id).disabled=!custom;
    if(custom){
      $("frame-width").value=state.frame.w;$("frame-height").value=state.frame.h;
    }else useFrame(frames[frameSelect.value]);
  });
  $("frame-form").addEventListener("submit",e=>{
    e.preventDefault();
    const frame=M.cleanFrame($("frame-width").valueAsNumber,$("frame-height").valueAsNumber);
    if(!frame){$("frame-error").textContent="Не удалось применить. "+frameHelp;return;}
    $("frame-error").textContent=frameHelp;useFrame(frame);
  });
  const mobileViewport=matchMedia("(max-width:850px)");
  function setScrollMode(on){
    scrollMode=on;frameBox.classList.toggle("can-scroll",on);
    $("scroll-mode").setAttribute("aria-pressed",String(on));
    $("scroll-mode").textContent=on?"Двигать героев":"Прокрутка";
  }
  $("scroll-mode").addEventListener("click",()=>{
    setScrollMode(!scrollMode);
    status(scrollMode?"Режим прокрутки: чтобы снова перетаскивать, нажми «Двигать героев».":"Теперь героев можно перетаскивать.");
  });
  mobileViewport.addEventListener("change",()=>{if(!mobileViewport.matches)setScrollMode(false);});
  function render(){
    renderFrame();
    if(selected&&!active())selected=null;
    renderInspector();renderLayers();updateBasic();requestDraw();
  }
  function select(id){
    if(selected===id)return;
    selected=id;renderInspector();renderLayers();requestDraw();
  }
  function add(id){
    const a=get(id);if(!a)return;
    if(state.layers.length>=32){status("На сцене уже 32 слоя. Убери любой, чтобы добавить фото.");return;}
    const idx=state.layers.length;
    const layer=M.layer({asset:id,x:W*.50+(idx%5-2)*19,y:H*.53+(idx%4-1)*15,w:Math.min(W*.48,M.viewport(state.frame).height*.72*a.box[2]/a.box[3])});
    setScrollMode(false);change(()=>{state.layers.push(layer);selected=layer.id;});
    chooseTab("inspector",true);status(a.name+" — на сцене. Можно перетащить или изменить размер.");
  }
  function alter(id,key){
    const target=state.layers.find(x=>x.id===id);if(!target)return;
    change(()=>{
      if(key==="up"||key==="down")M.reorder(state.layers,state.layers.indexOf(target),key==="up"?1:-1);
      else if(key==="hide")target.hide=!target.hide;
      else if(key==="flip")target.flip=!target.flip;
      else if(key==="remove"){
        const index=state.layers.indexOf(target);state.layers.splice(index,1);
        selected=state.layers[Math.min(index,state.layers.length-1)]?.id??null;
      } else if(key==="duplicate"&&state.layers.length<32){
        const copy=M.layer({...target,id:M.id(),x:target.x+30,y:target.y+19,hide:false});state.layers.push(copy);selected=copy.id;
      }
    });
  }
  document.querySelector(".panel-tabs").addEventListener("click",event=>{const b=event.target.closest("[data-tab]");if(b)chooseTab(b.dataset.tab);});
  $("find").addEventListener("input",renderCatalog);
  $("results").addEventListener("click",event=>{const b=event.target.closest("[data-add]");if(b)add(b.dataset.add);});
  $("layer-list").addEventListener("click",event=>{
    const pick=event.target.closest("[data-select]"), act=event.target.closest("[data-action]");
    if(pick){setScrollMode(false);select(pick.dataset.select);chooseTab("inspector",mobileViewport.matches);}
    if(act)alter(act.dataset.layer,act.dataset.action);
  });
  for(const id of ["up","down","flip","remove","duplicate"]){$(id).addEventListener("click",()=>{const l=active();if(l)alter(l.id,id);});}
  $("backdrop").addEventListener("change",()=>change(()=>{state.bg=$("backdrop").value;}));
  $("photo").addEventListener("change",()=>{const l=active(), a=get($("photo").value);if(l&&a)change(()=>{l.asset=a.id;});});
  for(const name of ["scale","rotation"]){
    $(name).addEventListener("input",event=>{
      const l=active();if(!l)return;
      if(!sliderStart)sliderStart=snapshot();
      if(name==="scale")l.w=M.width(Number(event.target.value)*W/100);
      else l.angle=Number(event.target.value);
      $("scale-val").value=Math.round(l.w/W*100)+"%";$("rotation-val").value=l.angle+"°";requestDraw();
    });
    const commit=()=>{if(sliderStart){history(sliderStart);sliderStart=null;}};
    $(name).addEventListener("change",commit);$(name).addEventListener("blur",commit);
  }
  for(const key of ["x","y"]){
    $("pos-"+key).addEventListener("change",event=>{
      const l=active(),percent=event.target.valueAsNumber;
      if(!l||!Number.isFinite(percent)){values();return;}
      const p=M.clamp(percent,-100,200)/100,{height,top}=M.viewport(state.frame);
      change(()=>{l[key]=key==="y"?M.posY(top+p*height):p*W;});
    });
  }
  $("undo").addEventListener("click",undo);$("redo").addEventListener("click",redo);
  $("clear").addEventListener("click",()=>{change(()=>{state.layers=[];selected=null;});chooseTab("catalog");status("Сцена очищена. Можно вернуть предыдущую композицию кнопкой «Отменить».");});
  $("load-example").addEventListener("click",()=>{change(()=>{state=starter(state.frame);selected=null;});chooseTab("catalog");status("Загружен пример с Миньонами. Предыдущий вариант можно вернуть кнопкой «Отменить».");});

  function localPos(e){
    const r=canvas.getBoundingClientRect(),{height,top}=M.viewport(state.frame);
    return {x:(e.clientX-r.left)*W/r.width,y:top+(e.clientY-r.top)*height/r.height};
  }
  function hitsLayer(l,p,opaque=true){
    if(!l||l.hide)return false;
    const a=get(l.asset);if(!a)return false;
    const d=M.dims(l,a),q=M.toLocal(l,p),u=q.x/d.w+.5,v=q.y/d.h+.5;
    if(u<0||u>=1||v<0||v>=1)return false;
    if(!opaque)return true;
    const r=imageFor(a);
    return !r?.alpha||r.alpha[(Math.floor(v*r.ah)*r.aw+Math.floor(u*r.aw))*4+3]>=38;
  }
  function hit(p,touch){
    const layers=[...state.layers].reverse();
    const direct=layers.find(l=>hitsLayer(l,p));if(direct)return direct;
    const current=active();
    // In a transparent part of the selection frame, keep dragging the chosen hero.
    if(hitsLayer(current,p,false))return current;
    if(!touch)return null;
    const delta=8*W/canvas.getBoundingClientRect().width;
    const offsets=[[0,-1],[0,1],[-1,0],[1,0],[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]];
    return layers.find(l=>offsets.some(([x,y])=>hitsLayer(l,{x:p.x+x*delta,y:p.y+y*delta})))??null;
  }
  const center=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2});
  const gap=(p,q)=>Math.max(3,Math.hypot(p.x-q.x,p.y-q.y));
  function baseGesture(){
    const l=active();if(!l||l.hide){gesture=null;return;}
    const [a,b]=pointers.values();
    if(b)gesture={kind:"pinch",mid:center(a,b),span:gap(a,b),x:l.x,y:l.y,w:l.w};
    else if(a)gesture={kind:"move",point:a,x:l.x,y:l.y};
  }
  function startPointer(e,forceSelected=false){
    if(scrollMode||(e.pointerType==="mouse"&&e.button!==0))return;
    if(pointers.size>=2)return;
    const p=localPos(e);pointers.set(e.pointerId,p);
    try{canvas.setPointerCapture(e.pointerId);}catch{}
    if(pointers.size===1){
      const l=forceSelected?active():hit(p,e.pointerType!=="mouse");
      if(l)select(l.id);
      // Keep selection when putting a second finger alongside a chosen figure.
      if(!l&&e.pointerType==="mouse")select(null);
      if(!l&&e.pointerType!=="mouse"){gesture=null;return;}
      gestureStart=snapshot();
    }else if(!gestureStart)gestureStart=snapshot();
    baseGesture();
    if(gesture)canvas.classList.add("dragging");
  }
  canvas.addEventListener("pointerdown",e=>startPointer(e));
  dragGrip.addEventListener("pointerdown",e=>{e.preventDefault();startPointer(e,true);});
  dragGrip.addEventListener("click",()=>canvas.focus({preventScroll:true}));
  dragGrip.addEventListener("keydown",e=>{
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))moveByKey(e);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,localPos(e));const l=active();
    if(!l||!gesture)return;
    if(gesture.kind==="move"){
      const p=pointers.values().next().value;l.x=M.clamp(gesture.x+p.x-gesture.point.x,-W,W*2);l.y=M.posY(gesture.y+p.y-gesture.point.y);
    }else{
      const [a,b]=pointers.values();if(!b)return;
      const mid=center(a,b),next=M.width(gesture.w*gap(a,b)/gesture.span),r=next/gesture.w;
      l.x=M.clamp(mid.x+(gesture.x-gesture.mid.x)*r,-W,W*2);
      l.y=M.posY(mid.y+(gesture.y-gesture.mid.y)*r);l.w=next;
    }
    values();requestDraw();
  });
  function release(e){
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);
    if(pointers.size&&gesture){baseGesture();return;}
    if(!pointers.size){
      if(gestureStart)history(gestureStart);
      gesture=null;gestureStart=null;canvas.classList.remove("dragging");render();
    }
  }
  for(const name of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(name,release);
  function moveByKey(event){
    const l=active();if(!l)return;
    if(event.key==="Delete"||event.key==="Backspace"){event.preventDefault();alter(l.id,"remove");return;}
    if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key))return;
    const step=event.shiftKey?12:3;event.preventDefault();
    change(()=>{
      if(event.key==="ArrowLeft")l.x=M.clamp(l.x-step,-W,W*2);
      if(event.key==="ArrowRight")l.x=M.clamp(l.x+step,-W,W*2);
      if(event.key==="ArrowUp")l.y=M.posY(l.y-step);
      if(event.key==="ArrowDown")l.y=M.posY(l.y+step);
    });
  }
  canvas.addEventListener("keydown",moveByKey);
  document.addEventListener("keydown",e=>{
    if(!e.ctrlKey&&!e.metaKey||e.target.matches?.("input,textarea,select")||e.key.toLowerCase()!=="z")return;
    e.preventDefault();e.shiftKey?redo():undo();
  });

  function objectSave(blob,name){
    const url=URL.createObjectURL(blob), a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
  }
  function readImage(file){
    return new Promise((ok,fail)=>{
      const url=URL.createObjectURL(file),im=new Image();
      im.onload=()=>{URL.revokeObjectURL(url);ok(im);};
      im.onerror=()=>{URL.revokeObjectURL(url);fail(Error("Это фото не получилось открыть."));};
      im.src=url;
    });
  }
  $("add-image").addEventListener("change",async e=>{
    const file=e.target.files?.[0];e.target.value="";if(!file)return;
    if(!(["image/png","image/webp","image/jpeg"].includes(file.type)||((!file.type||file.type==="application/octet-stream")&&/\.(?:png|webp|jpe?g)$/i.test(file.name)))||file.size>12*1024*1024){status("Выбери PNG, WebP или JPG размером до 12 МБ.");return;}
    if(uploads.size>=8){status("В проекте уже восемь своих фото. Начни новый проект для других снимков.");return;}
    try{
      const im=await readImage(file), panel=document.createElement("canvas"), factor=Math.min(1,1100/Math.max(im.naturalWidth,im.naturalHeight));
      panel.width=Math.max(1,Math.round(im.naturalWidth*factor));panel.height=Math.max(1,Math.round(im.naturalHeight*factor));
      const paint=panel.getContext("2d");paint.drawImage(im,0,0,panel.width,panel.height);
      const src=panel.toDataURL(file.type==="image/jpeg"?"image/jpeg":"image/webp",.90);
      if(src.length>1600000){status("Файл всё ещё слишком большой для сохранения в проект. Попробуй меньшее фото.");return;}
      const id="local-"+M.id(), a={id,group:id,name:file.name.replace(/\.[^.]+$/,"").slice(0,55)||"Своё фото",caption:"Своё фото",src,box:[0,0,panel.width,panel.height]};
      uploads.set(id,a);renderCatalog();add(id);persist();
    }catch(error){status(error.message||"Не удалось добавить фото.");}
  });
  $("save-project").addEventListener("click",()=>{
    objectSave(new Blob([JSON.stringify(fileProject(false),null,2)],{type:"application/json"}),"nafnafiki-parade-project.json");
    status("Файл проекта готов. Его можно открыть в этом редакторе.");
  });
  $("open-project").addEventListener("change",async e=>{
    const file=e.target.files?.[0];e.target.value="";if(!file)return;
    if(file.size>15*1024*1024){status("Файл проекта слишком большой.");return;}
    try{
      const next=parse(JSON.parse(await file.text()));
      for(const a of next.custom){uploads.set(a.id,a);images.delete(a.id);}
      change(()=>{state=next.project;selected=null;});renderCatalog();chooseTab("layers",true);persist();
      status("Проект открыт. Текущие изменения сохранятся в этом браузере.");
    }catch{status("Не получилось открыть файл. Выбери JSON, сохранённый из этого редактора.");}
  });
  $("export-png").addEventListener("click",async()=>{
    $("export-png").disabled=true;
    try{
      const all=await Promise.all(state.layers.filter(l=>!l.hide).map(l=>imageFor(get(l.asset)).promise));
      if(all.some(ok=>!ok))throw Error("Некоторые фото не загрузились. Обнови страницу и попробуй снова.");
      const out=document.createElement("canvas");out.width=state.frame.w;out.height=state.frame.h;
      draw(out,out.getContext("2d"),{bg:!$("transparent-export").checked});
      const blob=await new Promise(ok=>out.toBlob(ok,"image/png"));if(!blob)throw Error("Не получилось подготовить PNG.");
      if(pngURL)URL.revokeObjectURL(pngURL);pngURL=URL.createObjectURL(blob);
      $("png-preview").src=pngURL;$("download").href=pngURL;
      const dialog=$("png-dialog");lastFocus=document.activeElement;
      if(typeof dialog.showModal==="function")dialog.showModal();else objectSave(blob,"nafnafiki-parade.png");
      status("PNG готов.");
    }catch(error){status(error.message||"PNG не удалось подготовить.");}
    finally{updateBasic();}
  });
  $("close-png").addEventListener("click",()=>$("png-dialog").close());
  $("png-dialog").addEventListener("close",()=>lastFocus?.focus());
  renderCatalog();render();
  window.addEventListener("pagehide",()=>{
    if(saveTimer){try{localStorage.setItem(saveKey,JSON.stringify(fileProject(true)));}catch{try{localStorage.setItem(saveKey,JSON.stringify(fileProject(false)));}catch{}}}
  });
})();
