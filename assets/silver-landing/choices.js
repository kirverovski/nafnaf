(()=>{
 const region=document.querySelector('#choose-host .host-costume-showcase');
 const select=document.querySelector('.booking select[name="host_character"]');
 const summary=document.querySelector('.booking [data-selected-host-summary]');
 if(!region||!select||!summary)return;
 const buttons=[...region.querySelectorAll('[data-host-choices] button[data-person]')];
 const options=new Set([...select.options].map(option=>option.value));
 let chosen=select.value;
 function render(){
  chosen=select.value;
  for(const button of buttons){
   const pressed=String(chosen===button.dataset.person);
   if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  }
  summary.textContent=chosen?'Образ ведущего: '+chosen:'';
  summary.hidden=!chosen;
  document.querySelector('.picked').textContent=summary.textContent;
 }
 region.addEventListener('click',event=>{
  const button=event.target.closest('[data-host-choices] button[data-person]');
  if(!button||!region.contains(button)||!options.has(button.dataset.person))return;
  select.value=select.value===button.dataset.person?'':button.dataset.person;
  select.dispatchEvent(new Event('change',{bubbles:true}));
 });
 select.addEventListener('change',render);
 select.form?.addEventListener('reset',()=>{
  const saved=chosen;
  queueMicrotask(()=>{
   select.value=saved;
   render();
   document.getElementById('bubble-extras').dispatchEvent(new Event('input'));
  });
 });
 render();
})();
