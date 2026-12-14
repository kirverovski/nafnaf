/* Тест ядра админ-панели на реальных файлах сайта. Запуск: node _tools/test-admin-core.js */
const fs = require('fs');
const path = require('path');
const core = require('../js/admin-core.js');

const ROOT = path.join(__dirname, '..');
const EXPECT = {
  'animators.html': 22, 'shows.html': 19, 'masters.html': 8, 'quests.html': 4,
  'decor.html': 4, 'services.html': 13, 'kids1-6.html': 37, 'kids6-10.html': 41,
  'kids10-15.html': 30, 'adults.html': 7
};

let fails = 0;
function ok(cond, msg) { if (!cond) { fails++; console.log('  FAIL: ' + msg); } }

console.log('=== 1. Подсчёт карточек и полнота полей ===');
const pages = {};
for (const [file, expected] of Object.entries(EXPECT)) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
  pages[file] = html;
  const cards = core.readCards(html);
  ok(cards.length === expected, `${file}: найдено ${cards.length}, ожидалось ${expected}`);
  const noTitle = cards.filter(c => !c.title);
  ok(noTitle.length === 0, `${file}: ${noTitle.length} карточек без data-title`);
  const noFull = cards.filter(c => !c.fields['attr:data-full']);
  ok(noFull.length === 0, `${file}: ${noFull.length} карточек без data-full`);
  const noPrice = cards.filter(c => !c.fields['attr:data-price']);
  ok(noPrice.length === 0, `${file}: ${noPrice.length} карточек без data-price`);
  const noH3 = cards.filter(c => !c.fields['text:h3']);
  ok(noH3.length === 0, `${file}: ${noH3.length} карточек без видимого h3`);
  const noPill = cards.filter(c => !Object.keys(c.fields).some(k => k.startsWith('pill:')));
  console.log(`  ${file.padEnd(16)} карточек ${String(cards.length).padStart(2)} (пилюли: ${cards.length - noPill.length}/${cards.length})`);
}

console.log('\n=== 2. Пустое сохранение не меняет файл (байт-в-байт) ===');
for (const [file, html] of Object.entries(pages)) {
  const cards = core.readCards(html);
  let changed = 0;
  cards.forEach(c => {
    const changes = {};
    Object.keys(c.fields).forEach(k => { changes[k] = c.fields[k].value; });
    const res = core.applyChanges(html, c, changes);
    if (res.html !== html) { changed++; if (changed === 1) console.log(`  DIFF в ${file} (${c.title})`); }
  });
  ok(changed === 0, `${file}: ${changed} карточек изменили файл при сохранении без правок`);
}
console.log('  все файлы идентичны после «сохранить без изменений»');

console.log('\n=== 3. Правка цены меняет ровно одно место ===');
{
  const file = 'shows.html';
  const html = pages[file];
  const cards = core.readCards(html);
  const card = cards[0];
  const old = card.fields['attr:data-price'].value;
  const neu = 'ТЕСТ 9 999 ₽';
  const res = core.applyChanges(html, card, { 'attr:data-price': neu });
  ok(res.html.length === html.length - old.length + neu.length, 'длина изменилась не по норме');
  const diffCount = [...res.html.matchAll(/ТЕСТ 9 999 ₽/g)].length;
  ok(diffCount === 1, `новое значение встречается ${diffCount} раз (должно 1)`);
  const re = core.readCards(res.html);
  ok(re[0].fields['attr:data-price'].value === neu, 'перечтение не дало нового значения цены');
  ok(re.length === cards.length, 'исчезли карточки после правки');
  for (let i = 1; i < re.length; i++) {
    ok(re[i].fields['attr:data-price'].value === cards[i].fields['attr:data-price'].value, `карточка ${i} изменилась`);
    ok(re[i].fields['attr:data-full'].value === cards[i].fields['attr:data-full'].value, `data-full карточки ${i} изменился`);
  }
  console.log(`  ${card.title}: «${old}» → «${neu}», замен ровно 1, остальные ${re.length - 1} карточек целы`);
}

