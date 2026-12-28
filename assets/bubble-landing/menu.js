(() => {
 "use strict";
 if(document.documentElement.dataset.nafNavReady || typeof HTMLDialogElement==="undefined" || typeof HTMLDialogElement.prototype.showModal!=="function")return;
 document.documentElement.dataset.nafNavReady="true";
 const holiday=document.body.classList.contains("regional-dir")||!!document.getElementById("open-menu");
 if(holiday)document.documentElement.classList.add("nf-holiday-nav");
 function style(href){
  const existing=[...document.querySelectorAll('link[rel="stylesheet"]')].find(l=>new URL(l.href,location.href).pathname===new URL(href,location.href).pathname);if(existing){if(existing.href!==new URL(href,location.href).href)existing.href=href;return;}
  const link=document.createElement("link");link.rel="stylesheet";link.href=href;document.head.append(link);
 }
 style("/assets/animator-landing/menu.css?v=approved-20261228");
 style("/assets/animator-landing/nav-dock.css?v=2");
 function insert(markup){
  const t=document.createElement("template");t.innerHTML=markup;
  const node=t.content.firstElementChild;document.body.append(node);return node;
 }
 // BEGIN APPROVED MENU — generated from _tools/approved-site-menu.html
 const approvedMenuMarkup = "<dialog class=\"menu-sheet nf-site-menu\" id=\"site-menu\" data-nf-menu-version=\"2026-12-28\" aria-labelledby=\"nf-menu-heading\">\n <div class=\"nf-nav-head\">\n  <a class=\"nf-nav-brand\" href=\"https://nafnafiki.ru/\" aria-label=\"Нафнафики, в начало\"><img src=\"/assets/newyear-2027/media/images/logo-banner.webp\" width=\"677\" height=\"199\" alt=\"Нафнафики Сочи\"></a>\n  <h2 id=\"nf-menu-heading\">Меню</h2>\n  <button type=\"button\" class=\"nf-nav-close\" aria-label=\"Закрыть меню\" autofocus><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button>\n </div>\n <div class=\"nf-nav-scroll\" tabindex=\"-1\">\n  <nav aria-label=\"Разделы сайта\">\n   <a class=\"nf-nav-season\" href=\"https://nafnafiki.ru/newyear.html\">\n    <span class=\"nf-nav-season-copy\"><small><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.8 12 7l3-3.2M9 20.2l3-3.2 3 3.2M3.4 10.1 7.6 9l-1.1-4.1m11 14.2L16.4 15l4.2-1.1M6.5 19.1 7.6 15l-4.2-1.1m17.2-3.8L16.4 9l1.1-4.1\"/></svg> НОВЫЙ ГОД</small><b>Дед Мороз и Снегурочка</b><span>Программы и цены <svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M5 12h13m-5-5 5 5-5 5\"/></svg></span></span>\n    <svg class=\"nf-nav-season-art\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.8 12 7l3-3.2M9 20.2l3-3.2 3 3.2M3.4 10.1 7.6 9l-1.1-4.1m11 14.2L16.4 15l4.2-1.1M6.5 19.1 7.6 15l-4.2-1.1m17.2-3.8L16.4 9l1.1-4.1\"/></svg>\n   </a>\n   <a class=\"nf-nav-gallery\" href=\"https://nafnafiki.ru/gallery/\">\n<span class=\"nf-nav-gallery-copy\"><span class=\"gallery-kicker\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"14\" rx=\"2\"/><circle cx=\"15.7\" cy=\"9.5\" r=\"1.6\"/><path d=\"m4 16 5-5 4 4 2-2 5.5 5\"/></svg> 3D-ГАЛЕРЕЯ</span><strong>Фотогалерея</strong><span>Наши праздники в фотографиях</span><span class=\"gallery-action\">Прогуляться по залу <svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 12h15m-5-5 5 5-5 5\"/></svg></span></span>\n<span class=\"gallery-frames\" aria-hidden=\"true\"><img src=\"/gallery/photos/42.webp\" alt=\"\" class=\"gallery-shot gallery-shot-back\"><img src=\"/gallery/photos/02.webp\" alt=\"\" class=\"gallery-shot gallery-shot-front\"><img src=\"/gallery/photos/01.webp\" alt=\"\" class=\"gallery-shot gallery-shot-small\"></span>\n</a>\n   <div class=\"nf-nav-quick\" aria-label=\"Популярное\">\n    <a class=\"nf-nav-link nf-nav-tile tone-lilac\" href=\"https://nafnafiki.ru/animators.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3 9c6-1.8 9 2 9 2s3-3.8 9-2v3c0 3-2.8 5-5.2 4.7-1.3-.1-2.6-.9-3.8-2.4-1.2 1.5-2.5 2.3-3.8 2.4C5.8 17 3 15 3 12V9Zm3 3 2 .3m8 0 2-.3\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Аниматоры</b><small>Все персонажи</small></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a>\n    <a class=\"nf-nav-link nf-nav-tile tone-peach\" href=\"https://nafnafiki.ru/animators.html#packages\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3 9h18v4H3zm2 4v7h14v-7m-7-4v11m0-11c-2.1 0-5.2-.3-5.2-2.5A2 2 0 0 1 9 4.5c1.6 0 3 2 3 4.5Zm0 0c2.1 0 5.2-.3 5.2-2.5A2 2 0 0 0 15 4.5c-1.6 0-3 2-3 4.5Z\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Пакеты и цены</b><small>Готовые программы</small></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a>\n   </div>\n   <section class=\"nf-nav-section\" aria-labelledby=\"nf-nav-services\">\n    <h3 id=\"nf-nav-services\">Услуги</h3>\n    <div class=\"nf-nav-list\">\n     <a class=\"nf-nav-link  tone-peach\" href=\"https://nafnafiki.ru/shows.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m12 2 1.7 5.8L19.5 9l-5.8 1.6L12 16l-1.7-5.4L4.5 9l5.8-1.2L12 2Zm6 12 1 2.9 3 .9-3 1-1 3-.8-3-3-1 3-.9.8-2.9Z\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Шоу-программы</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a>\n     <a class=\"nf-nav-link  tone-mint\" href=\"https://nafnafiki.ru/quests.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3 9h4V5h5v2a1.8 1.8 0 0 0 3.6 0V5H20v5h-2a1.8 1.8 0 0 0 0 3.6h2V19h-5v-2a1.8 1.8 0 0 0-3.6 0v2H7v-4H3V9Z\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Квесты</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a>\n     <a class=\"nf-nav-link  tone-lilac\" href=\"https://nafnafiki.ru/masters.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m10 14 8.5-9a1.8 1.8 0 0 1 2.5 2.5l-9 8.5m-2-2c-2.2-1-4.2 1-4.4 2.7-.3 2-1.4 2.7-2.6 3.3 2.8.8 6.6 1.3 8.1-1.5.6-1.1.4-2.4-.2-3.3\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Мастер-классы</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a>\n     <details class=\"nf-nav-group tone-peach\"><summary><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM5 20v-1a7 7 0 0 1 14 0v1M4 10H2m20 0h-2\"/></svg></span><b>Детские праздники по возрасту</b><svg class=\"nf-nav-expand\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m6 9 6 6 6-6\"/></svg></summary><div class=\"nf-nav-subgrid\"><a class=\"nf-nav-link nf-nav-sub \" href=\"https://nafnafiki.ru/kids1-6.html\"><span class=\"nf-nav-link-copy\"><b>1–6 лет</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub \" href=\"https://nafnafiki.ru/kids6-10.html\"><span class=\"nf-nav-link-copy\"><b>6–10 лет</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub \" href=\"https://nafnafiki.ru/kids10-15.html\"><span class=\"nf-nav-link-copy\"><b>10–15 лет</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a></div></details>\n     <details class=\"nf-nav-group tone-mint\"><summary><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 19h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6Zm0-4c1.7 0 1.7 1.7 3.4 1.7s1.6-1.7 3.3-1.7 1.7 1.7 3.4 1.7 1.6-1.7 3.3-1.7H20M12 11V8m0-1c1.8 0 2.3-1.5 1-2.8L12 3l-1 1.2C9.7 5.5 10.2 7 12 7Z\"/></svg></span><b>Оформление и другие услуги</b><svg class=\"nf-nav-expand\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m6 9 6 6 6-6\"/></svg></summary><div class=\"nf-nav-subgrid\"><a class=\"nf-nav-link nf-nav-sub \" href=\"https://nafnafiki.ru/adults.html\"><span class=\"nf-nav-link-copy\"><b>Праздники для взрослых</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub \" href=\"https://nafnafiki.ru/decor.html\"><span class=\"nf-nav-link-copy\"><b>Шары и фотозоны</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub \" href=\"https://nafnafiki.ru/services.html\"><span class=\"nf-nav-link-copy\"><b>Дополнительные услуги</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a></div></details>\n    </div>\n   </section>\n   <section class=\"nf-nav-section\" aria-labelledby=\"nf-nav-studio\">\n    <h3 id=\"nf-nav-studio\">О «Нафнафиках»</h3>\n    <div class=\"nf-nav-list\">\n     <a class=\"nf-nav-link  tone-mint\" href=\"https://nafnafiki.ru/rayony.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M19 9a7 7 0 1 0-14 0c0 5 7 11 7 11s7-6 7-11Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Районы выезда</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a>\n     <a class=\"nf-nav-link  tone-lilac\" href=\"https://nafnafiki.ru/reviews.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M20 6a4.5 4.5 0 0 0-6.4 0L12 7.6 10.4 6A4.5 4.5 0 0 0 4 12.4l8 7.2 8-7.2A4.5 4.5 0 0 0 20 6Z\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Отзывы</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a>\n     <div class=\"nf-nav-info\" aria-label=\"Информация о Нафнафиках\"><a class=\"nf-nav-link nf-nav-sub nf-nav-info-tile tone-mint\" href=\"https://nafnafiki.ru/contacts.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M7.4 3.5h2.5L11.3 8l-1.6 1.8a13.6 13.6 0 0 0 4.5 4.5l1.8-1.6 4.5 1.4v2.5a3 3 0 0 1-3.1 3A16 16 0 0 1 4.5 6.6a3 3 0 0 1 2.9-3.1Z\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Контакты</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub nf-nav-info-tile tone-lilac\" href=\"https://nafnafiki.ru/partners.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m3 13 3-6 4 2 3-2 5 2 3 5-2 2-3-3-3 3-2 2-3-1-2-2-3-2Z\"/><path d=\"m10 9-2 3 2 1 3-2m-5 5 1.5-1.5m2 3 1.5-1.5\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Партнёрам</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub nf-nav-info-tile tone-peach\" href=\"https://nafnafiki.ru/about.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 19v-2a6 6 0 0 1 12 0v2m1-14a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v1\"/></svg></span><span class=\"nf-nav-link-copy\"><b>О нас</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub nf-nav-info-tile tone-lilac\" href=\"https://nafnafiki.ru/discounts.html\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3 4h8l10 10-7 7L4 11 3 4Z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\"1\"/><path d=\"m13 14 4-4\"/><circle cx=\"12\" cy=\"11\" r=\".7\"/><circle cx=\"18\" cy=\"15\" r=\".7\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Скидки и бонусы</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a><a class=\"nf-nav-link nf-nav-sub nf-nav-info-tile tone-mint nf-nav-home\" href=\"https://nafnafiki.ru/\"><span class=\"nf-nav-token\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6\"/></svg></span><span class=\"nf-nav-link-copy\"><b>Главная сайта</b></span><svg class=\"nf-nav-chevron\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m9 6 6 6-6 6\"/></svg></a></div>\n    </div>\n   </section>\n  </nav>\n </div>\n <div class=\"nf-nav-bottom\">\n  <a class=\"nf-nav-phone\" href=\"tel:+79654745262\" aria-label=\"Позвонить: +7 (965) 474-52-62\"><svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M6.2 3.5h3l1.4 4.3-1.8 1.9a15.4 15.4 0 0 0 5.5 5.5l1.8-1.7 4.5 1.4v2.9a2 2 0 0 1-2.1 2 16.8 16.8 0 0 1-14.4-14 2 2 0 0 1 2.1-2.3Z\"/></svg><span>+7 (965) 474-52-62</span></a>\n  <button class=\"nf-nav-contact\" type=\"button\" data-nf-menu-contact>Обсудить праздник <svg class=\"nf-nav-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M5 12h13m-5-5 5 5-5 5\"/></svg></button>\n </div>\n</dialog>";
 const approvedMenuTemplate=document.createElement("template");
 approvedMenuTemplate.innerHTML=approvedMenuMarkup;
 const approvedMenuNode=approvedMenuTemplate.content.firstElementChild;
 let sheet=document.getElementById("site-menu");
 if(!sheet){sheet=approvedMenuNode;document.body.append(sheet);}
 else if(sheet.dataset.nfMenuVersion!=="2026-12-28"){
  const searchTrigger=sheet.querySelector(".nf-nav-scroll > .nfq-menu");
  sheet.replaceChildren(...approvedMenuNode.childNodes);
  if(searchTrigger)sheet.querySelector(".nf-nav-scroll")?.prepend(searchTrigger);
  sheet.classList.add("menu-sheet","nf-site-menu");
  sheet.setAttribute("aria-labelledby","nf-menu-heading");
  sheet.dataset.nfMenuVersion="2026-12-28";
 }
 // END APPROVED MENU
 let trigger=document.querySelector(".preview-menu-trigger")||document.getElementById("open-menu");
 if(!trigger)trigger=insert("<button type=\"button\" class=\"preview-menu-trigger nf-standalone-menu\" data-preview-menu aria-expanded=\"false\" aria-haspopup=\"dialog\" aria-controls=\"site-menu\" aria-label=\"Открыть меню\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.25\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M4 12h16M4 18h16\"/></svg></button>");
 const backToTop=document.getElementById("nf-site-back-to-top")||insert('<button type="button" class="scroll-to-top" id="nf-site-back-to-top" aria-label="Наверх" title="Наверх" hidden><span aria-hidden="true">↑</span></button>');
 function syncBackToTop(){backToTop.hidden=window.scrollY<=300;}
 window.addEventListener("scroll",syncBackToTop,{passive:true});
 window.addEventListener("pageshow",syncBackToTop);
 syncBackToTop();
 backToTop.addEventListener("click",()=>{
  const topHeading=document.querySelector("h1");
  if(topHeading){
   if(!topHeading.hasAttribute("tabindex"))topHeading.tabIndex=-1;
   topHeading.focus({preventScroll:true});
  }
  if(location.hash)history.replaceState(history.state,"",location.pathname+location.search);
  // Instant scroll overrides the page's smooth-scroll CSS for reduced motion.
  window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
 });
 document.getElementById("nf-mobile-dock")||insert("<nav id=\"nf-mobile-dock\" class=\"mobile-bottom-nav\" aria-label=\"Быстрые ссылки\"><a class=\"mbn-btn mbn-about\" href=\"https://nafnafiki.ru/about.html\" ><img src=\"/logotip/company-icon.webp\" class=\"mbn-icon\" width=\"28\" height=\"28\" decoding=\"async\" alt=\"\"><span class=\"mbn-label\">О нас</span></a><a class=\"mbn-btn mbn-discount\" href=\"https://nafnafiki.ru/discounts.html\" ><img src=\"/logotip/discount-icon.webp\" class=\"mbn-icon\" width=\"28\" height=\"28\" decoding=\"async\" alt=\"\"><span class=\"mbn-label\">Скидки</span></a><button class=\"mbn-btn mbn-menu\" type=\"button\" data-nf-nav-trigger aria-haspopup=\"dialog\" aria-controls=\"site-menu\" aria-expanded=\"false\"><img src=\"/logotip/hamburger-icon.webp\" class=\"mbn-icon\" width=\"28\" height=\"28\" decoding=\"async\" alt=\"\"><span class=\"mbn-label\">Меню</span></button><button class=\"mbn-btn mbn-contact\" type=\"button\" data-nf-dock-contact aria-haspopup=\"dialog\" aria-controls=\"nf-dock-contact\"><img src=\"/logotip/contact-button.webp\" class=\"mbn-icon\" width=\"28\" height=\"28\" decoding=\"async\" alt=\"\"><span class=\"mbn-label\">Связь</span></button><a class=\"mbn-btn mbn-reviews\" href=\"https://nafnafiki.ru/reviews.html\" ><img src=\"/logotip/reviews-icon.webp\" class=\"mbn-icon\" width=\"28\" height=\"28\" decoding=\"async\" alt=\"\"><span class=\"mbn-label\">Отзывы</span></a></nav>");
 const contacts=insert("<dialog id=\"nf-dock-contact\" aria-labelledby=\"nf-dock-contact-title\"><div class=\"nf-dock-contact-head\"><h2 id=\"nf-dock-contact-title\">Свяжитесь с нами</h2><button type=\"button\" data-nf-contact-close aria-label=\"Закрыть\" autofocus>×</button></div><div class=\"nf-dock-contact-links\"><a href=\"tel:+79654745262\">Позвонить</a><a href=\"https://max.ru/u/f9LHodD0cOL0OJUZMmoUbL_nn3hX7E8AfjA9xqHTZ54bXV3me0yTwdmjR6M\" target=\"_blank\" rel=\"noopener noreferrer\">MAX</a><a href=\"https://t.me/nafsochi\" target=\"_blank\" rel=\"noopener noreferrer\">Telegram</a><a href=\"https://wa.me/79654745262\" target=\"_blank\" rel=\"noopener noreferrer\">WhatsApp</a></div><a class=\"nf-dock-contact-number\" href=\"tel:+79654745262\">+7 (965) 474-52-62</a></dialog>");
 const contactClose=contacts.querySelector("[data-nf-contact-close]");
 let contactInvoker,contactOverflow;
 function openContact(invoker){
  if(contacts.open)return;
  contactInvoker=invoker;contactOverflow=document.body.style.overflow;
  contacts.showModal();document.body.style.overflow="hidden";
 }
 contactClose.addEventListener("click",()=>contacts.close());
 contacts.addEventListener("click",e=>{if(e.target===contacts)contacts.close();});
 contacts.addEventListener("close",()=>{document.body.style.overflow=contactOverflow||"";contactInvoker?.focus({preventScroll:true});});
 document.querySelector("[data-nf-dock-contact]").addEventListener("click",e=>openContact(e.currentTarget));
 for(const a of sheet.querySelectorAll('a[href]')){
  let u=new URL(a.getAttribute("href"),location.origin);
  if(u.origin===location.origin&&(u.pathname==="/animatory/"||u.pathname==="/animators.html"))
   a.href="/animators.html"+u.search+u.hash;
 }
 const scroller=sheet?.querySelector(".nf-nav-scroll");
 const closeButton=sheet?.querySelector(".nf-nav-close");
 const contactButton=sheet?.querySelector("[data-nf-menu-contact]");
 if(!sheet||!trigger||!scroller||!closeButton||!contactButton||typeof sheet.showModal!=="function")return;
 let source, previousOverflow="", nextAnchor="", launchContact=false, externalLink=false;
 const groups=Array.from(sheet.querySelectorAll(".nf-nav-group"));
 const triggers=[...new Set([trigger,...document.querySelectorAll("[data-preview-menu],[data-nf-nav-trigger]")])];
 function expanded(value){triggers.forEach(b=>b.setAttribute("aria-expanded",String(value)));}
 for(const b of triggers){
  b.setAttribute("aria-controls","site-menu");
  b.setAttribute("aria-haspopup","dialog");
  b.setAttribute("aria-expanded","false");
  b.addEventListener("click",event=>{
   event.preventDefault();
   if(sheet.open)return;
   source=b;previousOverflow=document.body.style.overflow;
   nextAnchor="";launchContact=false;externalLink=false;
   for(const g of groups)g.open=false;
   document.documentElement.classList.add("nf-menu-open");
   sheet.showModal();
   scroller.scrollTop=0;document.body.style.overflow="hidden";
   expanded(true);
   closeButton.focus({preventScroll:true});
  });
 }
 closeButton.addEventListener("click",()=>sheet.close());
 contactButton.addEventListener("click",()=>{launchContact=true;sheet.close();});
 sheet.addEventListener("click",event=>{
  if(event.target===sheet){sheet.close();return;}
  const a=event.target.closest?.("a");
  if(!a)return;
  const href=a.getAttribute("href")||"";
  if(href.startsWith("#")){
   const target=document.getElementById(href.slice(1));
   if(!target)return;
   event.preventDefault();nextAnchor=href;sheet.close();
  }else if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
   externalLink=true;sheet.close();
  }
 });
 sheet.addEventListener("close",()=>{
  document.documentElement.classList.remove("nf-menu-open");
  document.body.style.overflow=previousOverflow;
  expanded(false);
  if(launchContact){
   launchContact=false;
   if(typeof openOrder==="function"&&!document.getElementById("order")?.open){
    openOrder("",false,source);
   }else if(holiday&&document.getElementById("order")){
    document.dispatchEvent(new CustomEvent("naf:holiday-order",{detail:{trigger:source}}));
   }else{
    openContact(source);
   }
   return;
  }
  if(nextAnchor){
   const path=nextAnchor;nextAnchor="";
   const target=document.getElementById(path.slice(1));
   if(!target)return;
   history.replaceState(history.state,"",path);
   const jump=()=>{
    if(sheet.open||document.getElementById("order")?.open)return;
    const heading=target.id==="top"?document.querySelector(".hero h1,.directory-hero h1"):target.querySelector("h1,h2")||target;
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    const top=window.scrollY+target.getBoundingClientRect().top-(target.id==="top"?0:74);
    window.scrollTo({top:Math.max(0,top),behavior:"instant"});
   };
   requestAnimationFrame(()=>requestAnimationFrame(jump));
   setTimeout(()=>{
    const pos=target.getBoundingClientRect().top;
    if(pos>112||pos<-15)jump();
   },120);
  }else if(!externalLink){source?.focus({preventScroll:true});}
 });
 for(const g of groups)g.addEventListener("toggle",()=>{
  if(g.open)for(const peer of groups)if(peer!==g)peer.open=false;
 });
 document.documentElement.classList.add("menu-ready");
 trigger.hidden=false;
})();

/* Keep the existing gallery menu/footer label pointed at the interactive photo gallery. */
(()=>{const update=()=>{for(const a of document.querySelectorAll('a[href]')){if(a.textContent.trim()!=='Фотогалерея')continue;const href=a.getAttribute('href');if(['#gallery','/newyear.html#gallery','https://nafnafiki.ru/newyear.html#gallery','https://nafnafiki.ru/#gallery'].includes(href))a.href='/gallery/';}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});else update();})();
