(()=>{
const $=q=>document.querySelector(q),dlg=$('.booking');
const topState=()=>document.body.classList.toggle('past',scrollY>300);
addEventListener('scroll',topState,{passive:true});topState();
if(dlg){
 const f=dlg.querySelector('form'),full=f.querySelector('#full'),switcher=f.querySelector('.more'),out=f.querySelector('output');
 for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>{dlg.showModal();$('.close').focus()};
 $('.close').onclick=()=>dlg.close();
 switcher.onclick=()=>{full.hidden=!full.hidden;switcher.textContent=full.hidden?'Оформить полную заявку':'Вернуться к короткой заявке';if(!full.hidden)full.querySelector('input').focus()};
 f.onsubmit=event=>{event.preventDefault();out.textContent='Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.'};
 dlg.onclose=()=>{f.reset();full.hidden=true;switcher.textContent='Оформить полную заявку';out.textContent=''};
}

const cb=$('#footer-callback-form');
cb.onsubmit=ev=>{ev.preventDefault();cb.querySelector('[data-lead-status]').textContent='Не удалось заказать звонок. Попробуйте ещё раз или позвоните нам.'};
$('#foot-callback').onclose=()=>cb.reset();
document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{const r=$('.related');r.scrollBy({left:Number(b.dataset.move)*(r.children[0].offsetWidth+14),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
})();