console.log('\n=== 4. data-full сохраняет HTML-разметку как есть ===');
{
  const file = 'animators.html';
  const html = pages[file];
  const card = core.readCards(html)[0];
  const before = card.fields['attr:data-full'].value;
  ok(before.includes('<h3>'), 'в исходном data-full нет тегов — странно');
  const res = core.applyChanges(html, card, { 'attr:data-full': before.replace('Весёлая программа', 'Весёлая программа обновленная') });
  const after = core.readCards(res.html)[0].fields['attr:data-full'].value;
  ok(after === before.replace('Весёлая программа', 'Весёлая программа обновленная'), 'data-full испорчен при сохранении');
  ok(!after.includes('&lt;h3&gt;'), 'data-full заэкранирован (теги стали текстом) — модалка сломается');
  ok(after.includes('<h3>О программе</h3>'), 'теги внутри атрибута пропали');
  console.log('  data-full survives: ' + after.slice(0, 60) + '...');
}

console.log('\n=== 5. Пилюля «Цена» и h3 правятся независимо ===');
{
  const html = pages['shows.html'];
  const card = core.readCards(html)[0];
  const pillKeys = Object.keys(card.fields).filter(k => k.startsWith('pill:'));
  console.log('  поля: ' + pillKeys.join(', '));
  const res = core.applyChanges(html, card, { 'text:h3': 'НОВЫЙ ЗАГОЛОВОК', 'pill:Цена': 'от 7 000 ₽' });
  const re = core.readCards(res.html)[0];
  ok(re.fields['text:h3'].value === 'НОВЫЙ ЗАГОЛОВОК', 'h3 не применился');
  ok(re.fields['pill:Цена'].value === 'от 7 000 ₽', 'пилюля Цена не применилась');
  ok(re.fields['attr:data-title'].value === card.fields['attr:data-title'].value, 'data-title задет');
  ok(re.fields['attr:data-price'].value === card.fields['attr:data-price'].value, 'data-price задет');
  console.log('  h3 + пилюля обновлены, атрибуты не затронуты');
}

console.log('\n=== 6. Удаление карточки ===');
for (const file of ['animators.html', 'shows.html', 'kids6-10.html']) {
  const html = pages[file];
  const cards = core.readCards(html);
  const victim = cards[2];
  const out = core.removeCard(html, victim);
  const after = core.readCards(out);
  ok(after.length === cards.length - 1, `${file}: после удаления ${after.length} карточек, ожидалось ${cards.length - 1}`);
  ok(out.length < html.length, `${file}: файл не стал короче`);
  console.log(`  ${file}: удалено «${victim.title}», осталось ${after.length}`);
}

console.log('\n=== 7. Дублирование карточки ===');
for (const file of ['shows.html', 'animators.html']) {
  const html = pages[file];
  const cards = core.readCards(html);
  const src = cards[1];
  const out = core.duplicateCard(html, src, {
    'attr:data-title': src.title + ' (копия)',
    'attr:data-price': '9 999 ₽',
    'text:h3': 'Копия'
  });
  ok(out && out.length > html.length, `${file}: дубликат не вставлен`);
  const after = core.readCards(out);
  ok(after.length === cards.length + 1, `${file}: карточек ${after.length}, ожидалось ${cards.length + 1}`);
  const copy = after.find(c => c.title === src.title + ' (копия)');
  ok(!!copy, `${file}: копия не найдена по data-title`);
  if (copy) {
    ok(copy.fields['attr:data-price'].value === '9 999 ₽', `${file}: цена копии не та`);
    ok(copy.fields['text:h3'].value === 'Копия', `${file}: h3 копии не тот`);
    ok(!!copy.fields['attr:data-full'], `${file}: у копии пропало подробное описание`);
    ok(!!copy.fields['img:src'], `${file}: у копии пропало фото`);
  }
  console.log(`  ${file}: +1 карточка → ${after.length}`);
}

