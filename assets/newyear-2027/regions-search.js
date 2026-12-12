(() => {
 const field=document.querySelector('#district-search');
 if(!field)return;
 const cards=[...document.querySelectorAll('.regional-dir-card')], groups=[...document.querySelectorAll('.regional-dir-group')];
 const norm=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
 field.addEventListener('input',()=>{
  const keys=norm(field.value).split(' ').filter(Boolean);
  for(const card of cards){
   const text=norm(card.textContent);
   card.hidden=!keys.every(key=>text.includes(key)||text.includes(key.replace(/^(?:в|на)$/,'')));
  }
  for(const group of groups) group.hidden=!group.querySelector('.regional-dir-card:not([hidden])');
  const n=cards.filter(c=>!c.hidden).length;
  document.querySelector('#directory-empty').hidden=!!n;
  document.querySelector('#district-results').textContent=field.value.trim() ? 'Подходит страниц: '+n : '26 посадочных';
 });
})();
