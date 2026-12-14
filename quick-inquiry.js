(() => {
  'use strict';

  const booking = document.getElementById('quest-book');
  const generic = [...document.querySelectorAll('[data-quick-inquiry]')];
  const consent = '<label class="qi-consent"><input name="consent" type="checkbox" value="yes" required><span>Даю <a href="https://nafnafiki.ru/soglasie.html" target="_blank" rel="noopener noreferrer">согласие на обработку персональных данных</a>.</span></label>';
  const date = '<label class="qi-date"><span>Желаемая дата <small>необязательно</small></span><input type="date" name="date"></label>';
  const action = '<button class="qi-next" type="button">Оформить полную заявку</button>';
  const back = '<button class="qi-back" type="button">← К короткой заявке</button>';
  const send = 'Отправить заявку';
  const sendFull = 'Отправить полную заявку';
  function validate(form) {
    const phone = form.elements.phone, name = form.elements.namedItem('name');
    name.pattern = '.*\\S.*';
    const check = () => phone.setCustomValidity(!phone.value || /^\d{10,11}$/.test(phone.value.replace(/\D/g,'')) ? '' : 'Введите номер телефона из 10 или 11 цифр.');
    phone.addEventListener('input',check);
    form.addEventListener('reset',()=>phone.setCustomValidity(''));
    return check;
  }
  if (!booking && !generic.length) return;
  const dialog = booking || document.createElement('dialog');
  if (!booking) {
    dialog.id = 'qi-dialog';
    dialog.setAttribute('aria-labelledby','qi-heading');
    dialog.innerHTML = '<div class="closing-sheet-head"><div><p class="closing-sheet-tag"></p><h2 id="qi-heading"></h2></div><button class="x" type="button" aria-label="Закрыть" autofocus>×</button></div>';
    document.body.append(dialog);
    dialog.querySelector('.x').onclick = () => dialog.close();
    dialog.addEventListener('click',e=>{ if(e.target === dialog) dialog.close(); });
  }
  dialog.classList.add('qi-dialog');
  const title = dialog.querySelector('h2'), tag = dialog.querySelector('.closing-sheet-tag');
  title.tabIndex = -1;
  const short = document.createElement('form');
  short.method='post'; short.action='/naf-intake-unavailable';
  short.className='qi-fields';
  // The regional New Year directory has no selected date, program, or address.
  short.dataset.nafIntake=location.pathname==='/newyear-regions.html' ? 'contact' : 'booking';
  short.dataset.nafConsentVersion='2026-12-14-yc-v2';
  short.innerHTML = '<input name="program" type="hidden">' + date +
    '<label>Ваше имя<input name="name" autocomplete="given-name" maxlength="100" placeholder="Например, Анна" required></label>' +
    '<label>Телефон<input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" placeholder="+7 999 000-00-00" required></label>' +
    consent + '<button type="submit" class="qi-send">' + send + '</button>' + action;
  dialog.append(short);
  let full = booking?.querySelector('.closing-sheet-body form[data-naf-intake]');
  if (!booking) {
    full = short.cloneNode(true);
    full.querySelector('.qi-next').remove();
    full.querySelector('.qi-send').textContent=sendFull;
    full.querySelector('.qi-date').insertAdjacentHTML('beforebegin',
      '<label>Программа или пожелания<textarea name="comment" rows="2" maxlength="700" placeholder="Например, любимый герой или возраст детей"></textarea></label>');
    full.querySelector('.qi-date').insertAdjacentHTML('afterend',
      '<label>Район и адрес праздника<input name="location" maxlength="150" placeholder="Улица, дом или название отеля"></label>' +
      '<label>Количество участников<input name="guests" type="number" min="1" max="200" inputmode="numeric" placeholder="Например, 10"></label>');
    dialog.append(full);
  }
  const checkShort = validate(short), checkFull = validate(full);
  const panel = booking ? full.parentElement : full;
  panel.classList.add('qi-details');
  panel.insertAdjacentHTML('afterbegin',back);
  full.querySelector('[type=submit]').textContent=sendFull;
  function refresh(complete) {
    const form = complete ? full : short;
    dialog.classList.toggle('qi-compact',!complete);
    short.hidden=complete;
    panel.hidden=!complete;
    title.textContent=complete ? 'Полная заявка' : 'Уточнить дату и цену';
    tag.textContent=short.elements.program.value;
    const hint = form.querySelector('.dry-note');
    if(hint) hint.hidden=true;
    if(dialog.open){
      panel.scrollTop=dialog.scrollTop=0;
      title.focus({preventScroll:true});
    }
  }
  function change(complete) {
    const [from,to] = complete ? [short,full] : [full,short];
    for (const key of ['date','name','phone']) to.elements.namedItem(key).value=from.elements.namedItem(key).value;
    to.elements.consent.checked=from.elements.consent.checked;
    (complete ? checkFull : checkShort)();
    refresh(complete);
  }
  panel.querySelector('.qi-back').onclick=()=>change(false);
  short.querySelector('.qi-next').onclick=()=>change(true);
  if (booking) {
    const currentProgram = () => full.elements.program.selectedOptions[0]?.textContent || 'Праздник';
    full.elements.program.addEventListener('change',()=>tag.textContent=short.elements.program.value=currentProgram());
    for (const button of document.querySelectorAll('[data-quest-book]')) {
      // Reset before the existing listener selects the clicked programme and its tariff.
      button.addEventListener('click',()=>{
        short.reset();
        full.reset();
        short.elements.program.value=window.NAF_QUEST_DATA?.[button.dataset.quest]?.name || currentProgram();
        refresh(false);
      },true);
      button.addEventListener('click',()=>{
        tag.textContent=short.elements.program.value=currentProgram();
        title.focus({preventScroll:true});
      });
    }
  } else {
    let opener;
    for (const button of generic) button.addEventListener('click',()=>{
      if(dialog.open) return;
      opener=button;
      short.reset();full.reset();
      short.elements.program.value=full.elements.program.value=button.dataset.quickInquiry;
      refresh(false);
      dialog.showModal();
      dialog.scrollTop=0;
      title.focus({preventScroll:true});
    });
    dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
  }
  document.addEventListener('DOMContentLoaded',()=>{
    for (const hint of document.querySelectorAll('.qi-dialog .dry-note')) hint.hidden=true;
  });
})();