console.log('\n=== 8. lastmod в sitemap.xml ===');
{
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const out = core.updateSitemapLastmod(xml, ['https://nafnafiki.ru/shows.html', 'https://nafnafiki.ru/'], '2026-11-06');
  ok(out.includes('<loc>https://nafnafiki.ru/shows.html</loc>') && /shows\.html<\/loc>[\s\S]{0,200}?<lastmod>2026-11-06<\/lastmod>/.test(out), 'lastmod shows не обновился');
  ok(/<loc>https:\/\/nafnafiki\.ru\/<\/loc>[\s\S]{0,200}?<lastmod>2026-11-06<\/lastmod>/.test(out), 'lastmod главной не обновился');
  const row = /<loc>https:\/\/nafnafiki\.ru\/animators\.html<\/loc>[\s\S]{0,200}?<lastmod>[^<]+<\/lastmod>/;
  ok(xml.match(row) && out.match(row) && xml.match(row)[0] === out.match(row)[0], 'чужой lastmod изменился');
  console.log('  обновлены только целевые URL');
}

console.log('\n=== 9. Кавычки и спецсимволы в значениях ===');
{
  const html = pages['shows.html'];
  const card = core.readCards(html)[0];
  const res = core.applyChanges(html, card, { 'attr:data-title': 'Тест «Кавычки» и "двойные" & <brackets> 100%' });
  const re = core.readCards(res.html)[0];
  ok(re.title === 'Тест «Кавычки» и "двойные" & <brackets> 100%', 'раунд-трип значения с спецсимволами сломан: ' + re.title);
  ok(core.readCards(res.html).length === core.readCards(html).length, 'число карточек изменилось');
  console.log('  спецсимволы выживают: ' + re.title);
}

console.log('\n=== 10. Кириллица и UTF-8 без BOM ===');
for (const [file, html] of Object.entries(pages)) {
  ok(html.charCodeAt(0) !== 0xFEFF, `${file}: BOM`);
  ok(html.includes('«') && html.includes('₽') || !html.includes('₽'), `${file}: кириллица потеряна`);
}
console.log('  UTF-8 корректен во всех файлах');

console.log('\n=== 11. Умная замена цены в описании ===');
{
  const html = pages['shows.html'];
  const cards = core.readCards(html);
  const card = cards.find(c => c.fields['attr:data-price'] && /\d/.test(c.fields['attr:data-price'].value));
  const old = card.fields['attr:data-price'].value;
  const res = core.replacePrice(card.fields['attr:data-full'].value, old, '5 000');
  console.log(`  «${card.title}»: было «${old}» → замен найдено: ${res.count}`);
  ok(res.count > 0, `${card.title}: в подробном описании не найдено ни одного вхождения цены ${old}`);
  ok(/5[\s\u00a0]?000/.test(res.value), 'новое значение не появилось в тексте');
  const oldDigits = old.replace(/[^\d]/g, '');
  ok(!new RegExp('(?<![\\d])' + oldDigits.split('').join('[\\s\\u00a0]?') + '(?![\\d])').test(res.value), 'старое значение осталось в тексте');
}

console.log('\n=== 12. Замена цены не трогает другие числа ===');
{
  const src = '<h3>Стоимость</h3><p><b>от 4500 ₽</b> — за одного аниматора<br><b>от 8000 ₽</b> — за двух</p>';
  const res = core.replacePrice(src, 'от 4500₽', 'от 5000');
  ok(res.value.includes('8000'), 'случайно изменилось чужое число 8000');
  ok(/5[\s\u00a0]?000/.test(res.value), 'цена не заменена');
  console.log('  ' + res.value);
  const tricky = 'код 145000 и цена 4500';
  const r2 = core.replacePrice(tricky, '4500', '5000');
  ok(r2.value.includes('145000'), 'задето число 145000');
  ok(r2.count === 1, `ожидалось 1 вхождение, получено ${r2.count}`);
  console.log('  ' + r2.value + ' (вхождений: ' + r2.count + ')');
}

