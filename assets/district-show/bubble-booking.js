(()=>{
const opener=document.querySelector('[data-costume-booking]');
const dialog=document.querySelector('dialog.booking');
if(!opener||!dialog)return;
const form=dialog.querySelector('form'),full=form.querySelector('#full');
const details=[...form.querySelectorAll('[data-costume-detail]')],comment=form.querySelector('[data-costume-comment]');
const switcher=form.querySelector('.more'),out=form.querySelector('output');
const openOriginal=opener.onclick, switchOriginal=switcher.onclick,closeOriginal=dialog.onclose;
const shortText='Оформить полную заявку',fullText='Вернуться к короткой заявке';
function apply(isFull){
 full.hidden=!isFull;
 for(const label of details)label.hidden=!isFull;
 switcher.setAttribute('aria-expanded',String(isFull));
 switcher.textContent=isFull?fullText:shortText;
}
opener.onclick=event=>{
 if(dialog.open)return;
 dialog.dataset.costumeMode='';
 full.before(comment);
 switcher.setAttribute('aria-controls','full');
 apply(false);
 openOriginal.call(opener,event);
};
switcher.onclick=event=>{
 if(!dialog.hasAttribute('data-costume-mode'))return switchOriginal.call(switcher,event);
 const expand=full.hidden;
 apply(expand);
 out.textContent='';
 if(expand){
  const heading=dialog.querySelector('#ttl');
  heading.setAttribute('tabindex','-1');
  heading.focus({preventScroll:true});
  dialog.scrollTop=0;
 }
};
dialog.onclose=event=>{
 if(dialog.hasAttribute('data-costume-mode')){
  delete dialog.dataset.costumeMode;
  full.append(comment);
  details.forEach(label=>{label.hidden=false});
  switcher.removeAttribute('aria-expanded');
  switcher.removeAttribute('aria-controls');
 }
 return closeOriginal.call(dialog,event);
};
})();
