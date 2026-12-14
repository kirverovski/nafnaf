(() => {
 const booking=document.querySelector('#show-lead'), f=document.querySelector('#show-lead-form');
 let trigger;
 if (booking&&f) {
   const result=f.querySelector('.form-result');
   document.querySelectorAll('button[data-plan]').forEach(btn=>btn.addEventListener('click',()=>{
     trigger=btn;
     f.elements.program.value=btn.dataset.plan;
     result.hidden=true;
     booking.showModal();
   }));
   
   booking.addEventListener('close',()=>trigger?.focus());
 }
 const photo=document.querySelector('#show-photo');
 if (photo) {
   let pictureTrigger;
   const pic=photo.querySelector('img');
   document.querySelectorAll('button[data-full]').forEach(btn=>btn.addEventListener('click',()=>{
     pictureTrigger=btn; pic.src=btn.dataset.full;
     pic.alt=btn.querySelector('img').alt; photo.showModal();
   }));
   photo.addEventListener('close',()=>pictureTrigger?.focus());
 }
})();