console.log('\n=== 13. Поля карточки с ценой (priceOccurrences) ===');
{
  const cards = core.readCards(pages['animators.html']);
  const card = cards[0];
  const occ = core.priceOccurrences(card);
  console.log('  найдено полей с ценой: ' + occ.map(o => `${o.label}×${o.hits}`).join(', '));
  ok(occ.some(o => o.id === 'attr:data-price'), 'не найдено поле цены');
}

console.log('\n=== 14. Генератор новой карточки (buildCardHtml + insertCardAfter) ===');
{
  const html = pages['shows.html'];
  const cards = core.readCards(html);
  const last = cards[cards.length - 1];

  const d = {
    title: 'Тестовая «Новая услуга»',
    h3: 'Новая услуга',
    p: 'Очень нужная штука.',
    desc: 'Краткое описание новой услуги.',
    price: 'от 7 777 ₽',
    img: { src: 'images/new-test.webp', alt: 'Новая услуга', width: 800, height: 600 },
    images: ['images/new-test.webp', 'images/new-test2.webp'],
    pills: { duration: '1 час', age: 'от 5 лет', count: 'до 15', price: 'от 7 777 ₽' },
    full: '<h3>О программе</h3><p>Тестовое описание.</p><h3>Стоимость</h3><p><b>от 7 777 ₽</b></p>'
  };

  const block = core.buildCardHtml(d, { className: last.className });
  ok(block.includes('class="' + last.className + '"'), 'классы обёртки не совпадают с разделом');
  ok(block.includes('data-title="Тестовая «Новая услуга»"'), 'data-title не найден');
  ok(block.includes('data-price="от 7 777 ₽"'), 'data-price не найден');
  ok(block.includes('data-images="images/new-test.webp,images/new-test2.webp"'), 'data-images не найден');
  ok(block.includes('src="images/new-test.webp"'), 'img src не найден');
  ok(block.includes('width="800" height="600"'), 'размеры фото не подставились');
  ok(block.includes('alt="Новая услуга"'), 'alt не найден');
  ok(block.includes('<h3 class="reveal">Новая услуга</h3>'), 'h3 не найден');
  ok(block.includes('<p class="fade-in">Очень нужная штука.</p>'), 'p не найден');
  ok(block.includes('service-card-info-pill'), 'пилюли не нашлись');
  ok(block.includes('class="service-card-info-pill-value">1 час<'), 'длительность не в пилюле');
  ok(block.includes('class="btn-primary glow openOrder"'), 'кнопка Заказать не нашлась');
  ok(block.includes('class="btn-outline openService"'), 'кнопка Подробнее не нашлась');

  const out = core.insertCardAfter(html, last, block);
  const after = core.readCards(out);
  ok(after.length === cards.length + 1, `карточек ${after.length}, ожидалось ${cards.length + 1}`);
  const fresh = after[after.length - 1];
  ok(fresh.title === d.title, 'title новой карточки не тот');
  ok(fresh.fields['attr:data-price'].value === d.price, 'price не тот');
  ok(fresh.fields['text:h3'].value === d.h3, 'h3 не тот');
  ok(fresh.fields['pill:Длительность'].value === '1 час', 'пилюля Длительность не та');
  ok(fresh.fields['pill:Возраст'].value === 'от 5 лет', 'пилюля Возраст не та');
  ok(fresh.fields['img:src'].value === d.img.src, 'img src не тот');
  ok(fresh.fields['attr:data-full'].value.includes('<h3>О программе</h3>'), 'data-full потерял теги');
  console.log(`  shows.html: +1 карточка → ${after.length}, все поля прочитаны парсером`);

  const res = core.applyChanges(out, fresh, { 'attr:data-price': 'от 9 999 ₽' });
  ok(res.applied.length === 1, 'applyChanges на новой карточке не сработал');
  const removed = core.removeCard(out, fresh);
  ok(core.readCards(removed).length === cards.length, 'удаление новой карточки не вернуло исходное число');
  console.log('  applyChanges и removeCard на новой карточке работают');
}

