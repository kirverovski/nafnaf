"use strict";
(() => {
  const layouts={
    patrol:["Патруль в центре","Чейз на переднем плане. Справа и слева лица соседних героев видны на разной высоте."],
    sonic:["Соник в движении","Соник впереди, вокруг него герои игр и ведущие. Лица идут по диагонали, а не по одной линии."],
    minions:["Миньоны впереди","Два Миньона крупно в центре, рядом клоун и лесные персонажи. Все костюмы остаются отдельными слоями."],
    "super-team":["Команда супергероев","Леди Баг и Супер-Кот в центре. Халк, Железный человек и Человек-паук образуют отдельные слои вокруг пары."],
    magic:["Сказочная команда","В центре Гарри и Гермиона, за ними Барби и пираты. Ближе к краям клоун и Львёнок."]
  };
  const oldKeys={parade:"patrol",solo:"sonic",portals:"minions",duet:"super-team",showcase:"magic"};
  const stage=document.getElementById("costume-preview");
  const controls=[...document.querySelectorAll(".layout-button")];
  const scenes=[...document.querySelectorAll("[data-scene]")];
  const polish=document.getElementById("parade-polish");
  const toggles=[...polish.querySelectorAll("button")];
  const alternatives=[...document.querySelectorAll("[data-polish]")];
  let view="new";
  function pickView(key){
    view=key;
    for(const a of alternatives)a.hidden=a.dataset.polish!==key;
    for(const b of toggles)b.setAttribute("aria-pressed",b.dataset.polishToggle===key?"true":"false");
    if(stage.dataset.layout==="minions"){
      document.getElementById("layout-description").textContent=key==="new"
       ?"Миньоны в одном переднем плане, лица остальных выше плеч и у краёв. Костюмы и лица не перерисованы."
       :"Прежняя расстановка: ростовые фотографии разного масштаба, по краям больше свободного пространства.";
    }
  }
  for(const toggle of toggles)toggle.addEventListener("click",()=>pickView(toggle.dataset.polishToggle));
  function select(key,persist){
    key=Object.hasOwn(oldKeys,key)?oldKeys[key]:key;
    if(!Object.hasOwn(layouts,key))key="patrol";
    stage.dataset.layout=key;
    for(const scene of scenes)scene.hidden=scene.dataset.scene!==key;
    for(const b of controls)b.setAttribute("aria-pressed",b.dataset.layout===key?"true":"false");
    document.getElementById("layout-name").textContent=layouts[key][0];
    document.getElementById("layout-description").textContent=layouts[key][1];
    polish.hidden=key!=="minions";
    if(key==="minions")pickView(view);
    if(persist)history.replaceState(null,"","#"+key);
  }
  for(const b of controls)b.addEventListener("click",()=>select(b.dataset.layout,true));
  document.querySelector(".layout-switcher").addEventListener("keydown",event=>{
    if(!event.target.matches(".layout-button")||!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    const i=controls.indexOf(event.target),key=event.key;
    const j=key==="Home"?0:key==="End"?controls.length-1:(i+(key==="ArrowLeft"?-1:1)+controls.length)%controls.length;
    event.preventDefault();controls[j].focus();select(controls[j].dataset.layout,true);
  });
  window.addEventListener("hashchange",()=>select(location.hash.slice(1),false));
  select(location.hash.slice(1),false);
})();
