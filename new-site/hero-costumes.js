"use strict";
(() => {
  const layouts={
    parade:["Парад героев","Большой центральный персонаж и четыре отдельных образа вокруг. Самая близкая композиция к каталогу и районным страницам Banana Show."],
    solo:["Сольный постер","Соник крупно на фоне коралловых и малиновых фигур. Подходит для отдельной страницы героя или программы."],
    portals:["Три портала","Три программы на своих цветных арках: героев видно по отдельности, в том числе парные костюмы."],
    duet:["Дуэт крупным планом","Два героя одной программы занимают весь кадр. Подходит для парных образов, которые важно показать вместе."],
    showcase:["Витрина с выбором","Один образ занимает большую сцену. Выбери имя внизу, чтобы поменять костюм без прокрутки страницы."]
  };
  const names={sonic:"Соник",minions:"Миньоны",duet:"Леди Баг и Супер-Кот",bears:"Ми-ми-мишки"};
  const stage=document.getElementById("costume-preview");
  const controls=[...document.querySelectorAll(".layout-button")];
  const scenes=[...document.querySelectorAll("[data-scene]")];
  const actors=[...document.querySelectorAll("[data-character]")];
  const actorButtons=[...document.querySelectorAll("[data-actor]")];
  function select(key,persist){
    if(!Object.hasOwn(layouts,key))key="parade";
    stage.dataset.layout=key;
    for(const scene of scenes)scene.hidden=scene.dataset.scene!==key;
    for(const b of controls)b.setAttribute("aria-pressed",b.dataset.layout===key?"true":"false");
    document.getElementById("layout-name").textContent=layouts[key][0];
    document.getElementById("layout-description").textContent=layouts[key][1];
    if(persist)history.replaceState(null,"","#"+key);
  }
  for(const b of controls)b.addEventListener("click",()=>select(b.dataset.layout,true));
  for(const button of actorButtons)button.addEventListener("click",()=> {
    const key=button.dataset.actor;
    for(const b of actorButtons)b.setAttribute("aria-pressed",b===button?"true":"false");
    for(const a of actors)a.hidden=a.dataset.character!==key;
    document.getElementById("actor-name").textContent=names[key];
  });
  const switcher=document.querySelector(".layout-switcher");
  switcher.addEventListener("keydown",event=>{
    if(!event.target.matches(".layout-button")||!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    const i=controls.indexOf(event.target),key=event.key;
    const j=key==="Home"?0:key==="End"?controls.length-1:(i+(key==="ArrowLeft"?-1:1)+controls.length)%controls.length;
    event.preventDefault();controls[j].focus();select(controls[j].dataset.layout,true);
  });
  window.addEventListener("hashchange",()=>select(location.hash.slice(1),false));
  select(location.hash.slice(1),false);
})();