console.log('\n=== 15. Карточка без фото и без пилюль (упрощённые разделы) ===');
{
  const html = pages['shows.html'];
  const cards = core.readCards(html);
  const d = {
    title: 'Фотозона «Радуга»',
    h3: 'Фотозона Радуга',
    desc: 'Яркая фотозона.',
    price: 'от 5 000 ₽',
    img: { src: '' },
    images: [],
    pills: {},
    full: '<p>Без галереи.</p>'
  };
  const block = core.buildCardHtml(d, { className: cards[0].className });
  const out = core.insertCardAfter(html, cards[cards.length - 1], block);
  const after = core.readCards(out);
  ok(after.length === cards.length + 1, 'вставка не сработала');
  const fresh = after[after.length - 1];
  ok(fresh.title === d.title, 'title не тот');
  ok(!fresh.fields['pill:Длительность'], 'пилюли появились там, где их не задавали');
  ok(!fresh.fields['img:src'], 'img:src появился там, где его не задавали');
  console.log(`  +1 карточка без пилюль и без фото → ${after.length}`);
}


console.log('\n=== 16. Новый каталог: обновление цены, карточек и цены в HTML ===');
{
  const html = pages['animators.html'];
  const cards = core.readCards(html);
  const c = cards.find(card => card.id === 'minions');
  ok(c && c.pairedRates && !core.catalogEditable(c,'attr:data-price'), 'сложные тарифы должны быть защищены');
  let rejected=false;try{core.saveCatalog(html,c,{'attr:data-price':'от 5 789 ₽'});}catch(e){rejected=true;}
  ok(rejected,'составной тариф нельзя заменить одной ценой');
  const edited=core.saveCatalog(html,c,{'attr:data-description':'Новая программа'});
  const after=core.readCards(edited.html)[c.position];
  ok(after.fields['attr:data-description'].value==='Новая программа' && after.fields['attr:data-price'].value===c.fields['attr:data-price'].value,'описание должно меняться без изменения цен');
  const d = { title:'Пробный герой', h3:'Пробный герой', price:'от 5 000 ₽',
    img:{src:'/images/test.webp',alt:'Пробный герой'},
    full:'<p>Пробная программа.</p>', pills:{duration:'1 час',age:'3+'} };
  const block = core.buildCardHtml(d,{className:c.className});
  ok(block.includes('data-genre-card=') && block.includes('data-costume="cms"'),'новая карточка не совместима с публичным каталогом');
  const next=core.readCards(core.insertCardAfter(html,c,block));
  ok(next.length===cards.length+1 && next[c.position+1].displayPrice.value === d.price,'админ не добавил рабочую карточку');
}

for (const [file,html] of Object.entries(pages)) {
  const cards=core.readCards(html);
  if(!cards[0]?.catalogArticle)continue;
  const c=cards[0];
  const changes={'attr:data-title':'Тест </script> «А»', 'attr:data-description':'Пример & описание'};
  if(core.catalogEditable(c,'attr:data-price'))changes['attr:data-price']='9 876 ₽';
  const out=core.saveCatalog(html,c,changes).html;
  const after=core.readCards(out);
  const dataset=JSON.parse(out.match(/window\.NAF_QUEST_DATA=(.*?})<\/script>/)[1]);
  ok(dataset[c.id].name===changes['attr:data-title'] && after[0].fields['text:h3'].value===dataset[c.id].name,file+': заголовок формы');
  ok(after[0].fields['text:p'].value===changes['attr:data-description'],file+': описание');
  if(changes['attr:data-price'])ok(after[0].fields['pill:Цена'].value==='9 876 ₽' && dataset[c.id].options[0][1]==='9 876 ₽' && out.includes('data-base="9876"'),file+': цена');
  ok(out.slice(after[1].start,after[1].end)===html.slice(cards[1].start,cards[1].end),file+': соседняя карточка не должна меняться');
}
console.log(fails ? `\n!!! ПРОВАЛОВ: ${fails}` : '\nВСЕ ТЕСТЫ ПРОЙДЕНЫ');
process.exit(fails ? 1 : 0);
