(() => {
 "use strict";
 function setup({order, openFull, regionDate}) {
  const panel=document.getElementById("order-short"), form=panel?.querySelector("form");
  const back=order.querySelector("#order-back-short");
  if(!form||!back||!panel.showModal)return null;
  const fullForm=order.querySelector("form");
  const title=panel.querySelector("#short-order-title");
  const headingFor=(program,trigger)=>{
   const card=trigger?.closest(".character-card");
   const name=card?.querySelector(".character-copy h3")?.textContent.replace(/\s+/g," ").trim();
   return name||program||"Заявка на праздник";
  };
  const keyNames=["date","name","phone","privacy_acknowledged"];
  const entry=(f,key)=>f.elements.namedItem(key);
  let current=null, goFull=false, goBack=false, overflowBefore="";
  const read=(f,keys)=>Object.fromEntries(keys.map(key=>{
   const field=entry(f,key);
   return [key,field.type==="checkbox"?field.checked:field.value];
  }));
  function render(draft) {
   form.reset();
   entry(form,"program").value=current.program;
   for(const key of keyNames){
    const input=entry(form,key);
    if(input.type==="checkbox")input.checked=Boolean(draft[key]);
    else input.value=draft[key]||"";
   }
   const state=form.querySelector("[data-naf-intake-status]");
   const dry=form.querySelector(".dry-note");
   state.textContent="";delete state.dataset.state;
   if(dry){dry.hidden=true;dry.textContent="";}
   title.textContent=headingFor(current.program,current.trigger);
   overflowBefore=document.body.style.overflow;
   panel.showModal();
   document.body.style.overflow="hidden";
   panel.scrollTop=0;
   title.focus({preventScroll:true});
  }
  function open(program="",trigger=null){
   if(panel.open)return;
   current={program,trigger,extra:null};
   goFull=goBack=false;
   render({date:regionDate.value});
  }
  panel.querySelector(".x").addEventListener("click",()=>panel.close());
  panel.querySelector("[data-open-full-order]").addEventListener("click",()=>{
   goFull=true;panel.close();
  });
  panel.addEventListener("close",()=>{
   document.body.style.overflow=overflowBefore;
   if(!current)return;
   if(goFull){
    goFull=false;
    const draft=read(form,keyNames);
    draft.extra=current.extra;
    openFull(current.program,false,current.trigger,draft);
   }else{
    current.trigger?.focus({preventScroll:true});
    current=null;
    form.reset();
   }
  });
  back.addEventListener("click",()=>{goBack=true;order.close()});
  function backIfNeeded(){
   if(goBack&&current){
    goBack=false;
    current.extra=read(fullForm,["character","travel_zone","location"]);
    render(read(fullForm,keyNames));
    return true;
   }
   if(current){
    current=null;
    form.reset();
   }
   goBack=false;
   return false;
  }
  return {open,backIfNeeded};
 }
 window.NafShortOrder={setup};
})();
