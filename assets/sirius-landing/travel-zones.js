/* NAF: one service-area table for booking forms and show estimates. No fee = by address, never zero. */
(() => {
 'use strict';
 const groups = {
  "Адлерский район и Сириус": [
    "Адлер",
    "Адлерский район",
    "Начало Адлера",
    "Центр Адлера",
    "Блиново",
    "Весёлое",
    "Голубые Дали",
    "Курортный городок",
    "Сириус",
    "Чкаловский"
  ],
  "Красная Поляна и окрестности": [
    "Красная Поляна",
    "Между Весёлым и Красной Поляной",
    "Роза Хутор",
    "Эсто-Садок"
  ],
  "Центральный район": [
    "Центральный район",
    "Центр Сочи",
    "Верхняя Мамайка",
    "Донская",
    "Завокзальный",
    "КСМ",
    "Макаренко",
    "Мамайка",
    "Новый Сочи"
  ],
  "Хостинский район": [
    "Хостинский район",
    "Бытха",
    "Верхний Юрт",
    "Кудепста",
    "Малый Ахун",
    "Мацеста",
    "Светлана",
    "Хоста"
  ],
  "Дагомыс, Лоо и Вардане": [
    "Дагомыс",
    "Лоо",
    "Вардане"
  ]
};
 const fees = {
  "Блиново": 1600,
  "Начало Адлера": 1200,
  "Центр Адлера": 1500,
  "Сириус": 1500,
  "Весёлое": 1700,
  "Между Весёлым и Красной Поляной": 2000,
  "Красная Поляна": 2500,
  "Дагомыс": 800,
  "Лоо": 1800,
  "Центр Сочи": 250,
  "Бытха": 400,
  "КСМ": 400,
  "Верхний Юрт": 500,
  "Мамайка": 400,
  "Верхняя Мамайка": 500,
  "Хоста": 700,
  "Мацеста": 700,
  "Кудепста": 700,
  "Вардане": 1800
};
 const places = {
  "Блиново": "в микрорайоне Блиново",
  "Центр Сочи": "в центре Сочи",
  "Бытха": "на Бытхе",
  "КСМ": "в КСМ",
  "Верхний Юрт": "в Верхнем Юрте",
  "Мамайка": "на Мамайке",
  "Верхняя Мамайка": "на Верхней Мамайке",
  "Хоста": "в Хосте",
  "Мацеста": "на Мацесте",
  "Кудепста": "в Кудепсте",
  "Дагомыс": "в Дагомысе",
  "Лоо": "в Лоо",
  "Вардане": "в Вардане",
  "Начало Адлера": "в начале Адлера",
  "Центр Адлера": "в центре Адлера",
  "Сириус": "в Сириусе",
  "Весёлое": "в Весёлом",
  "Между Весёлым и Красной Поляной": "между Весёлым и Красной Поляной",
  "Красная Поляна": "в Красной Поляне"
};
 const money = n => new Intl.NumberFormat('ru-RU').format(n)+' ₽';
 const unknown = 'Уточним по адресу';
 function fill(field, selected, prices = false) {
  const unset = field.options[0]?.value === '' ? field.options[0].textContent : 'Не знаю район / другой адрес';
  const content = [new Option(unset, '', !selected, !selected)];
  for (const [label, names] of Object.entries(groups)) {
   const group = document.createElement('optgroup');
   group.label = label;
   for (const name of names) {
    const fee = fees[name];
    const title = name + (prices ? ' · '+(fee == null ? 'по адресу' : money(fee)) : '');
    const option = new Option(title, name, selected === name, selected === name);
    if (fee != null) {
     option.dataset.fee = String(fee);
     option.dataset.travelPlace = places[name];
    }
    group.append(option);
   }
   content.push(group);
  }
  field.replaceChildren(...content);
 }
 // Preserve names, bound controls, default selections, reset behavior and existing tariff logic.
 for (const select of document.querySelectorAll('select[name="travel_zone"]')) {
  const isBlinovoLanding = location.pathname.endsWith('/blinovo.html');
  const current = select.value || (isBlinovoLanding ? 'Блиново' : '');
  const defaultName = [...select.options].find(o => o.defaultSelected)?.value || (isBlinovoLanding ? 'Блиново' : '');
  const withPrices = !!select.querySelector('[data-fee]')?.textContent.includes('₽');
  fill(select, defaultName, withPrices);
  select.value = current;
  // Do not send the original, auto-filled address if the customer switches districts.
  if (isBlinovoLanding) select.dispatchEvent(new Event('change', {bubbles:true}));
  const address = select.form?.elements.namedItem('location');
  if (address?.defaultValue && select.id === 'holiday-travel-zone') {
   let generated = address.defaultValue;
   address.addEventListener('input', () => { generated = null; });
   select.addEventListener('change', () => {
    if (address.value === generated) address.value = generated = select.value;
   });
   select.form.addEventListener('reset', () => { generated = address.defaultValue; });
  }
 }
 function control(before, selected = '', calculator = false) {
  const wrap = document.createElement('div'), label = document.createElement('label');
  wrap.className = 'naf-travel';
  const select = document.createElement('select');
  if (!calculator) select.name = 'travel_zone';
  else select.dataset.travelPicker = '';
  fill(select, selected);
  label.append('Район выезда', select);
  wrap.append(label);
  before.before(wrap);
  if (calculator) return {select};
  const hidden = name => {
   const node = document.createElement('input');
   node.type='hidden'; node.name=name; wrap.append(node); return node;
  };
  const feeField = hidden('travel_fee'), totalField = hidden('estimated_total');
  const summary = document.createElement('small');
  summary.setAttribute('aria-live','polite'); wrap.append(summary);
  function update(base, prefix = '', extra = '') {
   const fee = fees[select.value];
   const quote = Number.isFinite(base) && fee != null ? prefix+money(base+fee) : '';
   feeField.value = fee == null ? 'По адресу' : money(fee);
   totalField.value = quote;
   summary.textContent = quote ? extra+'С выездом: '+quote :
    fee == null ? 'Выезд уточним по адресу.' : 'Выезд: '+money(fee);
  }
  return {select, summary, update, totalField, hidden};
 }
 function regional(root, dialog, base, pack, draw) {
  const form = dialog.querySelector('#bubble-lead');
  const area = form.dataset.sourceArea;
  const picker = control(root.querySelector('.ex-estimate').firstElementChild, area, true).select;
  const booking = control(form.querySelector('[name="name"]').closest('label'), area);
  const pkg = pack && booking.hidden('package_name');
  const showPrice = !pack && root.querySelector('.ex-estimate > p');
  function sync(value) {
   picker.value = booking.select.value = value;
   const fee = fees[value];
   const price = base+(fee ?? 0);
   root.dataset.base = String(price);
   root.dataset.travel = fee == null ? '0' : '1';
   if (pack) {
    for (const o of pack.options) {
     o.value = String(Number(o.dataset.showBase)+(fee ?? 0));
     o.textContent = o.dataset.label+' · '+(o.dataset.priceOpen==='1'?'от ':'')+money(+o.value);
    }
    pkg.value = pack.selectedOptions[0].dataset.label;
   } else {
    showPrice.textContent = 'Шоу мыльных пузырей'+(fee == null ? '' : ' с выездом')+': '+money(price);
   }
   booking.update(pack ? Number(pack.selectedOptions[0].dataset.showBase) : base,
    pack?.selectedOptions[0].dataset.priceOpen === '1' ? 'от ' : '', pkg ? pkg.value+' · ' : '');
   booking.summary.hidden = dialog.hasAttribute('data-extras-mode');
   // The submit adapter reads the complete extras quote, not the standalone base price.
   booking.totalField.disabled = booking.summary.hidden;
   draw();
  }
  const refresh = () => sync(picker.value);
  for (const field of [picker,booking.select]) {
   for (const event of ['change','input']) field.addEventListener(event,()=>sync(field.value));
  }
  pack?.addEventListener('change',refresh);
  form.addEventListener('reset',()=>queueMicrotask(refresh));
  document.querySelectorAll('[data-show]').forEach(button=>button.addEventListener('click',refresh));
  window.addEventListener('pageshow',refresh);
  refresh();
 }
 window.NafTravel = {regional};
 const parse = text => {
  const m = /(?:^|·\s*)(от\s+)?([0-9][0-9\s]*)\s*₽$/i.exec((text || '').trim());
  return m ? [Number(m[2].replace(/\s/g,'')), m[1]?'от ':''] : [];
 };
 function general() {
  const modal = document.getElementById('show-lead-form'), inline = document.getElementById('inline-inquiry');
  if (modal && inline && modal.elements.program?.options) {
   const program = modal.elements.program;
   const booking = control(modal.elements.location.closest('label'));
   const enquiry = control(inline.querySelector('input[type="checkbox"]').closest('label'));
   const first = parse(program.options[0]?.textContent);
   function refresh() {
    booking.update(...parse(program.selectedOptions[0]?.textContent));
    enquiry.update(first[0], program.options.length>1 ? 'от ' : first[1]);
   }
   for (const item of [booking,enquiry]) {
    item.select.addEventListener('change',()=>{
     booking.select.value = enquiry.select.value = item.select.value;
     refresh();
    });
    item.select.form.addEventListener('reset',()=>queueMicrotask(()=>{
     booking.select.value = enquiry.select.value = '';
     refresh();
    }));
   }
   program.addEventListener('change', refresh);
   document.querySelectorAll('button[data-plan]').forEach(b=>b.addEventListener('click',refresh));
   window.addEventListener('pageshow',refresh);
   refresh();
  }
  const addr = document.querySelector('#qi-dialog form.qi-details input[name="location"]');
  if (addr) {
   addr.closest('label').firstChild.textContent = 'Адрес праздника';
   const quick = control(addr.closest('label'));
   let price = [];
   const refresh = () => quick.update(...price);
   for (const b of document.querySelectorAll('[data-quick-inquiry]')) b.addEventListener('click',()=>{
    const source = b.closest('.prog-copy')?.querySelector('strong') ||
     b.parentElement.querySelector(':scope > .pack-amounts .sum');
    price = parse(source?.textContent);
    refresh();
   });
   quick.select.addEventListener('change',refresh);
   quick.select.form.addEventListener('reset',()=>queueMicrotask(refresh));
   refresh();
  }
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',general);
 else general();
})();
