"use strict";
(() => {
const entries=[["district","Голубой районных страниц","#36A6FB","#18283c","#ecf9ff","https://bananashow.ru/animator/krasnogorsk/","Аниматоры в Красногорске","Голубой фон районного шаблона, такой же на странице района Аэропорт."],["main","Жёлтый главной","#FFCF01","#3b2b30","#fff6d0","https://bananashow.ru/","Главная Banana Show","Плотный жёлтый на первом экране. Кремовый фон вокруг сохраняет контраст."],["characters","Фиолетовый каталога","#906DFF","#251739","#f8edff","https://bananashow.ru/animatory/","Каталог аниматоров","Яркий фиолетовый для каталога персонажей."],["shows","Коралл шоу","#F48E87","#42232e","#fff1e0","https://bananashow.ru/shows/","Шоу-программы","Тёплый коралл, заметно плотнее предыдущих предложенных розовых."],["photo","Лаванда фотосъёмки","#AFAEF9","#332644","#fff5ff","https://bananashow.ru/adds/fotograf-na-detskiy-prazdnik/","Фотограф на детский праздник","Светлая сирень с прохладным синим оттенком."],["pink","Розовый отзывов","#F66E86","#422432","#fff2df","https://bananashow.ru/reviews/","Страница отзывов","У отдельной страницы отзывов фон насыщенный розовый. У ленты на главной он персиковый."],["sonic","Синий Соника","#003ED4","#fffaf0","#6FC1F7","https://bananashow.ru/animatory/sonik/","Аниматор Соник","Синий первого экрана с голубым акцентом. Подходит для отдельного героя, не обязательно для всех районов."],["grad","Фиолетовый выпускного","#9B7DFF","#2b1d44","#f8edff","https://bananashow.ru/vypusk/dlya-11-klassa/","Выпускной для 11 класса","Насыщенный фиолетовый, отдельный тон для повода."],["paper","Глубокий синий шоу","#1151A2","#fffaf0","#a2d4ff","https://bananashow.ru/bumazhnoe-shou/v-andreevke/","Бумажное шоу в Андреевке","У географической страницы шоу другой фон, чем у обычного районного шаблона."],["bubbles","Индиго мыльного шоу","#0A055D","#fffaf0","#cabaff","https://bananashow.ru/shou-mylnyh-puzyrej/v-aleksandrove/","Мыльные пузыри в Александрове","Тёмный индиго. Полезен для тематической программы, где нужны яркие световые детали."],["quest","Кофейный квеста","#241713","#fffaf0","#f5d6a8","https://bananashow.ru/detskie-kvesty/ford-boyard/","Квест Форт Боярд","Тёмный кофейный первый экран конкретного квеста, не песочный фон блока квестов на главной."],["winter","Бордовый новогодний","#220603","#fffaf0","#ffb5a2","https://bananashow.ru/ny/ded-moroz-i-snegurochka-v-andreevke/","Дед Мороз и Снегурочка","Темно-красная база с багровым акцентом #B10C1C в сезонном шаблоне."]];
const stage=document.getElementById("ref-hero");
const buttons=Array.from(document.querySelectorAll(".ref-tone"));
function select(id,remember){
 const [key,name,color,ink,shine,source,title,desc]=entries.find(row=>row[0]===id)||entries[0];
 for(const [css,value] of [["base",color],["ink",ink],["shine",shine]])stage.style.setProperty("--ref-"+css,value);
 for(const b of buttons)b.setAttribute("aria-pressed",b.dataset.key===key?"true":"false");
 document.getElementById("ref-name").textContent=name;
 document.getElementById("ref-hex").textContent=color;
 document.getElementById("ref-desc").textContent=desc;
 const a=document.getElementById("ref-source");a.href=source;a.textContent=title;
 if(remember)history.replaceState(null,"","#"+key);
}
for(const button of buttons)button.addEventListener("click",()=>select(button.dataset.key,true));
window.addEventListener("hashchange",()=>select(location.hash.slice(1),false));
select(location.hash.slice(1),false);
})();
